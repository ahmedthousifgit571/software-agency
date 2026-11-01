// The dance, written as poses on a beat grid. Sampling it is a pure function of the beat, so the
// scene can seek anywhere, and a phrase can be rewritten without touching the rig.

export const BPM = 118;

type Triple = [number, number, number];
// Pitch forward, raise away from the body, twist the elbow outward, bend the elbow. Radians.
type Arm = [pitch: number, raise: number, twist: number, elbow: number];
// World x, lift off the floor, world z, toes-out yaw, toes-up pitch, knees-out amount.
type Foot = [x: number, lift: number, z: number, yaw: number, pitch: number, knee: number];

type Pose = {
  hip: Triple;
  hipRot: Triple; // pitch, yaw, roll
  chest: Triple;
  head: Triple;
  armL: Arm;
  armR: Arm;
  footL: Foot;
  footR: Foot;
  bounce: number;
};

// Where each part of a pose lands in the flat array the rig reads.
export const CH = { hip: 0, hipRot: 3, chest: 6, head: 9, armL: 12, armR: 16, footL: 20, footR: 26, bounce: 32 };
export const CHANNEL_COUNT = 33;

const REST: Pose = {
  hip: [0, -0.04, 0],
  hipRot: [0, 0, 0],
  chest: [0.02, 0, 0],
  head: [0, 0, 0],
  armL: [0.1, 0.12, 0.25, 0.45],
  armR: [0.1, 0.12, 0.25, 0.45],
  footL: [0.13, 0, 0, 0.16, 0, 0],
  footR: [-0.13, 0, 0, 0.16, 0, 0],
  bounce: 0,
};

const pose = (changes: Partial<Pose>): Pose => ({ ...REST, ...changes });

const flip = ([pitch, yaw, roll]: Triple): Triple => [pitch, -yaw, -roll];
const flipFoot = ([x, ...rest]: Foot): Foot => [-x, ...rest];

function mirror(p: Pose): Pose {
  return {
    hip: [-p.hip[0], p.hip[1], p.hip[2]],
    hipRot: flip(p.hipRot),
    chest: flip(p.chest),
    head: flip(p.head),
    armL: p.armR,
    armR: p.armL,
    footL: flipFoot(p.footR),
    footR: flipFoot(p.footL),
    bounce: p.bounce,
  };
}

/* --- Two-step groove: step out, tap the other foot in, then the same to the other side --- */
const stepOut = pose({
  hip: [-0.085, -0.07, 0],
  hipRot: [0, -0.18, -0.09],
  chest: [0.04, 0.22, 0.12],
  head: [0.02, -0.3, 0.06],
  armL: [0.85, 0.2, 0.2, 1.7],
  armR: [-0.15, 0.25, 0.2, 1.4],
  footL: [0.03, 0, 0, 0.1, 0, 0],
  footR: [-0.25, 0, 0, 0.22, 0, 0],
  bounce: 0.035,
});

const tapIn = pose({
  ...stepOut,
  hip: [-0.12, -0.1, 0],
  hipRot: [0.02, -0.1, -0.12],
  chest: [0.1, 0.1, 0.14],
  head: [0.1, -0.18, 0.1],
  armL: [0.3, 0.25, 0.2, 1.3],
  armR: [0.6, 0.2, 0.2, 1.9],
  footL: [-0.1, 0.03, 0.04, 0.3, -0.4, 0.1],
});

// Raised sideways rather than forwards, so the arm goes up beside the pumpkin and not across its face.
const stepOutHigh: Pose = { ...stepOut, armL: [0.25, 2.45, 0.1, 0.6], armR: [0.55, 0.25, 0.2, 1.8] };
const tapInHigh: Pose = { ...tapIn, armL: [0.3, 2.1, 0.1, 1.1], armR: [0.9, 0.2, 0.2, 1.5] };

