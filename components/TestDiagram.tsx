import type { ReactNode } from "react";

/**
 * Set-up diagrams for each testing protocol: simple side-on stick figures (or a
 * top-down course layout) showing position, equipment and the key angles. They
 * are a reminder of the set-up, drawn to match the written protocol, not to scale.
 */

type P = [number, number];

interface Pose {
  head: P;
  sh: P;
  el: P;
  ha: P;
  hip: P;
  kn: P;
  an: P;
  toe: P;
  /** Far-side leg (drawn faint), when it differs from the near leg. */
  far?: { kn: P; an: P; toe: P };
}

const C = {
  body: "#111418",
  far: "#9aa3ad",
  plate: "#e2582c",
  strap: "#b07800",
  kit: "#2f6fae",
  label: "#5f6670",
  ground: "#c9ced4",
};

function Figure({ p, opacity = 1 }: { p: Pose; opacity?: number }) {
  const line = (a: P, b: P, color = C.body, w = 4) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />;
  return (
    <g opacity={opacity}>
      {p.far && (
        <>
          {line(p.hip, p.far.kn, C.far)}
          {line(p.far.kn, p.far.an, C.far)}
          {line(p.far.an, p.far.toe, C.far, 3)}
        </>
      )}
      {line(p.sh, p.hip)}
      {line(p.hip, p.kn)}
      {line(p.kn, p.an)}
      {line(p.an, p.toe, C.body, 3)}
      {line(p.sh, p.el)}
      {line(p.el, p.ha)}
      <circle cx={p.head[0]} cy={p.head[1]} r={9} fill="none" stroke={C.body} strokeWidth={3} />
    </g>
  );
}

const Ground = ({ y = 190, x1 = 10, x2 = 310 }: { y?: number; x1?: number; x2?: number }) => <line x1={x1} y1={y} x2={x2} y2={y} stroke={C.ground} strokeWidth={2} />;
const Plate = ({ x, w, y = 190, label = true }: { x: number; w: number; y?: number; label?: boolean }) => (
  <g>
    <rect x={x} y={y} width={w} height={7} rx={2} fill={C.plate} />
    {label && <text x={x + w / 2} y={y + 19} fill={C.plate} fontSize={10} textAnchor="middle">force plate</text>}
  </g>
);
const Strap = ({ from, to }: { from: P; to: P }) => <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={C.strap} strokeWidth={2.5} strokeDasharray="5 3" />;
const Bar = ({ at }: { at: P }) => <circle cx={at[0]} cy={at[1]} r={6} fill={C.kit} />;

function Note({ x, y, children, anchor = "start", color = C.label }: { x: number; y: number; children: ReactNode; anchor?: "start" | "middle" | "end"; color?: string }) {
  return (
    <text x={x} y={y} fill={color} fontSize={10.5} textAnchor={anchor}>
      {children}
    </text>
  );
}

function Arrow({ from, to, color = C.plate }: { from: P; to: P; color?: string }) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 7;
  const p1: P = [x2 - h * Math.cos(a - 0.45), y2 - h * Math.sin(a - 0.45)];
  const p2: P = [x2 - h * Math.cos(a + 0.45), y2 - h * Math.sin(a + 0.45)];
  return (
    <g stroke={color} strokeWidth={2} fill={color}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      <polygon points={`${x2},${y2} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`} stroke="none" />
    </g>
  );
}

