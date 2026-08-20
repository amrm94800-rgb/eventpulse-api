import { z } from 'zod';

const isoDate = z.string().datetime();

const baseEventBody = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(3000),
  category: z.string().trim().min(2).max(60),
  location: z.string().trim().min(2).max(160),
  startAt: isoDate,
  endAt: isoDate,
  capacity: z.coerce.number().int().positive().max(100000),
  priceCents: z.coerce.number().int().min(0).max(10000000).default(0)
});

const eventBody = baseEventBody.refine((data) => new Date(data.endAt) > new Date(data.startAt), {
    path: ['endAt'],
    message: 'endAt must be after startAt'
  });

export const createEventSchema = z.object({ body: eventBody });

export const updateEventSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: baseEventBody.partial().refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required'
  })
});

export const eventIdSchema = z.object({
  params: z.object({ id: z.string().uuid() })
});

export const listEventsSchema = z.object({
  query: z.object({
    search: z.string().trim().optional(),
    category: z.string().trim().optional(),
    status: z.enum(['draft', 'published', 'cancelled', 'completed']).optional(),
    from: isoDate.optional(),
    to: isoDate.optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(50).default(10)
  })
});

export const reviewSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    rating: z.coerce.number().int().min(1).max(5),
    comment: z.string().trim().max(1000).optional()
  })
});
