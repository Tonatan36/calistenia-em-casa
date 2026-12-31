import type { Exercise, PoseKind } from "./data";

type Pt = [number, number];
interface Skeleton {
  head: Pt;
  shoulder: Pt;
  hip: Pt;
  arm: [Pt, Pt];
  arm2?: [Pt, Pt];
  leg: [Pt, Pt];
  leg2?: [Pt, Pt];
  prop?: "wall" | "chair" | "bar" | "parallel" | "bench" | "benchHigh" | "mat" | "step";
}

const POSES: Record<PoseKind, Skeleton> = {
  wallpush: { head: [128, 34], shoulder: [118, 48], hip: [92, 78], arm: [[140, 52], [162, 50]], leg: [[82, 100], [76, 122]], leg2: [[96, 100], [92, 122]], prop: "wall" },
  kneepush: { head: [150, 66], shoulder: [136, 74], hip: [92, 86], arm: [[132, 98], [138, 120]], leg: [[76, 104], [52, 118]], leg2: [[84, 108], [62, 120]], prop: "mat" },
  pushup: { head: [158, 58], shoulder: [144, 66], hip: [98, 78], arm: [[140, 92], [146, 120]], leg: [[72, 98], [40, 118]], leg2: [[78, 104], [50, 120]], prop: "mat" },
  dipchair: { head: [104, 36], shoulder: [102, 52], hip: [96, 82], arm: [[84, 66], [76, 84]], leg: [[118, 92], [126, 120]], leg2: [[104, 96], [108, 120]], prop: "chair" },
  squat: { head: [112, 30], shoulder: [106, 46], hip: [84, 76], arm: [[124, 58], [140, 50]], arm2: [[120, 64], [136, 58]], leg: [[106, 88], [104, 120]], leg2: [[92, 90], [86, 120]] },
  lunge: { head: [104, 26], shoulder: [102, 42], hip: [100, 72], arm: [[88, 58], [80, 76]], arm2: [[114, 58], [120, 76]], leg: [[126, 84], [128, 120]], leg2: [[78, 92], [58, 118]] },
  bridge: { head: [46, 108], shoulder: [62, 106], hip: [104, 84], arm: [[66, 116], [84, 118]], leg: [[126, 96], [132, 120]], leg2: [[118, 100], [122, 120]], prop: "mat" },
  calf: { head: [100, 24], shoulder: [100, 40], hip: [100, 70], arm: [[86, 54], [92, 70]], arm2: [[114, 54], [108, 70]], leg: [[96, 96], [94, 116]], leg2: [[106, 96], [108, 116]] },
  plank: { head: [152, 70], shoulder: [138, 76], hip: [94, 84], arm: [[128, 100], [148, 118]], leg: [[68, 100], [38, 118]], leg2: [[74, 104], [48, 120]], prop: "mat" },
  crunch: { head: [58, 84], shoulder: [74, 92], hip: [106, 106], arm: [[62, 74], [50, 84]], leg: [[126, 84], [140, 118]], leg2: [[116, 90], [128, 118]], prop: "mat" },
  legraise: { head: [42, 108], shoulder: [58, 108], hip: [92, 108], arm: [[66, 118], [84, 118]], leg: [[104, 78], [112, 44]], leg2: [[96, 82], [100, 48]], prop: "mat" },
  climber: { head: [156, 56], shoulder: [142, 64], hip: [98, 74], arm: [[138, 90], [144, 120]], leg: [[118, 96], [108, 118]], leg2: [[70, 96], [40, 118]], prop: "mat" },
  superman: { head: [158, 82], shoulder: [142, 88], hip: [98, 92], arm: [[164, 76], [184, 68]], leg: [[70, 84], [42, 76]], leg2: [[74, 94], [48, 90]], prop: "mat" },
  birddog: { head: [148, 62], shoulder: [134, 68], hip: [92, 70], arm: [[156, 58], [178, 54]], arm2: [[128, 92], [130, 120]], leg: [[66, 66], [40, 62]], leg2: [[88, 94], [86, 120]], prop: "mat" },
  deadbug: { head: [44, 106], shoulder: [60, 106], hip: [94, 106], arm: [[56, 82], [50, 58]], arm2: [[70, 96], [92, 92]], leg: [[112, 84], [138, 96]], leg2: [[104, 82], [104, 58]], prop: "mat" },
  burpee: { head: [132, 52], shoulder: [120, 60], hip: [86, 66], arm: [[122, 88], [128, 120]], leg: [[66, 88], [44, 116]], leg2: [[80, 92], [66, 120]], prop: "mat" },
  pullup: { head: [100, 44], shoulder: [100, 58], hip: [100, 88], arm: [[86, 34], [82, 16]], arm2: [[114, 34], [118, 16]], leg: [[94, 108], [92, 128]], leg2: [[106, 108], [108, 128]], prop: "bar" },
  row: { head: [146, 52], shoulder: [132, 58], hip: [94, 62], arm: [[124, 84], [112, 104]], arm2: [[140, 80], [146, 100]], leg: [[84, 88], [76, 120]], leg2: [[112, 84], [128, 100]], prop: "bench" },
  press: { head: [100, 34], shoulder: [100, 50], hip: [100, 78], arm: [[80, 36], [74, 16]], arm2: [[120, 36], [126, 16]], leg: [[94, 100], [92, 122]], leg2: [[106, 100], [108, 122]] },
  rdl: { head: [148, 48], shoulder: [134, 54], hip: [98, 66], arm: [[130, 80], [126, 104]], arm2: [[140, 78], [138, 102]], leg: [[92, 92], [90, 122]], leg2: [[104, 92], [106, 122]] },
  stepup: { head: [92, 24], shoulder: [92, 40], hip: [92, 68], arm: [[76, 54], [68, 72]], arm2: [[108, 54], [116, 72]], leg: [[112, 78], [122, 96]], leg2: [[88, 94], [86, 122]], prop: "step" },
  hipthrust: { head: [52, 62], shoulder: [66, 70], hip: [104, 78], arm: [[60, 88], [72, 100]], leg: [[128, 86], [136, 120]], leg2: [[118, 90], [124, 120]], prop: "benchHigh" },
  kneeraise: { head: [100, 42], shoulder: [100, 56], hip: [100, 84], arm: [[86, 32], [82, 16]], arm2: [[114, 32], [118, 16]], leg: [[120, 92], [118, 114]], leg2: [[108, 96], [104, 116]], prop: "bar" },
  goblet: { head: [110, 28], shoulder: [104, 44], hip: [82, 74], arm: [[118, 54], [116, 68]], arm2: [[112, 60], [110, 72]], leg: [[104, 86], [102, 120]], leg2: [[90, 88], [84, 120]] },
  dips: { head: [100, 30], shoulder: [100, 46], hip: [100, 76], arm: [[82, 58], [78, 82]], arm2: [[118, 58], [122, 82]], leg: [[94, 98], [90, 122]], leg2: [[106, 98], [110, 122]], prop: "parallel" },
  backpackrow: { head: [146, 50], shoulder: [132, 56], hip: [96, 64], arm: [[122, 78], [108, 94]], arm2: [[132, 80], [120, 96]], leg: [[90, 90], [88, 122]], leg2: [[104, 90], [108, 122]] },
};

