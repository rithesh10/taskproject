import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../db/prisma.js';
import { requireAuth } from '../middleware/require-auth.js';

const router = Router();
function createToken(userId) {
  return jwt.sign({}, process.env.JWT_SECRET || 'development-only-secret', {
    subject: String(userId),
    expiresIn: '7d',
  });
}

router.post('/register', async (request, response) => {
  const { name, email, password } = request.body ?? {};
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) return response.status(400).json({ error: 'Enter a valid email address.' });
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    return response.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
  }
  if (name !== undefined && (typeof name !== 'string' || name.trim().length > 80)) {
    return response.status(400).json({ error: 'Name must be 80 characters or less.' });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { email: cleanEmail, name: name?.trim() || null, passwordHash },
      select: { id: true, email: true, name: true },
    });
    const token = createToken(user.id);
    return response.status(201).json({ user, token });
  } catch (error) {
    if (error.code === 'P2002') return response.status(409).json({ error: 'An account with that email already exists.' });
    console.error('Account registration failed:', error);
    return response.status(500).json({ error: 'Could not create your account.' });
  }
});

router.post('/login', async (request, response) => {
  const email = typeof request.body?.email === 'string' ? request.body.email.trim().toLowerCase() : '';
  const password = request.body?.password;
  if (!email || typeof password !== 'string') return response.status(400).json({ error: 'Email and password are required.' });

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user?.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) {
      return response.status(401).json({ error: 'Email or password is incorrect.' });
    }
    const token = createToken(user.id);
    return response.json({ user: { id: user.id, email: user.email, name: user.name }, token });
  } catch (error) {
    console.error('Login failed:', error);
    return response.status(500).json({ error: 'Could not log in right now.' });
  }
});

router.post('/logout', (_request, response) => response.json({ ok: true }));

router.get('/me', requireAuth, (request, response) => response.json({ user: request.user }));

router.delete('/account', requireAuth, async (request, response) => {
  const password = request.body?.password;
  if (typeof password !== 'string') return response.status(400).json({ error: 'Enter your password to delete your account.' });
  const userWithHash = await prisma.user.findUnique({ where: { id: request.user.id } });
  if (!userWithHash?.passwordHash || !(await bcrypt.compare(password, userWithHash.passwordHash))) {
    return response.status(401).json({ error: 'Password is incorrect.' });
  }
  await prisma.user.delete({ where: { id: request.user.id } });
  return response.json({ ok: true });
});

export default router;
