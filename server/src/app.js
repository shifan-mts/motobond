import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { env, isProduction, isTest } from './config/env.js';
import { healthRouter, metaRouter } from './routes/meta.routes.js';
import { productRouter } from './routes/products.routes.js';
import { inventoryRouter } from './routes/inventory.routes.js';
import { vendorRouter } from './routes/vendors.routes.js';
import { dashboardRouter } from './routes/dashboard.routes.js';
import { enquiryRouter } from './routes/enquiries.routes.js';
import { notFoundHandler } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp(options = {}) {
  const serveClient = options.serveClient ?? isProduction;
  const distDir = options.distDir ?? path.resolve(__dirname, '../../client/dist');
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(helmet({ contentSecurityPolicy: isProduction ? undefined : false }));
  app.use(cors({ origin: env.CLIENT_ORIGIN }));
  app.use(compression());
  if (!isTest) app.use(morgan(isProduction ? 'combined' : 'dev'));
  app.use(express.json({ limit: '100kb' }));

  app.use(
    rateLimit({
      windowMs: 60 * 1000,
      limit: 300,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      skip: () => isTest,
      handler: (_req, res) => {
        res.status(429).json({
          success: false,
          error: { code: 'RATE_LIMITED', message: 'Too many requests. Please try again shortly.' },
        });
      },
    }),
  );

  app.use('/api', healthRouter);
  app.use('/api/meta', metaRouter);
  app.use('/api/products', productRouter);
  app.use('/api/inventory', inventoryRouter);
  app.use('/api/vendors', vendorRouter);
  app.use('/api/dashboard', dashboardRouter);
  app.use('/api/enquiries', enquiryRouter);

  if (serveClient) {
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir, { index: false }));
      app.get('*', (req, res, next) => {
        if (req.path.startsWith('/api')) return next();
        return res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
