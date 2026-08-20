import { v4 as uuid } from 'uuid';
import { getDb, now, saveDb } from '../database/db.js';
import { ApiError, notFound } from '../utils/errors.js';

export async function createReview(req, res, next) {
  try {
    const db = await getDb();
    const event = db.events.find((item) => item.id === req.validated.params.id);
    if (!event) throw notFound('Event');
    if (event.status === 'draft') throw new ApiError(400, 'Cannot review a draft event');

    const registration = db.registrations.find(
      (item) => item.event_id === event.id && item.user_id === req.user.id && item.status === 'registered'
    );
    if (!registration && req.user.role !== 'admin') {
      throw new ApiError(403, 'Only registered attendees can review this event');
    }

    const existing = db.reviews.find((item) => item.event_id === event.id && item.user_id === req.user.id);
    if (existing) throw new ApiError(409, 'User has already reviewed this event');

    const timestamp = now();
    const review = {
      id: uuid(),
      event_id: event.id,
      user_id: req.user.id,
      rating: req.validated.body.rating,
      comment: req.validated.body.comment || null,
      created_at: timestamp,
      updated_at: timestamp
    };
    db.reviews.push(review);
    await saveDb();

    res.status(201).json({
      review: {
        id: review.id,
        eventId: review.event_id,
        userId: review.user_id,
        rating: review.rating,
        comment: review.comment,
        createdAt: review.created_at
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function listReviews(req, res, next) {
  try {
    const db = await getDb();
    const event = db.events.find((item) => item.id === req.validated.params.id);
    if (!event) throw notFound('Event');
    const data = db.reviews
      .filter((item) => item.event_id === event.id)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((item) => {
        const user = db.users.find((candidate) => candidate.id === item.user_id);
        return {
          id: item.id,
          rating: item.rating,
          comment: item.comment,
          createdAt: item.created_at,
          user: { id: user.id, name: user.name }
        };
      });
    res.json({ data });
  } catch (error) {
    next(error);
  }
}
