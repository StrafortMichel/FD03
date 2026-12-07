'use strict';
require('../server/env');
const { createPool } = require('../server/db');
const { createHandler } = require('../server/app');

let handler;
module.exports = async (req, res) => {
  try {
    if (!handler) handler = createHandler({ db: createPool() });
    return handler(req, res);
  } catch (error) {
    console.error('TaxiP serverless initialization:', error.message);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.end(JSON.stringify({ error: 'Server configuration error. Check database environment variables.' }));
  }
};
