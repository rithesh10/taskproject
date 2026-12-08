import jwt from 'jsonwebtoken';
import prisma from '../db/prisma.js';

export async function requireAuth(request, response, next) {
  const authorization = request.get('authorization') || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : null;
  if (!token) return response.status(401).json({ error: 'Please log in to continue.' });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'development-only-secret');
    const user = await prisma.user.findUnique({
      where: { id: Number(payload.sub) },
      select: { id: true, email: true, name: true },
    });
    if (!user) return response.status(401).json({ error: 'Your session has expired. Please log in again.' });
    request.user = user;
    return next();
  } catch {
    return response.status(401).json({ error: 'Your session has expired. Please log in again.' });
  }
}
