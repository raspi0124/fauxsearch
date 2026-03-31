import { createMiddleware } from 'hono/factory';
import type { AppVariables, Env } from './types';

export const corsMiddleware = createMiddleware(async (c, next) => {
  await next();
  
  c.header('Access-Control-Allow-Origin', '*');
  c.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  c.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  c.header('Access-Control-Max-Age', '86400');
});

export const securityMiddleware = createMiddleware<{ Bindings: Env }>(async (c, next) => {
  await next();
  
  // Security headers
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('X-Frame-Options', 'DENY');
  c.header('X-XSS-Protection', '1; mode=block');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Note: CSP is now embedded in generated HTML via meta tag
});

export const loggingMiddleware = createMiddleware<{ Bindings: Env; Variables: AppVariables }>(async (c, next) => {
  const start = Date.now();
  const requestId = crypto.randomUUID();
  
  c.set('requestId', requestId);
  
  try {
    await next();
  } finally {
    const duration = Date.now() - start;
    const logEntry = {
      requestId,
      method: c.req.method,
      path: c.req.path,
      status: c.res.status,
      duration,
      timestamp: new Date().toISOString(),
      userAgent: c.req.header('User-Agent'),
      ip: c.req.header('CF-Connecting-IP'),
    };
    
    // Log to console for development
    console.log(JSON.stringify(logEntry));
    
    // Optionally store in R2 for production
    try {
      if (c.env.LOGS) {
        const logKey = `logs/${new Date().toISOString().split('T')[0]}/${requestId}.json`;
        await c.env.LOGS.put(logKey, JSON.stringify(logEntry));
      }
    } catch (error) {
      console.warn('Failed to store log to R2:', error);
    }
  }
});
