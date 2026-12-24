import test from 'node:test';
import assert from 'node:assert/strict';
import { createPantryStore } from '../src/store.mjs';
import { createAppServer } from '../src/server.mjs';

test('store enforces per-user isolation and CRUD', () => {
  const store = createPantryStore();
  const milk = store.addItem('alice', { name: 'Milk', quantity: 2, unit: 'L', expiryDate: '2027-01-10' });
  store.addItem('bob', { name: 'Rice', quantity: 1, unit: 'kg' });

  assert.equal(store.listByUser('alice').length, 1);
  assert.equal(store.listByUser('bob').length, 1);
  assert.equal(store.updateItem('bob', milk.id, { quantity: 5 }), null);
  assert.equal(store.deleteItem('bob', milk.id), false);

  const updated = store.updateItem('alice', milk.id, { quantity: 3 });
  assert.equal(updated.quantity, 3);
  assert.equal(store.deleteItem('alice', milk.id), true);
  assert.equal(store.listByUser('alice').length, 0);
});

test('HTTP API isolates users via x-user-id header', async () => {
  const server = createAppServer();
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    const createRes = await fetch(`${base}/api/items`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-user-id': 'alice' },
      body: JSON.stringify({ name: 'Eggs', quantity: 12, unit: 'pcs' }),
    });
    assert.equal(createRes.status, 201);

    const aliceList = await (await fetch(`${base}/api/items`, { headers: { 'x-user-id': 'alice' } })).json();
    const bobList = await (await fetch(`${base}/api/items`, { headers: { 'x-user-id': 'bob' } })).json();

    assert.equal(aliceList.items.length, 1);
    assert.equal(aliceList.items[0].name, 'Eggs');
    assert.equal(bobList.items.length, 0);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