/** Small arc marking the angle at a joint, between the two segments. */
function Angle({ at, a, b, r = 14, label, dx = 0, dy = 0 }: { at: P; a: P; b: P; r?: number; label: string; dx?: number; dy?: number }) {
  const t1 = Math.atan2(a[1] - at[1], a[0] - at[0]);
  let t2 = Math.atan2(b[1] - at[1], b[0] - at[0]);
  let diff = t2 - t1;
  while (diff <= -Math.PI) diff += 2 * Math.PI;
  while (diff > Math.PI) diff -= 2 * Math.PI;
  t2 = t1 + diff;
  const s: P = [at[0] + r * Math.cos(t1), at[1] + r * Math.sin(t1)];
  const e: P = [at[0] + r * Math.cos(t2), at[1] + r * Math.sin(t2)];
  const mid = t1 + diff / 2;
  return (
    <g>
      <path d={`M ${s[0]} ${s[1]} A ${r} ${r} 0 0 ${diff > 0 ? 1 : 0} ${e[0]} ${e[1]}`} fill="none" stroke={C.strap} strokeWidth={1.5} />
      <Note x={at[0] + (r + 10) * Math.cos(mid) + dx} y={at[1] + (r + 10) * Math.sin(mid) + 4 + dy} anchor="middle" color={C.strap}>
        {label}
      </Note>
    </g>
  );
}

