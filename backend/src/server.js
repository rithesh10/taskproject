import 'dotenv/config';
import app from './app.js';
import prisma from './db/prisma.js';

const port = Number(process.env.PORT) || 3000;

async function startServer() {
  try {
    if ((process.env.NODE_ENV === 'production' || process.env.RENDER === 'true') && !process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET must be set in production.');
    }
    await prisma.$connect();
    app.listen(port, () => console.log(`Paste app listening at http://localhost:${port}`));
  } catch (error) {
    console.error('Could not connect to PostgreSQL. Server was not started.', error);
    process.exitCode = 1;
    await prisma.$disconnect();
  }
}

startServer();

async function shutdown() {
  await prisma.$disconnect();
  process.exit(0);
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
