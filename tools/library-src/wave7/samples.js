// ---- Wave 7 (2026-12-08): stretches after the workout (Christian's stretching option) + burpee
// all holds: ease into the stretch, hold, ease out (hold() from homelib)
const turnY = a => [Math.sin(rad(a)), 0, Math.cos(rad(a))];                 // the body's right side when turned by a° (a > 0 = turned left)
const fwdY = a => [Math.cos(rad(a)), 0, -Math.sin(rad(a))];
const onBody = (p, a, x, z) => V.add(p, V.add(V.mul(fwdY(a), x), V.mul(turnY(a), z)));
const mat = (x0, x1, z0, z1) => ({ type: "poly", pts: [[x0, 1, z0], [x1, 1, z0], [x1, 1, z1], [x0, 1, z1]], cls: "an3pad2", z: -999 });
const stand = (J, a = 0, feet = 13) => { for (const [sd, zz] of SIDES) leg(J, sd, onBody([0, 1, 0], a, 0, feet * zz), fwdY(a), V.mul(fwdY(a), 12)); };
const hangArm = (J, sd, zz, a = 0) => arm(J, sd, onBody(J["hip" + sd], a, 4, 8 * zz), V.mul(fwdY(a), -1));
const sk = u => hold(u, .08, .3, .75, .95);

// chest stretch: left forearm against a rack upright, turn the chest away to the right
function chestStretch(u) {
  const J = {}, k = sk(u), a = -40 * k;
  trunk(J, [0, 86, 0], [0, 1, 0], turnY(a));
  stand(J, a * .6);
  const elb = [-6, 134, -50], hand = [-6, 162, -50];
  J.elbL = V.add(J.shoL, V.mul(V.norm(V.sub(elb, J.shoL)), 32)); J.wriL = V.add(J.elbL, V.mul(V.norm(V.sub(hand, J.elbL)), 30));
  hangArm(J, "R", 1, a);
  return { items: [...floor3(-60, 60, 70), post(-1, -56, 0, 190), ...body3(J, "all")], J };
}

// lat stretch: both hands on a rack upright at hip height, sit the hips back, arms long, head between the arms
function latStretch(u) {
  const J = {}, k = sk(u);
  trunk(J, [-4 - 14 * k, 84 - 12 * k, 0], sag(48 + 34 * k), [0, 0, 1], sag(70 + 30 * k));
  for (const [sd, zz] of SIDES) { leg(J, sd, [12, 1, 13 * zz], [1, 0, 0]); arm(J, sd, [80, 96, 4 * zz], [0, -1, 0]); }
  return { items: [...floor3(-60, 100, 50), post(88, 0, 0, 190), ...body(J)], J };
}

// cross-body shoulder stretch: right arm straight across the chest, left hand pulls it in above the elbow
function crossBody(u) {
  const J = {}, k = sk(u);
  trunk(J, [0, 86, 0], [0, 1, 0]);
  stand(J);
  arm(J, "R", V.lerp([6, 80, 22], [16, 132, -40], k), [1, 0.2, 0]);
  const grip = V.lerp([4, 80, -22], V.add(V.lerp(J.elbR, J.wriR, .15), [3, -3, 0]), k);
  arm(J, "L", grip, [1, -1, -0.6]);
  return { items: [...floor3(-50, 50, 50), ...body3(J, "all")], J };
}

