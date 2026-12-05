// Layout facts shared by the 3D code and the page; no Three.js import, so it stays out of the 3D bundle.
export function boardScale(formFactor) {
  if (formFactor === 'Mini-ITX') return [0.74, 0.62];
  if (formFactor === 'Micro-ATX') return [1, 0.8];
  return [1, 1];
}