/* Paleta da figura — combina com a ilustração do topo do app */
const SKIN = "#c17a4e";
const SKIN_FAR = "#a5663f";
const HAIR = "#2b2135";
const TOP = "var(--coral)";
const LEGGING = "var(--teal)";
const LEGGING_FAR = "#0b7372";
const SHOE = "#ffffff";

function seg(a: Pt, b: Pt, color: string, width: number, key: string, opacity = 1) {
  return (
    <line key={key} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]}
      stroke={color} strokeWidth={width} strokeLinecap="round" opacity={opacity} />
  );
}

function lerp(a: Pt, b: Pt, t: number): Pt {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function Leg({ hip, leg, far = false }: { hip: Pt; leg: [Pt, Pt]; far?: boolean }) {
  const [knee, ankle] = leg;
  const color = far ? LEGGING_FAR : LEGGING;
  const onGround = ankle[1] >= 112;
  return (
    <g opacity={far ? 0.75 : 1}>
      {seg(hip, knee, color, far ? 11.5 : 13, "thigh")}
      {seg(knee, ankle, color, far ? 9 : 10.5, "shin")}
      {/* faixa da legging no tornozelo */}
      {seg(lerp(knee, ankle, 0.82), ankle, TOP, far ? 9 : 10.5, "cuff")}
      {/* tênis */}
      {onGround
        ? seg([ankle[0] - 2, ankle[1] + 2], [ankle[0] + 10, ankle[1] + 2], SHOE, 6, "shoe")
        : <circle cx={ankle[0]} cy={ankle[1]} r={4.6} fill={SHOE} />}
    </g>
  );
}

function Arm({ shoulder, arm, far = false }: { shoulder: Pt; arm: [Pt, Pt]; far?: boolean }) {
  const [elbow, hand] = arm;
  const skin = far ? SKIN_FAR : SKIN;
  return (
    <g opacity={far ? 0.8 : 1}>
      {seg(shoulder, elbow, skin, far ? 8 : 9, "upper")}
      {/* manga do top */}
      {seg(shoulder, lerp(shoulder, elbow, 0.38), TOP, far ? 9 : 10.5, "sleeve")}
      {seg(elbow, hand, skin, far ? 7 : 8, "fore")}
      <circle cx={hand[0]} cy={hand[1]} r={4.4} fill={skin} />
    </g>
  );
}

function Head({ head, shoulder }: { head: Pt; shoulder: Pt }) {
  const [x, y] = head;
  return (
    <g>
      {seg(shoulder, [x - 1, y + 6], SKIN, 7.5, "neck")}
      {/* coque */}
      <circle cx={x - 9} cy={y - 9} r={5.6} fill={HAIR} />
      {/* cabelo */}
      <circle cx={x - 2} cy={y - 2.5} r={11.4} fill={HAIR} />
      {/* rosto */}
      <circle cx={x + 2.6} cy={y + 2} r={9.6} fill={SKIN} />
      {/* faixa na cabeça */}
      <path d={`M ${x - 9.5} ${y - 3} Q ${x} ${y - 13.5} ${x + 10} ${y - 4.5}`}
        fill="none" stroke="var(--yellow)" strokeWidth={3.4} strokeLinecap="round" />
      <circle cx={x + 6.4} cy={y + 0.6} r={1.5} fill="#1b1f3b" />
      <circle cx={x + 5.4} cy={y + 4.6} r={2.6} fill="var(--coral)" opacity={0.45} />
      <path d={`M ${x + 5.6} ${y + 5.4} Q ${x + 8.4} ${y + 7} ${x + 10.4} ${y + 4.8}`}
        fill="none" stroke="#7c4a2d" strokeWidth={1.6} strokeLinecap="round" />
    </g>
  );
}

/** Silhueta fantasma deslocada: mostra a outra fase do movimento. */
function Ghost({ s, anim }: { s: Skeleton; anim: Exercise["anim"] }) {
  const shift: Record<Exercise["anim"], Pt> = {
    bob: [0, 7], squat: [0, 8], push: [8, 0], swing: [5, -4],
    hold: [0, 0], climb: [-6, 4], lift: [0, -7],
  };
  const [dx, dy] = shift[anim];
  if (dx === 0 && dy === 0) return null;
  const ink = "var(--ink)";
  const limbs: React.ReactNode[] = [
    seg(s.shoulder, s.hip, ink, 15, "gt"),
    seg(s.hip, s.leg[0], ink, 12, "gl1"), seg(s.leg[0], s.leg[1], ink, 10, "gl2"),
    seg(s.shoulder, s.arm[0], ink, 9, "ga1"), seg(s.arm[0], s.arm[1], ink, 8, "ga2"),
  ];
  if (s.leg2) limbs.push(seg(s.hip, s.leg2[0], ink, 11, "gl3"), seg(s.leg2[0], s.leg2[1], ink, 9, "gl4"));
  if (s.arm2) limbs.push(seg(s.shoulder, s.arm2[0], ink, 8, "ga3"), seg(s.arm2[0], s.arm2[1], ink, 7, "ga4"));
  return (
    <g transform={`translate(${dx} ${dy})`} opacity={0.13} aria-hidden="true">
      {limbs}
      <circle cx={s.head[0]} cy={s.head[1]} r={11} fill={ink} />
    </g>
  );
}

function Dumbbell({ cx, cy, angle = 0, scale = 1 }: { cx: number; cy: number; angle?: number; scale?: number }) {
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${angle}) scale(${scale})`}>
      <rect x={-13} y={-2.4} width={26} height={4.8} rx={2.4} fill="#3a3f66" />
      <rect x={-16} y={-8} width={6.5} height={16} rx={2.6} fill="var(--ink)" />
      <rect x={9.5} y={-8} width={6.5} height={16} rx={2.6} fill="var(--ink)" />
      <rect x={-16} y={-8} width={6.5} height={4.4} rx={2.2} fill="var(--coral)" />
      <rect x={9.5} y={-8} width={6.5} height={4.4} rx={2.2} fill="var(--coral)" />
    </g>
  );
}

function Prop({ kind }: { kind: Skeleton["prop"] }) {
  const ink = "var(--ink)";
  switch (kind) {
    case "wall":
      return (
        <g>
          <rect x={166} y={0} width={34} height={128} fill="#ffffff" opacity={0.55} />
          <g stroke="var(--ink-soft)" strokeWidth={2.4} opacity={0.75}>
            <line x1={166} y1={0} x2={166} y2={128} />
            {[26, 52, 78, 104].map((y) => <line key={y} x1={166} y1={y} x2={200} y2={y} />)}
            <line x1={183} y1={0} x2={183} y2={26} /><line x1={176} y1={26} x2={176} y2={52} />
            <line x1={186} y1={52} x2={186} y2={78} /><line x1={178} y1={78} x2={178} y2={104} />
          </g>
        </g>
      );
    case "chair":
      return (
        <g>
          <rect x={44} y={30} width={9} height={58} rx={4} fill="#b07a4f" />
          <rect x={44} y={36} width={9} height={7} fill="#96633c" />
          <rect x={44} y={52} width={9} height={7} fill="#96633c" />
          <rect x={44} y={82} width={56} height={9} rx={4} fill="var(--yellow)" />
          <g stroke="#8a5a34" strokeWidth={6} strokeLinecap="round">
            <line x1={52} y1={90} x2={50} y2={124} />
            <line x1={92} y1={90} x2={94} y2={124} />
          </g>
        </g>
      );
    case "bar":
      return (
        <g>
          <g stroke={ink} strokeWidth={7} strokeLinecap="round">
            <line x1={44} y1={16} x2={44} y2={124} />
            <line x1={156} y1={16} x2={156} y2={124} />
            <line x1={36} y1={16} x2={164} y2={16} />
          </g>
          <g stroke={ink} strokeWidth={6} strokeLinecap="round">
            <line x1={30} y1={126} x2={58} y2={126} />
            <line x1={142} y1={126} x2={170} y2={126} />
          </g>
          {/* pegadas */}
          <line x1={74} y1={16} x2={90} y2={16} stroke="var(--coral)" strokeWidth={9} strokeLinecap="round" />
          <line x1={110} y1={16} x2={126} y2={16} stroke="var(--coral)" strokeWidth={9} strokeLinecap="round" />
        </g>
      );
    case "parallel":
      return (
        <g>
          <g stroke={ink} strokeWidth={6.5} strokeLinecap="round">
            <line x1={56} y1={84} x2={56} y2={124} />
            <line x1={144} y1={84} x2={144} y2={124} />
            <line x1={48} y1={126} x2={64} y2={126} />
            <line x1={136} y1={126} x2={152} y2={126} />
          </g>
          <line x1={50} y1={84} x2={94} y2={84} stroke={ink} strokeWidth={7} strokeLinecap="round" />
          <line x1={106} y1={84} x2={150} y2={84} stroke={ink} strokeWidth={7} strokeLinecap="round" />
          <line x1={70} y1={84} x2={86} y2={84} stroke="var(--coral)" strokeWidth={9} strokeLinecap="round" />
          <line x1={114} y1={84} x2={130} y2={84} stroke="var(--coral)" strokeWidth={9} strokeLinecap="round" />
        </g>
      );
    case "bench":
      return (
        <g>
          <rect x={26} y={94} width={128} height={11} rx={5.5} fill={ink} />
          <rect x={26} y={94} width={128} height={4.5} rx={2.2} fill="var(--teal)" />
          <g stroke={ink} strokeWidth={6} strokeLinecap="round">
            <line x1={42} y1={105} x2={40} y2={124} />
            <line x1={138} y1={105} x2={140} y2={124} />
            <line x1={30} y1={126} x2={52} y2={126} />
            <line x1={128} y1={126} x2={150} y2={126} />
          </g>
        </g>
      );
    case "benchHigh":
      return (
        <g>
          <rect x={22} y={66} width={58} height={11} rx={5.5} fill={ink} />
          <rect x={22} y={66} width={58} height={4.5} rx={2.2} fill="var(--teal)" />
          <g stroke={ink} strokeWidth={6} strokeLinecap="round">
            <line x1={34} y1={77} x2={32} y2={124} />
            <line x1={68} y1={77} x2={70} y2={124} />
            <line x1={22} y1={126} x2={44} y2={126} />
            <line x1={58} y1={126} x2={80} y2={126} />
          </g>
        </g>
      );
    case "step":
      return (
        <g>
          <rect x={102} y={96} width={66} height={30} rx={5} fill={ink} />
          <rect x={102} y={96} width={66} height={9} rx={4.5} fill="var(--teal)" />
          <rect x={102} y={112} width={66} height={5} fill="var(--yellow)" opacity={0.9} />
        </g>
      );
    case "mat":
      return (
        <g>
          <rect x={20} y={119} width={160} height={9} rx={4.5} fill="var(--teal)" opacity={0.75} />
          <rect x={20} y={119} width={160} height={3.6} rx={1.8} fill="#ffffff" opacity={0.5} />
        </g>
      );
    default:
      return null;
  }
}

function Equipment({ exercise, s }: { exercise: Exercise; s: Skeleton }) {
  switch (exercise.pose) {
    case "press":
      return <><Dumbbell cx={s.arm[1][0]} cy={s.arm[1][1] - 2} /><Dumbbell cx={s.arm2?.[1][0] ?? 126} cy={(s.arm2?.[1][1] ?? 16) - 2} /></>;
    case "rdl":
      return <><Dumbbell cx={s.arm[1][0]} cy={s.arm[1][1] + 4} angle={8} /><Dumbbell cx={s.arm2?.[1][0] ?? 138} cy={(s.arm2?.[1][1] ?? 102) + 4} angle={8} scale={0.92} /></>;
    case "row":
      return <Dumbbell cx={s.arm[1][0]} cy={s.arm[1][1] + 4} angle={-6} />;
    case "goblet":
      return <Dumbbell cx={114} cy={66} angle={90} scale={1.05} />;
    case "backpackrow":
      return (
        <g>
          <rect x={92} y={86} width={34} height={32} rx={10} fill="var(--yellow)" stroke="var(--ink)" strokeWidth={3} />
          <path d="M92 98 Q109 90 126 98" fill="none" stroke="var(--ink)" strokeWidth={3} />
          <rect x={101} y={104} width={16} height={11} rx={4} fill="var(--coral)" />
          <path d="M102 86 Q109 78 116 86" fill="none" stroke="var(--ink)" strokeWidth={3.4} strokeLinecap="round" />
        </g>
      );
    default:
      return null;
  }
}

export function PoseDiagram({ exercise, large = false }: { exercise: Exercise; large?: boolean }) {
  const s = POSES[exercise.pose];
  const animClass = `pose-anim pose-${exercise.anim}`;
  return (
    <svg viewBox="0 0 200 140" role="img" aria-label={`Desenho do exercício ${exercise.name}`}
      className={large ? "h-full w-full" : "h-full w-full"} preserveAspectRatio="xMidYMid meet">
      {/* cenário */}
      <circle cx={100} cy={70} r={59} fill="#ffffff" opacity={0.38} />
      <circle cx={172} cy={26} r={13} fill="var(--yellow)" opacity={0.55} />
      <circle cx={26} cy={34} r={4} fill="#ffffff" opacity={0.7} />
      <circle cx={38} cy={20} r={2.6} fill="#ffffff" opacity={0.7} />
      <ellipse cx={100} cy={129} rx={72} ry={5.5} fill="var(--ink)" opacity={0.13} />
      <line x1={10} y1={128} x2={190} y2={128} stroke="var(--ink-soft)" strokeWidth={3} strokeLinecap="round" opacity={0.45} />
      <Prop kind={s.prop} />
      <Ghost s={s} anim={exercise.anim} />
      <g className={animClass}>
        {/* membros do fundo */}
        {s.leg2 && <Leg hip={s.hip} leg={s.leg2} far />}
        {s.arm2 && <Arm shoulder={s.shoulder} arm={s.arm2} far />}
        {/* perna da frente */}
        <Leg hip={s.hip} leg={s.leg} />
        {/* tronco: barriga + top coral */}
        {seg(s.shoulder, s.hip, SKIN, 15, "torso")}
        {seg(s.shoulder, lerp(s.shoulder, s.hip, 0.62), TOP, 17.5, "top")}
        <circle cx={s.hip[0]} cy={s.hip[1]} r={9.6} fill={LEGGING} />
        <circle cx={s.shoulder[0]} cy={s.shoulder[1]} r={8.4} fill={TOP} />
        {/* braço da frente */}
        <Arm shoulder={s.shoulder} arm={s.arm} />
        <Head head={s.head} shoulder={s.shoulder} />
        <Equipment exercise={exercise} s={s} />
      </g>
    </svg>
  );
}
