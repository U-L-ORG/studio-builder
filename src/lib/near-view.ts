/**
 * Tells when an element comes within `margin` of what is on screen, and when it leaves again.
 * The margin only counts for the observer's root, so that has to be the list that scrolls:
 * with the window as root, items in a scrolling list are reported once they are already visible.
 */
export function watchNear(el: Element, margin: string, onChange: (near: boolean) => void): () => void {
  let root = el.parentElement;
  while (root && !/auto|scroll/.test(getComputedStyle(root).overflowY)) root = root.parentElement;
  const io = new IntersectionObserver((all) => onChange(all[all.length - 1].isIntersecting), { root: root === document.body || root === document.documentElement ? null : root, rootMargin: margin });
  io.observe(el);
  return () => io.disconnect();
}
