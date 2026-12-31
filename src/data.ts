export type Location = "tudo" | "casa" | "academia";
export type Level = "iniciante" | "intermediario" | "avancado";
export type Focus = "corpo" | "bracos" | "pernas" | "abdomen" | "costas";
export type Place = "casa" | "academia" | "ambos";

export interface Exercise {
  id: string;
  name: string;
  place: Place;
  focus: Exclude<Focus, "corpo">;
  /** 1 iniciante, 2 intermediário, 3 avançado */
  difficulty: 1 | 2 | 3;
  equipment: string;
  muscles: string;
  pose: PoseKind;
  anim: "bob" | "squat" | "push" | "swing" | "hold" | "climb" | "lift";
  /** repetições/tempo por nível: [iniciante, intermediário, avançado] */
  dose: [string, string, string];
  steps: string[];
  easier: string;
  harder: string;
  tip: string;
}

export type PoseKind =
  | "wallpush" | "kneepush" | "pushup" | "dipchair" | "squat" | "lunge"
  | "bridge" | "calf" | "plank" | "crunch" | "legraise" | "climber"
  | "superman" | "birddog" | "deadbug" | "burpee" | "pullup" | "row"
  | "press" | "rdl" | "stepup" | "hipthrust" | "kneeraise" | "goblet"
  | "dips" | "backpackrow";

export const LOCATION_LABEL: Record<Location, string> = {
  tudo: "Tudo junto",
  casa: "Em casa",
  academia: "Academia do prédio",
};
export const LEVEL_LABEL: Record<Level, string> = {
  iniciante: "Iniciante",
  intermediario: "Intermediário",
  avancado: "Avançado",
};
export const FOCUS_LABEL: Record<Focus, string> = {
  corpo: "Corpo todo",
  bracos: "Braços e peito",
  pernas: "Pernas e glúteos",
  abdomen: "Abdômen e core",
  costas: "Costas e postura",
};
export const PLACE_LABEL: Record<Place, string> = {
  casa: "Casa",
  academia: "Academia",
  ambos: "Casa ou academia",
};

export function setsFor(level: Level): number {
  return level === "iniciante" ? 2 : level === "intermediario" ? 3 : 4;
}
export function doseFor(ex: Exercise, level: Level): string {
  const idx = level === "iniciante" ? 0 : level === "intermediario" ? 1 : 2;
  return ex.dose[idx] ?? ex.dose[0];
}
export function restFor(level: Level): number {
  return level === "iniciante" ? 60 : level === "intermediario" ? 45 : 40;
}

