// The wall's collapse transition: the chosen console's logo flies from its
// row in the left list to the centre while the list and stage recede, and
// the boot layer takes over underneath.

export function collapseWall({ root, chip, reduced }) {
  if (!chip || reduced) {
    root.classList.add('is-collapsing');
    return new Promise((resolve) => setTimeout(resolve, reduced ? 40 : 620));
  }
  const source = chip.querySelector('.logo') || chip;
  const rect = source.getBoundingClientRect();
  const fly = source.cloneNode(true);
  fly.classList.add('collapse-fly');
  Object.assign(fly.style, {
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
  });
  document.body.appendChild(fly);
  root.classList.add('is-collapsing');

  const targetX = window.innerWidth / 2 - (rect.left + rect.width / 2);
  const targetY = window.innerHeight / 2 - (rect.top + rect.height / 2);
  const scale = Math.max(2.4, Math.min(4, Math.min(window.innerWidth, window.innerHeight) / (rect.height * 6)));

  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        fly.style.transform = `translate(${targetX}px, ${targetY}px) scale(${scale})`;
        fly.style.opacity = '0';
      });
    });
    window.setTimeout(() => {
      fly.remove();
      resolve();
    }, 680);
  });
}
