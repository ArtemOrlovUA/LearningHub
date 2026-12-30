interface Scene {
  el: Element;
  draw: (jump: boolean) => void;
  on: boolean;
}

/*
 * One clock for every canvas. It draws only what is on screen, and when more than two scenes
 * are visible they take turns. A person who asked for less motion gets one still picture.
 */
const scenes = new Set<Scene>();
let raf = 0;
let count = 0;
let query: MediaQueryList | undefined;
let observer: IntersectionObserver | undefined;

const media = () => (query ??= matchMedia('(prefers-reduced-motion: reduce)'));

export const isStill = () => media().matches;

function tick() {
  const visible = [...scenes].filter((scene) => scene.on);
  const share = visible.length > 2 ? 2 : 1;
  count++;
  visible.forEach((scene, i) => {
    if ((count + i) % share === 0) scene.draw(false);
  });
  raf = visible.length ? requestAnimationFrame(tick) : 0;
}

function wake() {
  if (isStill()) {
    cancelAnimationFrame(raf);
    raf = 0;
    scenes.forEach((scene) => scene.on && scene.draw(true));
  } else if (!raf) {
    raf = requestAnimationFrame(tick);
  }
}

/** Draws a scene while `el` is on screen. Returns a function that stops it. */
export function addScene(el: Element, draw: (jump: boolean) => void) {
  const scene: Scene = { el, draw, on: false };
  observer ??= new IntersectionObserver((entries) => {
    entries.forEach((entry) =>
      scenes.forEach((item) => {
        if (item.el === entry.target) item.on = entry.isIntersecting;
      }),
    );
    wake();
  });
  if (!scenes.size) media().addEventListener('change', wake);
  scenes.add(scene);
  observer.observe(el);

  return () => {
    scenes.delete(scene);
    if (![...scenes].some((item) => item.el === el)) observer?.unobserve(el);
    if (!scenes.size) media().removeEventListener('change', wake);
  };
}

/** Position of the pointer inside a node, also when the node is zoomed. */
export function spot(e: { clientX: number; clientY: number }, node: HTMLElement) {
  const r = node.getBoundingClientRect(),
    k = node.offsetWidth / r.width;
  return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k };
}
