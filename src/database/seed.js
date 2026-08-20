import bcrypt from 'bcryptjs';
import { v4 as uuid } from 'uuid';
import { getDb, now, saveDb } from './db.js';

const users = [
  ['admin@eventpulse.test', 'Admin User', 'Admin123!', 'admin'],
  ['organizer@eventpulse.test', 'Organizer User', 'Organizer123!', 'organizer'],
  ['attendee@eventpulse.test', 'Attendee User', 'Attendee123!', 'attendee']
];

const db = await getDb();
db.users = [];
db.events = [];
db.registrations = [];
db.reviews = [];

const savedUsers = {};
for (const [email, name, password, role] of users) {
  const timestamp = now();
  const user = {
    id: uuid(),
    name,
    email,
    password_hash: await bcrypt.hash(password, 12),
    role,
    created_at: timestamp,
    updated_at: timestamp
  };
  savedUsers[role] = user.id;
  db.users.push(user);
}

const timestamp = now();
db.events.push({
  id: uuid(),
  organizer_id: savedUsers.organizer,
  title: 'Cairo Tech Summit',
  description: 'A practical conference for API builders, product engineers, and startup teams.',
  category: 'Technology',
  location: 'Cairo Innovation Hub',
  start_at: '2027-03-15T10:00:00.000Z',
  end_at: '2027-03-15T18:00:00.000Z',
  capacity: 200,
  price_cents: 25000,
  status: 'published',
  created_at: timestamp,
  updated_at: timestamp
});

await saveDb();
console.log('Seed data created.');
