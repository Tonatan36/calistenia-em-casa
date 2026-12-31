import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Building2, CalendarDays, Check, ChevronLeft, ChevronRight, Download,
  Dumbbell, Flame, Home, Layers, Pause, Play, Plus, RotateCcw, Search,
  Shuffle, Timer, Trash2, TrendingUp, Trophy, X,
} from "lucide-react";
import { api, type ApiResponse } from "./api";
import {
  DAY_THEME, EXERCISES, FOCUS_LABEL, LEVEL_LABEL, LOCATION_LABEL, PLACE_LABEL,
  buildWorkout, doseFor, exerciseById, restFor, setsFor,
  type Exercise, type Focus, type Level, type Location,
} from "./data";
import { PoseDiagram } from "./Pose";
import { InstallButton } from "./InstallButton";
import heroUrl from "./assets/hero.svg";

type Session = ApiResponse<typeof api, "getHome">["sessions"][number];
type Tab = "hoje" | "exercicios" | "historico";

const FOCUS_PANEL: Record<Exercise["focus"], string> = {
  bracos: "#ffe0d3",
  pernas: "#d8f0e2",
  abdomen: "#fff0c4",
  costas: "#d9e6fb",
};

function panelStyle(focus: Exercise["focus"]): CSSProperties {
  return {
    background: FOCUS_PANEL[focus],
    ["--ink" as string]: "#1b1f3b",
    ["--ink-soft" as string]: "#8b90b8",
    ["--teal" as string]: "#0e9594",
    ["--coral" as string]: "#ff5a3c",
    ["--yellow" as string]: "#ffc53d",
  } as CSSProperties;
}

function dateKeyOf(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function todayKey(): string {
  return dateKeyOf(new Date());
}

/** Número do dia (dias desde 1970): muda à meia-noite, é a semente do treino do dia. */
function dayNumberOf(d: Date): number {
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
}

function addDays(d: Date, n: number): Date {
  const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  copy.setDate(copy.getDate() + n);
  return copy;
}

/**
 * Treino de um dia: tema gira pelo dia da semana e os exercícios do dia
 * anterior são evitados, então cada dia sai uma combinação diferente.
 */
function planFor(loc: Location, lvl: Level, foc: Focus, seed: number, depth = 14): Exercise[] {
  const weekday = new Date(seed * 86400000).getUTCDay();
  const emphasis = DAY_THEME[weekday]?.emphasis;
  if (depth === 0) return buildWorkout(loc, lvl, foc, seed, 6, [], emphasis);
  const yesterday = planFor(loc, lvl, foc, seed - 1, depth - 1);
  return buildWorkout(loc, lvl, foc, seed, 6, yesterday.map((e) => e.id), emphasis);
}

function formatDateKey(key: string): string {
  const [y = 1970, m = 1, d = 1] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  if (key === todayKey()) return "Hoje";
  return date.toLocaleDateString("pt-BR", { weekday: "short", day: "numeric", month: "short" });
}

function beep() {
  try {
    const ctx = new AudioContext();
    [0, 0.25, 0.5].forEach((delay) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.value = 0.15;
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + 0.18);
    });
  } catch {
    /* sem áudio, tudo bem */
  }
  if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
}

