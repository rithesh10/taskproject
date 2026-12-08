import { Router } from 'express';
import prisma from '../db/prisma.js';

const router = Router();

router.get('/:code', async (request, response) => {
  const link = await prisma.urlShortner.findUnique({
    where: { code: request.params.code },
    include: { content: true },
  });
  const content = link?.content;
  if (!content || !content.sharable) return response.status(404).json({ error: 'This link is unavailable.' });
  if (content.expiresAt && content.expiresAt <= new Date()) return response.status(410).json({ error: 'This content has expired.' });
  if (content.viewLimit !== null && content.viewCount >= content.viewLimit) {
    return response.status(410).json({ error: 'This content has reached its view limit.' });
  }

  const claimed = await prisma.contents.updateMany({
    where: {
      id: content.id,
      OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
      ...(content.viewLimit !== null ? { viewCount: { lt: content.viewLimit } } : {}),
    },
    data: { viewCount: { increment: 1 } },
  });
  if (claimed.count !== 1) return response.status(410).json({ error: 'This content is no longer available.' });
  const latest = await prisma.contents.findUnique({ where: { id: content.id }, select: { viewCount: true } });

  return response.json({
    title: content.title,
    text: content.text,
    createdAt: content.createdAt,
    expiresAt: content.expiresAt,
    viewCount: latest?.viewCount ?? content.viewCount + 1,
    viewLimit: content.viewLimit,
  });
});

export default router;