export const EXERCISES: Exercise[] = [
  // ---------- CASA ----------
  {
    id: "flexao-parede", name: "Flexão na parede", place: "ambos", focus: "bracos", difficulty: 1,
    equipment: "Parede", muscles: "Peito, ombros e tríceps", pose: "wallpush", anim: "push",
    dose: ["10–12 reps", "15 reps", "20 reps lentas"],
    steps: ["Fique de frente para a parede, a um passo de distância, mãos na altura do peito.", "Dobre os cotovelos e aproxime o peito da parede, corpo reto como uma tábua.", "Empurre a parede até esticar os braços."],
    easier: "Chegue mais perto da parede.", harder: "Afaste os pés ou passe para a flexão com joelhos no chão.",
    tip: "Não deixe o quadril cair: aperte o abdômen o tempo todo.",
  },
  {
    id: "flexao-joelhos", name: "Flexão com joelhos no chão", place: "ambos", focus: "bracos", difficulty: 1,
    equipment: "Tapete", muscles: "Peito, ombros e tríceps", pose: "kneepush", anim: "bob",
    dose: ["6–8 reps", "10–12 reps", "15 reps"],
    steps: ["Joelhos no tapete, mãos um pouco além dos ombros.", "Desça o peito em direção ao chão mantendo o corpo reto dos joelhos à cabeça.", "Empurre o chão e volte."],
    easier: "Desça só metade do caminho.", harder: "Tire os joelhos do chão (flexão completa).",
    tip: "Cotovelos a uns 45° do corpo, não abertos como asa.",
  },
  {
    id: "flexao-completa", name: "Flexão completa", place: "ambos", focus: "bracos", difficulty: 2,
    equipment: "Tapete", muscles: "Peito, ombros, tríceps e core", pose: "pushup", anim: "bob",
    dose: ["4–6 reps", "8–12 reps", "15–20 reps"],
    steps: ["Prancha alta: mãos sob os ombros, corpo reto da cabeça aos calcanhares.", "Desça até o peito quase tocar o chão.", "Empurre com força até esticar os braços."],
    easier: "Apoie as mãos num sofá ou banco.", harder: "Pés elevados no sofá ou pausa de 2 segundos embaixo.",
    tip: "Se o quadril cair, volte para a versão com joelhos.",
  },
  {
    id: "triceps-cadeira", name: "Tríceps na cadeira", place: "ambos", focus: "bracos", difficulty: 1,
    equipment: "Cadeira firme ou banco", muscles: "Tríceps e ombros", pose: "dipchair", anim: "bob",
    dose: ["8–10 reps", "12 reps", "15 reps"],
    steps: ["Sente na beirada da cadeira, mãos ao lado do quadril, dedos para frente.", "Deslize o corpo para fora e desça dobrando os cotovelos.", "Empurre a cadeira e suba sem sentar."],
    easier: "Joelhos dobrados e pés perto do corpo.", harder: "Pernas esticadas à frente.",
    tip: "Costas raspando a cadeira; desça só até onde o ombro fica confortável.",
  },
  {
    id: "agachamento", name: "Agachamento livre", place: "ambos", focus: "pernas", difficulty: 1,
    equipment: "Nenhum", muscles: "Coxas e glúteos", pose: "squat", anim: "squat",
    dose: ["10–12 reps", "15 reps", "20 reps"],
    steps: ["Pés na largura dos ombros, pontas levemente para fora.", "Sente para trás e para baixo, como numa cadeira invisível, joelhos acompanhando os pés.", "Empurre o chão e fique de pé apertando os glúteos."],
    easier: "Agache até tocar uma cadeira atrás de você.", harder: "Pausa de 3 segundos embaixo ou agachamento com salto.",
    tip: "Peso nos calcanhares; peito aberto, olhar para frente.",
  },
  {
    id: "afundo", name: "Afundo alternado", place: "ambos", focus: "pernas", difficulty: 2,
    equipment: "Nenhum (parede de apoio se precisar)", muscles: "Coxas, glúteos e equilíbrio", pose: "lunge", anim: "squat",
    dose: ["6 por perna", "8 por perna", "12 por perna"],
    steps: ["Dê um passo à frente e desça até os dois joelhos dobrarem a 90°.", "O joelho de trás quase toca o chão; tronco ereto.", "Empurre com a perna da frente e volte; alterne os lados."],
    easier: "Segure numa parede ou cadeira.", harder: "Afundo andando ou segurando halteres/mochila.",
    tip: "Passo nem curto nem longo demais: canela da frente quase vertical.",
  },
  {
    id: "ponte-gluteo", name: "Ponte de glúteo", place: "ambos", focus: "pernas", difficulty: 1,
    equipment: "Tapete", muscles: "Glúteos e posterior de coxa", pose: "bridge", anim: "lift",
    dose: ["12 reps", "15 reps", "20 reps com pausa"],
    steps: ["Deitada de costas, joelhos dobrados, pés no chão perto do quadril.", "Empurre os calcanhares e levante o quadril até alinhar joelhos, quadril e ombros.", "Aperte os glúteos 1 segundo e desça devagar."],
    easier: "Suba menos, só até onde não força a lombar.", harder: "Uma perna só, ou costas apoiadas no sofá/banco.",
    tip: "Não arqueie a lombar no topo: o movimento vem do glúteo.",
  },
  {
    id: "panturrilha", name: "Elevação de panturrilha", place: "ambos", focus: "pernas", difficulty: 1,
    equipment: "Parede ou cadeira de apoio", muscles: "Panturrilhas", pose: "calf", anim: "lift",
    dose: ["15 reps", "20 reps", "25 reps lentas"],
    steps: ["De pé, segurando levemente num apoio.", "Suba na ponta dos pés o mais alto que conseguir.", "Desça devagar até o calcanhar quase tocar o chão."],
    easier: "Com os dois pés e apoio firme.", harder: "Uma perna de cada vez, na beirada de um degrau.",
    tip: "Pausa de 1 segundo no topo faz toda a diferença.",
  },
  {
    id: "prancha", name: "Prancha", place: "ambos", focus: "abdomen", difficulty: 1,
    equipment: "Tapete", muscles: "Core inteiro", pose: "plank", anim: "hold",
    dose: ["20–30 seg", "40 seg", "60 seg"],
    steps: ["Antebraços no chão, cotovelos sob os ombros.", "Corpo reto da cabeça aos calcanhares, glúteos e abdômen apertados.", "Respire sem deixar o quadril cair nem subir."],
    easier: "Joelhos no chão.", harder: "Levante um braço ou uma perna de cada vez.",
    tip: "Melhor 20 segundos perfeitos que 1 minuto com o quadril caído.",
  },
  {
    id: "abdominal", name: "Abdominal curto (crunch)", place: "ambos", focus: "abdomen", difficulty: 1,
    equipment: "Tapete", muscles: "Abdômen", pose: "crunch", anim: "lift",
    dose: ["10–12 reps", "15 reps", "20 reps"],
    steps: ["Deitada, joelhos dobrados, mãos atrás da cabeça sem puxar o pescoço.", "Levante só ombros e parte alta das costas, soltando o ar.", "Desça devagar, sem relaxar totalmente."],
    easier: "Braços cruzados no peito.", harder: "Pernas elevadas a 90°.",
    tip: "Olhe para o teto e imagine encurtar a distância entre costelas e quadril.",
  },
  {
    id: "elevacao-pernas", name: "Elevação de pernas deitada", place: "ambos", focus: "abdomen", difficulty: 2,
    equipment: "Tapete", muscles: "Abdômen inferior", pose: "legraise", anim: "swing",
    dose: ["8 reps", "10–12 reps", "15 reps lentas"],
    steps: ["Deitada, mãos sob o quadril, pernas esticadas.", "Levante as pernas até 90° sem tirar a lombar do chão.", "Desça devagar até quase tocar o chão."],
    easier: "Joelhos dobrados.", harder: "Desça em 4 segundos contados.",
    tip: "Se a lombar descolar do chão, reduza a amplitude.",
  },
  {
    id: "mountain-climber", name: "Mountain climber", place: "ambos", focus: "abdomen", difficulty: 2,
    equipment: "Tapete", muscles: "Core, ombros e condicionamento", pose: "climber", anim: "climb",
    dose: ["20 seg", "30 seg", "45 seg"],
    steps: ["Prancha alta, mãos sob os ombros.", "Traga um joelho ao peito e troque rápido, como correndo no lugar.", "Quadril baixo e estável, sem balançar."],
    easier: "Devagar, um joelho de cada vez.", harder: "Ritmo máximo mantendo a postura.",
    tip: "Ombros sempre sobre as mãos.",
  },
  {
    id: "dead-bug", name: "Dead bug", place: "ambos", focus: "abdomen", difficulty: 1,
    equipment: "Tapete", muscles: "Core profundo e lombar", pose: "deadbug", anim: "swing",
    dose: ["6 por lado", "8 por lado", "10 por lado lentos"],
    steps: ["Deitada, braços para o teto e joelhos a 90°.", "Estique braço direito e perna esquerda sem tirar a lombar do chão.", "Volte e troque os lados, bem devagar."],
    easier: "Mova só as pernas.", harder: "Segure uma garrafa de água nas mãos.",
    tip: "Expire ao esticar; a lombar fica colada no tapete.",
  },
  {
    id: "superman", name: "Superman", place: "ambos", focus: "costas", difficulty: 1,
    equipment: "Tapete", muscles: "Costas, glúteos e lombar", pose: "superman", anim: "lift",
    dose: ["8 reps", "12 reps", "15 reps com pausa"],
    steps: ["Deitada de barriga para baixo, braços esticados à frente.", "Levante braços, peito e pernas ao mesmo tempo.", "Segure 1 segundo e desça devagar."],
    easier: "Levante só braços, depois só pernas.", harder: "Pausa de 3 segundos no topo.",
    tip: "Olhar para o chão para não forçar o pescoço.",
  },
  {
    id: "bird-dog", name: "Bird dog", place: "ambos", focus: "costas", difficulty: 1,
    equipment: "Tapete", muscles: "Costas, glúteos e equilíbrio", pose: "birddog", anim: "swing",
    dose: ["6 por lado", "8 por lado", "10 por lado com pausa"],
    steps: ["Quatro apoios: mãos sob ombros, joelhos sob quadril.", "Estique braço direito à frente e perna esquerda atrás, na altura do corpo.", "Volte sem balançar o quadril e troque."],
    easier: "Estique só a perna.", harder: "Toque cotovelo no joelho embaixo do corpo entre repetições.",
    tip: "Imagine um copo de água nas costas: nada pode derramar.",
  },
  {
    id: "remada-mochila", name: "Remada com mochila", place: "casa", focus: "costas", difficulty: 2,
    equipment: "Mochila com livros ou garrafas", muscles: "Costas e bíceps", pose: "backpackrow", anim: "push",
    dose: ["8–10 reps", "12 reps", "15 reps"],
    steps: ["Segure a mochila com as duas mãos, incline o tronco a 45° com costas retas.", "Puxe a mochila até a barriga, cotovelos raspando o corpo.", "Desça devagar até esticar os braços."],
    easier: "Mochila mais leve e tronco mais ereto.", harder: "Mais peso ou pausa de 2 segundos junto à barriga.",
    tip: "Aperte as escápulas no topo, como segurar um lápis entre elas.",
  },
  {
    id: "burpee-adaptado", name: "Burpee adaptado (sem salto)", place: "ambos", focus: "bracos", difficulty: 3,
    equipment: "Tapete", muscles: "Corpo todo e condicionamento", pose: "burpee", anim: "climb",
    dose: ["6 reps", "8 reps", "12 reps"],
    steps: ["Agache, mãos no chão e ande com os pés para trás até a prancha.", "Faça uma flexão (ou só toque o peito no chão).", "Volte os pés, levante e fique de pé. Sem salto, no seu ritmo."],
    easier: "Sem a flexão, só prancha.", harder: "Com salto no final.",
    tip: "Ritmo constante vale mais que velocidade com postura quebrada.",
  },
  // ---------- ACADEMIA DO PRÉDIO ----------
  {
    id: "barra-assistida", name: "Barra fixa assistida", place: "academia", focus: "costas", difficulty: 2,
    equipment: "Barra fixa + elástico ou apoio nos pés", muscles: "Costas, bíceps e antebraço", pose: "pullup", anim: "lift",
    dose: ["4–6 reps", "6–8 reps", "8–10 reps"],
    steps: ["Segure a barra com as palmas para frente, mãos além dos ombros.", "Com ajuda do elástico ou dos pés num banco, puxe até o queixo passar da barra.", "Desça devagar até esticar os braços."],
    easier: "Só pendurar na barra por 15–20 segundos.", harder: "Menos ajuda do elástico, até barra livre.",
    tip: "Comece o movimento apertando as costas, não só dobrando o braço.",
  },
  {
    id: "remada-halter", name: "Remada unilateral com halter", place: "academia", focus: "costas", difficulty: 1,
    equipment: "Halter + banco", muscles: "Costas e bíceps", pose: "row", anim: "push",
    dose: ["8 por lado", "10 por lado", "12 por lado"],
    steps: ["Joelho e mão do mesmo lado no banco, costas retas e paralelas ao chão.", "Puxe o halter até a lateral da barriga.", "Desça devagar até esticar o braço; termine um lado e troque."],
    easier: "Halter leve.", harder: "Pausa de 2 segundos no topo.",
    tip: "Não gire o tronco: só o braço se move.",
  },
  {
    id: "desenvolvimento-halter", name: "Desenvolvimento com halteres", place: "academia", focus: "bracos", difficulty: 1,
    equipment: "Par de halteres", muscles: "Ombros e tríceps", pose: "press", anim: "lift",
    dose: ["8–10 reps", "12 reps", "15 reps"],
    steps: ["De pé ou sentada, halteres na altura das orelhas, abdômen firme.", "Empurre para cima até quase encostar os halteres sobre a cabeça.", "Desça devagar até a altura das orelhas."],
    easier: "Sentada com encosto e halteres leves.", harder: "Um braço de cada vez.",
    tip: "Não arqueie a lombar: aperte glúteos e abdômen.",
  },
  {
    id: "paralelas-assistida", name: "Paralelas assistida (dips)", place: "academia", focus: "bracos", difficulty: 3,
    equipment: "Barras paralelas + elástico ou apoio", muscles: "Peito, tríceps e ombros", pose: "dips", anim: "bob",
    dose: ["4–6 reps", "6–8 reps", "10 reps"],
    steps: ["Segure as barras paralelas e suba com ajuda do elástico ou dos pés.", "Desça dobrando os cotovelos até onde o ombro fica confortável.", "Empurre as barras e suba."],
    easier: "Tríceps no banco com pés no chão.", harder: "Sem ajuda.",
    tip: "Tronco levemente inclinado trabalha mais o peito; ereto, o tríceps.",
  },
  {
    id: "agachamento-halter", name: "Agachamento goblet com halter", place: "academia", focus: "pernas", difficulty: 2,
    equipment: "Um halter ou kettlebell", muscles: "Coxas, glúteos e core", pose: "goblet", anim: "squat",
    dose: ["8 reps", "10–12 reps", "15 reps"],
    steps: ["Segure o halter junto ao peito com as duas mãos.", "Agache entre os calcanhares, cotovelos por dentro dos joelhos.", "Empurre o chão e suba."],
    easier: "Halter leve ou agachamento livre.", harder: "Halter mais pesado ou pausa embaixo.",
    tip: "O peso no peito ajuda a manter o tronco ereto.",
  },
  {
    id: "terra-romeno", name: "Levantamento terra romeno com halteres", place: "academia", focus: "pernas", difficulty: 2,
    equipment: "Par de halteres", muscles: "Posterior de coxa e glúteos", pose: "rdl", anim: "swing",
    dose: ["8 reps", "10–12 reps", "15 reps"],
    steps: ["Halteres à frente das coxas, joelhos levemente dobrados.", "Empurre o quadril para trás descendo os halteres raspando as pernas, costas retas.", "Aperte os glúteos e volte a ficar de pé."],
    easier: "Amplitude menor, até os joelhos.", harder: "Uma perna de cada vez.",
    tip: "É dobrar o quadril, não curvar as costas. Sinta alongar atrás da coxa.",
  },
  {
    id: "subida-banco", name: "Subida no banco (step up)", place: "academia", focus: "pernas", difficulty: 2,
    equipment: "Banco ou degrau firme", muscles: "Coxas, glúteos e equilíbrio", pose: "stepup", anim: "lift",
    dose: ["6 por perna", "8 por perna", "12 por perna"],
    steps: ["Um pé inteiro sobre o banco.", "Empurre com essa perna e suba sem impulsionar com a de baixo.", "Desça devagar e repita; troque a perna."],
    easier: "Degrau mais baixo.", harder: "Segurando halteres.",
    tip: "Joelho alinhado com o pé, sem cair para dentro.",
  },
  {
    id: "hip-thrust", name: "Elevação de quadril no banco", place: "academia", focus: "pernas", difficulty: 2,
    equipment: "Banco + halter opcional", muscles: "Glúteos", pose: "hipthrust", anim: "lift",
    dose: ["10 reps", "12 reps", "15 reps com pausa"],
    steps: ["Parte alta das costas apoiada no banco, pés no chão.", "Desça o quadril e suba empurrando os calcanhares até alinhar tronco e coxas.", "Aperte os glúteos 1 segundo no topo."],
    easier: "Ponte de glúteo no chão.", harder: "Halter sobre o quadril.",
    tip: "Queixo levemente para baixo e costelas fechadas no topo.",
  },
  {
    id: "joelhos-barra", name: "Elevação de joelhos na barra", place: "academia", focus: "abdomen", difficulty: 3,
    equipment: "Barra fixa", muscles: "Abdômen e pegada", pose: "kneeraise", anim: "swing",
    dose: ["6 reps", "8–10 reps", "12 reps"],
    steps: ["Pendure-se na barra com braços esticados.", "Levante os joelhos até a altura do quadril sem balançar.", "Desça devagar até esticar as pernas."],
    easier: "Joelhos dobrados e amplitude menor, ou no espaldar com apoio nas costas.", harder: "Pernas esticadas (elevação completa).",
    tip: "Enrole o quadril no topo, como mostrar o cós da calça para a barra.",
  },
];

