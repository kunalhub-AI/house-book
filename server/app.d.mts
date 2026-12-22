import type { IncomingMessage, ServerResponse } from 'node:http';

export type ApiMiddleware = (
  req: IncomingMessage,
  res: ServerResponse,
  next?: (err?: unknown) => void
) => Promise<void> | void;

export declare function createAppMiddleware(): ApiMiddleware;
