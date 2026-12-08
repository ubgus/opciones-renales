// A soft mannequin built from turned parts and ball joints.
//
// Every limb is a tapered turned body whose rims land on the joint balls at
// both ends (rim on sphere), so nothing can come apart or sink. Joint
// positions are in centimetres, the person faces +x and the left side is +y.

import { G, A } from "./iso.mjs";

const add = G.add3, sub = G.sub3, mul = G.mul3, unit = G.unit3;

// Ellipsoid meridian along an axis: half-length a, radius b, as smooth knots.
function ellipsoid(a, b, from = -1, to = 1, n = 18) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = from + ((to - from) * i) / n;
    const s = a * t;
    const r = Math.max(0.05, b * Math.sqrt(Math.max(0, 1 - t * t)));
    out.push([s, r, 1]);
  }
  return out;
}

// Rounded cross-section for shoes and tabs.
function roundedRect(w, h, r, steps = 4) {
  const pts = [];
  const corners = [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 90], [-w / 2 + r, -h / 2 + r, 180], [w / 2 - r, -h / 2 + r, 270]];
  for (const [cx, cy, a0] of corners) {
    for (let i = 0; i <= steps; i++) {
      const a = ((a0 + (90 * i) / steps) * Math.PI) / 180;
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
  }
  return pts;
}

function shoe(b, name, heel, toe) {
  if (heel[2] === 0 && toe[2] === 0 && heel[1] === toe[1]) {
    // flat on the floor: a rounded sole box with a toe cap
    const x0 = Math.min(heel[0], toe[0]) - 2, x1 = Math.max(heel[0], toe[0]) + 2;
    b.box(name, { x: x0, y: heel[1] - 5.6, w: x1 - x0, d: 11.2, r: 4.6 }, 1.4, 5.4, { mat: "shoe", steps: 6, bevel: 0.6 });
    b.box(`${name}.sole`, { x: x0 - 0.4, y: heel[1] - 6, w: x1 - x0 + 0.8, d: 12, r: 5 }, 0, 1.4, { mat: "sole", steps: 6, bevel: 0.2 });
    return;
  }
  const dir = unit(sub(toe, heel));
  // u points up out of the sole, v across the foot
  const side = unit(G.cross3([0, 0, 1], dir));
  const up = unit(G.cross3(dir, side));
  const o = add(heel, mul(up, 4.2));
  const F = G.frameOf(o, dir, up, side);
  b.prism(name, F, roundedRect(8.4, 10.6, 3.4), -2, G.len3(sub(toe, heel)) + 2, { mat: "shoe" });
}

export function mannequin(b, J, { name = "person", mood = "awake", top = "sweater", bottom = "denim", legs = true } = {}) {
  const f = J.facing ?? [1, 0, 0];
  const up = [0, 0, 1];

  // pelvis (trousers) and chest (sweater), both turned about the trunk axis
  const trunk = unit(J.trunkAxis ?? up);
  b.turned(`${name}.pelvis`, G.frameAlong(J.pelvis, trunk), [[0, 10], [2.5, 13.4, 1], [7, 15, 1], [13, 15, 1], [17, 14]], { mat: bottom });
  b.turned(`${name}.chest`, G.frameAlong(J.chest, trunk), [[0, 15.9], [3, 15.2, 1], [13, 14.4, 1], [24, 16.8, 1], [31, 16, 1], [36, 12.4, 1], [38.5, 7]], { mat: top });
  // waistband seam on the trousers just under the sweater hem
  const neckBase = add(J.chest, mul(trunk, 37.5));
  b.turned(`${name}.neck`, G.frameAlong(neckBase, unit(sub(J.head, neckBase))), [[0, 5.4], [G.len3(sub(J.head, neckBase)) - 8, 5]], { mat: "skin" });

  // head: an ellipsoid on the neck, hair cap tilted back, nose, ear
  const headAxis = unit(J.headAxis ?? up);
  b.turned(`${name}.head`, G.frameAlong(J.head, headAxis), ellipsoid(11.6, 8.8), { mat: "skin" });
  const hairAxis = unit(add(headAxis, mul(f, -0.55)));
  b.turned(`${name}.hair`, G.frameAlong(J.head, hairAxis), ellipsoid(12.4, 9.6, 0.05, 1, 14), { mat: "hair" });
  const faceDir = unit(add(f, mul(headAxis, -0.05)));
  b.ball(`${name}.nose`, add(add(J.head, mul(faceDir, 9.4)), mul(headAxis, -1.6)), 1.9, { mat: "skin" });
  const sideY = J.side ?? [0, 1, 0];
  b.ball(`${name}.ear`, add(add(J.head, mul(sideY, 8.6)), mul(f, -0.8)), 2.3, { mat: "skin" });
  // eye: a small dark mark on the visible side of the face
  const eyeAt = add(J.head, mul(unit(add(add(mul(f, 0.82), mul(sideY, 0.5)), mul(headAxis, 0.22))), 9.2));
  const eye = b.at(eyeAt);
  const eyeSvg = mood === "asleep" || mood === "down"
    ? `<path d="M${(eye[0] - 1.9).toFixed(1)} ${(eye[1] - 0.2).toFixed(1)}q1.9 1.5 3.8 0" fill="none" stroke="#3a2a22" stroke-width="1.1" stroke-linecap="round"/>`
    : `<circle cx="${eye[0].toFixed(1)}" cy="${eye[1].toFixed(1)}" r="1.15" fill="#2a1d17"/>`;
  b.put(`${name}.eye`, eyeAt, eyeSvg, [b.R.solid(A.ball(eyeAt, 0.4, { name: `${name}.eye` }))], { bias: 0.4 });

  // arms
  for (const s of [-1, 1]) {
    const L = s > 0 ? "l" : "r";
    const sh = J[`shoulder_${L}`], el = J[`elbow_${L}`], wr = J[`wrist_${L}`];
    b.ball(`${name}.shoulder_${L}`, sh, 6.3, { mat: top });
    b.limb(`${name}.upperarm_${L}`, sh, el, 5.2, 4.4, 6.3, 4.8, { mat: top });
    b.ball(`${name}.elbow_${L}`, el, 4.8, { mat: top });
    b.limb(`${name}.forearm_${L}`, el, wr, 4.2, 3.4, 4.8, 3.6, { mat: top });
    b.ball(`${name}.wrist_${L}`, wr, 3.6, { mat: "skin" });
    const hd = J[`hand_${L}`] ?? add(wr, mul(unit(sub(wr, el)), 4.4));
    b.ball(`${name}.hand_${L}`, hd, 4.4, { mat: "skin" });
  }

  // legs
  if (legs) for (const s of [-1, 1]) {
    const L = s > 0 ? "l" : "r";
    const hp = J[`hip_${L}`], kn = J[`knee_${L}`], an = J[`ankle_${L}`];
    b.ball(`${name}.hip_${L}`, hp, 8.2, { mat: bottom });
    b.limb(`${name}.thigh_${L}`, hp, kn, 7.4, 6, 8.2, 6.4, { mat: bottom });
    b.ball(`${name}.knee_${L}`, kn, 6.4, { mat: bottom });
    b.limb(`${name}.shin_${L}`, kn, an, 5.6, 4.3, 6.4, 4.6, { mat: bottom });
    b.ball(`${name}.ankle_${L}`, an, 4.6, { mat: bottom });
    shoe(b, `${name}.shoe_${L}`, J[`heel_${L}`], J[`toe_${L}`]);
  }
}

