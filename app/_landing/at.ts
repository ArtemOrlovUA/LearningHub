/** Position of a node inside `root`, without its transforms. */
export function at(node: HTMLElement, root: HTMLElement) {
  let x = 0,
    y = 0,
    e: HTMLElement | null = node;
  while (e && e !== root) {
    x += e.offsetLeft;
    y += e.offsetTop;
    e = e.offsetParent as HTMLElement | null;
  }
  return { x, y, w: node.offsetWidth, h: node.offsetHeight };
}
