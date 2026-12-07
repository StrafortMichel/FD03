'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { createHandler } = require('../server/app');

const testPlaces = [
  { id: 1, name: 'Poste Centrale', neighbourhood: 'Centre-ville', latitude: 3.8667, longitude: 11.5167 },
  { id: 2, name: 'Mvan', neighbourhood: 'Mvan', latitude: 3.8329, longitude: 11.5231 }
];

function createFakeDb({ reports = [] } = {}) {
  return {
    async execute(sql, params = []) {
      if (sql.includes('FROM places ORDER BY')) return [testPlaces, []];
      if (sql.includes('FROM places WHERE id IN')) {
        const ids = params.map(Number);
        return [testPlaces.filter((place) => ids.includes(place.id)), []];
      }
      if (sql.includes('SELECT price FROM fare_reports')) return [reports, []];
      if (sql.includes('INSERT INTO fare_reports')) return [{ insertId: 99 }, []];
      throw new Error(`Unexpected SQL in test: ${sql}`);
    }
  };
}

async function withServer(db, callback) {
  const server = http.createServer(createHandler({ db }));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try { await callback(base); }
  finally { await new Promise((resolve) => server.close(resolve)); }
}

test('GET /api/places returns locations', async () => {
  await withServer(createFakeDb(), async (base) => {
    const response = await fetch(`${base}/api/places`);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.places.length, 2);
  });
});

test('GET /api/estimate uses the median with 3 matching reports', async () => {
  await withServer(createFakeDb({ reports: [{ price: 500 }, { price: 500 }, { price: 5000 }] }), async (base) => {
    const response = await fetch(`${base}/api/estimate?from=1&to=2&type=place&period=day`);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.recommendedPrice, 500);
    assert.equal(body.source, 'community');
    assert.equal(body.reportCount, 3);
  });
});

test('GET /api/estimate rejects identical locations', async () => {
  await withServer(createFakeDb(), async (base) => {
    const response = await fetch(`${base}/api/estimate?from=1&to=1&type=place&period=day`);
    assert.equal(response.status, 400);
  });
});

test('POST /api/reports validates price and stores valid report', async () => {
  await withServer(createFakeDb(), async (base) => {
    const invalid = await fetch(`${base}/api/reports`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ originId: 1, destinationId: 2, price: 10001, rideType: 'place', period: 'day' })
    });
    assert.equal(invalid.status, 400);
    const valid = await fetch(`${base}/api/reports`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ originId: 1, destinationId: 2, price: 500, rideType: 'place', period: 'day' })
    });
    const body = await valid.json();
    assert.equal(valid.status, 201);
    assert.equal(body.reportId, 99);
  });
});

test('GET / serves the responsive frontend', async () => {
  await withServer(createFakeDb(), async (base) => {
    const response = await fetch(`${base}/`);
    const html = await response.text();
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /text\/html/);
    assert.match(html, /TaxiP Yaoundé/);
    assert.match(html, /estimate-form/);
  });
});