export function exerciseById(id: string): Exercise | undefined {
  return EXERCISES.find((e) => e.id === id);
}

function matchesLocation(ex: Exercise, location: Location): boolean {
  if (location === "tudo") return true;
  return ex.place === "ambos" || ex.place === location;
}

/** Tema de cada dia da semana (0=domingo): o treino gira sozinho, um diferente por dia. */
export const DAY_THEME: { name: string; emphasis: Exclude<Focus, "corpo"> }[] = [
  { name: "Corpo todo leve", emphasis: "abdomen" },
  { name: "Pernas e glúteos", emphasis: "pernas" },
  { name: "Braços e peito", emphasis: "bracos" },
  { name: "Abdômen e core", emphasis: "abdomen" },
  { name: "Costas e postura", emphasis: "costas" },
  { name: "Pernas fortes", emphasis: "pernas" },
  { name: "Força total", emphasis: "bracos" },
];

/**
 * Monta o treino: prioriza o foco, respeita local e nível, com variedade.
 * `avoidIds` penaliza os exercícios do dia anterior (rotação diária) e
 * `emphasis` dá peso extra ao tema do dia quando o foco é corpo todo.
 */
export function buildWorkout(
  location: Location,
  level: Level,
  focus: Focus,
  seed: number,
  count = 6,
  avoidIds: string[] = [],
  emphasis?: Exclude<Focus, "corpo">,
): Exercise[] {
  const maxDiff = level === "iniciante" ? 1 : level === "intermediario" ? 2 : 3;
  const pool = EXERCISES.filter((e) => matchesLocation(e, location));
  // embaralhamento determinístico a partir da semente (botão "trocar")
  const shuffled = [...pool].sort((a, b) => hash(a.id, seed) - hash(b.id, seed));
  const score = (e: Exercise): number => {
    let s = 0;
    if (focus === "corpo") s += 2;
    else if (e.focus === focus) s += 10;
    if (emphasis && e.focus === emphasis) s += 4;
    if (avoidIds.includes(e.id)) s -= 12;
    if (e.difficulty <= maxDiff) s += 6;
    else if (e.difficulty === maxDiff + 1) s += 1;
    else s -= 8;
    return s;
  };
  const ranked = shuffled.sort((a, b) => score(b) - score(a));
  const picked: Exercise[] = [];
  if (focus === "corpo") {
    // um de cada foco primeiro (começando pelo tema do dia), depois completa
    const order = ["pernas", "bracos", "costas", "abdomen"] as const;
    const rotated = emphasis
      ? [emphasis, ...order.filter((f) => f !== emphasis)]
      : [...order];
    for (const f of rotated) {
      const candidate = ranked.find((e) => e.focus === f && !picked.includes(e));
      if (candidate) picked.push(candidate);
    }
  }
  for (const e of ranked) {
    if (picked.length >= count) break;
    if (!picked.includes(e)) picked.push(e);
  }
  return picked.slice(0, count);
}

function hash(text: string, seed: number): number {
  let h = seed * 2654435761;
  for (let i = 0; i < text.length; i++) {
    h = (h ^ text.charCodeAt(i)) * 16777619;
    h >>>= 0;
  }
  return h;
}
