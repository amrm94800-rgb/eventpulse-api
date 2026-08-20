import { Router } from 'express';
import {
  createEvent,
  deleteEvent,
  getEvent,
  listEvents,
  setEventStatus,
  updateEvent
} from '../controllers/eventController.js';
import {
  cancelRegistration,
  listEventRegistrations,
  registerForEvent
} from '../controllers/registrationController.js';
import { createReview, listReviews } from '../controllers/reviewController.js';
import { requireAuth, requireRoles } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createEventSchema,
  eventIdSchema,
  listEventsSchema,
  reviewSchema,
  updateEventSchema
} from '../schemas/eventSchemas.js';

export const eventRoutes = Router();

eventRoutes.get('/', validate(listEventsSchema), listEvents);
eventRoutes.get('/:id', validate(eventIdSchema), getEvent);
eventRoutes.post('/', requireAuth, requireRoles('organizer', 'admin'), validate(createEventSchema), createEvent);
eventRoutes.patch('/:id', requireAuth, validate(updateEventSchema), updateEvent);
eventRoutes.delete('/:id', requireAuth, validate(eventIdSchema), deleteEvent);
eventRoutes.post('/:id/publish', requireAuth, validate(eventIdSchema), setEventStatus);
eventRoutes.post('/:id/cancel', requireAuth, validate(eventIdSchema), setEventStatus);
eventRoutes.post('/:id/register', requireAuth, requireRoles('attendee', 'admin'), validate(eventIdSchema), registerForEvent);
eventRoutes.delete('/:id/register', requireAuth, validate(eventIdSchema), cancelRegistration);
eventRoutes.get('/:id/registrations', requireAuth, validate(eventIdSchema), listEventRegistrations);
eventRoutes.post('/:id/reviews', requireAuth, validate(reviewSchema), createReview);
eventRoutes.get('/:id/reviews', validate(eventIdSchema), listReviews);
