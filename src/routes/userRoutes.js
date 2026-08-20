import { Router } from 'express';
import { listMyRegistrations } from '../controllers/registrationController.js';
import { requireAuth } from '../middleware/auth.js';

export const userRoutes = Router();

userRoutes.get('/me/registrations', requireAuth, listMyRegistrations);