// overhead triceps stretch: right elbow up beside the head, hand down the back; left hand eases the elbow back
function tricepsStretch(u) {   // matched to Christian's photos (2026-12-10)
  const J = {}, k = sk(u), k1 = sm(clamp01(k / 0.35)), k2 = sm(clamp01((k - 0.3) / 0.35)), k3 = sm(clamp01((k - 0.6) / 0.4));
  trunk(J, [0, 86, 0], [0, 1, 0], [0, 0, 1], V.norm([0.12 + 0.2 * k3, 1, 0]));   // chin drops a little in the hold
  stand(J);
  // 1: the arms rise in front of the body, forearms across in front of the face; 2: up over the head; 3: one hand down the back, the other on the elbow
  const front = (zz, a) => V.norm([Math.cos(rad(a)), Math.sin(rad(a)), 0.3 * zz]);
  const upR = V.norm(V.lerp(front(1, lerpN(-90, 55, k1)), V.norm([0.08, 1, 0.12]), k2));
  const upL = V.norm(V.lerp(front(-1, lerpN(-90, 40, k1)), V.norm([0.12, 0.8, -0.55]), k2));
  const elbR2 = V.add(J.shoR, V.mul(upR, 32)), wriR2 = V.add(elbR2, V.mul(V.norm(V.lerp([0.1, -1, 0], [0.15, 0.1, -1], k1)), 30));
  const elbR3 = V.add(J.shoR, V.mul(V.norm([0.05, 0.9, -0.35]), 32)), wriR3 = V.add(elbR3, V.mul(V.norm([-0.36, -0.93, -0.06]), 36));   // elbow up, hand down between the shoulder blades
  J.elbR = V.lerp(elbR2, elbR3, k3); J.wriR = V.lerp(wriR2, wriR3, k3);
  const elbL1 = V.add(J.shoL, V.mul(upL, 32)), wriL1 = V.add(elbL1, V.mul(V.norm(V.lerp([0.1, -1, 0], [0.15, 0.02, 1], k1)), 30));
  const J2 = { shoL: J.shoL }; arm(J2, "L", V.add(J.elbR, [0, 3, -2]), [0.1, 0.6, -1]);   // the other hand rests on the elbow
  J.elbL = V.lerp(elbL1, J2.elbL, k3); J.wriL = V.lerp(wriL1, J2.wriL, k3);
  return { items: [...floor3(-50, 50, 50), ...body3(J, "all")], J };
}

// wall biceps stretch: left palm flat on the wall behind, arm straight, turn the body away
function bicepsStretch(u) {
  const J = {}, k = sk(u), a = -28 * k;
  trunk(J, [0, 86, 0], [0, 1, 0], turnY(a));
  stand(J, a * .6);
  arm(J, "L", [-42, 128, -56], [0, -1, 0]);
  hangArm(J, "R", 1, a);
  return { items: [...floor3(-60, 60, 60), wallZ(-58, -80, 50, 190), ...body3(J, "all")], J };
}

// child's pose: from hands and knees, sit back toward the heels, arms long on the floor, forehead down
function childsPose(u) {
  const J = {}, k = sk(u);
  const pelvis = V.lerp([0, 48, 0], [-30, 30, 0], k), dir = V.norm(V.lerp([1, 0.02, 0], V.norm([1, -0.16, 0]), k));
  trunk(J, pelvis, dir, [0, 0, 1], V.norm(V.lerp([1, -0.15, 0], [0.8, -0.6, 0], k)));
  for (const [sd, zz] of SIDES) {
    setLeg(J, sd, [2, 3, 10 * zz], [-40, 3, 8 * zz], [-8, -2, 0]);
    arm(J, sd, V.lerp([50, 2, 17 * zz], [74, 2, 16 * zz], k), [-1, 0.6, 0.4 * zz]);
  }
  return { items: [...floor3(-60, 100, 40), mat(-50, 90, -24, 24), ...body(J)], J };
}

// standing quad stretch: left hand on a rack upright, right heel to the glute, knees together
function quadStretch(u) {
  const J = {}, k = sk(u);
  trunk(J, [0, 86, 0], sag(3 * k));
  leg(J, "L", [0, 1, -9], [1, 0, 0]);
  const kn = V.lerp([2, 45, 9], [-1, 44, 6], k), an = V.lerp([0, 2, 11], [-30, 74, 6], k);
  setLeg(J, "R", kn, an, V.lerp([12, 0, 0], V.mul(V.norm(V.sub(an, kn)), 10), sm(k)));   // the foot points on along the shin (toes back), never toward the glute
  arm(J, "L", [24, 118, -40], [0, -1, -1]);
  arm(J, "R", V.lerp(V.add(J.hipR, [4, -6, 8]), V.add(J.ankR, [0, 2, 4]), k), [-1, 0, 1]);
  return { items: [...floor3(-60, 60, 50), post(28, -46, 0, 190), ...body(J)], J };
}

// standing hip-flexor stretch: split stance, back heel up, tuck the pelvis, shift forward, back-side arm reaches up
function standingHipFlexor(u) {
  const J = {}, k = sk(u), aa = rad(lerpN(-88, 98, sm(hold(u, .04, .42, .7, .94))));
  trunk(J, [-4 + 8 * k, 80 - 4 * k, 0], V.norm([-0.04 * k, 1, 0]));
  leg(J, "L", [34, 1, -10], [1, 0, 0]);
  leg(J, "R", [-50, 10, 10], [1, 0, 0], [9, -9, 0]);
  arm(J, "L", V.add(J.hipL, [8, -4, -8]), [-1, 0, 0]);
  arm(J, "R", V.add(J.shoR, V.mul(V.norm([Math.cos(aa), Math.sin(aa), 0.1]), 58)), [0, 0, 1]);
  return { items: [...floor3(-70, 70, 40), ...body(J)], J };
}

