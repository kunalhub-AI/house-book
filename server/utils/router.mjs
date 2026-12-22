import { AppError, notFound } from '../middleware/errorHandler.mjs';

function compilePattern(pattern) {
  const clean = pattern.replace(/\/+$/, '') || '/';
  const paramNames = [];
  const regexStr = clean
    .split('/')
    .map((segment) => {
      if (segment.startsWith(':')) {
        paramNames.push(segment.slice(1));
        return '([^/]+)';
      }
      return segment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    })
    .join('/');
  return {
    regex: new RegExp(`^${regexStr}$`),
    paramNames,
  };
}

export class ApiRouter {
  constructor() {
    this.routes = [];
  }

  add(method, pattern, ...handlers) {
    const { regex, paramNames } = compilePattern(pattern);
    this.routes.push({
      method: method.toUpperCase(),
      pattern,
      regex,
      paramNames,
      handlers,
    });
    return this;
  }

  get(pattern, ...handlers) {
    return this.add('GET', pattern, ...handlers);
  }

  post(pattern, ...handlers) {
    return this.add('POST', pattern, ...handlers);
  }

  put(pattern, ...handlers) {
    return this.add('PUT', pattern, ...handlers);
  }

  patch(pattern, ...handlers) {
    return this.add('PATCH', pattern, ...handlers);
  }

  delete(pattern, ...handlers) {
    return this.add('DELETE', pattern, ...handlers);
  }

  async dispatch(req, res) {
    const method = (req.method || 'GET').toUpperCase();
    const pathname = req.pathname || '/';
    let pathMatched = false;
    const allowedMethods = new Set();

    for (const route of this.routes) {
      const match = route.regex.exec(pathname);
      if (!match) continue;

      pathMatched = true;
      allowedMethods.add(route.method);

      if (route.method !== method) continue;

      const params = {};
      route.paramNames.forEach((name, idx) => {
        params[name] = decodeURIComponent(match[idx + 1]);
      });
      req.params = params;

      for (const handler of route.handlers) {
        if (res.writableEnded) return;
        await handler(req, res);
      }
      return;
    }

    if (pathMatched) {
      res.setHeader('Allow', Array.from(allowedMethods).join(', '));
      throw new AppError(
        `Method ${method} not allowed for ${pathname}`,
        405,
        'METHOD_NOT_ALLOWED'
      );
    }

    throw notFound(`API route not found: ${method} ${pathname}`);
  }
}