function Frame({ children, title, h = 230, notes = [] }: { children: ReactNode; title: string; h?: number; notes?: string[] }) {
  const top = notes.length ? notes.length * 15 + 10 : 0;
  return (
    <svg viewBox={`0 0 320 ${h + top}`} role="img" aria-label={title} style={{ width: "100%", maxWidth: 560, height: "auto", display: "block", margin: "0 auto" }}>
      <title>{title}</title>
      {notes.map((n, i) => <Note key={i} x={10} y={14 + i * 15} color={C.body}>{n}</Note>)}
      <g transform={`translate(0 ${top})`}>{children}</g>
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Poses (side view, facing right, ground at y = 190)
// ---------------------------------------------------------------------------

const shift = (p: Pose, dx: number, dy = 0): Pose => {
  const m = ([x, y]: P): P => [x + dx, y + dy];
  return {
    head: m(p.head), sh: m(p.sh), el: m(p.el), ha: m(p.ha), hip: m(p.hip), kn: m(p.kn), an: m(p.an), toe: m(p.toe),
    far: p.far && { kn: m(p.far.kn), an: m(p.far.an), toe: m(p.far.toe) },
  };
};

const STAND_HANDS_ON_HIPS: Pose = { head: [150, 33], sh: [150, 47], el: [137, 74], ha: [148, 100], hip: [150, 101], kn: [150, 146], an: [150, 189], toe: [165, 189] };
const DIP: Pose = { head: [163, 68], sh: [156, 82], el: [140, 106], ha: [130, 126], hip: [129, 128], kn: [168, 147], an: [150, 189], toe: [165, 189] };
const FLIGHT: Pose = { ...shift(STAND_HANDS_ON_HIPS, 0, -22), toe: [160, 174] };

// ---------------------------------------------------------------------------
// Diagrams
// ---------------------------------------------------------------------------

function Cmj() {
  return (
    <Frame title="Countermovement jump on force plates" notes={["Hands on hips the whole time · one foot on each plate"]}>
      <Ground />
      {[0, 1, 2].map((i) => <Plate key={i} x={i * 100 + 25} w={70} label={i === 1} />)}
      <Figure p={shift(STAND_HANDS_ON_HIPS, -90)} />
      <Figure p={shift(DIP, 10)} />
      <Figure p={shift(FLIGHT, 110)} />
      <Note x={60} y={222} anchor="middle">1. Still for 1 s</Note>
      <Note x={160} y={222} anchor="middle">2. Dip</Note>
      <Note x={260} y={222} anchor="middle">3. Jump, legs straight</Note>
    </Frame>
  );
}

function CmjSingle() {
  const stance: Pose = { ...STAND_HANDS_ON_HIPS, far: { kn: [162, 138], an: [138, 156], toe: [134, 166] } };
  return (
    <Frame title="Single-leg countermovement jump" notes={["Hands on hips · free leg bent and still (no swing)"]}>
      <Ground />
      <Plate x={115} w={70} />
      <Figure p={stance} />
      <Note x={190} y={120}>Jump and land on</Note>
      <Note x={190} y={133}>the same leg; stick it</Note>
      <Note x={190} y={160}>Alternate legs</Note>
    </Frame>
  );
}

function CmjFatigue() {
  const box = (x: number, w: number, lines: string[], accent = false) => (
    <g>
      <rect x={x} y={52} width={w} height={100} rx={6} fill="none" stroke={accent ? C.plate : C.ground} strokeWidth={2} />
      {lines.map((l, i) => <Note key={i} x={x + w / 2} y={74 + i * 15} anchor="middle" color={i === 0 ? C.body : C.label}>{l}</Note>)}
    </g>
  );
  return (
    <Frame title="Jump power under fatigue: test sequence">
      <Note x={10} y={22}>Same bout and loads every time, so results compare</Note>
      {box(4, 78, ["1. Fresh CMJ", "3 jumps", "keep the best", "(= 'before')"])}
      <Arrow from={[84, 103]} to={[98, 103]} />
      {box(100, 122, ["2. Fatigue bout", "3 rounds of:", "10 wall balls", "10 reverse lunges", "5 burpee broad jumps"], true)}
      <Arrow from={[224, 103]} to={[238, 103]} />
      {box(240, 76, ["3. Within 60 s", "3 CMJs", "15 s apart", "best = 'after'"])}
      <Note x={160} y={178} anchor="middle" color={C.strap}>Drop % = (before − after) ÷ before × 100</Note>
      <Note x={160} y={196} anchor="middle">Record the bout time too · run this test last</Note>
    </Frame>
  );
}

function Rsi() {
  const contact: Pose = { head: [150, 38], sh: [150, 52], el: [137, 78], ha: [148, 104], hip: [150, 105], kn: [154, 148], an: [150, 186], toe: [164, 190] };
  return (
    <Frame title="Repeated hop reactive strength test" notes={["10 hops, hands on hips · best 5 are reported", "Bounce off the ball of the foot; minimal knee bend"]}>
      <Ground />
      <Plate x={45} w={70} label={false} />
      <Plate x={185} w={70} label={false} />
      <Figure p={shift(contact, -70)} />
      <Figure p={shift({ ...FLIGHT, toe: [162, 176] }, 70)} />
      <Note x={80} y={215} anchor="middle">Short, stiff contact</Note>
      <Note x={220} y={215} anchor="middle">Hop as high as possible</Note>
    </Frame>
  );
}

function Imtp() {
  const p: Pose = { head: [146, 41], sh: [145, 56], el: [148, 92], ha: [152, 126], hip: [137, 110], kn: [162, 147], an: [150, 189], toe: [166, 189] };
  return (
    <Frame title="Isometric mid-thigh pull with strap to the force plate" notes={["Upright trunk, arms straight · take the slack out first", "Pull as hard and fast as possible for 5 s"]}>
      <Ground />
      <Plate x={110} w={90} />
      <Strap from={[152, 128]} to={[152, 190]} />
      <Figure p={p} />
      <Bar at={[152, 128]} />
      <Angle at={p.kn} a={p.hip} b={p.an} label="knee 125–145°" dx={64} dy={-2} />
      <Angle at={p.hip} a={p.sh} b={p.kn} label="hip 140–150°" dx={-48} />
      <Note x={190} y={120}>Bar fixed at mid-thigh</Note>
      <Note x={196} y={178} color={C.strap}>Strap/chain to plate</Note>
    </Frame>
  );
}

function IsoSquat() {
  const p: Pose = { head: [163, 67], sh: [155, 81], el: [138, 96], ha: [151, 79], hip: [130, 128], kn: [168, 150], an: [150, 189], toe: [166, 189] };
  return (
    <Frame title="Isometric squat with strap to the force plate" notes={["One foot per plate · record strap length + angles", "Push the floor away for 3–5 s"]}>
      <Ground />
      <Plate x={105} w={95} />
      <Strap from={[150, 80]} to={[112, 190]} />
      <Figure p={p} />
      <Bar at={[150, 80]} />
      <Angle at={p.kn} a={p.hip} b={p.an} label="knee 90–110°" dx={58} dy={10} />
      <Note x={190} y={70}>Bar on upper back</Note>
      <Note x={190} y={84}>(or belt at hips)</Note>
      <Note x={10} y={170} color={C.strap}>Strap to</Note>
      <Note x={10} y={183} color={C.strap}>plate base</Note>
    </Frame>
  );
}

function IsoSplitSquat() {
  const p: Pose = {
    head: [143, 77], sh: [143, 91], el: [128, 104], ha: [150, 89], hip: [143, 146], kn: [188, 146], an: [186, 189], toe: [202, 189],
    far: { kn: [128, 180], an: [92, 170], toe: [80, 170] },
  };
  return (
    <Frame title="Isometric split squat, front foot on the force plate" notes={["Trunk upright · rear foot on a block off the plate", "Drive the front foot down 3–5 s · swap sides"]}>
      <Ground />
      <Plate x={130} w={90} />
      <rect x={66} y={172} width={38} height={18} fill="none" stroke={C.kit} strokeWidth={2} />
      <Note x={85} y={208} anchor="middle" color={C.kit}>block</Note>
      <Strap from={[143, 89]} to={[150, 190]} />
      <Figure p={p} />
      <Bar at={[143, 89]} />
      <Angle at={p.kn} a={p.hip} b={p.an} label="90°" dx={10} />
      <Note x={196} y={110}>Front foot flat</Note>
      <Note x={196} y={123}>on the plate</Note>
    </Frame>
  );
}

function IsoHamPlate() {
  const p: Pose = { head: [56, 178], sh: [72, 181], el: [98, 184], ha: [122, 186], hip: [128, 181], kn: [128, 136], an: [173, 136], toe: [178, 124] };
  return (
    <Frame title="Isometric hamstring test with heel on the force plate" notes={["Lying on your back, hips on the floor", "90/90 (or knee ~30° for long-length; keep the same)"]}>
      <Ground />
      <rect x={160} y={143} width={50} height={47} fill="none" stroke={C.kit} strokeWidth={2} />
      <rect x={156} y={137} width={58} height={6} rx={2} fill={C.plate} />
      <Figure p={p} />
      <Angle at={p.hip} a={p.sh} b={p.kn} label="90°" dx={-8} dy={-4} />
      <Angle at={p.kn} a={p.hip} b={p.an} label="90°" dx={6} />
      <Arrow from={[180, 100]} to={[180, 128]} />
      <Note x={190} y={104}>Drive heel down</Note>
      <Note x={224} y={150} color={C.plate}>plate on box</Note>
    </Frame>
  );
}

function Vbt() {
  const p: Pose = { head: [168, 77], sh: [160, 90], el: [160, 120], ha: [160, 150], hip: [128, 122], kn: [164, 148], an: [146, 189], toe: [162, 189] };
  return (
    <Frame title="Velocity-based strength profile" notes={["Trap-bar deadlift (or back squat) · same lift every retest"]}>
      <Ground x2={200} />
      <rect x={120} y={146} width={64} height={8} rx={3} fill="none" stroke={C.kit} strokeWidth={2} />
      <Figure p={p} />
      <rect x={182} y={182} width={14} height={8} fill={C.kit} />
      <line x1={184} y1={150} x2={189} y2={182} stroke={C.kit} strokeWidth={1.5} />
      <Note x={196} y={204} anchor="end" color={C.kit}>VBT device</Note>
      {/* load–velocity inset */}
      <g transform="translate(212 40)">
        <line x1={0} y1={120} x2={96} y2={120} stroke={C.ground} />
        <line x1={0} y1={0} x2={0} y2={120} stroke={C.ground} />
        <line x1={6} y1={20} x2={90} y2={104} stroke={C.strap} strokeDasharray="4 3" />
        {[[16, 30], [36, 50], [56, 70], [70, 84]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={3.5} fill={C.plate} />)}
        <circle cx={90} cy={104} r={3.5} fill="none" stroke={C.strap} strokeWidth={2} />
        <Note x={48} y={136} anchor="middle">load →</Note>
        <text x={-8} y={60} fill={C.label} fontSize={10} transform="rotate(-90 -8 60)" textAnchor="middle">bar speed →</text>
        <Note x={84} y={96} anchor="end" color={C.strap}>est. 1RM</Note>
      </g>
      <Note x={212} y={194}>4 loads × 2–3 fast reps</Note>
      <Note x={212} y={208}>Stop below ~0.5 m/s</Note>
    </Frame>
  );
}

function Grip() {
  const p: Pose = { head: [150, 33], sh: [150, 47], el: [151, 77], ha: [152, 108], hip: [150, 101], kn: [150, 146], an: [150, 189], toe: [165, 189] };
  return (
    <Frame title="Grip strength with a hand dynamometer" notes={["Standing, arm by your side, elbow straight", "Squeeze as hard as possible for 3 s · alternate hands"]}>
      <Ground />
      <Figure p={p} />
      <rect x={146} y={106} width={14} height={20} rx={3} fill={C.kit} />
      <Note x={168} y={120} color={C.kit}>dynamometer</Note>
    </Frame>
  );
}

function MovementScreen() {
  return (
    <Frame title="Knee-to-wall dorsiflexion (part of the movement screen)" notes={["Knee touches the wall, heel stays down", "Slide the foot back until the heel just lifts; record max", "Also: squat, split squat, single-leg squat, balance, trunk"]}>
      <Ground />
      <rect x={210} y={20} width={10} height={170} fill={C.ground} />
      <Figure p={{ head: [168, 66], sh: [160, 80], el: [180, 92], ha: [206, 92], hip: [150, 132], kn: [208, 150], an: [162, 189], toe: [178, 189], far: { kn: [120, 165], an: [92, 189], toe: [106, 189] } }} />
      <line x1={178} y1={200} x2={210} y2={200} stroke={C.strap} strokeWidth={1.5} />
      <line x1={178} y1={195} x2={178} y2={205} stroke={C.strap} strokeWidth={1.5} />
      <line x1={210} y1={195} x2={210} y2={205} stroke={C.strap} strokeWidth={1.5} />
      <Note x={194} y={218} anchor="middle" color={C.strap}>toe-to-wall (cm)</Note>
    </Frame>
  );
}

function CalfEndurance() {
  const p: Pose = { head: [150, 27], sh: [150, 41], el: [172, 58], ha: [196, 52], hip: [150, 95], kn: [150, 140], an: [148, 172], toe: [164, 182] };
  return (
    <Frame title="Single-leg calf raise endurance" notes={["Fingertips on the wall only · knee straight", "Metronome 60 bpm: up 1 beat, down 1 beat", "Full height every rep, to failure"]}>
      <Ground />
      <rect x={200} y={10} width={10} height={180} fill={C.ground} />
      <rect x={140} y={182} width={46} height={8} fill="none" stroke={C.kit} strokeWidth={2} />
      <Figure p={p} />
      <Arrow from={[120, 175]} to={[120, 150]} />
      <Note x={163} y={208} anchor="middle" color={C.kit}>step / 10° incline</Note>
    </Frame>
  );
}

function Dyno({ title, lines, pose, device, extra }: { title: string; lines: string[]; pose: Pose; device: P; extra?: ReactNode }) {
  return (
    <Frame title={title} notes={lines}>
      <Ground />
      {extra}
      <Figure p={pose} />
      <rect x={device[0] - 7} y={device[1] - 7} width={14} height={14} rx={3} fill={C.kit} />
    </Frame>
  );
}

function SprintLayout({ gates, run, start, title, notes }: { gates: number[]; run: number; start: string; title: string; notes: string[] }) {
  const x0 = 30;
  const scale = 260 / run;
  return (
    <Frame title={title} h={166} notes={notes}>
      <line x1={x0} y1={95} x2={x0 + run * scale} y2={95} stroke={C.ground} strokeWidth={14} strokeLinecap="round" />
      {gates.map((g) => (
        <g key={g}>
          <rect x={x0 + g * scale - 2} y={70} width={4} height={50} fill={C.plate} />
          <Note x={x0 + g * scale} y={136} anchor="middle" color={C.plate}>{g} m</Note>
        </g>
      ))}
      <Note x={x0} y={60}>{start}</Note>
      <Arrow from={[x0 + 10, 95]} to={[x0 + 60, 95]} color={C.body} />
      <Note x={310} y={162} anchor="end">Gates at hip height · top view, not to scale</Note>
    </Frame>
  );
}

function Cod505() {
  const s = 260 / 15;
  const x = (m: number) => 30 + m * s;
  return (
    <Frame title="505 change-of-direction test layout" notes={["Through the gate, foot on the line, back through the gate", "Time = gate → line → gate (5 m + 5 m) · test both turning legs"]} h={170}>
      <line x1={x(0)} y1={95} x2={x(15)} y2={95} stroke={C.ground} strokeWidth={14} />
      <rect x={x(10) - 2} y={70} width={4} height={50} fill={C.plate} />
      <Note x={x(10) - 6} y={136} anchor="end" color={C.plate}>gate (10 m)</Note>
      <line x1={x(15)} y1={72} x2={x(15)} y2={118} stroke={C.strap} strokeWidth={3} />
      <Note x={x(15)} y={136} anchor="end" color={C.strap}>turn line (15 m)</Note>
      <Note x={x(0)} y={136}>start</Note>
      <Arrow from={[x(1), 88]} to={[x(14.5), 88]} color={C.body} />
      <Arrow from={[x(14.5), 102]} to={[x(8), 102]} color={C.body} />
    </Frame>
  );
}

function Run1km() {
  return (
    <Frame title="1 km time trial on a 400 m track" notes={["2.5 laps of a 400 m track in lane 1 (or a measured flat course)", "Standing start · record surface, wind and temperature"]} h={170}>
      <rect x={60} y={40} width={200} height={90} rx={45} fill="none" stroke={C.ground} strokeWidth={10} />
      <line x1={160} y1={125} x2={160} y2={137} stroke={C.plate} strokeWidth={3} />
      <Note x={160} y={154} anchor="middle" color={C.plate}>start / finish</Note>
      <Note x={160} y={90} anchor="middle">1000 m</Note>
    </Frame>
  );
}

function SlBalance() {
  const p: Pose = { ...STAND_HANDS_ON_HIPS, far: { kn: [162, 138], an: [146, 160], toe: [140, 170] } };
  return (
    <Frame title="Single-leg balance on a force plate" notes={["Hands on hips, eyes forward, other foot off the ground", "Stand as still as possible for 20 s · each leg"]}>
      <Ground />
      <Plate x={115} w={70} />
      <Figure p={p} />
      <Note x={196} y={120}>Free foot must not</Note>
      <Note x={196} y={133}>touch down or rest</Note>
      <Note x={196} y={146}>on the standing leg</Note>
    </Frame>
  );
}

function Landing() {
  const land: Pose = { head: [160, 62], sh: [154, 76], el: [140, 100], ha: [131, 120], hip: [132, 124], kn: [166, 146], an: [150, 189], toe: [166, 189], far: { kn: [150, 132], an: [130, 150], toe: [124, 160] } };
  return (
    <Frame title="Hop and stick landing" notes={["Hop forward from just behind the plate onto ONE leg", "Stick the landing for 2–3 s · each leg"]}>
      <Ground />
      <Plate x={120} w={80} />
      <Figure p={shift({ ...STAND_HANDS_ON_HIPS, far: { kn: [162, 138], an: [146, 160], toe: [140, 170] } }, -95)} opacity={0.35} />
      <Arrow from={[72, 70]} to={[118, 70]} />
      <Figure p={land} />
      <Note x={206} y={120}>Land quietly, knee</Note>
      <Note x={206} y={133}>over toes, no wobble</Note>
    </Frame>
  );
}

function DropJump() {
  return (
    <Frame title="Drop jump from a 30 cm box" notes={["Step (don't jump) off the 30 cm box onto both plates", "Rebound as high as possible, as fast as possible"]}>
      <Ground />
      <rect x={30} y={140} width={60} height={50} fill="none" stroke={C.kit} strokeWidth={2} />
      <Note x={60} y={208} anchor="middle" color={C.kit}>30 cm box</Note>
      <Plate x={130} w={80} />
      <Figure p={shift(STAND_HANDS_ON_HIPS, -90, -50)} opacity={0.35} />
      <Arrow from={[96, 110]} to={[130, 150]} />
      <Figure p={{ head: [176, 40], sh: [174, 54], el: [161, 80], ha: [172, 106], hip: [172, 107], kn: [178, 150], an: [170, 186], toe: [184, 190] }} />
      <Arrow from={[220, 160]} to={[220, 110]} />
      <Note x={228} y={140}>Short contact,</Note>
      <Note x={228} y={153}>then jump high</Note>
    </Frame>
  );
}

function Soleus() {
  const p: Pose = { head: [118, 62], sh: [118, 76], el: [132, 104], ha: [158, 124], hip: [120, 130], kn: [166, 130], an: [166, 180], toe: [182, 189] };
  return (
    <Frame title="Isometric soleus push, knee bent, on the force plate" notes={["Seated, knee at 90°, foot on the plate, bar over the knee", "Bar strapped to the plate · push up through the ball of the foot 3–5 s"]}>
      <Ground />
      <rect x={96} y={133} width={60} height={8} fill={C.ground} />
      <line x1={106} y1={141} x2={106} y2={190} stroke={C.ground} strokeWidth={4} />
      <Plate x={150} w={60} />
      <Strap from={[166, 122]} to={[205, 190]} />
      <Figure p={p} />
      <Bar at={[166, 122]} />
      <Angle at={p.kn} a={p.hip} b={p.an} label="90°" dx={8} dy={6} />
      <Note x={214} y={118}>Pad on the thigh,</Note>
      <Note x={214} y={131}>just above the knee</Note>
      <Note x={214} y={172} color={C.strap}>strap</Note>
    </Frame>
  );
}

function MoveScreen() {
  const ohs: Pose = { head: [166, 74], sh: [160, 88], el: [178, 62], ha: [190, 36], hip: [130, 132], kn: [170, 150], an: [150, 189], toe: [166, 189] };
  return (
    <Frame title="Movement screen: overhead squat shown" notes={["Overhead squat, single-leg squat, lunge and hinge", "Score each 0–3 · film from the front and side if you can"]}>
      <Ground />
      <line x1={180} y1={44} x2={202} y2={22} stroke={C.kit} strokeWidth={3} />
      <Figure p={ohs} />
      <Note x={210} y={120}>3 = clean</Note>
      <Note x={210} y={134}>2 = compensates</Note>
      <Note x={210} y={148}>1 = can't complete</Note>
      <Note x={210} y={162}>0 = pain (stop)</Note>
      <Note x={30} y={60}>Arms stay</Note>
      <Note x={30} y={73}>overhead, heels</Note>
      <Note x={30} y={86}>down, knees out</Note>
    </Frame>
  );
}

function Rsa() {
  return (
    <Frame title="Repeated sprint layout" h={150} notes={["6 × 30 m, one sprint every 20 s (walk back in the rest)", "Record every time; best and average are reported"]}>
      <line x1={30} y1={80} x2={290} y2={80} stroke={C.ground} strokeWidth={14} strokeLinecap="round" />
      {[0, 30].map((g, i) => (
        <g key={g}>
          <rect x={30 + i * 250 - 2} y={55} width={4} height={50} fill={C.plate} />
          <Note x={30 + i * 250} y={122} anchor="middle" color={C.plate}>{g} m</Note>
        </g>
      ))}
      <Arrow from={[50, 74]} to={[260, 74]} color={C.body} />
      <Arrow from={[260, 88]} to={[50, 88]} color={C.far} />
      <Note x={155} y={110} anchor="middle">walk back · start the next on the 20 s clock</Note>
    </Frame>
  );
}

const DIAGRAMS: Record<string, () => ReactNode> = {
  movement_screen: MoveScreen,
  sl_balance: SlBalance,
  landing: Landing,
  cmj: Cmj,
  slcmj: CmjSingle,
  dj: DropJump,
  hops: Rsi,
  imtp: Imtp,
  soleus: Soleus,
  hamstring: IsoHamPlate,
  knee_ext: () => (
    <Dyno
      title="Isometric knee extension on the rig"
      lines={["Seated, knee at 90°, thigh supported", "Strap just above the ankle, fixed to the rig", "Kick out against the strap for 3–5 s · each leg"]}
      pose={{ head: [118, 62], sh: [118, 76], el: [126, 104], ha: [142, 120], hip: [120, 130], kn: [166, 130], an: [166, 176], toe: [180, 178] }}
      device={[176, 168]}
      extra={<><rect x={100} y={133} width={72} height={8} fill={C.ground} /><line x1={110} y1={141} x2={110} y2={190} stroke={C.ground} strokeWidth={4} /><line x1={176} y1={168} x2={230} y2={168} stroke={C.strap} strokeWidth={2.5} strokeDasharray="5 3" /><rect x={228} y={120} width={8} height={70} fill={C.ground} /></>}
    />
  ),
  grip: Grip,
  sprint: () => <SprintLayout title="Acceleration sprint layout" gates={[0, 10, 20, 30]} run={32} start="Split stance 0.5 m behind first gate" notes={["Start in your own time (no 'go')", "Flat out through 30 m; splits at 10 and 20 m"]} />,
  fly: () => <SprintLayout title="Flying 20 m layout" gates={[25, 45]} run={50} start="Rolling start: 20–30 m run-in" notes={["Build up through the run-in", "Be at top speed entering the 20 m timed zone"]} />,
  sprint60: () => <SprintLayout title="60 m speed endurance layout" gates={[0, 30, 60]} run={62} start="Split stance 0.5 m behind first gate" notes={["Flat out all the way through 60 m", "Compare the 30–60 m split with the 0–30 m split"]} />,
  cod: Cod505,
  rsa: Rsa,
  speed_reserve: () => <SprintLayout title="Flying 30 m layout" gates={[25, 55]} run={60} start="Rolling start: 20–30 m run-in" notes={["Build up through the run-in", "Hold top speed through the 30 m timed zone"]} />,
  iso_squat: IsoSquat,
  split_squat: IsoSplitSquat,
  cmj_fatigue: CmjFatigue,
  vbt: Vbt,
  run_1km: Run1km,
};

export function hasDiagram(testId: string): boolean {
  return testId in DIAGRAMS;
}

export function TestDiagram({ testId }: { testId: string }) {
  const D = DIAGRAMS[testId];
  if (!D) return null;
  return (
    <figure style={{ margin: 0 }}>
      <div style={{ border: "1px solid var(--line)", borderRadius: 10, background: "#fff", padding: 12 }}>
        <D />
      </div>
      <figcaption className="muted" style={{ marginTop: 6 }}>Set-up diagram, not to scale. Follow the written steps where they differ.</figcaption>
    </figure>
  );
}