/* --- The Thriller walk: lean in, claws up to one side, step, drag, then the other way --- */
const clawStep = pose({
  hip: [-0.09, -0.1, 0.02],
  hipRot: [0.1, -0.4, -0.1],
  chest: [0.28, -0.15, 0.16],
  head: [-0.12, 0.35, 0.1],
  armL: [1.5, -0.35, -0.2, 1.35],
  armR: [0.95, 0.75, 0.9, 1.75],
  footL: [0.1, 0, -0.06, 0.05, 0, 0],
  footR: [-0.28, 0, 0.05, 0.4, 0, 0],
  bounce: 0.02,
});

const clawJab = pose({
  ...clawStep,
  hip: [-0.05, -0.15, 0.02],
  hipRot: [0.12, -0.35, 0.06],
  chest: [0.38, -0.08, 0.06],
  head: [-0.22, 0.3, -0.05],
  armL: [1.25, -0.25, -0.2, 1],
  armR: [0.75, 0.8, 0.9, 1.35],
  footL: [-0.06, 0, -0.02, 0.1, 0, 0],
});

const clawReach = pose({ ...clawStep, hip: [-0.12, -0.08, 0.02], footL: [-0.06, 0, -0.02, 0.1, 0, 0] });

const clawShrug = pose({
  ...clawStep,
  hip: [-0.06, -0.14, 0],
  hipRot: [0.12, -0.1, 0],
  chest: [0.35, 0, 0],
  head: [-0.25, 0, 0],
  armL: [0.6, 0.5, 0.7, 1.6],
  armR: [0.6, 0.5, 0.7, 1.6],
  footL: [-0.06, 0, -0.02, 0.1, 0, 0],
});

/* --- Running man: the planted foot slides back while the other knee drives up --- */
const runPlant = pose({
  hip: [0, -0.1, 0.02],
  hipRot: [0.12, 0.12, 0],
  chest: [0.16, -0.2, 0],
  head: [-0.05, 0.1, 0],
  armL: [-0.25, 0.15, 0.2, 1.6],
  armR: [0.95, 0.15, 0.2, 1.9],
  footL: [0.12, 0, 0.2, 0.1, 0, 0],
  footR: [-0.12, 0.03, -0.24, 0.1, -0.55, 0],
});

const runDrive = pose({
  hip: [0, -0.03, 0],
  hipRot: [0.04, 0, 0],
  chest: [0.1, 0, 0],
  head: [0.02, 0, 0],
  armL: [0.35, 0.15, 0.2, 1.8],
  armR: [0.35, 0.15, 0.2, 1.8],
  footL: [0.12, 0, -0.02, 0.1, 0, 0],
  footR: [-0.12, 0.24, 0.14, 0.1, 0.15, 0],
});

/* --- A pirouette: drop, rise onto the toes with the arms out, land wide --- */
const spinLoad = pose({ hip: [0, -0.12, 0], hipRot: [0.08, 0, 0], armL: [0.5, 0.15, 0.2, 1.7], armR: [0.5, 0.15, 0.2, 1.7] });

const spinRise = pose({
  hip: [0, 0.02, 0],
  chest: [-0.04, 0, 0],
  head: [-0.08, 0, 0],
  armL: [0.1, 1.15, 0.3, 0.3],
  armR: [0.1, 1.15, 0.3, 0.3],
  footL: [0.07, 0.03, 0, 0, -0.4, 0],
  footR: [-0.07, 0.03, 0, 0, -0.4, 0],
});

const spinLand = pose({
  hip: [0, -0.11, 0],
  hipRot: [0.1, 0, 0],
  armL: [0.25, 0.6, 0.3, 0.9],
  armR: [0.25, 0.6, 0.3, 0.9],
  footL: [0.2, 0, 0, 0.3, 0, 0.2],
  footR: [-0.2, 0, 0, 0.3, 0, 0.2],
  bounce: 0.02,
});