// hamstring stretch: right heel on a bench, leg long, hinge forward with a flat back, hands slide down the thigh
function hamstringStretch(u) {
  const J = {}, k = sk(u);
  trunk(J, [-6 - 6 * k, 86 - 2 * k, 0], sag(8 + 34 * k), [0, 0, 1], sag(20 + 34 * k));
  leg(J, "L", [-4, 1, -10], [1, 0, 0]);
  leg(J, "R", [64, 34, 9], [0, 1, 0], [2, 11, 0]);
  const t = .25 + .35 * k;
  for (const [sd, zz] of SIDES) arm(J, sd, V.add(V.lerp(J.hipR, J.ankR, t), [0, 5, 7 * zz]), [-0.4, 0, zz]);
  return { items: [...floor3(-50, 100, 40), ...BENCH(46, 92, 32, 14), ...body(J)], J };
}

// figure-4 glute stretch: seated on a bench, right ankle over the left knee, lean forward with a long back
function figure4(u) {
  const J = {}, k = sk(u);
  trunk(J, [-6, 50, 0], sag(4 + 30 * k), [0, 0, 1], sag(10 + 30 * k));
  leg(J, "L", [40, 1, -12], [1, 1, 0]);
  const kneeL = J.kneL;
  leg(J, "R", V.add(kneeL, [4, 5, -2]), [0.3, 0.5, 1], [6, 2, -8]);
  arm(J, "L", V.add(J.ankR, [0, 4, 0]), [-0.4, -1, -0.6]);
  arm(J, "R", V.add(J.kneR, [0, 5, 0]), [-0.3, -1, 1]);
  return { items: [...floor3(-60, 80, 50), ...BENCH(-40, 20, 44, 14), ...body3(J, "all")], J };
}

// side lunge stretch: feet wide, sit into the left hip, right leg long, toes forward
function sideLunge(u) {
  const J = {}, k = sk(u);
  trunk(J, [-4 * k, 80 - 22 * k, -26 * k], sag(4 + 18 * k), V.norm([0, 0.15 * k, 1]));
  leg(J, "L", [0, 1, -44], [1, 0.1, -0.5]);
  leg(J, "R", [0, 1, 44], [1, 0, 0.2], [10, 0, 2]);
  arm(J, "L", V.add(V.lerp(J.hipL, J.kneL, .75), [10, 6, 0]), [-0.3, 0, -1]);
  arm(J, "R", V.add(V.lerp(J.hipR, J.kneR, .45), [10, 4, 0]), [-0.3, 0, 1]);
  return { items: [...floor3(-50, 50, 70), ...body3(J, "all")], J };
}

// knees-to-chest: lying on the back, hug both knees in, lower back long on the floor
function kneesToChest(u) {
  const J = {}, k = sk(u);
  J.pelvis = [0, 8, 0]; J.chest = [-50, 9, 0]; J.head = [-67, 11, 0];
  J.hipL = [0, 8, -9]; J.hipR = [0, 8, 9]; J.shoL = [-50, 9, -18]; J.shoR = [-50, 9, 18];
  for (const [sd, zz] of SIDES) {
    const kn = V.lerp([30, 36, 11 * zz], [-16, 38, 11 * zz], k), an = V.lerp([40, 1, 11 * zz], [14, 16, 11 * zz], k);
    setLeg(J, sd, kn, an, V.lerp([10, 0, 0], [10, 4, 0], k));
    arm(J, sd, V.lerp([-14, 3, 26 * zz], V.add(V.lerp(kn, an, .5), [0, 3, 4 * zz]), k), [0.4, 0.15, zz]);   // hands round the shins, elbows out to the sides
  }
  return { items: [...floor3(-90, 70, 40), mat(-80, 60, -24, 24), ...body(J)], J };
}

// doorway chest opener: forearms on two rack uprights at shoulder height, step through until the chest opens
function doorwayOpener(u) {
  const J = {}, k = sk(u);
  trunk(J, [-12 + 16 * k, 86, 0], sag(5 * k));
  leg(J, "L", [10 + 12 * k, 1, -11], [1, 0, 0]);
  leg(J, "R", [-22, 1, 11], [1, 0, 0]);
  for (const [sd, zz] of SIDES) {
    const elb = [0, 130, 46 * zz], hand = [0, 160, 46 * zz], sho = J["sho" + sd];
    J["elb" + sd] = V.add(sho, V.mul(V.norm(V.sub(elb, sho)), 32)); J["wri" + sd] = V.add(J["elb" + sd], V.mul(V.norm(V.sub(hand, J["elb" + sd])), 30));
  }
  return { items: [...floor3(-60, 60, 60), post(4, -52, 0, 190), post(4, 52, 0, 190), L3([4, 190, -52], [4, 190, 52], "an3col"), ...body3(J, "all")], J };
}

