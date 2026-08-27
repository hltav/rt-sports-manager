import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildContentSecurityPolicy,
  getHttpOrigin,
} from './next.config.mjs';

function parsePolicy(policy) {
  return new Map(
    policy.split('; ').map((directive) => {
      const [name, ...sources] = directive.split(' ');
      return [name, sources];
    }),
  );
}

describe('web Content Security Policy', () => {
  it('builds a production policy with only explicit sources', () => {
    const policy = parsePolicy(
      buildContentSecurityPolicy({
        apiUrl: 'https://api.example.com/v1/',
        nodeEnv: 'production',
      }),
    );

    assert.deepEqual(policy.get('default-src'), ["'self'"]);
    assert.deepEqual(policy.get('script-src'), ["'self'", "'unsafe-inline'"]);
    assert.deepEqual(policy.get('style-src'), ["'self'", "'unsafe-inline'"]);
    assert.deepEqual(policy.get('connect-src'), [
      "'self'",
      'https://api.example.com',
    ]);
    assert.deepEqual(policy.get('img-src'), [
      "'self'",
      'data:',
      'blob:',
      'https://api.example.com',
    ]);
    assert.deepEqual(policy.get('frame-src'), ["'none'"]);
    assert.deepEqual(policy.get('frame-ancestors'), ["'none'"]);
    assert.equal(policy.get('script-src')?.includes("'unsafe-eval'"), false);
  });

  it('adds only development runtime allowances outside production', () => {
    const policy = parsePolicy(
      buildContentSecurityPolicy({
        apiUrl: 'http://localhost:3000',
        nodeEnv: 'development',
      }),
    );

    assert.equal(policy.get('script-src')?.includes("'unsafe-eval'"), true);
    assert.equal(policy.get('connect-src')?.includes('ws://localhost:*'), true);
    assert.equal(policy.get('connect-src')?.includes('ws://127.0.0.1:*'), true);
    assert.equal(policy.get('connect-src')?.includes('http://localhost:3000'), true);
  });

  it('ignores absent, relative or unsupported API URLs', () => {
    assert.equal(getHttpOrigin(undefined), null);
    assert.equal(getHttpOrigin('/api'), null);
    assert.equal(getHttpOrigin('mailto:security@example.com'), null);
    assert.equal(getHttpOrigin('https://api.example.com/users'), 'https://api.example.com');

    const policy = parsePolicy(
      buildContentSecurityPolicy({
        apiUrl: '/api',
        nodeEnv: 'production',
      }),
    );

    assert.deepEqual(policy.get('connect-src'), ["'self'"]);
    assert.deepEqual(policy.get('img-src'), ["'self'", 'data:', 'blob:']);
  });
});
