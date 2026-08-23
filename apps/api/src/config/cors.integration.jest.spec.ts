import cors from '@fastify/cors';
import Fastify from 'fastify';
import { buildCorsOptions } from './cors.config';

describe('CORS Fastify integration', () => {
  async function buildApp() {
    const app = Fastify();

    await app.register(
      cors,
      buildCorsOptions({
        environment: 'production',
        configuredOrigins:
          'https://app.rtsportsmanager.com,https://admin.rtsportsmanager.com',
      }),
    );

    app.get('/health', () => ({ ok: true }));
    app.post('/auth/login', () => ({ ok: true }));

    await app.ready();

    return app;
  }

  it('reflects an allowed request origin with credentials', async () => {
    const app = await buildApp();

    const response = await app.inject({
      method: 'GET',
      url: '/health',
      headers: { origin: 'https://app.rtsportsmanager.com' },
    });

    expect(response.statusCode).toBe(200);
    expect(response.headers['access-control-allow-origin']).toBe(
      'https://app.rtsportsmanager.com',
    );
    expect(response.headers['access-control-allow-credentials']).toBe('true');
    expect(response.headers['access-control-allow-origin']).not.toBe('*');

    await app.close();
  });

  it('rejects an invalid request origin without reflecting it', async () => {
    const app = await buildApp();

    const response = await app.inject({
      method: 'GET',
      url: '/health',
      headers: { origin: 'https://evil-rtsportsmanager.com' },
    });

    expect(response.statusCode).toBeGreaterThanOrEqual(400);
    expect(response.headers['access-control-allow-origin']).toBeUndefined();

    await app.close();
  });

  it('allows requests without Origin', async () => {
    const app = await buildApp();

    const response = await app.inject({
      method: 'GET',
      url: '/health',
    });

    expect(response.statusCode).toBe(200);
    expect(response.headers['access-control-allow-origin']).toBeUndefined();

    await app.close();
  });

  it('responds to valid preflight with the configured CORS headers', async () => {
    const app = await buildApp();

    const response = await app.inject({
      method: 'OPTIONS',
      url: '/auth/login',
      headers: {
        origin: 'https://admin.rtsportsmanager.com',
        'access-control-request-method': 'POST',
        'access-control-request-headers': 'Content-Type, Authorization, Cookie',
      },
    });

    expect(response.statusCode).toBe(204);
    expect(response.headers['access-control-allow-origin']).toBe(
      'https://admin.rtsportsmanager.com',
    );
    expect(response.headers['access-control-allow-credentials']).toBe('true');
    expect(response.headers['access-control-allow-methods']).toBe(
      'GET, POST, PATCH, PUT, DELETE, OPTIONS',
    );
    expect(response.headers['access-control-allow-headers']).toBe(
      'Content-Type, Authorization, Cookie',
    );
    expect(response.headers['access-control-allow-origin']).not.toBe('*');

    await app.close();
  });

  it('rejects invalid preflight origins', async () => {
    const app = await buildApp();

    const response = await app.inject({
      method: 'OPTIONS',
      url: '/auth/login',
      headers: {
        origin: 'https://app.rtsportsmanager.com.evil.example',
        'access-control-request-method': 'POST',
      },
    });

    expect(response.statusCode).toBeGreaterThanOrEqual(400);
    expect(response.headers['access-control-allow-origin']).toBeUndefined();

    await app.close();
  });
});