// burpee: hands down, jump the feet back to a plank, feet in, stand and jump with the arms up
const BP = {   // pelvis, trunk direction, head direction, feet (x, y), toe, hands (x, y)
  stand: { p: [0, 86], d: [0, 1], h: [0, 1], f: [0, 1], t: [12, 0], w: [4, 80], wz: 22 },
  down:  { p: [-14, 42], d: [0.94, 0.34], h: [0.9, -0.2], f: [4, 1], t: [12, 0], w: [40, 2], wz: 18 },
  plank: { p: [-4, 34], d: [0.94, 0.35], h: [0.95, 0.1], f: [-84, 4], t: [5, -4], w: [48, 2], wz: 18 },
  top:   { p: [0, 100], d: [0, 1], h: [0, 1], f: [0, 15], t: [10, -4], w: [8, 196], wz: 18 }
};
const BP_KEYS = [[0, "stand"], [.12, "down"], [.27, "plank"], [.42, "plank"], [.56, "down"], [.7, "stand"], [.8, "top"], [.9, "stand"], [1, "stand"]];
function burpee(u) {
  let i = 1; while (i < BP_KEYS.length - 1 && u > BP_KEYS[i][0]) i++;
  const [u0, a] = BP_KEYS[i - 1], [u1, b] = BP_KEYS[i], t = sm(clamp01((u - u0) / (u1 - u0))), A = BP[a], B = BP[b];
  const l2 = (p, q) => [lerpN(p[0], q[0], t), lerpN(p[1], q[1], t)];
  const P = l2(A.p, B.p), D = l2(A.d, B.d), H = l2(A.h, B.h), F = l2(A.f, B.f), T = l2(A.t, B.t), W = l2(A.w, B.w), wz = lerpN(A.wz, B.wz, t);
  const J = {};
  trunk(J, [P[0], P[1], 0], [D[0], D[1], 0], [0, 0, 1], [H[0], H[1], 0]);
  for (const [sd, zz] of SIDES) {
    leg(J, sd, [F[0], F[1], 12 * zz], [1, 0, 0], [T[0], T[1], 0]);
    arm(J, sd, [W[0], W[1], wz * zz], [-1, 0, 0.3 * zz]);
  }
  return { items: [...floor3(-100, 70, 40), ...body(J)], J };
}

