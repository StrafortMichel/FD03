'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');
const {
  haversineDistanceKm,
  calculateRecommendation
} = require('./estimator');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const VALID_TYPES = new Set(['place', 'course']);
const VALID_PERIODS = new Set(['day', 'night']);

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(JSON.stringify(payload));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 10_000) {
        reject(Object.assign(new Error('Request body is too large.'), { statusCode: 413 }));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try { resolve(JSON.parse(body)); }
      catch { reject(Object.assign(new Error('Invalid JSON body.'), { statusCode: 400 })); }
    });
    req.on('error', reject);
  });
}

function serveStatic(req, res, pathname) {
  const requested = pathname === '/' ? '/index.html' : pathname;
  let decoded;
  try { decoded = decodeURIComponent(requested); }
  catch { return sendJson(res, 400, { error: 'Malformed URL.' }); }
  const filePath = path.resolve(PUBLIC_DIR, `.${decoded}`);
  if (!filePath.startsWith(`${PUBLIC_DIR}${path.sep}`) && filePath !== path.join(PUBLIC_DIR, 'index.html')) {
    return sendJson(res, 403, { error: 'Forbidden.' });
  }
  fs.readFile(filePath, (error, content) => {
    if (error) return sendJson(res, 404, { error: 'Page not found.' });
    const ext = path.extname(filePath).toLowerCase();
    const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };
    res.writeHead(200, { 'Content-Type': types[ext] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' });
    res.end(content);
  });
}

function createHandler({ db }) {
  const handle = async function handler(req, res) {
    const requestUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = requestUrl.pathname;

    if (req.method === 'GET' && pathname === '/api/health') {
      try {
        await db.execute('SELECT 1');
        return sendJson(res, 200, { status: 'ok', database: 'connected' });
      } catch (error) {
        console.error('GET /api/health:', error.message);
        return sendJson(res, 503, { status: 'error', database: 'unreachable' });
      }
    }

    if (req.method === 'GET' && pathname === '/api/places') {
      try {
        const [rows] = await db.execute(
          'SELECT id, name, neighbourhood, latitude, longitude FROM places ORDER BY name ASC'
        );
        return sendJson(res, 200, { places: rows });
      } catch (error) {
        console.error('GET /api/places:', error.message);
        return sendJson(res, 500, { error: 'Unable to load places. Check the database connection.' });
      }
    }

    if (req.method === 'GET' && pathname === '/api/estimate') {
      const fromId = Number(requestUrl.searchParams.get('from'));
      const toId = Number(requestUrl.searchParams.get('to'));
      const rideType = requestUrl.searchParams.get('type');
      const period = requestUrl.searchParams.get('period');
      if (!Number.isInteger(fromId) || fromId < 1 || !Number.isInteger(toId) || toId < 1) {
        return sendJson(res, 400, { error: 'Choose a valid origin and destination.' });
      }
      if (fromId === toId) return sendJson(res, 400, { error: 'Origin and destination must be different.' });
      if (!VALID_TYPES.has(rideType)) return sendJson(res, 400, { error: 'Ride type must be place or course.' });
      if (!VALID_PERIODS.has(period)) return sendJson(res, 400, { error: 'Period must be day or night.' });

      try {
        const [places] = await db.execute(
          'SELECT id, name, neighbourhood, latitude, longitude FROM places WHERE id IN (?, ?)',
          [fromId, toId]
        );
        if (places.length !== 2) return sendJson(res, 404, { error: 'Origin or destination was not found.' });
        const origin = places.find((place) => Number(place.id) === fromId);
        const destination = places.find((place) => Number(place.id) === toId);
        const distanceKm = haversineDistanceKm(origin.latitude, origin.longitude, destination.latitude, destination.longitude);
        const [reports] = await db.execute(
          `SELECT price FROM fare_reports
           WHERE origin_id = ? AND destination_id = ? AND ride_type = ? AND period = ?
             AND report_date >= DATE_SUB(CURDATE(), INTERVAL 90 DAY)
           ORDER BY report_date DESC`,
          [fromId, toId, rideType, period]
        );
        const recommendation = calculateRecommendation({ reports, distanceKm, rideType, period });
        return sendJson(res, 200, {
          origin: { id: origin.id, name: origin.name },
          destination: { id: destination.id, name: destination.name },
          rideType,
          period,
          distanceKm: Number(distanceKm.toFixed(2)),
          currency: 'XAF',
          ...recommendation
        });
      } catch (error) {
        console.error('GET /api/estimate:', error.message);
        return sendJson(res, 500, { error: 'Unable to calculate the fare. Please try again.' });
      }
    }

    if (req.method === 'POST' && pathname === '/api/reports') {
      let body;
      try { body = await readJson(req); }
      catch (error) { return sendJson(res, error.statusCode || 400, { error: error.message }); }
      const originId = Number(body.originId);
      const destinationId = Number(body.destinationId);
      const price = Number(body.price);
      const rideType = body.rideType;
      const period = body.period;
      if (!Number.isInteger(originId) || originId < 1 || !Number.isInteger(destinationId) || destinationId < 1) {
        return sendJson(res, 400, { error: 'Choose a valid origin and destination.' });
      }
      if (originId === destinationId) return sendJson(res, 400, { error: 'Origin and destination must be different.' });
      if (!Number.isInteger(price) || price < 100 || price > 10000) {
        return sendJson(res, 400, { error: 'Reported price must be a whole number between 100 and 10,000 FCFA.' });
      }
      if (!VALID_TYPES.has(rideType)) return sendJson(res, 400, { error: 'Ride type must be place or course.' });
      if (!VALID_PERIODS.has(period)) return sendJson(res, 400, { error: 'Period must be day or night.' });
      try {
        const [places] = await db.execute('SELECT id FROM places WHERE id IN (?, ?)', [originId, destinationId]);
        if (places.length !== 2) return sendJson(res, 404, { error: 'Origin or destination was not found.' });
        const [result] = await db.execute(
          `INSERT INTO fare_reports (origin_id, destination_id, price, ride_type, period, report_date)
           VALUES (?, ?, ?, ?, ?, CURDATE())`,
          [originId, destinationId, price, rideType, period]
        );
        return sendJson(res, 201, { message: 'Thank you. Your fare report has been saved.', reportId: result.insertId });
      } catch (error) {
        console.error('POST /api/reports:', error.message);
        return sendJson(res, 500, { error: 'Unable to save your report. Please try again.' });
      }
    }

    if (pathname.startsWith('/api/')) return sendJson(res, 404, { error: 'API endpoint not found.' });
    if (req.method === 'GET' || req.method === 'HEAD') return serveStatic(req, res, pathname);
    return sendJson(res, 405, { error: 'Method not allowed.' });
  };
  // Safety net: an unexpected error must never crash the server process.
  return async function safeHandler(req, res) {
    try { await handle(req, res); }
    catch (error) {
      console.error('Unhandled error:', error.message);
      if (!res.headersSent) sendJson(res, 500, { error: 'Unexpected server error.' });
      else res.end();
    }
  };
}

module.exports = { createHandler };
