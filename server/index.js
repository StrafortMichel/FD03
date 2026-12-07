'use strict';
require('./env');
const { createPool } = require('./db');
const { createHandler } = require('./app');

const db = createPool();
const handler = createHandler({ db });
const port = Number(process.env.PORT || 3000);
require('node:http').createServer(handler).listen(port, () => {
  console.log(`TaxiP is running at http://localhost:${port}`);
});
