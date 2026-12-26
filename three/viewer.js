// Shared three.js viewer for the 3D explainers: renderer, toon materials, an
// orthographic camera with preset views, orbit and keyboard controls, tap to
// name a part, flow dots, and a render loop that runs only while something moves.
//
// World units are centimetres, x to the person's right, y to the front, z up.
// three.js is right-handed, so seen from the front the person's right side is on
// the viewer's left, as when facing a real person.

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const VIEW_MOVE_S = 0.4; // preset view moves
const DEG = THREE.MathUtils.degToRad;

// Returns null when WebGL is not available; the page then shows its fallback.
export function createViewer({
  canvas, stage, target, fit, views, colors,
  aspect = 1.05,          // canvas height / width
  zoom = [0.8, 4],
  live = () => true,      // page wants motion (not paused); the viewer adds on-screen and visibility
  tick = () => {},        // (dt, moving) every frame; moving = live, on screen, motion allowed
  onPick = () => {},      // (part or null)
  onKey = () => false,    // (event) for page keys; return true when used
  onLost = () => {},
}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    return null;
  }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight("#fffaf2", "#b9a48c", 1.6));
  const sun = new THREE.DirectionalLight("#ffffff", 2.2);
  sun.position.set(-20, 60, 80);
  scene.add(sun);

  // Four-tone toon shading, like the anatomy kit's four shades.
  const ramp = new THREE.DataTexture(new Uint8Array([120, 165, 210, 255]), 4, 1, THREE.RedFormat);
  ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
  ramp.needsUpdate = true;
  const mats = {};
  const mat = (name, extra = {}) => {
    const key = name + JSON.stringify(extra);
    return (mats[key] ||= new THREE.MeshToonMaterial({ color: colors[name] || name, gradientMap: ramp, ...extra }));
  };

  const model = new THREE.Group();
  scene.add(model);
  const pickable = [];
  const add = (geo, m, part, parent = model) => {
    const mesh = new THREE.Mesh(geo, typeof m === "string" ? mat(m) : m);
    mesh.userData.part = part;
    parent.add(mesh);
    if (part) pickable.push(mesh);
    return mesh;
  };

  // ---- camera, views and controls -----------------------------------------
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 500);
  camera.up.set(0, 0, 1);
  const centre = new THREE.Vector3(...target); // what the camera turns round; a view may move it
  // az: angle in the floor plane from +x (the person's right) towards +y (front);
  // el: height above the floor plane, as in the anatomy kit.
  // Returns the camera's offset from the view's target.
  const place = (v) => {
    const a = DEG(v.az), e = DEG(v.el);
    return new THREE.Vector3(Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)).multiplyScalar(120);
  };
  camera.position.copy(place(views.start)).add(centre);
  camera.lookAt(centre);

  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(centre);
  controls.enablePan = false;
  controls.enableDamping = !reduced.matches;
  controls.dampingFactor = 0.15; // short glide after a drag
  controls.minZoom = zoom[0];
  controls.maxZoom = zoom[1];
  controls.maxPolarAngle = DEG(100);
  controls.update();
  // one finger: horizontal drag turns the model, vertical drag scrolls the page
  canvas.style.touchAction = "pan-y";

  function resize() {
    const w = stage.clientWidth, h = Math.round(w * aspect);
    renderer.setSize(w, h, false);
    camera.left = -fit / aspect; camera.right = fit / aspect;
    camera.top = fit; camera.bottom = -fit;
    camera.updateProjectionMatrix();
    invalidate();
  }
  new ResizeObserver(resize).observe(stage);

  const viewButtons = [...document.querySelectorAll("[data-view]")];
  let tween = null;
  function goTo(name) {
    const v = views[name];
    const d1 = place(v), c1 = new THREE.Vector3(...(v.target || target)), z1 = v.zoom ?? 1;
    for (const b of viewButtons) b.setAttribute("aria-pressed", String(b.dataset.view === name));
    if (reduced.matches) { centre.copy(c1); controls.target.copy(c1); camera.position.copy(d1).add(c1); camera.zoom = z1; camera.updateProjectionMatrix(); controls.update(); invalidate(); return; }
    // slerp the direction so the camera swings round the model instead of through it
    const d0 = camera.position.clone().sub(centre);
    const q = new THREE.Quaternion().setFromUnitVectors(d0.clone().normalize(), d1.clone().normalize());
    tween = { start: performance.now(), t: 0, d0, len0: d0.length(), len1: d1.length(), q, z0: camera.zoom, z1, c0: centre.clone(), c1 };
    invalidate();
  }
  function stepTween() {
    if (!tween) return;
    // wall-clock time, so slow frames do not stretch the move; ease-out starts at full speed
    tween.t = Math.min(1, (performance.now() - tween.start) / (VIEW_MOVE_S * 1000));
    const e = 1 - (1 - tween.t) ** 3;
    const q = new THREE.Quaternion().slerp(tween.q, e);
    centre.lerpVectors(tween.c0, tween.c1, e);
    controls.target.copy(centre);
    camera.position.copy(tween.d0).normalize().applyQuaternion(q).multiplyScalar(tween.len0 + (tween.len1 - tween.len0) * e).add(centre);
    camera.zoom = tween.z0 + (tween.z1 - tween.z0) * e;
    camera.updateProjectionMatrix();
    controls.update();
    if (tween.t >= 1) tween = null;
  }
  viewButtons.forEach((b) => b.addEventListener("click", () => goTo(b.dataset.view)));
  controls.addEventListener("start", () => { tween = null; for (const b of viewButtons) b.setAttribute("aria-pressed", "false"); });
  controls.addEventListener("change", invalidate);

  // keyboard on the canvas: arrows turn, + − zoom, 0 start view; other keys go to the page
  canvas.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; // browser shortcuts: print, page zoom
    const step = DEG(12);
    const off = camera.position.clone().sub(centre);
    const sph = new THREE.Spherical().setFromVector3(new THREE.Vector3(off.x, off.z, -off.y));
    let used = true;
    if (e.key === "ArrowLeft") sph.theta -= step;
    else if (e.key === "ArrowRight") sph.theta += step;
    else if (e.key === "ArrowUp") sph.phi = Math.max(0.15, sph.phi - step);
    else if (e.key === "ArrowDown") sph.phi = Math.min(controls.maxPolarAngle, sph.phi + step);
    else if (e.key === "+" || e.key === "=") camera.zoom = Math.min(controls.maxZoom, camera.zoom * 1.2);
    else if (e.key === "-" || e.key === "_") camera.zoom = Math.max(controls.minZoom, camera.zoom / 1.2);
    else if (e.key === "0" || e.key === "Home") { goTo("start"); e.preventDefault(); return; }
    else used = false;
    if (!used) { if (onKey(e)) { e.preventDefault(); invalidate(); } return; }
    e.preventDefault();
    tween = null;
    const v = new THREE.Vector3().setFromSpherical(sph);
    camera.position.set(v.x, -v.z, v.y).add(centre);
    camera.updateProjectionMatrix();
    controls.update();
    invalidate();
  });

  // ---- tap a part to name it ----------------------------------------------
  const ray = new THREE.Raycaster();
  let down = null, selected = null;
  canvas.addEventListener("pointerdown", (e) => { down = [e.clientX, e.clientY]; });
  canvas.addEventListener("pointerup", (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
    // see-through parts (fluid) are named only when nothing solid lies behind them
    const hits = ray.intersectObjects(pickable.filter((m) => m.visible && m.parent.visible), false);
    // The first solid part wins over see-through ones before it, unless it is only a
    // backdrop: then a faded part (`ghost`) in front of it is what was tapped.
    const first = hits.findIndex((h) => !seeThrough(h.object.material));
    const ghost = hits.slice(0, Math.max(0, first)).find((h) => h.object.userData.ghost);
    const hit = first < 0 ? hits[0] : (hits[first].object.userData.backdrop && ghost) || hits[first];
    select(hit ? hit.object.userData.part : null);
  });
  const seeThrough = (m) => (Array.isArray(m) ? m[0] : m).transparent;
  // teal line round the selected part: its back faces, pushed out along the normals.
  // `pull` moves it towards the camera, so it stays whole where the part is half
  // sunk in another. Drawn after everything solid but before the part (renderOrder).
  const outlineMat = (pull) => {
    const m = new THREE.MeshBasicMaterial({ color: "#0f766e", side: THREE.BackSide, depthWrite: false });
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader
        .replace("#include <begin_vertex>", "vec3 transformed = position + normalize(normal) * 0.09;")
        .replace("#include <project_vertex>", `#include <project_vertex>\ngl_Position.z -= ${pull.toFixed(1)} * abs(projectionMatrix[2][2]);`);
    };
    m.customProgramCacheKey = () => "outline" + pull;
    return m;
  };
  const outline = outlineMat(0.7), backdropOutline = outlineMat(0); // a backdrop's line must not cover what lies on it
  // a lit copy: warmer for shaded materials, less see-through for flat ones
  const highlight = (m) => {
    const c = m.clone();
    if (c.emissive) c.emissive.set("#5a4a2a");
    else c.opacity = Math.min(1, c.opacity + 0.25);
    return c;
  };
  function select(part) {
    selected = part === selected ? null : part;
    for (const m of pickable) {
      const on = selected && m.userData.part === selected;
      if (on && !m.userData.solo) {
        // give the highlighted mesh its own material so others stay as they are
        m.userData.base = m.material;
        m.material = Array.isArray(m.material) ? m.material.map(highlight) : highlight(m.material);
        m.userData.solo = true;
        if (!seeThrough(m.material)) {
          m.add(m.userData.outline = new THREE.Mesh(m.geometry, m.userData.backdrop ? backdropOutline : outline));
          m.userData.outline.renderOrder = 1;
          m.renderOrder = 2;
        }
      } else if (!on && m.userData.solo) {
        [].concat(m.material).forEach((x) => x.dispose());
        m.material = m.userData.base;
        m.userData.solo = false;
        if (m.userData.outline) {
          m.remove(m.userData.outline);
          m.userData.outline = null;
          m.renderOrder = 0;
        }
      }
    }
    onPick(selected);
    invalidate();
  }

  // ---- render loop: only while something moves and the figure is on screen --
  let onScreen = true, raf = 0, last = 0, dirty = true;
  function invalidate() { dirty = true; if (raf === 0) raf = requestAnimationFrame(frame); }
  const moving = () => live() && !reduced.matches && onScreen && !document.hidden;
  function frame(now) {
    raf = 0;
    const dt = last ? Math.min(0.06, (now - last) / 1000) : 0;
    last = now;
    const was = moving();
    tick(dt, was);
    stepTween();
    const gliding = controls.update();
    const going = moving() || tween || gliding;
    // `was`: the frame where motion stops still draws its final state
    if (dirty || going || was) renderer.render(scene, camera);
    dirty = false;
    if (going) raf = requestAnimationFrame(frame);
    else last = 0;
  }
  reduced.addEventListener("change", () => { controls.enableDamping = !reduced.matches; invalidate(); });
  document.addEventListener("visibilitychange", invalidate);
  if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; invalidate(); }).observe(stage);
  canvas.addEventListener("webglcontextlost", () => { cancelAnimationFrame(raf); raf = -1; onLost(); }, { once: true });

  resize();
  return { scene, model, camera, renderer, controls, ramp, reduced, add, mat, invalidate, goTo, select, start: () => goTo("start") };
}