const SAMPLES = {
  "st-chest": { cap: ["Forearm on the upright, elbow at shoulder height", "Turn the chest away, hold"], cam: camera(-62, 10, 118, 206, 0.86), dur: 8000, loop: true,
    frame: chestStretch, cues: [{ when: "all", pt: J => J.chest, text: "Turn away slowly" }] },
  "st-lat": { cap: ["Hands on the upright at hip height", "Sit the hips back, arms long, hold"], cam: camera(-22, 10, 104, 206, 0.8), dur: 8000, loop: true,
    frame: latStretch, cues: [{ when: "all", pt: J => J.pelvis, text: "Hips back" }] },
  "st-cross": { cap: ["Arm straight across the chest", "Pull it in above the elbow, hold"], cam: camera(-58, 10, 118, 206, 0.9), dur: 8000, loop: true,
    frame: crossBody, cues: [{ when: "all", pt: J => J.shoR, text: "Shoulder down" }] },
  "st-tri": { cap: ["Both arms up, elbows bent", "One hand down the back, other on the elbow, hold"], cam: camera(66, 8, 118, 300, 1.45), dur: 8000, loop: true,
    frame: tricepsStretch, cues: [{ when: "all", pt: J => J.head, text: "Head stays up" }] },
  "st-bi": { cap: ["Palm flat on the wall, arm straight", "Turn the body away, hold"], cam: camera(-40, 10, 118, 206, 0.86), dur: 8000, loop: true,
    frame: bicepsStretch, cues: [{ when: "all", pt: J => J.wriL, text: "Arm straight" }] },
  "st-child": { cap: ["Hands and knees on a mat", "Sit back toward the heels, arms long, breathe"], cam: camera(-28, 18, 112, 190, 0.95), dur: 8000, loop: true,
    frame: childsPose, cues: [{ when: "all", pt: J => J.wriR, text: "Reach long" }] },
  "st-quad": { cap: ["Hold on for balance", "Heel to the glute, knees together, hold"], cam: camera(8, 10, 118, 206, 0.86), dur: 8000, loop: true,
    frame: quadStretch, cues: [{ when: "all", pt: J => J.kneR, text: "Knees together" }] },
  "st-hfs": { cap: ["Split stance, back heel up", "Tuck the pelvis, shift forward, reach up"], cam: camera(-36, 10, 118, 206, 0.86), dur: 8000, loop: true,
    frame: standingHipFlexor, cues: [{ when: "all", pt: J => J.pelvis, text: "Tuck the tailbone" }] },
  "st-ham": { cap: ["Heel on the bench, leg long", "Hinge forward with a flat back, hold"], cam: camera(-26, 10, 108, 206, 0.84), dur: 8000, loop: true,
    frame: hamstringStretch, cues: [{ when: "all", pt: J => J.chest, text: "Flat back" }] },
  "st-fig4": { cap: ["Seated, ankle over the other knee", "Lean forward with a long back, hold"], cam: camera(-74, 12, 112, 206, 0.95), dur: 8000, loop: true,
    frame: figure4, cues: [{ when: "all", pt: J => J.chest, text: "Long back" }] },
  "st-side": { cap: ["Feet wide, toes forward", "Sit into one hip, other leg long, hold"], cam: camera(-70, 10, 118, 206, 0.86), dur: 8000, loop: true,
    frame: sideLunge, cues: [{ when: "all", pt: J => J.ankR, text: "Foot flat" }] },
  "st-ktc": { cap: ["Lying on your back", "Hug both knees in, breathe"], cam: camera(-10, 16, 132, 190, 1.3), dur: 8000, loop: true,
    frame: kneesToChest, cues: [{ when: "all", pt: J => J.pelvis, text: "Lower back long" }] },
  "st-door": { cap: ["Forearms on the uprights", "Step through until the chest opens, hold"], cam: camera(-42, 10, 118, 206, 0.84), dur: 8000, loop: true,
    frame: doorwayOpener, cues: [{ when: "all", pt: J => J.chest, text: "Chest forward" }] },
  "burpee": { cap: ["Hands down, jump back to a plank", "Feet in, stand and jump"], cam: camera(-22, 10, 132, 206, 0.74), dur: 2800, loop: true,
    frame: burpee, cues: [{ when: "all", pt: J => J.pelvis, text: "Land soft" }] }
};

const CARDS = [
  { section: "Stretches – after the workout" },
  { title: "Chest stretch", fam: "Chest · 30 s per side", keys: [["Chest stretch", "st-chest"]] },
  { title: "Doorway chest opener", fam: "Chest and shoulders · 30 s", keys: [["Doorway chest opener", "st-door"]] },
  { title: "Lat stretch", fam: "Lats · 30 s", keys: [["Lat stretch", "st-lat"]] },
  { title: "Cross-body shoulder stretch", fam: "Back of the shoulder · 30 s per side", keys: [["Cross-body shoulder stretch", "st-cross"]] },
  { title: "Overhead triceps stretch", fam: "Triceps · 30 s per side", keys: [["Overhead triceps stretch", "st-tri"]] },
  { title: "Wall biceps stretch", fam: "Biceps and forearm · 30 s per side", keys: [["Wall biceps stretch", "st-bi"]] },
  { title: "Child's pose", fam: "Back and lats · 30 s", keys: [["Child's pose", "st-child"]] },
  { title: "Knees-to-chest", fam: "Lower back · 30 s", keys: [["Knees-to-chest", "st-ktc"]] },
  { title: "Standing quad stretch", fam: "Front of the thigh · 30 s per side", keys: [["Standing quad stretch", "st-quad"]] },
  { title: "Standing hip-flexor stretch", fam: "Front of the hip · 30 s per side", keys: [["Standing hip-flexor stretch", "st-hfs"]] },
  { title: "Hamstring stretch", fam: "Back of the thigh · 30 s per side", keys: [["Hamstring stretch", "st-ham"]] },
  { title: "Figure-4 glute stretch", fam: "Glutes · 30 s per side", keys: [["Figure-4 glute stretch", "st-fig4"]] },
  { title: "Side lunge stretch", fam: "Inner thigh · 30 s per side", keys: [["Side lunge stretch", "st-side"]] },
  { section: "Cardio" },
  { title: "Burpee", fam: "Cardio · no equipment", keys: [["Burpee intervals", "burpee"]] }
];
