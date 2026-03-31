import { Hono } from 'hono';
import { corsMiddleware, securityMiddleware, loggingMiddleware } from './middleware';
import routes from './routes';
import type { AppVariables, Env } from './types';

const app = new Hono<{ Bindings: Env; Variables: AppVariables }>();

// Apply middleware
app.use('*', corsMiddleware);
app.use('*', securityMiddleware);
app.use('*', loggingMiddleware);

// Mount routes
app.route('/', routes);

// 404 handler
app.notFound((c) => {
  return c.json({ error: 'Not found' }, 404);
});

// Error handler
app.onError((err, c) => {
  console.error('Unhandled error:', err);
  return c.json({ error: 'Internal server error' }, 500);
});

export default app;
