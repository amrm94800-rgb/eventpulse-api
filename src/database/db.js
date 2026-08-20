import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';

const emptyState = () => ({
  users: [],
  events: [],
  registrations: [],
  reviews: []
});

let state;

export async function getDb() {
  if (state) return state;
  if (env.databaseFile === ':memory:') {
    state = emptyState();
    return state;
  }

  await fs.mkdir(path.dirname(env.databaseFile), { recursive: true });
  try {
    state = JSON.parse(await fs.readFile(env.databaseFile, 'utf8'));
  } catch {
    state = emptyState();
    await saveDb();
  }
  return state;
}

export async function saveDb() {
  if (env.databaseFile === ':memory:') return;
  await fs.mkdir(path.dirname(env.databaseFile), { recursive: true });
  await fs.writeFile(env.databaseFile, JSON.stringify(state || emptyState(), null, 2));
}

export async function resetDb() {
  state = undefined;
}

export function now() {
  return new Date().toISOString();
}
