import bcrypt from 'bcryptjs';
import { v4 as uuid } from 'uuid';
import { getDb, now, saveDb } from '../database/db.js';
import { ApiError } from '../utils/errors.js';
import { publicUser } from '../utils/mappers.js';
import { signToken } from '../utils/tokens.js';

export async function register(req, res, next) {
  try {
    const { name, email, password, role } = req.validated.body;
    const db = await getDb();
    if (db.users.some((user) => user.email === email)) {
      throw new ApiError(409, 'Email is already registered');
    }

    const user = {
      id: uuid(),
      name,
      email,
      role,
      password_hash: await bcrypt.hash(password, 12),
      created_at: now(),
      updated_at: now()
    };
    db.users.push(user);
    await saveDb();

    res.status(201).json({ user: publicUser(user), token: signToken(user) });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.validated.body;
    const db = await getDb();
    const user = db.users.find((item) => item.email === email);
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      throw new ApiError(401, 'Invalid email or password');
    }

    res.json({ user: publicUser(user), token: signToken(user) });
  } catch (error) {
    next(error);
  }
}

export async function me(req, res) {
  res.json({ user: publicUser(req.user) });
}
