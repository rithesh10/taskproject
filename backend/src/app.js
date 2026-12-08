import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import prisma from './db/prisma.js';
import authRoutes from './routes/auth.js';
import contentRoutes from './routes/contents.js';
import publicRoutes from './routes/public.js';

const app = express();
const frontendDist = join(dirname(fileURLToPath(import.meta.url)), '../..', 'frontend', 'dist');
const allowedFrontendOrigins = (process.env.FRONTEND_ORIGINS || process.env.FRONTEND_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

if (process.env.RENDER === 'true') app.set('trust proxy', 1);
app.use(express.json({ limit: '256kb' }));
app.use(cookieParser());
app.use(cors({
  origin(origin, callback) {
    callback(null, !origin || allowedFrontendOrigins.includes(origin));
  },
  credentials: true,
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
  const requestOrigin = `${request.protocol}://${request.get('host')}`;
  const frontendOrigin = process.env.PUBLIC_FRONTEND_ORIGIN
    || (process.env.NODE_ENV === 'production' ? requestOrigin : process.env.BACKEND_PUBLIC_ORIGIN || requestOrigin);
  let redirectUrl = new URL(link.url, frontendOrigin);
  if (!['http:', 'https:'].includes(redirectUrl.protocol)) {
    return response.status(400).json({ error: 'Invalid destination URL.' });
  }

  // Older links may point at the Vite dev server. Keep their frontend path,
  // but move it to the backend origin that serves the built React app.
  if (redirectUrl.pathname.startsWith('/files/') && redirectUrl.origin !== new URL(frontendOrigin).origin) {
    redirectUrl = new URL(`${redirectUrl.pathname}${redirectUrl.search}${redirectUrl.hash}`, frontendOrigin);
    await prisma.urlShortner.update({ where: { code: request.params.code }, data: { url: redirectUrl.toString() } });
  }
  return response.redirect(302, redirectUrl.toString());
});
app.get('/files/:code', (_request, response) => response.sendFile(join(frontendDist, 'index.html')));
app.get('/p/:slug', (_request, response) => response.sendFile(join(frontendDist, 'index.html')));
app.use(express.static(frontendDist));
app.use((_request, response) => response.status(404).json({ error: 'Not found.' }));
app.use((error, _request, response, _next) => {
  console.error('Request failed:', error);
  response.status(error.status || 500).json({ error: error.status ? error.message : 'Something went wrong.' });
});

export default app;
