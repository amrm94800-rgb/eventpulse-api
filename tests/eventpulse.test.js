import request from 'supertest';
import { createApp } from '../src/app.js';
import { resetDb } from '../src/database/db.js';

const app = createApp();

afterEach(async () => {
  await resetDb();
});

function registerUser(overrides = {}) {
  const payload = {
    name: 'Test User',
    email: `user-${crypto.randomUUID()}@test.com`,
    password: 'Password123!',
    role: 'attendee',
    ...overrides
  };
  return request(app).post('/api/auth/register').send(payload);
}

async function createPublishedEvent(organizerToken, overrides = {}) {
  const event = {
    title: 'Backend Night',
    description: 'A focused meetup about backend APIs and production readiness.',
    category: 'Technology',
    location: 'Online',
    startAt: '2027-01-10T10:00:00.000Z',
    endAt: '2027-01-10T12:00:00.000Z',
    capacity: 2,
    priceCents: 0,
    ...overrides
  };

  const created = await request(app)
    .post('/api/events')
    .set('Authorization', `Bearer ${organizerToken}`)
    .send(event)
    .expect(201);

  await request(app)
    .post(`/api/events/${created.body.event.id}/publish`)
    .set('Authorization', `Bearer ${organizerToken}`)
    .expect(200);

  return created.body.event.id;
}

test('health endpoint reports service status', async () => {
  const res = await request(app).get('/health').expect(200);
  expect(res.body.status).toBe('ok');
});

test('user can register, login, and fetch profile', async () => {
  const created = await registerUser({ email: 'attendee@test.com' }).expect(201);
  expect(created.body.token).toBeTruthy();
  expect(created.body.user.passwordHash).toBeUndefined();

  const login = await request(app)
    .post('/api/auth/login')
    .send({ email: 'attendee@test.com', password: 'Password123!' })
    .expect(200);

  const profile = await request(app)
    .get('/api/auth/me')
    .set('Authorization', `Bearer ${login.body.token}`)
    .expect(200);
  expect(profile.body.user.email).toBe('attendee@test.com');
});

test('only organizers and admins can create events', async () => {
  const attendee = await registerUser().expect(201);

  await request(app)
    .post('/api/events')
    .set('Authorization', `Bearer ${attendee.body.token}`)
    .send({
      title: 'Nope',
      description: 'This should not be created by an attendee.',
      category: 'Test',
      location: 'Online',
      startAt: '2027-01-10T10:00:00.000Z',
      endAt: '2027-01-10T12:00:00.000Z',
      capacity: 10
    })
    .expect(403);
});

test('organizer can create, publish, update, and list events', async () => {
  const organizer = await registerUser({ role: 'organizer' }).expect(201);
  const eventId = await createPublishedEvent(organizer.body.token);

  await request(app)
    .patch(`/api/events/${eventId}`)
    .set('Authorization', `Bearer ${organizer.body.token}`)
    .send({ location: 'Alexandria' })
    .expect(200);

  const list = await request(app).get('/api/events?search=Backend').expect(200);
  expect(list.body.data).toHaveLength(1);
  expect(list.body.data[0].location).toBe('Alexandria');
});

test('registration respects capacity and prevents duplicates', async () => {
  const organizer = await registerUser({ role: 'organizer' }).expect(201);
  const attendeeOne = await registerUser().expect(201);
  const attendeeTwo = await registerUser().expect(201);
  const attendeeThree = await registerUser().expect(201);
  const eventId = await createPublishedEvent(organizer.body.token, { capacity: 2 });

  await request(app)
    .post(`/api/events/${eventId}/register`)
    .set('Authorization', `Bearer ${attendeeOne.body.token}`)
    .expect(201);
  await request(app)
    .post(`/api/events/${eventId}/register`)
    .set('Authorization', `Bearer ${attendeeOne.body.token}`)
    .expect(409);
  await request(app)
    .post(`/api/events/${eventId}/register`)
    .set('Authorization', `Bearer ${attendeeTwo.body.token}`)
    .expect(201);
  await request(app)
    .post(`/api/events/${eventId}/register`)
    .set('Authorization', `Bearer ${attendeeThree.body.token}`)
    .expect(409);
});

test('registered attendee can review an event once', async () => {
  const organizer = await registerUser({ role: 'organizer' }).expect(201);
  const attendee = await registerUser().expect(201);
  const eventId = await createPublishedEvent(organizer.body.token);

  await request(app)
    .post(`/api/events/${eventId}/register`)
    .set('Authorization', `Bearer ${attendee.body.token}`)
    .expect(201);

  await request(app)
    .post(`/api/events/${eventId}/reviews`)
    .set('Authorization', `Bearer ${attendee.body.token}`)
    .send({ rating: 5, comment: 'Excellent event.' })
    .expect(201);

  await request(app)
    .post(`/api/events/${eventId}/reviews`)
    .set('Authorization', `Bearer ${attendee.body.token}`)
    .send({ rating: 4 })
    .expect(409);
});

test('organizer cannot modify another organizer event', async () => {
  const owner = await registerUser({
    role: 'organizer',
    email: 'owner@test.com'
  }).expect(201);

  const otherOrganizer = await registerUser({
    role: 'organizer',
    email: 'other-organizer@test.com'
  }).expect(201);

  const eventId = await createPublishedEvent(owner.body.token);

  await request(app)
    .patch(`/api/events/${eventId}`)
    .set('Authorization', `Bearer ${otherOrganizer.body.token}`)
    .send({ location: 'Unauthorized Location' })
    .expect(403);
});