/* --- Skeleton Charleston: bent over, knees knocking, hands crossing over them --- */
const kneesIn = pose({
  hip: [-0.03, -0.18, 0.03],
  hipRot: [0.2, 0, 0],
  chest: [0.24, 0, 0],
  head: [-0.3, 0, -0.1],
  armL: [0.55, -0.32, 0, 0.25],
  armR: [0.55, -0.32, 0, 0.25],
  footL: [0.2, 0, 0, 0, 0, -0.26],
  footR: [-0.2, 0, 0, 0, 0, -0.26],
});

const kneesOut = pose({
  ...kneesIn,
  hip: [0.03, -0.24, 0.03],
  hipRot: [0.22, 0, 0],
  head: [-0.34, 0, 0.1],
  armL: [0.5, 0.6, 0, 0.25],
  armR: [0.5, 0.6, 0, 0.25],
  footL: [0.2, 0, 0, 0.1, 0, 0.8],
  footR: [-0.2, 0, 0, 0.1, 0, 0.8],
});

/* --- The party trick: throw the pumpkin up, stand there headless, catch it --- */
const tossLoad = pose({
  hip: [0, -0.17, 0],
  hipRot: [0.12, 0, 0],
  chest: [0.2, 0, 0],
  head: [0.1, 0, 0],
  armL: [0.35, 0.2, 0.1, 1.7],
  armR: [0.35, 0.2, 0.1, 1.7],
  footL: [0.16, 0, 0, 0.2, 0, 0],
  footR: [-0.16, 0, 0, 0.2, 0, 0],
});

const tossUp = pose({
  hip: [0, 0.02, 0],
  chest: [-0.05, 0, 0],
  head: [-0.2, 0, 0],
  armL: [2.85, -0.24, 0, 0.15],
  armR: [2.85, -0.24, 0, 0.15],
  footL: [0.13, 0.025, 0, 0.1, -0.35, 0],
  footR: [-0.13, 0.025, 0, 0.1, -0.35, 0],
});

const tossHold = pose({ ...tossUp, hip: [0, -0.02, 0], armL: [2.9, -0.26, 0, 0.3], armR: [2.9, -0.26, 0, 0.3] });

const tossCatch = pose({
  hip: [0, -0.14, 0],
  hipRot: [0.06, 0, 0],
  chest: [0.08, 0, 0],
  armL: [2.55, -0.34, 0, 0.8],
  armR: [2.55, -0.34, 0, 0.8],
  footL: [0.16, 0, 0, 0.2, 0, 0],
  footR: [-0.16, 0, 0, 0.2, 0, 0],
});

// `snap` hits the pose early and holds it; `smooth` eases all the way. `slide` keeps feet on the floor.
type Phrase = { beats: number; snap?: boolean; slide?: boolean; keys: [number, Pose][] };

// Repeats a phrase with its mirror image, so authoring one side gives both.
function bothSides(keys: Pose[], step: number, times = 1): [number, Pose][] {
  const out: [number, Pose][] = [];
  const side = keys.length * step;
  for (let i = 0; i < times * 2; i++) {
    keys.forEach((key, k) => out.push([i * side + k * step, i % 2 ? mirror(key) : key]));
  }
  return out;
}

const groove: Phrase = {
  beats: 8,
  keys: [
    ...bothSides([stepOut, tapIn], 1),
    ...bothSides([stepOutHigh, tapInHigh], 1).map(([at, key]): [number, Pose] => [at + 4, key]),
  ],
};
const thriller: Phrase = { beats: 8, snap: true, keys: bothSides([clawStep, clawJab, clawReach, clawShrug], 1) };
const pirouette: Phrase = {
  beats: 2,
  keys: [
    [0, spinLoad],
    [0.5, spinRise],
    [1.5, spinLand],
  ],
};
const runningMan: Phrase = { beats: 8, slide: true, keys: bothSides([runPlant, runDrive], 0.5, 4) };
const charleston: Phrase = {
  beats: 8,
  keys: [0, 1, 2, 3].flatMap((bar): [number, Pose][] => [
    [bar * 2, bar % 2 ? mirror(kneesIn) : kneesIn],
    [bar * 2 + 1, bar % 2 ? mirror(kneesOut) : kneesOut],
  ]),
};
const toss: Phrase = {
  beats: 4,
  snap: true,
  keys: [
    [0, tossLoad],
    [1, tossUp],
    [2, tossHold],
    [3, tossCatch],
  ],
};

