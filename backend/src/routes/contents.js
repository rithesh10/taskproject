import { Router } from 'express';
import { randomBytes } from 'node:crypto';
import prisma from '../db/prisma.js';
import { requireAuth } from '../middleware/require-auth.js';
import { getPublicFrontendOrigin } from '../config/public-urls.js';

const router = Router();
router.use(requireAuth);

function validateContent(body) {
  const { title, text, sharable, expiresInDays, viewLimit } = body ?? {};
  if (typeof text !== 'string' || !text.trim()) return 'Content text is required.';
  if (text.length > 200_000) return 'Content must be 200,000 characters or less.';
  if (title !== undefined && (typeof title !== 'string' || title.trim().length > 120)) return 'Title must be 120 characters or less.';
  if (sharable !== undefined && typeof sharable !== 'boolean') return 'Sharable must be true or false.';
  if (expiresInDays !== undefined && expiresInDays !== null && expiresInDays !== '') {
    const days = Number(expiresInDays);
    if (!Number.isInteger(days) || days < 1 || days > 365) return 'Expiry must be from 1 to 365 days.';
  }
  if (viewLimit !== undefined && viewLimit !== null && viewLimit !== '') {
    const views = Number(viewLimit);
    if (!Number.isInteger(views) || views < 1 || views > 1_000_000) return 'View limit must be from 1 to 1,000,000.';
  }
  return null;
}

function getData(body) {
  return {
    title: typeof body.title === 'string' && body.title.trim() ? body.title.trim() : 'Untitled content',
    text: body.text,
    sharable: body.sharable === true,
    expiresAt: body.expiresInDays ? new Date(Date.now() + Number(body.expiresInDays) * 86400000) : null,
    viewLimit: body.viewLimit ? Number(body.viewLimit) : null,
  };
}

const contentSelect = {
  id: true, slug: true, title: true, text: true, sharable: true,
  expiresAt: true, viewLimit: true, viewCount: true, createdAt: true,
  shortUrl: { select: { code: true } },
};

router.get('/', async (request, response) => {
  const contents = await prisma.contents.findMany({
    where: { userId: request.user.id },
    orderBy: { createdAt: 'desc' },
    select: { ...contentSelect, text: false },
  });
  return response.json({ contents });
});

router.post('/', async (request, response) => {
  const validationError = validateContent(request.body);
  if (validationError) return response.status(400).json({ error: validationError });
  const content = await prisma.contents.create({
    data: { ...getData(request.body), userId: request.user.id },
    select: contentSelect,
  });
  return response.status(201).json({ content });
});

router.get('/:id', async (request, response) => {
  const id = Number(request.params.id);
  if (!Number.isInteger(id)) return response.status(400).json({ error: 'Invalid content id.' });
  const content = await prisma.contents.findFirst({ where: { id, userId: request.user.id }, select: contentSelect });
  if (!content) return response.status(404).json({ error: 'Content not found.' });
  return response.json({ content });
});

router.put('/:id', async (request, response) => {
  const id = Number(request.params.id);
  if (!Number.isInteger(id)) return response.status(400).json({ error: 'Invalid content id.' });
  const validationError = validateContent(request.body);
  if (validationError) return response.status(400).json({ error: validationError });
  const exists = await prisma.contents.findFirst({ where: { id, userId: request.user.id }, select: { id: true } });
  if (!exists) return response.status(404).json({ error: 'Content not found.' });
  const content = await prisma.contents.update({ where: { id }, data: getData(request.body), select: contentSelect });
  return response.json({ content });
});

router.delete('/:id', async (request, response) => {
  const id = Number(request.params.id);
  if (!Number.isInteger(id)) return response.status(400).json({ error: 'Invalid content id.' });
  const deleted = await prisma.contents.deleteMany({ where: { id, userId: request.user.id } });
  if (!deleted.count) return response.status(404).json({ error: 'Content not found.' });
  return response.json({ ok: true });
});

router.post('/:id/share-link', async (request, response) => {
  const id = Number(request.params.id);
  if (!Number.isInteger(id)) return response.status(400).json({ error: 'Invalid content id.' });
  const content = await prisma.contents.findFirst({ where: { id, userId: request.user.id } });
  if (!content) return response.status(404).json({ error: 'Content not found.' });
  if (!content.sharable) return response.status(400).json({ error: 'Turn sharing on before creating a link.' });

  let frontendOrigin;
  try {
    frontendOrigin = getPublicFrontendOrigin();
  } catch (error) {
    console.error(error.message);
    return response.status(503).json({ error: 'Sharing is temporarily unavailable.' });
  }
  let link = await prisma.urlShortner.findUnique({ where: { contentId: content.id } });
  const code = link?.code || randomBytes(9).toString('base64url');
  const url = new URL(`/files/${encodeURIComponent(code)}`, frontendOrigin).toString();
  link = link
    ? await prisma.urlShortner.update({ where: { id: link.id }, data: { url }, select: { code: true } })
    : await prisma.urlShortner.create({ data: { contentId: content.id, code, url }, select: { code: true } });

  const shortLinkOrigin = process.env.BACKEND_PUBLIC_ORIGIN || `${request.protocol}://${request.get('host')}`;
  return response.json({ shortUrl: `${shortLinkOrigin}/s/${link.code}` });
});

export default router;
