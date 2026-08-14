import 'fastify';

declare module 'fastify' {
  interface FastifyReply {
    setCookie: (
      name: string,
      value: string,
      options?: Record<string, unknown>,
    ) => FastifyReply;

    clearCookie: (
      name: string,
      options?: Record<string, unknown>,
    ) => FastifyReply;
  }
}
