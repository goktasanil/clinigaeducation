import {
  DirectionalLight,
  HemisphereLight,
  Mesh,
  PerspectiveCamera,
  Scene,
  Texture,
  WebGLRenderer,
  type Group,
  type Material,
  type BufferGeometry,
} from "three";
import { journeyProgress } from "@/lib/presentation-motion";

type Model = {
  root: Group;
  update: (time: number, progress: number, selection: number, x: number, y: number) => void;
};
export type Stage = { refresh: () => void; dispose: () => void };
const clamp = (n: number) => Math.min(1, Math.max(0, n));

function release(root: Group) {
  const materials = new Set<Material>();
  const geometry = new Set<BufferGeometry>();
  const textures = new Set<Texture>();
  root.traverse((node) => {
    if (!("geometry" in node && "material" in node)) return;
    const mesh = node as Mesh;
    geometry.add(mesh.geometry);
    for (const mat of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      materials.add(mat);
      for (const property of Object.values(mat))
        if (property instanceof Texture) textures.add(property);
    }
  });
  textures.forEach((t) => t.dispose());
  materials.forEach((m) => m.dispose());
  geometry.forEach((g) => g.dispose());
}

export function mountCampus(
  box: HTMLDivElement,
  kind: "globe" | "folio" | "portal",
  create: () => Model,
  settings: () => { paused: boolean; selection: number },
): Stage | null {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  if (!context) return null;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.15, 24);
  camera.position.z = 6.5;
  const key = new DirectionalLight(0xffe8cc, 3);
  key.position.set(-4, 5, 4);
  const rim = new DirectionalLight(0x92e5ff, 4);
  rim.position.set(4, 3, -4);
  let model: Model;
  try {
    model = create();
  } catch (error) {
    renderer.dispose();
    throw error;
  }
  scene.add(new HemisphereLight(0xfffbf4, 0x8a96ca, 2.1), key, rim, model.root);
  const section = box.closest("section") ?? box;
  let running = false,
    lost = false,
    frame = 0,
    last = 0,
    elapsed = 0,
    size = 0;
  let x = 0,
    y = 0,
    goalX = 0,
    goalY = 0,
    focus = settings().selection;
  let progress = 0;
  function draw(now: number) {
    frame = 0;
    if (!running || lost || document.hidden) return;
    const { paused, selection } = settings();
    const dt = Math.min(0.06, (now - last) / 1000);
    if (!paused && now - last < 30) {
      refresh();
      return;
    }
    last = now;
    const side = box.clientWidth;
    if (!side) return;
    const pixels = Math.min(Math.round(side * Math.min(window.devicePixelRatio || 1, 1.75)), 1080);
    if (size !== pixels) {
      renderer.setSize(pixels, pixels, false);
      size = pixels;
    }
    if (!paused) {
      elapsed += dt;
      const ease = 1 - Math.exp(-dt * 5);
      focus += (selection - focus) * ease;
      x += (goalX - x) * ease;
      y += (goalY - y) * ease;
    } else {
      focus = selection;
    }
    model.update(elapsed, progress, kind === "globe" ? selection : focus, x, y);
    renderer.render(scene, camera);
    if (!box.hasAttribute("data-live")) box.dataset.live = "true";
    if (!paused) refresh();
  }
  function refresh() {
    if (!frame && running && !lost && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function measure() {
    if (!running) return;
    if (!settings().paused) {
      const rect = section.getBoundingClientRect();
      progress =
        kind !== "folio"
          ? clamp((76 - rect.top) / rect.height)
          : journeyProgress(rect.top, rect.height, window.innerHeight);
    }
    refresh();
  }
  function pointer(e: PointerEvent) {
    if (!running || settings().paused || e.pointerType !== "mouse") return;
    goalX = (2 * e.clientX) / window.innerWidth - 1;
    goalY = 1 - (2 * e.clientY) / window.innerHeight;
  }
  function onLoss(event: Event) {
    event.preventDefault();
    lost = true;
    box.removeAttribute("data-live");
  }
  function onRestore() {
    lost = false;
    refresh();
  }
  const viewport = new IntersectionObserver(([entry]) => {
    running = entry.isIntersecting;
    measure();
  });
  const resize = new ResizeObserver(measure);
  box.append(canvas);
  viewport.observe(box);
  resize.observe(box);
  window.addEventListener("pointermove", pointer, { passive: true });
  window.addEventListener("scroll", measure, { passive: true });
  document.addEventListener("visibilitychange", refresh);
  canvas.addEventListener("webglcontextlost", onLoss);
  canvas.addEventListener("webglcontextrestored", onRestore);
  return {
    refresh: measure,
    dispose() {
      running = false;
      cancelAnimationFrame(frame);
      viewport.disconnect();
      resize.disconnect();
      window.removeEventListener("pointermove", pointer);
      window.removeEventListener("scroll", measure);
      document.removeEventListener("visibilitychange", refresh);
      canvas.removeEventListener("webglcontextlost", onLoss);
      canvas.removeEventListener("webglcontextrestored", onRestore);
      box.removeAttribute("data-live");
      canvas.remove();
      release(model.root);
      renderer.dispose();
    },
  };
}
