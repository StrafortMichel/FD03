'use strict';
// Loads local secrets: .env.local first (exam requirement), then .env. Missing files are ignored.
// On Vercel the variables come from Project Settings, so nothing is read from disk there.
const path = require('node:path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '..', '.env.local') });
dotenv.config({ path: path.join(__dirname, '..', '.env') });
