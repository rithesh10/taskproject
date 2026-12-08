import express from 'express';
import cors from 'cors';
import prisma from './db/prisma.js';
import authRoutes from './routes/auth.js';
import contentRoutes from './routes/contents.js';
import publicRoutes from './routes/public.js';
import { getPublicFrontendOrigin } from './config/public-urls.js';

const app = express();
const allowedFrontendOrigins = (process.env.FRONTEND_ORIGINS || process.env.FRONTEND_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

if (process.env.RENDER === 'true') app.set('trust proxy', 1);
app.use(express.json({ limit: '256kb' }));
app.use(cors({
  origin(origin, callback) {
    callback(null, !origin || allowedFrontendOrigins.includes(origin));
  },
}));
app.get('/api/health', (_request, response) => response.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/contents', contentRoutes);
app.use('/api/public', publicRoutes);
app.get('/s/:code', async (request, response) => {
  const link = await prisma.urlShortner.findUnique({
    where: { code: request.params.code },
    select: { url: true },
  });
  if (!link?.url) {
    return response.status(404).json({ error: 'This short link does not exist.' });
  }
  let frontendOrigin;
  try {
    frontendOrigin = getPublicFrontendOrigin();
  } catch (error) {
    console.error(error.message);
    return response.status(503).json({ error: 'Sharing is temporarily unavailable.' });
  }
  const redirectUrl = new URL(`/files/${encodeURIComponent(request.params.code)}`, frontendOrigin);
  if (link.url !== redirectUrl.toString()) {
    await prisma.urlShortner.update({ where: { code: request.params.code }, data: { url: redirectUrl.toString() } });
  }
  return response.redirect(302, redirectUrl.toString());
});
app.use((_request, response) => response.status(404).json({ error: 'Not found.' }));
app.use((error, _request, response, _next) => {
  console.error('Request failed:', error);
  response.status(error.status || 500).json({ error: error.status ? error.message : 'Something went wrong.' });
});

export default app;
