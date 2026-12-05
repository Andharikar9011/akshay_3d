// Frees a group's geometry and materials, leaving cached GLB data alone.
export function disposeTree(root, materials = {}) {
  const resources = new Set();
  root.traverse((o) => {
    if (o.isSprite) { resources.add(o.material); return; } // sprite geometry is shared by three
    if (!o.geometry) return;
    let owner = o;
    while (owner && !owner.userData.shared) owner = owner.parent;
    if (owner) return;
    resources.add(o.geometry);
    resources.add(o.material);
  });
  Object.values(materials).forEach((m) => m.isMaterial && resources.add(m));
  resources.forEach((resource) => resource.dispose());
  root.removeFromParent();
}