const SET = [groove, thriller, pirouette, runningMan, charleston, toss];

function flatten(p: Pose) {
  return Float32Array.from([...p.hip, ...p.hipRot, ...p.chest, ...p.head, ...p.armL, ...p.armR, ...p.footL, ...p.footR, p.bounce]);
}

type Key = { at: number; values: Float32Array; snap: boolean; slide: boolean };

const KEYS: Key[] = [];
const starts = new Map<Phrase, number>();
let cursor = 0;
for (const phrase of SET) {
  starts.set(phrase, cursor);
  for (const [at, p] of phrase.keys) {
    KEYS.push({ at: cursor + at, values: flatten(p), snap: !!phrase.snap, slide: !!phrase.slide });
  }
  cursor += phrase.beats;
}
const SET_BEATS = cursor;

const SPIN_START = starts.get(pirouette)! + 0.4;
const TOSS_START = starts.get(toss)! + 1;

// A held, readable pose for visitors who have asked for reduced motion.
export const STILL_BEAT = starts.get(groove)! + 4;

const smooth = (u: number) => u * u * (3 - 2 * u);
const snap = (u: number) => 1 - Math.pow(1 - u, 3);

function stepArc(from: Float32Array, to: Float32Array, foot: number, u: number) {
  const dx = to[foot] - from[foot];
  const dz = to[foot + 2] - from[foot + 2];
  const reach = Math.hypot(dx, dz);
  return reach < 0.015 ? 0 : Math.sin(Math.PI * u) * (0.03 + reach * 0.3);
}

export function samplePose(beat: number, out: Float32Array) {
  const b = ((beat % SET_BEATS) + SET_BEATS) % SET_BEATS;

  let index = KEYS.length - 1;
  for (let i = 0; i < KEYS.length; i++) {
    if (KEYS[i].at > b) {
      index = i - 1;
      break;
    }
  }
  const from = KEYS[index];
  const to = KEYS[(index + 1) % KEYS.length];
  const end = to.at <= from.at ? to.at + SET_BEATS : to.at;
  const raw = (b - from.at) / (end - from.at);
  const u = to.snap ? snap(raw) : smooth(raw);

  for (let i = 0; i < CHANNEL_COUNT; i++) out[i] = from.values[i] + (to.values[i] - from.values[i]) * u;

  if (!to.slide) {
    out[CH.footL + 1] += stepArc(from.values, to.values, CH.footL, raw);
    out[CH.footR + 1] += stepArc(from.values, to.values, CH.footR, raw);
  }
}

// How fast each channel chases the choreography. Heavier parts lag, which is what makes it read as weight.
export const FOLLOW = (() => {
  const rates = new Float32Array(CHANNEL_COUNT).fill(26);
  rates.fill(15, CH.head, CH.head + 3);
  rates.fill(16, CH.armL, CH.armR + 4);
  rates.fill(70, CH.footL, CH.footR + 6);
  return rates;
})();

const window01 = (b: number, start: number, length: number) => {
  const offset = ((b - start) % SET_BEATS + SET_BEATS) % SET_BEATS;
  return offset < length ? offset / length : -1;
};

// The two moves that are not poses: the whole body spinning, and the head leaving the neck.
export function gagsAt(beat: number) {
  const turnU = window01(beat, SPIN_START, 1.2);
  const tossU = window01(beat, TOSS_START, 2);
  return {
    turn: turnU < 0 ? 0 : smooth(turnU) * Math.PI * 2,
    pop: tossU < 0 ? 0 : 4 * tossU * (1 - tossU) * 0.44,
    spin: tossU < 0 ? 0 : smooth(tossU) * Math.PI * 2,
  };
}