export function App() {
  const queryClient = useQueryClient();
  const home = useQuery({ queryKey: ["home"], queryFn: () => api.getHome({}) });
  const sessions = useMemo(() => home.data?.sessions ?? [], [home.data]);

  const [tab, setTab] = useState<Tab>("hoje");
  const [location, setLocation] = useState<Location>("tudo");
  const [level, setLevel] = useState<Level>("iniciante");
  const [focus, setFocus] = useState<Focus>("corpo");
  const [seed, setSeed] = useState(() => dayNumberOf(new Date()));
  const [planItems, setPlanItems] = useState<string[] | null>(null);
  const [done, setDone] = useState<Record<string, number>>({});
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const [selected, setSelected] = useState<Exercise | null>(null);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [restPrompt, setRestPrompt] = useState<number | null>(null);
  const [timer, setTimer] = useState<{ total: number; left: number; running: boolean } | null>(null);
  const [effort, setEffort] = useState<number | null>(null);
  const [guided, setGuided] = useState<number | null>(null);
  const [previewDay, setPreviewDay] = useState<Date | null>(null);
  const restoredRef = useRef(false);

  const plan = useMemo<Exercise[]>(() => {
    if (planItems) {
      return planItems
        .map((id) => exerciseById(id))
        .filter((e): e is Exercise => Boolean(e));
    }
    return planFor(location, level, focus, seed);
  }, [planItems, location, level, focus, seed]);

  const sets = setsFor(level);
  const totalSets = plan.length * sets;
  const doneSets = plan.reduce((sum, e) => sum + Math.min(done[e.id] ?? 0, sets), 0);
  const progress = totalSets === 0 ? 0 : Math.round((doneSets / totalSets) * 100);
  const estimatedMin = Math.max(5, Math.round((totalSets * (40 + restFor(level))) / 60));

  const save = useMutation({
    mutationFn: (payload: {
      items: string[];
      doneMap: Record<string, number>;
      finishedFlag: boolean;
      loc: Location;
      lvl: Level;
      foc: Focus;
      effortValue: number | null;
    }) =>
      api.saveSession({
        id: sessionId,
        dateKey: todayKey(),
        focus: payload.foc,
        level: payload.lvl,
        location: payload.loc,
        items: payload.items,
        done: payload.doneMap,
        finished: payload.finishedFlag,
        effort: payload.effortValue,
      }),
    onSuccess: (result) => {
      setSessionId(result.id);
      queryClient.invalidateQueries({ queryKey: ["home"] });
    },
    onError: () => setNotice("Não consegui salvar agora. Confira a conexão e marque de novo."),
  });

  const deleteSession = useMutation({
    mutationFn: (id: number) => api.deleteSession({ id }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["home"] }),
    onError: () => setNotice("Não consegui apagar esse treino."),
  });

  // Restaura o treino de hoje salvo (em andamento ou concluído)
  useEffect(() => {
    if (restoredRef.current || !home.data) return;
    restoredRef.current = true;
    const today = home.data.sessions.find((s) => s.dateKey === todayKey());
    if (today && today.items.length > 0) {
      setSessionId(today.id);
      setLocation(today.location);
      setLevel(today.level);
      setFocus(today.focus);
      setPlanItems(today.items);
      setDone(today.done);
      setFinished(Boolean(today.finishedAt));
      setEffort(today.effort);
    }
  }, [home.data]);

  // Timer de descanso
  useEffect(() => {
    if (!timer?.running) return;
    const handle = window.setInterval(() => {
      setTimer((t) => {
        if (!t || !t.running) return t;
        if (t.left <= 1) {
          beep();
          return { ...t, left: 0, running: false };
        }
        return { ...t, left: t.left - 1 };
      });
    }, 1000);
    return () => window.clearInterval(handle);
  }, [timer?.running]);

  useEffect(() => {
    if (!notice) return;
    const handle = window.setTimeout(() => setNotice(""), 4000);
    return () => window.clearTimeout(handle);
  }, [notice]);

  function persist(items: string[], doneMap: Record<string, number>, finishedFlag = false,
    loc: Location = location, lvl: Level = level, foc: Focus = focus,
    effortValue: number | null = effort) {
    save.mutate({ items, doneMap, finishedFlag, loc, lvl, foc, effortValue });
  }

  function changeFilters(next: { loc?: Location; lvl?: Level; foc?: Focus }) {
    const loc = next.loc ?? location;
    const lvl = next.lvl ?? level;
    const foc = next.foc ?? focus;
    setLocation(loc);
    setLevel(lvl);
    setFocus(foc);
    setPlanItems(null);
    setDone({});
    setFinished(false);
    setEffort(null);
    setRestPrompt(null);
    if (sessionId !== null) {
      const items = planFor(loc, lvl, foc, seed).map((e) => e.id);
      persist(items, {}, false, loc, lvl, foc, null);
    }
  }

  function shuffle() {
    const nextSeed = seed + 1;
    setSeed(nextSeed);
    setPlanItems(null);
    setDone({});
    setFinished(false);
    setEffort(null);
    if (sessionId !== null) {
      persist(planFor(location, level, focus, nextSeed).map((e) => e.id), {}, false, location, level, focus, null);
    }
    setNotice("Treino trocado. Bora!");
  }

  function toggleSet(exercise: Exercise, setIndex: number) {
    if (finished) return;
    const current = done[exercise.id] ?? 0;
    const nextCount = setIndex < current ? setIndex : setIndex + 1;
    const nextDone = { ...done, [exercise.id]: nextCount };
    setDone(nextDone);
    persist(plan.map((e) => e.id), nextDone);
    if (nextCount > current) {
      const allDone = plan.every((e) => (nextDone[e.id] ?? 0) >= sets);
      setRestPrompt(allDone ? null : restFor(level));
    } else {
      setRestPrompt(null);
    }
  }

  function addToWorkout(exercise: Exercise) {
    if (plan.some((e) => e.id === exercise.id)) {
      setNotice(`${exercise.name} já está no treino de hoje.`);
      setTab("hoje");
      return;
    }
    const items = [...plan.map((e) => e.id), exercise.id];
    setPlanItems(items);
    setFinished(false);
    setEffort(null);
    persist(items, done, false, location, level, focus, null);
    setNotice(`${exercise.name} entrou no treino de hoje.`);
    setTab("hoje");
  }

  function removeFromWorkout(exercise: Exercise) {
    const items = plan.filter((e) => e.id !== exercise.id).map((e) => e.id);
    const nextDone = { ...done };
    delete nextDone[exercise.id];
    setPlanItems(items);
    setDone(nextDone);
    if (sessionId !== null) persist(items, nextDone);
  }

  function finishWorkout() {
    setFinished(true);
    setRestPrompt(null);
    persist(plan.map((e) => e.id), done, true);
    setNotice("Treino concluído e salvo no histórico. Parabéns!");
  }

  function newWorkout() {
    setSessionId(null);
    setPlanItems(null);
    setDone({});
    setFinished(false);
    setEffort(null);
    setSeed((s) => s + 1);
  }

  function rateEffort(value: number) {
    setEffort(value);
    persist(plan.map((e) => e.id), done, true, location, level, focus, value);
  }

  function resumeSession(session: Session) {
    setSessionId(session.id);
    setLocation(session.location);
    setLevel(session.level);
    setFocus(session.focus);
    setPlanItems(session.items);
    setDone(session.done);
    setFinished(Boolean(session.finishedAt));
    setEffort(session.effort);
    setTab("hoje");
  }

  function startTimer(seconds: number) {
    setTimer({ total: seconds, left: seconds, running: true });
    setRestPrompt(null);
  }

  const finishedSessions = sessions.filter((s) => s.finishedAt);
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 6);
  const weekKey = `${weekAgo.getFullYear()}-${String(weekAgo.getMonth() + 1).padStart(2, "0")}-${String(weekAgo.getDate()).padStart(2, "0")}`;
  const thisWeek = finishedSessions.filter((s) => s.dateKey >= weekKey).length;

  // Sequência de dias treinando (conta a partir de hoje ou de ontem)
  const finishedDays = new Set(finishedSessions.map((s) => s.dateKey));
  let streak = 0;
  {
    let cursor = new Date();
    if (!finishedDays.has(dateKeyOf(cursor))) cursor = addDays(cursor, -1);
    while (finishedDays.has(dateKeyOf(cursor))) {
      streak += 1;
      cursor = addDays(cursor, -1);
    }
  }

  // Semana atual (segunda a domingo) com o tema de cada dia
  const today = new Date();
  const monday = addDays(today, -((today.getDay() + 6) % 7));
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const todayTheme = DAY_THEME[today.getDay()]?.name ?? "Corpo todo";
  const weekdayName = today.toLocaleDateString("pt-BR", { weekday: "long" });

  // Equilíbrio de músculos nos últimos 7 dias (exercícios completos por foco)
  const muscleBalance = (["bracos", "pernas", "abdomen", "costas"] as const).map((f) => ({
    focus: f,
    count: finishedSessions
      .filter((s) => s.dateKey >= weekKey)
      .reduce((sum, s) => sum + s.items.filter((id) => {
        const ex = exerciseById(id);
        return ex?.focus === f && (s.done[id] ?? 0) >= setsFor(s.level);
      }).length, 0),
  }));
  const muscleMax = Math.max(1, ...muscleBalance.map((m) => m.count));
  const leastTrained = [...muscleBalance].sort((a, b) => a.count - b.count)[0];

  // Progressão: 3+ treinos concluídos e esforço não máximo -> sugere subir de nível
  const nextLevel: Level | null = level === "iniciante" ? "intermediario"
    : level === "intermediario" ? "avancado" : null;
  const finishedAtLevel = finishedSessions.filter((s) => s.level === level).length;
  const suggestLevelUp = nextLevel !== null && finishedAtLevel >= 3
    && (effort === null || effort <= 3);

  function exportCsv() {
    const header = "data;foco;nivel;local;concluido;esforco;exercicios";
    const lines = sessions.map((s) => [
      s.dateKey, FOCUS_LABEL[s.focus], LEVEL_LABEL[s.level], LOCATION_LABEL[s.location],
      s.finishedAt ? "sim" : "nao", s.effort ?? "",
      s.items.map((id) => exerciseById(id)?.name ?? id).join(", "),
    ].join(";"));
    const blob = new Blob([[header, ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "historico-treinos.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const catalog = EXERCISES.filter((e) => {
    if (location !== "tudo" && e.place !== "ambos" && e.place !== location) return false;
    if (focus !== "corpo" && e.focus !== focus) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return `${e.name} ${e.muscles} ${e.equipment}`.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <main className="mx-auto w-full max-w-3xl px-4 pb-40">
        {tab === "hoje" && (
          <>
            <section className="pt-4">
              <div className="relative overflow-hidden rounded-[var(--radius)]">
                <img src={heroUrl} alt="Ilustração de mulher treinando calistenia em casa e na academia do prédio"
                  className="aspect-[16/8] w-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1b1f3b]/85 to-transparent p-4 pt-10">
                  <h1 className="font-display text-2xl font-extrabold leading-tight text-white">
                    Casa ou academia do prédio: você escolhe onde treina hoje.
                  </h1>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-sm font-semibold">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface)] px-3 py-1.5">
                  <Flame size={16} className="text-[var(--coral)]" /> {thisWeek} treino{thisWeek === 1 ? "" : "s"} nos últimos 7 dias
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface)] px-3 py-1.5">
                  <Trophy size={16} className="text-[var(--teal)]" /> {finishedSessions.length} concluído{finishedSessions.length === 1 ? "" : "s"} no total
                </span>
                <InstallButton />
              </div>
            </section>

            <section aria-label="Montar o treino" className="mt-6">
              <h2 className="font-display text-xl font-bold">Treino de hoje</h2>
              <p className="mt-1 text-sm text-[var(--dim)]">
                <span className="capitalize">{weekdayName}</span> · tema do dia: <strong className="text-[var(--text)]">{todayTheme}</strong>
              </p>
              <p className="text-sm text-[var(--dim)]">
                {plan.length} exercícios · {sets} séries de cada · cerca de {estimatedMin} min · muda sozinho todo dia
              </p>
              <div className="mt-3 grid grid-cols-7 gap-1.5" aria-label="Treinos da semana">
                {weekDays.map((day) => {
                  const key = dateKeyOf(day);
                  const isToday = key === todayKey();
                  const doneDay = finishedDays.has(key);
                  return (
                    <button key={key} type="button" onClick={() => setPreviewDay(day)}
                      aria-label={`Ver treino de ${day.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}: ${DAY_THEME[day.getDay()]?.name ?? ""}${doneDay ? ", concluído" : ""}`}
                      className={`flex flex-col items-center gap-0.5 rounded-xl px-1 py-2 text-center ${
                        isToday ? "bg-[#1b1f3b] text-white" : "bg-[var(--surface)]"
                      }`}>
                      <span className={`text-[11px] font-extrabold uppercase ${isToday ? "text-white/70" : "text-[var(--dim)]"}`}>
                        {day.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "")}
                      </span>
                      <span className="font-display text-base font-extrabold leading-none">{day.getDate()}</span>
                      <span className={`flex h-4 items-center text-[10px] font-bold leading-tight ${isToday ? "text-[var(--yellow)]" : "text-[var(--teal)]"}`}>
                        {doneDay ? <Check size={13} /> : isToday ? "hoje" : ""}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-xs text-[var(--dim)]">Toque num dia para espiar o treino dele.</p>

              <FilterGroup label="Onde vai treinar?">
                {(Object.keys(LOCATION_LABEL) as Location[]).map((loc) => (
                  <Chip key={loc} active={location === loc} onClick={() => changeFilters({ loc })}
                    icon={loc === "casa" ? <Home size={15} /> : loc === "academia" ? <Building2 size={15} /> : <Layers size={15} />}>
                    {LOCATION_LABEL[loc]}
                  </Chip>
                ))}
              </FilterGroup>
              <FilterGroup label="Nível">
                {(Object.keys(LEVEL_LABEL) as Level[]).map((lvl) => (
                  <Chip key={lvl} active={level === lvl} onClick={() => changeFilters({ lvl })}>
                    {LEVEL_LABEL[lvl]}
                  </Chip>
                ))}
              </FilterGroup>
              <FilterGroup label="Foco">
                {(Object.keys(FOCUS_LABEL) as Focus[]).map((foc) => (
                  <Chip key={foc} active={focus === foc} onClick={() => changeFilters({ foc })}>
                    {FOCUS_LABEL[foc]}
                  </Chip>
                ))}
              </FilterGroup>

              <div className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-bold">
                    {finished ? "Treino concluído" : `${doneSets} de ${totalSets} séries feitas`}
                  </p>
                  <p className="font-display text-2xl font-extrabold text-[var(--coral)]">{progress}%</p>
                </div>
                <div className="mt-2 h-3 overflow-hidden rounded-full bg-[var(--surface-alt)]" role="progressbar"
                  aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Progresso do treino">
                  <div className="h-full rounded-full bg-[var(--coral)] transition-all" style={{ width: `${progress}%` }} />
                </div>
                <p className="mt-3 text-sm text-[var(--dim)]">
                  Aquecimento rápido (3 min): polichinelos leves, círculos com os braços, agachamentos sem peso e mobilidade de quadril.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" onClick={shuffle}
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--surface-alt)] px-4 py-2 text-sm font-bold">
                    <Shuffle size={16} /> Trocar exercícios
                  </button>
                  <button type="button" onClick={() => startTimer(restFor(level))}
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--surface-alt)] px-4 py-2 text-sm font-bold">
                    <Timer size={16} /> Descanso de {restFor(level)}s
                  </button>
                  {plan.length > 0 && !finished && (
                    <button type="button" onClick={() => setGuided(0)}
                      className="inline-flex items-center gap-2 rounded-full bg-[var(--teal)] px-4 py-2 text-sm font-extrabold text-white">
                      <Play size={16} /> Treinar guiado
                    </button>
                  )}
                </div>
              </div>
            </section>

            <section aria-label="Exercícios do treino" className="mt-4 flex flex-col gap-3">
              {plan.map((exercise, index) => {
                const doneCount = Math.min(done[exercise.id] ?? 0, sets);
                const complete = doneCount >= sets;
                return (
                  <article key={exercise.id}
                    className={`flex gap-3 rounded-[var(--radius)] bg-[var(--surface)] p-3 ${complete ? "opacity-75" : ""}`}>
                    <button type="button" onClick={() => setSelected(exercise)}
                      aria-label={`Ver como fazer: ${exercise.name}`}
                      className="relative h-24 w-32 shrink-0 overflow-hidden rounded-xl sm:h-28 sm:w-40"
                      style={panelStyle(exercise.focus)}>
                      <PoseDiagram exercise={exercise} />
                      <span className="absolute left-1.5 top-1.5 rounded-full bg-[#1b1f3b] px-2 py-0.5 text-xs font-extrabold text-white">
                        {index + 1}
                      </span>
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-base font-bold leading-snug">{exercise.name}</h3>
                        <button type="button" onClick={() => removeFromWorkout(exercise)}
                          aria-label={`Tirar ${exercise.name} do treino`}
                          className="shrink-0 rounded-full p-1 text-[var(--dim)]">
                          <X size={16} />
                        </button>
                      </div>
                      <p className="mt-0.5 text-sm font-semibold text-[var(--coral)]">
                        {sets} séries × {doseFor(exercise, level)}
                      </p>
                      <p className="text-xs text-[var(--dim)]">
                        {PLACE_LABEL[exercise.place]} · {exercise.equipment} · {exercise.muscles}
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        {Array.from({ length: sets }, (_, i) => (
                          <button key={i} type="button" disabled={finished}
                            onClick={() => toggleSet(exercise, i)}
                            aria-label={`${exercise.name}, série ${i + 1}${i < doneCount ? " feita" : ""}`}
                            aria-pressed={i < doneCount}
                            className={`flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-extrabold transition-colors ${
                              i < doneCount
                                ? "border-[var(--teal)] bg-[var(--teal)] text-white"
                                : "border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"
                            }`}>
                            {i < doneCount ? <Check size={18} /> : i + 1}
                          </button>
                        ))}
                        <button type="button" onClick={() => setSelected(exercise)}
                          className="ml-auto inline-flex items-center gap-0.5 text-sm font-bold text-[var(--teal)]">
                          Como fazer <ChevronRight size={16} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
              {plan.length === 0 && (
                <p className="rounded-[var(--radius)] bg-[var(--surface)] p-4 text-sm text-[var(--dim)]">
                  Nenhum exercício aqui. Toque em “Trocar exercícios” ou adicione pela aba Exercícios.
                </p>
              )}
            </section>

            {plan.length > 0 && !finished && (
              <button type="button" onClick={finishWorkout}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--coral)] px-6 py-4 font-display text-lg font-extrabold text-white">
                <Check size={22} /> Concluir treino
              </button>
            )}
            {finished && (
              <div className="mt-5 rounded-[var(--radius)] bg-[var(--teal)] p-5 text-center text-white">
                <Trophy size={32} className="mx-auto" />
                <p className="font-display mt-2 text-xl font-extrabold">Treino de hoje feito!</p>
                <p className="mt-1 text-sm">Descanse, hidrate-se e volte amanhã — o treino de amanhã já é outro.</p>
                <p className="mt-4 text-sm font-bold">Como foi o esforço?</p>
                <div className="mt-2 flex justify-center gap-1.5" role="group" aria-label="Esforço percebido de 1 a 5">
                  {["Leve", "Ok", "Forte", "Muito forte", "Máximo"].map((label, i) => (
                    <button key={label} type="button" onClick={() => rateEffort(i + 1)}
                      aria-pressed={effort === i + 1} aria-label={`Esforço ${i + 1}: ${label}`}
                      className={`rounded-full px-3 py-2 text-xs font-extrabold ${
                        effort === i + 1 ? "bg-[var(--yellow)] text-[#1b1f3b]" : "bg-white/20 text-white"
                      }`}>
                      {i + 1} · {label}
                    </button>
                  ))}
                </div>
                {suggestLevelUp && nextLevel && (
                  <div className="mt-4 rounded-xl bg-white/15 p-3 text-sm">
                    <p className="font-bold">Você já concluiu {finishedAtLevel} treinos neste nível.</p>
                    <button type="button" onClick={() => changeFilters({ lvl: nextLevel })}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--yellow)] px-4 py-2 font-extrabold text-[#1b1f3b]">
                      <TrendingUp size={16} /> Subir para {LEVEL_LABEL[nextLevel]}
                    </button>
                  </div>
                )}
                <button type="button" onClick={newWorkout}
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-bold text-[#0b6e6d]">
                  <RotateCcw size={16} /> Montar outro treino
                </button>
              </div>
            )}
            <p className="mt-4 text-center text-xs text-[var(--dim)]">
              Dor aguda não é normal: pare o exercício. Se tiver alguma condição de saúde, converse com um profissional antes de começar.
            </p>
          </>
        )}

        {tab === "exercicios" && (
          <section className="pt-4">
            <h1 className="font-display text-2xl font-extrabold">Exercícios</h1>
            <p className="mt-1 text-sm text-[var(--dim)]">
              Casa e academia do prédio, tudo junto. Toque num exercício para ver como fazer.
            </p>
            <label className="mt-4 flex items-center gap-2 rounded-full bg-[var(--surface)] px-4 py-1">
              <Search size={18} className="shrink-0 text-[var(--dim)]" />
              <input value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar: flexão, halter, glúteo…"
                aria-label="Buscar exercício"
                className="w-full bg-transparent py-2 text-base outline-none placeholder:text-[var(--dim)]" />
            </label>
            <FilterGroup label="Local">
              {(Object.keys(LOCATION_LABEL) as Location[]).map((loc) => (
                <Chip key={loc} active={location === loc} onClick={() => changeFilters({ loc })}>
                  {LOCATION_LABEL[loc]}
                </Chip>
              ))}
            </FilterGroup>
            <FilterGroup label="Foco">
              {(Object.keys(FOCUS_LABEL) as Focus[]).map((foc) => (
                <Chip key={foc} active={focus === foc} onClick={() => changeFilters({ foc })}>
                  {FOCUS_LABEL[foc]}
                </Chip>
              ))}
            </FilterGroup>

            <p className="mt-4 text-sm font-semibold text-[var(--dim)]">
              {catalog.length} exercício{catalog.length === 1 ? "" : "s"} · séries e repetições no nível {LEVEL_LABEL[level].toLowerCase()}
            </p>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {catalog.map((exercise) => (
                <article key={exercise.id} className="overflow-hidden rounded-[var(--radius)] bg-[var(--surface)]">
                  <button type="button" onClick={() => setSelected(exercise)}
                    aria-label={`Ver como fazer: ${exercise.name}`}
                    className="relative block h-36 w-full" style={panelStyle(exercise.focus)}>
                    <PoseDiagram exercise={exercise} />
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#1b1f3b] px-2.5 py-1 text-xs font-bold text-white">
                      {exercise.place === "academia" ? <Building2 size={12} /> : <Home size={12} />}
                      {PLACE_LABEL[exercise.place]}
                    </span>
                  </button>
                  <div className="p-3">
                    <h3 className="font-display text-base font-bold leading-snug">{exercise.name}</h3>
                    <p className="mt-0.5 text-sm font-semibold text-[var(--coral)]">
                      {sets} séries × {doseFor(exercise, level)}
                    </p>
                    <p className="text-xs text-[var(--dim)]">{exercise.muscles} · {exercise.equipment}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="flex items-center gap-1" aria-label={`Dificuldade ${exercise.difficulty} de 3`}>
                        {[1, 2, 3].map((n) => (
                          <span key={n} className={`h-2 w-5 rounded-full ${n <= exercise.difficulty ? "bg-[var(--yellow)]" : "bg-[var(--surface-alt)]"}`} />
                        ))}
                      </span>
                      <button type="button" onClick={() => addToWorkout(exercise)}
                        className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-alt)] px-3 py-1.5 text-sm font-bold">
                        <Plus size={15} /> No treino
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            {catalog.length === 0 && (
              <p className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-4 text-sm text-[var(--dim)]">
                Nada encontrado com esses filtros. Tente “Tudo junto” e “Corpo todo”.
              </p>
            )}
          </section>
        )}

        {tab === "historico" && (
          <section className="pt-4">
            <h1 className="font-display text-2xl font-extrabold">Histórico</h1>
            <div className="mt-3 grid grid-cols-3 gap-3">
              <div className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
                <Flame size={22} className="text-[var(--coral)]" />
                <p className="font-display mt-1 text-3xl font-extrabold">{thisWeek}</p>
                <p className="text-sm text-[var(--dim)]">treinos nos últimos 7 dias</p>
              </div>
              <div className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
                <Trophy size={22} className="text-[var(--teal)]" />
                <p className="font-display mt-1 text-3xl font-extrabold">{finishedSessions.length}</p>
                <p className="text-sm text-[var(--dim)]">treinos concluídos no total</p>
              </div>
              <div className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
                <Flame size={22} className="text-[var(--yellow)]" />
                <p className="font-display mt-1 text-3xl font-extrabold">{streak}</p>
                <p className="text-sm text-[var(--dim)]">dia{streak === 1 ? "" : "s"} seguidos treinando</p>
              </div>
            </div>

            <div className="mt-3 rounded-[var(--radius)] bg-[var(--surface)] p-4">
              <h2 className="font-display text-base font-bold">Constância — últimos 28 dias</h2>
              <div className="mt-3 grid grid-cols-7 gap-1.5" aria-label="Calendário dos últimos 28 dias">
                {Array.from({ length: 28 }, (_, i) => {
                  const day = addDays(new Date(), i - 27);
                  const key = dateKeyOf(day);
                  const doneDay = finishedDays.has(key);
                  const started = sessions.some((s) => s.dateKey === key);
                  return (
                    <span key={key} title={`${day.toLocaleDateString("pt-BR")}${doneDay ? " — treino concluído" : started ? " — treino iniciado" : ""}`}
                      className={`flex aspect-square items-center justify-center rounded-lg text-[11px] font-bold ${
                        doneDay ? "bg-[var(--teal)] text-white"
                          : started ? "bg-[var(--yellow)] text-[#1b1f3b]"
                          : "bg-[var(--surface-alt)] text-[var(--dim)]"
                      } ${key === todayKey() ? "ring-2 ring-[var(--coral)]" : ""}`}>
                      {day.getDate()}
                    </span>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-[var(--dim)]">Verde: concluído · amarelo: começou · contorno: hoje</p>
            </div>

            <div className="mt-3 rounded-[var(--radius)] bg-[var(--surface)] p-4">
              <h2 className="font-display text-base font-bold">Músculos da semana</h2>
              <div className="mt-3 flex flex-col gap-2.5">
                {muscleBalance.map((m) => (
                  <div key={m.focus}>
                    <div className="flex justify-between text-sm">
                      <span className="font-semibold">{FOCUS_LABEL[m.focus]}</span>
                      <span className="text-[var(--dim)]">{m.count} exercício{m.count === 1 ? "" : "s"}</span>
                    </div>
                    <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-[var(--surface-alt)]">
                      <div className="h-full rounded-full bg-[var(--coral)]"
                        style={{ width: `${Math.round((m.count / muscleMax) * 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              {leastTrained && finishedSessions.length > 0 && (
                <p className="mt-3 text-sm text-[var(--dim)]">
                  Menos trabalhado: <strong className="text-[var(--text)]">{FOCUS_LABEL[leastTrained.focus]}</strong> — o tema da semana já gira para cobrir tudo.
                </p>
              )}
            </div>

            {sessions.length > 0 && (
              <button type="button" onClick={exportCsv}
                className="mt-3 inline-flex items-center gap-2 rounded-full bg-[var(--surface)] px-4 py-2 text-sm font-bold">
                <Download size={16} /> Exportar histórico (CSV)
              </button>
            )}
            {home.isPending && <p className="mt-4 text-sm text-[var(--dim)]">Carregando…</p>}
            {home.isError && (
              <p className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-4 text-sm">
                Não consegui carregar o histórico.{" "}
                <button type="button" className="font-bold text-[var(--teal)]" onClick={() => home.refetch()}>
                  Tentar de novo
                </button>
              </p>
            )}
            <div className="mt-4 flex flex-col gap-3">
              {sessions.map((session) => {
                const items = session.items
                  .map((id) => exerciseById(id))
                  .filter((e): e is Exercise => Boolean(e));
                const sessionSets = setsFor(session.level);
                const doneCount = items.filter((e) => (session.done[e.id] ?? 0) >= sessionSets).length;
                return (
                  <article key={session.id} className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-base font-bold capitalize">{formatDateKey(session.dateKey)}</h3>
                        <p className="text-sm text-[var(--dim)]">
                          {FOCUS_LABEL[session.focus]} · {LEVEL_LABEL[session.level]} · {LOCATION_LABEL[session.location]}
                          {session.effort ? ` · esforço ${session.effort}/5` : ""}
                        </p>
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${
                        session.finishedAt ? "bg-[var(--teal)] text-white" : "bg-[var(--yellow)] text-[#1b1f3b]"
                      }`}>
                        {session.finishedAt ? "Concluído" : "Em andamento"}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-[var(--dim)]">
                      {doneCount} de {items.length} exercícios completos
                      {items.length > 0 && <> · {items.map((e) => e.name).join(", ")}</>}
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button type="button" onClick={() => resumeSession(session)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-alt)] px-4 py-2 text-sm font-bold">
                        <Play size={15} /> {session.finishedAt ? "Ver treino" : "Continuar"}
                      </button>
                      <DeleteButton onDelete={() => deleteSession.mutate(session.id)} />
                    </div>
                  </article>
                );
              })}
              {!home.isPending && sessions.length === 0 && (
                <p className="rounded-[var(--radius)] bg-[var(--surface)] p-4 text-sm text-[var(--dim)]">
                  Nenhum treino ainda. Monte o de hoje na primeira aba e marque as séries — ele aparece aqui.
                </p>
              )}
            </div>
          </section>
        )}
      </main>

      {/* Prompt de descanso após marcar série */}
      {restPrompt !== null && !timer && (
        <div className="fixed inset-x-4 bottom-24 z-30 mx-auto flex max-w-md items-center justify-between gap-3 rounded-full bg-[#1b1f3b] py-2 pl-5 pr-2 text-white shadow-lg">
          <span className="text-sm font-bold">Série feita! Descansar?</span>
          <span className="flex gap-1.5">
            <button type="button" onClick={() => startTimer(restPrompt)}
              className="rounded-full bg-[var(--coral)] px-4 py-2 text-sm font-extrabold">
              {restPrompt}s
            </button>
            <button type="button" onClick={() => setRestPrompt(null)} aria-label="Pular descanso"
              className="rounded-full bg-white/15 px-3 py-2 text-sm font-bold">
              Pular
            </button>
          </span>
        </div>
      )}

      {/* Timer de descanso */}
      {timer && (
        <div className="fixed inset-x-4 bottom-24 z-30 mx-auto max-w-md rounded-[var(--radius)] bg-[#1b1f3b] p-4 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <p className="inline-flex items-center gap-2 text-sm font-bold">
              <Timer size={16} /> {timer.left === 0 ? "Descanso acabou. Bora!" : "Descansando…"}
            </p>
            <button type="button" onClick={() => setTimer(null)} aria-label="Fechar timer" className="rounded-full p-1">
              <X size={18} />
            </button>
          </div>
          <p className="font-display mt-1 text-center text-5xl font-extrabold tabular-nums">
            {Math.floor(timer.left / 60)}:{String(timer.left % 60).padStart(2, "0")}
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/20">
            <div className="h-full bg-[var(--yellow)] transition-all"
              style={{ width: `${timer.total === 0 ? 0 : (timer.left / timer.total) * 100}%` }} />
          </div>
          <div className="mt-3 flex justify-center gap-2">
            {[30, 60, 90].map((s) => (
              <button key={s} type="button" onClick={() => startTimer(s)}
                className="rounded-full bg-white/15 px-4 py-2 text-sm font-bold">{s}s</button>
            ))}
            {timer.left > 0 && (
              <button type="button"
                onClick={() => setTimer((t) => (t ? { ...t, running: !t.running } : t))}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--coral)] px-4 py-2 text-sm font-extrabold">
                {timer.running ? <Pause size={15} /> : <Play size={15} />}
                {timer.running ? "Pausar" : "Continuar"}
              </button>
            )}
          </div>
        </div>
      )}

      {notice && (
        <p role="status" className="fixed inset-x-4 top-4 z-40 mx-auto max-w-md rounded-full bg-[#1b1f3b] px-5 py-3 text-center text-sm font-bold text-white shadow-lg">
          {notice}
        </p>
      )}

      {/* Navegação inferior */}
      <nav aria-label="Navegação principal"
        className="pb-safe fixed inset-x-0 bottom-0 z-20 border-t border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto grid max-w-3xl grid-cols-3">
          <NavButton active={tab === "hoje"} onClick={() => setTab("hoje")} icon={<Dumbbell size={22} />} label="Treino de hoje" />
          <NavButton active={tab === "exercicios"} onClick={() => setTab("exercicios")} icon={<Layers size={22} />} label="Exercícios" />
          <NavButton active={tab === "historico"} onClick={() => setTab("historico")} icon={<CalendarDays size={22} />} label="Histórico" />
        </div>
      </nav>

      {guided !== null && plan[guided] && (
        <GuidedMode
          exercise={plan[guided]}
          index={guided}
          total={plan.length}
          level={level}
          sets={sets}
          doneCount={Math.min(done[plan[guided].id] ?? 0, sets)}
          restPrompt={restPrompt}
          timer={timer}
          onToggleSet={(i) => { const ex = plan[guided]; if (ex) toggleSet(ex, i); }}
          onRest={(seconds) => startTimer(seconds)}
          onPrev={() => setGuided(Math.max(0, guided - 1))}
          onNext={() => setGuided(Math.min(plan.length - 1, guided + 1))}
          onFinish={() => { setGuided(null); finishWorkout(); }}
          onClose={() => setGuided(null)}
        />
      )}

      {previewDay && (
        <DayPreview
          day={previewDay}
          exercises={planFor(location, level, focus, dayNumberOf(previewDay))}
          level={level}
          doneDay={finishedDays.has(dateKeyOf(previewDay))}
          onClose={() => setPreviewDay(null)}
        />
      )}

      {selected && (
        <ExerciseDetail exercise={selected} level={level}
          inWorkout={plan.some((e) => e.id === selected.id)}
          onClose={() => setSelected(null)}
          onAdd={() => { addToWorkout(selected); setSelected(null); }} />
      )}
    </div>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mt-4">
      <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--dim)]">{label}</p>
      <div className="mt-1.5 flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Chip({ active, onClick, icon, children }: {
  active: boolean; onClick: () => void; icon?: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition-colors ${
        active ? "bg-[#1b1f3b] text-white" : "bg-[var(--surface)] text-[var(--text)]"
      }`}>
      {icon}{children}
    </button>
  );
}

function NavButton({ active, onClick, icon, label }: {
  active: boolean; onClick: () => void; icon: React.ReactNode; label: string;
}) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={`flex flex-col items-center gap-0.5 py-2.5 text-xs font-bold ${
        active ? "text-[var(--coral)]" : "text-[var(--dim)]"
      }`}>
      {icon}{label}
    </button>
  );
}

function DeleteButton({ onDelete }: { onDelete: () => void }) {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)}
        className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-bold text-[var(--dim)]">
        <Trash2 size={15} /> Apagar
      </button>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5">
      <button type="button" onClick={onDelete}
        className="rounded-full bg-[var(--coral)] px-4 py-2 text-sm font-extrabold text-white">
        Apagar mesmo
      </button>
      <button type="button" onClick={() => setConfirming(false)}
        className="rounded-full bg-[var(--surface-alt)] px-3 py-2 text-sm font-bold">
        Voltar
      </button>
    </span>
  );
}

function ExerciseDetail({ exercise, level, inWorkout, onClose, onAdd }: {
  exercise: Exercise; level: Level; inWorkout: boolean;
  onClose: () => void; onAdd: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-[#1b1f3b]/60 sm:items-center" role="dialog" aria-modal="true" aria-label={exercise.name}>
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-[var(--surface)] pb-safe sm:rounded-3xl">
        <div className="relative h-56" style={panelStyle(exercise.focus)}>
          <PoseDiagram exercise={exercise} large />
          <button type="button" onClick={onClose} aria-label="Fechar"
            className="absolute right-3 top-3 rounded-full bg-[#1b1f3b] p-2 text-white">
            <X size={18} />
          </button>
          <span className="absolute left-3 top-3 rounded-full bg-[#1b1f3b] px-3 py-1 text-xs font-bold text-white">
            {PLACE_LABEL[exercise.place]}
          </span>
        </div>
        <div className="p-5">
          <h2 className="font-display text-2xl font-extrabold leading-tight">{exercise.name}</h2>
          <p className="mt-1 font-semibold text-[var(--coral)]">
            {setsFor(level)} séries × {doseFor(exercise, level)} · descanso de {restFor(level)}s
          </p>
          <p className="mt-1 text-sm text-[var(--dim)]">
            Trabalha: {exercise.muscles} · Você precisa de: {exercise.equipment}
          </p>

          <h3 className="font-display mt-5 text-base font-bold">Como fazer</h3>
          <ol className="mt-2 flex flex-col gap-2">
            {exercise.steps.map((step, i) => (
              <li key={i} className="flex gap-3 text-sm leading-relaxed">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--surface-alt)] text-xs font-extrabold">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>

          <div className="mt-5 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
            <p className="rounded-xl bg-[var(--surface-alt)] p-3">
              <strong className="block">Mais fácil</strong>{exercise.easier}
            </p>
            <p className="rounded-xl bg-[var(--surface-alt)] p-3">
              <strong className="block">Mais difícil</strong>{exercise.harder}
            </p>
          </div>
          <p className="mt-3 rounded-xl border-2 border-dashed border-[var(--yellow)] p-3 text-sm">
            <strong>Dica de postura:</strong> {exercise.tip}
          </p>

          {!inWorkout && (
            <button type="button" onClick={onAdd}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--coral)] px-6 py-3.5 font-display text-base font-extrabold text-white">
              <Plus size={20} /> Adicionar ao treino de hoje
            </button>
          )}
          {inWorkout && (
            <p className="mt-5 text-center text-sm font-bold text-[var(--teal)]">
              Já está no treino de hoje.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/** Modo guiado: um exercício por tela, desenho grande, séries e descanso. */
function GuidedMode({ exercise, index, total, level, sets, doneCount, restPrompt, timer,
  onToggleSet, onRest, onPrev, onNext, onFinish, onClose }: {
  exercise: Exercise; index: number; total: number; level: Level; sets: number;
  doneCount: number; restPrompt: number | null;
  timer: { total: number; left: number; running: boolean } | null;
  onToggleSet: (i: number) => void; onRest: (seconds: number) => void;
  onPrev: () => void; onNext: () => void; onFinish: () => void; onClose: () => void;
}) {
  const isLast = index === total - 1;
  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-[var(--bg)]" role="dialog" aria-modal="true"
      aria-label={`Treino guiado: ${exercise.name}`}>
      <div className="mx-auto flex min-h-full w-full max-w-lg flex-col px-4 pb-safe pt-4">
        <div className="flex items-center justify-between">
          <p className="text-sm font-extrabold text-[var(--dim)]">
            Exercício {index + 1} de {total}
          </p>
          <button type="button" onClick={onClose} aria-label="Sair do treino guiado"
            className="rounded-full bg-[var(--surface)] p-2">
            <X size={20} />
          </button>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--surface-alt)]">
          <div className="h-full rounded-full bg-[var(--teal)] transition-all"
            style={{ width: `${((index + 1) / total) * 100}%` }} />
        </div>

        <div className="mt-4 h-64 overflow-hidden rounded-[var(--radius)] sm:h-80" style={panelStyle(exercise.focus)}>
          <PoseDiagram exercise={exercise} large />
        </div>
        <h2 className="font-display mt-4 text-2xl font-extrabold leading-tight">{exercise.name}</h2>
        <p className="mt-1 font-semibold text-[var(--coral)]">
          {sets} séries × {doseFor(exercise, level)} · {exercise.muscles}
        </p>
        <ol className="mt-3 flex flex-col gap-1.5 text-sm leading-relaxed text-[var(--dim)]">
          {exercise.steps.map((step, i) => (
            <li key={i}><strong className="text-[var(--text)]">{i + 1}.</strong> {step}</li>
          ))}
        </ol>

        <div className="mt-5 flex items-center justify-center gap-3">
          {Array.from({ length: sets }, (_, i) => (
            <button key={i} type="button" onClick={() => onToggleSet(i)}
              aria-label={`Guiado: ${exercise.name}, série ${i + 1}${i < doneCount ? " feita" : ""}`}
              aria-pressed={i < doneCount}
              className={`flex h-14 w-14 items-center justify-center rounded-full border-2 font-display text-lg font-extrabold ${
                i < doneCount
                  ? "border-[var(--teal)] bg-[var(--teal)] text-white"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"
              }`}>
              {i < doneCount ? <Check size={24} /> : i + 1}
            </button>
          ))}
        </div>
        <p className="mt-2 text-center text-xs text-[var(--dim)]">Toque para marcar cada série feita</p>

        {timer && timer.left > 0 && (
          <p className="font-display mt-4 text-center text-4xl font-extrabold tabular-nums" role="timer"
            aria-label={`Descanso: ${timer.left} segundos restantes`}>
            {Math.floor(timer.left / 60)}:{String(timer.left % 60).padStart(2, "0")}
          </p>
        )}
        {restPrompt !== null && !timer && (
          <button type="button" onClick={() => onRest(restPrompt)}
            className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full bg-[#1b1f3b] px-5 py-2.5 font-extrabold text-white">
            <Timer size={18} /> Descansar {restPrompt}s
          </button>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-6">
          <button type="button" onClick={onPrev} disabled={index === 0}
            className="inline-flex items-center gap-1 rounded-full bg-[var(--surface)] px-4 py-3 font-bold disabled:opacity-40">
            <ChevronLeft size={18} /> Anterior
          </button>
          {isLast ? (
            <button type="button" onClick={onFinish}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--coral)] px-6 py-3 font-display font-extrabold text-white">
              <Check size={20} /> Concluir treino
            </button>
          ) : (
            <button type="button" onClick={onNext}
              className="inline-flex items-center gap-1 rounded-full bg-[var(--coral)] px-6 py-3 font-display font-extrabold text-white">
              Próximo <ChevronRight size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/** Prévia do treino de outro dia da semana (só olhar, sem alterar o de hoje). */
function DayPreview({ day, exercises, level, doneDay, onClose }: {
  day: Date; exercises: Exercise[]; level: Level; doneDay: boolean; onClose: () => void;
}) {
  const isToday = dateKeyOf(day) === todayKey();
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-[#1b1f3b]/60 sm:items-center"
      role="dialog" aria-modal="true" aria-label="Prévia do treino do dia">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-[var(--surface)] p-5 pb-safe sm:rounded-3xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-extrabold capitalize">
              {day.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}
            </h2>
            <p className="text-sm text-[var(--dim)]">
              Tema: {DAY_THEME[day.getDay()]?.name ?? "Corpo todo"}
              {isToday ? " · é o treino de hoje" : doneDay ? " · concluído" : " · prévia, muda se trocar local/nível/foco"}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Fechar prévia"
            className="shrink-0 rounded-full bg-[var(--surface-alt)] p-2">
            <X size={18} />
          </button>
        </div>
        <ul className="mt-4 flex flex-col gap-2">
          {exercises.map((exercise, i) => (
            <li key={exercise.id} className="flex items-center gap-3">
              <span className="h-14 w-20 shrink-0 overflow-hidden rounded-xl" style={panelStyle(exercise.focus)}>
                <PoseDiagram exercise={exercise} />
              </span>
              <span className="min-w-0">
                <span className="block font-display font-bold leading-snug">{i + 1}. {exercise.name}</span>
                <span className="block text-sm text-[var(--dim)]">
                  {setsFor(level)} séries × {doseFor(exercise, level)} · {PLACE_LABEL[exercise.place]}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
