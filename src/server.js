import { createApp } from './app.js';
import { env } from './config/env.js';
import { getDb } from './database/db.js';

await getDb();

createApp().listen(env.port, () => {
  console.log(`EventPulse API listening on http://localhost:${env.port}`);
});
