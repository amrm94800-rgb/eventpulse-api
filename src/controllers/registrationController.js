import { v4 as uuid } from 'uuid';
import { getDb, now, saveDb } from '../database/db.js';
import { ApiError, notFound } from '../utils/errors.js';

function registeredCount(db, eventId) {
  return db.registrations.filter((item) => item.event_id === eventId && item.status === 'registered').length;
}

export async function registerForEvent(req, res, next) {
  try {
    const db = await getDb();
    const event = db.events.find((item) => item.id === req.validated.params.id);
    if (!event) throw notFound('Event');
    if (event.status !== 'published') throw new ApiError(400, 'Only published events accept registrations');
    if (event.organizer_id === req.user.id) throw new ApiError(400, 'Organizers cannot register for their own events');
    if (registeredCount(db, event.id) >= event.capacity) throw new ApiError(409, 'Event is sold out');

    const existing = db.registrations.find((item) => item.event_id === event.id && item.user_id === req.user.id);
    if (existing?.status === 'registered') throw new ApiError(409, 'User is already registered');

    if (existing) {
      existing.status = 'registered';
      existing.updated_at = now();
      await saveDb();
      return res.json({ registration: { id: existing.id, eventId: event.id, status: 'registered' } });
    }

    const timestamp = now();
    const registration = {
      id: uuid(),
      event_id: event.id,
      user_id: req.user.id,
      status: 'registered',
      created_at: timestamp,
      updated_at: timestamp
    };
    db.registrations.push(registration);
    await saveDb();
    res.status(201).json({ registration: { id: registration.id, eventId: event.id, status: 'registered' } });
  } catch (error) {
    next(error);
  }
}

export async function cancelRegistration(req, res, next) {
  try {
    const db = await getDb();
    const event = db.events.find((item) => item.id === req.validated.params.id);
    if (!event) throw notFound('Event');
    const registration = db.registrations.find(
      (item) => item.event_id === event.id && item.user_id === req.user.id && item.status === 'registered'
    );
    if (!registration) throw notFound('Registration');
    registration.status = 'cancelled';
    registration.updated_at = now();
    await saveDb();
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function listEventRegistrations(req, res, next) {
  try {
    const db = await getDb();
    const event = db.events.find((item) => item.id === req.validated.params.id);
    if (!event) throw notFound('Event');
    if (req.user.role !== 'admin' && event.organizer_id !== req.user.id) {
      throw new ApiError(403, 'Only the organizer or an admin can view registrations');
    }

    const data = db.registrations
      .filter((item) => item.event_id === event.id)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((item) => {
        const user = db.users.find((candidate) => candidate.id === item.user_id);
        return {
          id: item.id,
          status: item.status,
          createdAt: item.created_at,
          user: { id: user.id, name: user.name, email: user.email }
        };
      });
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

export async function listMyRegistrations(req, res, next) {
  try {
    const db = await getDb();
    const data = db.registrations
      .filter((item) => item.user_id === req.user.id)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((item) => {
        const event = db.events.find((candidate) => candidate.id === item.event_id);
        return {
          id: item.id,
          status: item.status,
          createdAt: item.created_at,
          event: { id: event.id, title: event.title, startAt: event.start_at, location: event.location }
        };
      });
    res.json({ data });
  } catch (error) {
    next(error);
  }
}
