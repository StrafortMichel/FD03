'use strict';
// Real-database tests. They run only when DATABASE_URL (or DB_HOST/DB_NAME/DB_USER) is set,
// and need db/schema.sql + db/seed.sql loaded. They clean up what they insert.
require('../server/env');
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const skip = !(process.env.DATABASE_URL || process.env.DB_HOST) && 'no database configured';
let db, server, base;
const ids = {};

test.before(async () => {
  if (skip) return;
  db = require('../server/db').createPool();
  server = http.createServer(require('../server/app').createHandler({ db }));
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${server.address().port}`;
  const { places } = await (await fetch(`${base}/api/places`)).json();
  for (const p of places) ids[p.name] = p.id;
});
test.after(async () => { if (skip) return; await new Promise((r) => server.close(r)); await db.end(); });

const estimate = async (qs) => { const r = await fetch(`${base}/api/estimate?${qs}`); return { status: r.status, body: await r.json() }; };
const report = async (b) => { const r = await fetch(`${base}/api/reports`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }); return { status: r.status, body: await r.json() }; };

test('health + places from the real database (>= 10 places)', { skip }, async () => {
  assert.equal((await fetch(`${base}/api/health`)).status, 200);
  assert.ok(Object.keys(ids).length >= 10);
});

test('seed data: Poste Centrale -> Mvan place/day is a community median with a range', { skip }, async () => {
  const { status, body } = await estimate(`from=${ids['Poste Centrale']}&to=${ids['Mvan']}&type=place&period=day`);
  assert.equal(status, 200);
  assert.equal(body.source, 'community');
  assert.equal(body.recommendedPrice, 500);
  assert.equal(body.reportCount, 3);
  assert.deepEqual(body.priceRange, { min: 500, max: 550 });
});

test('fewer than 3 reports -> estimation; a new valid report is stored (201) and used', { skip }, async () => {
  const route = { originId: ids['Mvan'], destinationId: ids['Bastos'], rideType: 'place', period: 'day' };
  const qs = `from=${route.originId}&to=${route.destinationId}&type=place&period=day`;
  const before = (await estimate(qs)).body;
  assert.equal(before.isEstimate, true);
  assert.match(before.message, /estimation/i);
  const made = [];
  for (const price of [400, 400, 450]) { const r = await report({ ...route, price }); assert.equal(r.status, 201); made.push(r.body.reportId); }
  const after = (await estimate(qs)).body;
  assert.equal(after.source, 'community');
  assert.equal(after.recommendedPrice, 400);
  await db.execute(`DELETE FROM fare_reports WHERE id IN (${made.map(() => '?').join(',')})`, made);
});

test('invalid reports get 400 / 404 with a message', { skip }, async () => {
  const ok = { originId: ids['Mvan'], destinationId: ids['Bastos'], rideType: 'place', period: 'day', price: 400 };
  for (const bad of [{ ...ok, price: 99 }, { ...ok, price: 10001 }, { ...ok, destinationId: ok.originId }, { ...ok, rideType: 'bus' }, { ...ok, period: 'dawn' }, {}]) {
    const r = await report(bad);
    assert.equal(r.status, 400, JSON.stringify(bad));
    assert.ok(r.body.error);
  }
  assert.equal((await report({ ...ok, originId: 999999 })).status, 404);
});

test('database CHECK constraints and foreign keys reject bad rows directly', { skip }, async () => {
  const ins = (o, d, p) => db.execute("INSERT INTO fare_reports (origin_id, destination_id, price, ride_type, period) VALUES (?,?,?,'place','day')", [o, d, p]);
  await assert.rejects(ins(ids['Mvan'], ids['Bastos'], 50));
  await assert.rejects(ins(ids['Mvan'], ids['Bastos'], 20000));
  await assert.rejects(ins(ids['Mvan'], ids['Mvan'], 300));
  await assert.rejects(ins(ids['Mvan'], 999999, 300));
});

test('malformed URL does not crash the server', { skip }, async () => {
  const r = await fetch(`${base}/%E0%A4%A`);
  assert.equal(r.status, 400);
  assert.equal((await fetch(`${base}/api/health`)).status, 200); // still alive
});
