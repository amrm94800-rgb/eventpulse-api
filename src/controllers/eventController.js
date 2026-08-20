import { v4 as uuid } from 'uuid';
import { getDb, now, saveDb } from '../database/db.js';
import { ApiError, notFound } from '../utils/errors.js';
import { mapEvent } from '../utils/mappers.js';

function enrichEvent(db, event) {
  if (!event) return null;
  const organizer = db.users.find((user) => user.id === event.organizer_id);
  const registrations = db.registrations.filter((item) => item.event_id === event.id && item.status === 'registered');
  const reviews = db.reviews.filter((item) => item.event_id === event.id);
  const average_rating = reviews.length
    ? Math.round((reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length) * 100) / 100
    : null;
  return mapEvent({ ...event, organizer_name: organizer?.name, registered_count: registrations.length, average_rating });
}

function assertCanManage(user, event) {
  if (user.role !== 'admin' && event.organizerId !== user.id) {
    throw new ApiError(403, 'Only the organizer or an admin can manage this event');
  }
}

export async function listEvents(req, res, next) {
  try {
    const { search, category, status, from, to, page, limit } = req.validated.query;
    const db = await getDb();
    const normalizedSearch = search?.toLowerCase();
    let events = db.events.filter((event) => event.status === (status || 'published'));

    if (normalizedSearch) {
      events = events.filter((event) =>
        [event.title, event.description, event.location].some((field) => field.toLowerCase().includes(normalizedSearch))
      );
    }
    if (category) events = events.filter((event) => event.category === category);
    if (from) events = events.filter((event) => event.start_at >= from);
    if (to) events = events.filter((event) => event.start_at <= to);

    events.sort((a, b) => a.start_at.localeCompare(b.start_at));
    const total = events.length;
    const offset = (page - 1) * limit;

    res.json({
      data: events.slice(offset, offset + limit).map((event) => enrichEvent(db, event)),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
}

export async function getEvent(req, res, next) {
  try {
    const db = await getDb();
    const event = enrichEvent(db, db.events.find((item) => item.id === req.validated.params.id));
    if (!event) throw notFound('Event');
    res.json({ event });
  } catch (error) {
    next(error);
  }
}

export async function createEvent(req, res, next) {
  try {
    const data = req.validated.body;
    const db = await getDb();
    const timestamp = now();
    const event = {
      id: uuid(),
      organizer_id: req.user.id,
      title: data.title,
      description: data.description,
      category: data.category,
      location: data.location,
      start_at: data.startAt,
      end_at: data.endAt,
      capacity: data.capacity,
      price_cents: data.priceCents,
      status: 'draft',
      created_at: timestamp,
      updated_at: timestamp
    };
    db.events.push(event);
    await saveDb();
    res.status(201).json({ event: enrichEvent(db, event) });
  } catch (error) {
    next(error);
  }
}

export async function updateEvent(req, res, next) {
  try {
    const db = await getDb();
    const event = db.events.find((item) => item.id === req.validated.params.id);
    if (!event) throw notFound('Event');
    const enriched = enrichEvent(db, event);
    assertCanManage(req.user, enriched);

    const data = req.validated.body;
    const nextStart = data.startAt || event.start_at;
    const nextEnd = data.endAt || event.end_at;
    if (new Date(nextEnd) <= new Date(nextStart)) throw new ApiError(400, 'endAt must be after startAt');
    if (data.capacity && data.capacity < enriched.registeredCount) {
      throw new ApiError(400, 'Capacity cannot be lower than current registrations');
    }

    Object.assign(event, {
      ...(data.title !== undefined ? { title: data.title } : {}),
      ...(data.description !== undefined ? { description: data.description } : {}),
      ...(data.category !== undefined ? { category: data.category } : {}),
      ...(data.location !== undefined ? { location: data.location } : {}),
      ...(data.startAt !== undefined ? { start_at: data.startAt } : {}),
      ...(data.endAt !== undefined ? { end_at: data.endAt } : {}),
      ...(data.capacity !== undefined ? { capacity: data.capacity } : {}),
      ...(data.priceCents !== undefined ? { price_cents: data.priceCents } : {}),
      updated_at: now()
    });
    await saveDb();

    res.json({ event: enrichEvent(db, event) });
  } catch (error) {
    next(error);
  }
}

export async function deleteEvent(req, res, next) {
  try {
    const db = await getDb();
    const event = db.events.find((item) => item.id === req.validated.params.id);
    if (!event) throw notFound('Event');
    assertCanManage(req.user, enrichEvent(db, event));
    db.events = db.events.filter((item) => item.id !== event.id);
    db.registrations = db.registrations.filter((item) => item.event_id !== event.id);
    db.reviews = db.reviews.filter((item) => item.event_id !== event.id);
    await saveDb();
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function setEventStatus(req, res, next) {
  try {
    const db = await getDb();
    const event = db.events.find((item) => item.id === req.validated.params.id);
    if (!event) throw notFound('Event');
    assertCanManage(req.user, enrichEvent(db, event));
    event.status = req.path.endsWith('/cancel') ? 'cancelled' : 'published';
    event.updated_at = now();
    await saveDb();
    res.json({ event: enrichEvent(db, event) });
  } catch (error) {
    next(error);
  }
}