// Seated in a chair, facing +x, hands resting on the thighs.
export const SEATED = (() => {
  const J = {
    pelvis: [30, 0, 47], chest: [30, 0, 63.5], head: [32, 0, 122], headAxis: [0.16, 0, 1],
    shoulder_l: [30, 19, 97], shoulder_r: [30, -19, 97],
    elbow_l: [33, 22, 74], elbow_r: [33, -22, 74],
    wrist_l: [57, 14, 64.5], wrist_r: [57, -14, 64.5],
    hip_l: [36, 9, 56], hip_r: [36, -9, 56],
    knee_l: [80, 10.5, 56], knee_r: [80, -10.5, 56],
    ankle_l: [83, 10.5, 12], ankle_r: [83, -10.5, 12],
    heel_l: [75, 10.5, 0], toe_l: [101, 10.5, 0], heel_r: [75, -10.5, 0], toe_r: [101, -10.5, 0],
  };
  // where the transfer set leaves the body (front of the lower abdomen, under the hem)
  J.exit = [45.4, 2, 63.4];
  return J;
})();

// Mid-stride, standing on the floor, facing +x.
export const WALKING = (() => {
  const J = {
    pelvis: [0, 0, 86], chest: [0, 0, 102], head: [3, 0, 160], headAxis: [0.05, 0, 1],
    shoulder_l: [0, 19, 136], shoulder_r: [0, -19, 136],
    elbow_l: [-10, 22, 110], elbow_r: [10, -22, 111],
    wrist_l: [-15, 21, 85], wrist_r: [25, -19, 88],
    hip_l: [3, 9, 92], hip_r: [3, -9, 92],
    knee_l: [20, 10.5, 50], knee_r: [-8, -10.5, 50],
    ankle_l: [24, 10.5, 9], ankle_r: [-30, -10.5, 14],
    heel_l: [17, 10.5, 0], toe_l: [43, 10.5, 0], heel_r: [-40, -10.5, 12], toe_r: [-15, -10.5, 0],
  };
  J.exit = [15.2, 6, 101];
  return J;
})();

// Lying on the back in bed, head towards -x on the pillow, face up.
// The mattress top is at z = 55; the legs lie under the blanket (not drawn).
export const LYING = (() => {
  const J = {
    facing: [0, 0, 1], side: [0, 1, 0], trunkAxis: [-1, 0, 0], headAxis: [-1, 0, 0.08],
    pelvis: [0, 0, 70.2], chest: [-16.4, 0, 70.2], head: [-75, 0, 73.5],
    shoulder_l: [-47, 19.5, 68.5], shoulder_r: [-47, -19.5, 68.5],
    elbow_l: [-22, 22.5, 61], elbow_r: [-22, -22.5, 61],
    wrist_l: [-4, 21, 59.4], wrist_r: [-4, -21, 59.4],
  };
  // exit site on the lower abdomen, just below the pyjama hem, on the near side
  J.exit = [-12.4, 9, 83.6];
  return J;
})();
