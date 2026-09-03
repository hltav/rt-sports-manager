const DEV_CONNECT_SOURCES = [
  'ws://localhost:*',
  'ws://127.0.0.1:*',
  'ws://[::1]:*',
  'wss://localhost:*',
  'wss://127.0.0.1:*',
  'wss://[::1]:*',
];

export function getHttpOrigin(value) {
  if (!value) return null;

  try {
    const url = new URL(value);

    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return null;
    }

    return url.origin;
  } catch {
    return null;
  }
}

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

export function buildContentSecurityPolicy({
  apiUrl = process.env.NEXT_PUBLIC_API_URL,
  nodeEnv = process.env.NODE_ENV,
} = {}) {
  const isDevelopment = nodeEnv !== 'production';
  const apiOrigin = getHttpOrigin(apiUrl);
  const scriptSources = unique([
    "'self'",
    // Next.js App Router emits inline runtime/RSC scripts unless nonce support is wired in.
    "'unsafe-inline'",
    isDevelopment ? "'unsafe-eval'" : null,
  ]);
  const connectSources = unique([
    "'self'",
    apiOrigin,
    ...(isDevelopment ? DEV_CONNECT_SOURCES : []),
  ]);
  const imageSources = unique(["'self'", 'data:', 'blob:', apiOrigin]);

  const directives = [
    ['default-src', ["'self'"]],
    ['base-uri', ["'self'"]],
    ['script-src', scriptSources],
    ['style-src', ["'self'", "'unsafe-inline'"]],
    ['font-src', ["'self'"]],
    ['img-src', imageSources],
    ['connect-src', connectSources],
    ['media-src', ["'self'"]],
    ['object-src', ["'none'"]],
    ['frame-src', ["'none'"]],
    ['frame-ancestors', ["'none'"]],
    ['worker-src', ["'self'", 'blob:']],
    ['manifest-src', ["'self'"]],
    ['form-action', ["'self'"]],
  ];

  return directives
    .map(([directive, sources]) => `${directive} ${sources.join(' ')}`)
    .join('; ');
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  experimental: {
    useTypeScriptCli: false,
  },
  output: 'standalone',
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: buildContentSecurityPolicy(),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
