import crypto from 'node:crypto';

export function createPantryStore(initialItems = []) {
  const items = new Map();
  for (const item of initialItems) {
    items.set(item.id, { ...item });
  }

  return {
    listByUser(userId) {
      if (!userId) throw new Error('userId is required');
      return Array.from(items.values())
        .filter((i) => i.userId === userId)
        .sort((a, b) => a.name.localeCompare(b.name));
    },

    addItem(userId, { name, quantity = 1, unit = 'pcs', expiryDate = null }) {
      if (!userId) throw new Error('userId is required');
      const trimmed = String(name || '').trim();
      if (!trimmed) throw new Error('Item name is required');
      const qty = Number(quantity);
      if (!Number.isFinite(qty) || qty < 0) throw new Error('Quantity must be a non-negative number');

      const record = {
        id: crypto.randomUUID(),
        userId,
        name: trimmed,
        quantity: qty,
        unit: String(unit || 'pcs').trim() || 'pcs',
        expiryDate: expiryDate ? String(expiryDate) : null,
        updatedAt: new Date().toISOString(),
      };
      items.set(record.id, record);
      return { ...record };
    },

    updateItem(userId, id, patch = {}) {
      const existing = items.get(id);
      if (!existing || existing.userId !== userId) return null;
      const updated = {
        ...existing,
        ...(patch.name !== undefined ? { name: String(patch.name).trim() } : {}),
        ...(patch.quantity !== undefined ? { quantity: Number(patch.quantity) } : {}),
        ...(patch.unit !== undefined ? { unit: String(patch.unit).trim() } : {}),
        ...(patch.expiryDate !== undefined ? { expiryDate: patch.expiryDate ? String(patch.expiryDate) : null } : {}),
        updatedAt: new Date().toISOString(),
      };
      if (!updated.name) throw new Error('Item name is required');
      if (!Number.isFinite(updated.quantity) || updated.quantity < 0) {
        throw new Error('Quantity must be a non-negative number');
      }
      items.set(id, updated);
      return { ...updated };
    },

    deleteItem(userId, id) {
      const existing = items.get(id);
      if (!existing || existing.userId !== userId) return false;
      return items.delete(id);
    },
  };
}