// ---- geometry helpers --------------------------------------------------------

export const v3 = (p) => new THREE.Vector3(...p);

// A smooth tube through points, rounded at both ends. Returns the curve.
export function tube(viewer, pts, r, m, part, { radial = 18, density = 3 } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map(v3), false, "centripetal");
  const segs = Math.max(16, Math.ceil(curve.getLength() * density));
  viewer.add(new THREE.TubeGeometry(curve, segs, r, radial), m, part);
  for (const p of [pts[0], pts[pts.length - 1]]) viewer.add(new THREE.SphereGeometry(r, radial, 12), m, part).position.copy(v3(p));
  return curve;
}

// Flow dots along a route made of curve legs [curve, t0, t1] (t1 < t0 runs it
// backwards). Dots ride on the side of the tube that faces the camera, so the
// tube does not hide them. place(time, { reverse }) moves them.
export function flowDots(viewer, legs, { color, r, spacing = 4.5, speed = 3.2, size = 0.26 }) {
  const pts = [];
  for (const [c, t0, t1] of legs) {
    const n = Math.ceil(c.getLength() * 2 * Math.abs(t1 - t0)) + 2;
    for (let i = 0; i <= n; i++) pts.push(c.getPointAt(t0 + (t1 - t0) * (i / n)));
  }
  const acc = [0];
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const total = acc[acc.length - 1];
  const dotMat = new THREE.MeshBasicMaterial({ color });
  const ringMat = new THREE.MeshBasicMaterial({ color: "#fffaf0" });
  const group = new THREE.Group();
  viewer.model.add(group);
  const dots = [];
  const count = Math.max(3, Math.round(total / spacing));
  for (let i = 0; i < count; i++) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.CircleGeometry(size * 1.3, 16), ringMat));
    const inner = new THREE.Mesh(new THREE.CircleGeometry(size, 16), dotMat);
    inner.position.z = 0.01;
    g.add(inner);
    g.userData.phase = i / count;
    group.add(g);
    dots.push(g);
  }
  const at = (s) => {
    const d = s * total;
    let i = 1;
    while (i < acc.length - 1 && acc[i] < d) i++;
    const u = (d - acc[i - 1]) / (acc[i] - acc[i - 1] || 1);
    return { p: pts[i - 1].clone().lerp(pts[i], u), dir: pts[i].clone().sub(pts[i - 1]).normalize() };
  };
  const toCam = new THREE.Vector3();
  return {
    group,
    place(time, { reverse = false, still = false } = {}) {
      viewer.camera.getWorldDirection(toCam).negate();
      for (const g of dots) {
        let s = still ? (g.userData.phase + 0.5 / dots.length) % 1 : ((time * speed / total + g.userData.phase) % 1 + 1) % 1;
        if (reverse) s = 1 - s;
        const { p, dir } = at(s);
        const out = toCam.clone().addScaledVector(dir, -toCam.dot(dir));
        if (out.lengthSq() < 1e-6) out.set(0, 0, 1);
        g.position.copy(p).addScaledVector(out.normalize(), r + 0.03);
        g.quaternion.copy(viewer.camera.quaternion);
        g.scale.setScalar(Math.min(1, s * 10, (1 - s) * 10) || 0.001);
      }
    },
  };
}
