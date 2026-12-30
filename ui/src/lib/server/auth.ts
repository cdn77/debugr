import { type Cookies, redirect } from '@sveltejs/kit';
import type { BackendConfig } from '#lib/common/config.ts';
import { getRequestEvent } from '$app/server';
import { getBackendConfig } from './backend.ts';
import { Elastic } from './elastic.ts';
import { getAnalyzer } from './index-analyzer.ts';

export type UserSession = {
  id: string;
  expires: number;
  backends: Map<string, BackendSession>;
};

export type BackendSession = {
  login: string;
  name: string;
  config: BackendConfig;
  client: Elastic;
};

const sessions: Map<string, UserSession> = new Map();
const expiration = 86400_000;

export async function getUserSession(cookies: Cookies): Promise<UserSession | undefined> {
  const sid = cookies.get('SID');

  if (!sid?.length) {
    return undefined;
  }

  const session = sessions.get(sid);

  if (!session) {
    setSidCookie(cookies);
    return undefined;
  }

  if (session.expires < Date.now()) {
    await logout(session);
    return undefined;
  }

  if (session.expires - Date.now() < expiration / 2) {
    session.expires = Date.now() + expiration;
    setSidCookie(cookies, session);
  }

  return session;
}

export function requireSession(): UserSession;
export function requireSession(backendId: string): BackendSession;
export function requireSession(backendId?: string): UserSession | BackendSession {
  const { url } = getRequestEvent();
  return requireSession.at(url, backendId as any);
}

function requireSessionAt(url: URL): UserSession;
function requireSessionAt(url: URL, backendId: string): BackendSession;
function requireSessionAt(url: URL, backendId?: string): UserSession | BackendSession {
  const { locals } = getRequestEvent();

  if (!locals.session) {
    redirectToLogin(url);
  }

  if (backendId === undefined) {
    return locals.session;
  }

  const session = locals.session?.backends.get(backendId);

  if (!session) {
    redirectToLogin(url);
  }

  return session;
}

requireSession.at = requireSessionAt;

function redirectToLogin(url: URL): never {
  const params = new URLSearchParams();

  if (url.pathname !== '/' || url.search.length) {
    params.set('ref', url.pathname + url.search);
  }

  redirect(303, `/auth/login${params.size ? '?' : ''}${params}`);
}

export type AuthenticateParams = {
  backend: string;
  login: string;
  password: string;
};

export async function authenticate(
  cookies: Cookies,
  { backend: backendId, login, password }: AuthenticateParams,
): Promise<UserSession> {
  const config = await getBackendConfig(backendId);
  const client = new Elastic(
    config.nodes,
    login,
    password,
    config.indexPattern,
    getAnalyzer(backendId),
  );

  const name = await client.authenticate();

  const session = (await getUserSession(cookies)) ?? {
    id: crypto.randomUUID(),
    expires: Date.now() + expiration,
    backends: new Map(),
  };

  session.backends.set(backendId, {
    login,
    name,
    config,
    client,
  });

  sessions.set(session.id, session);
  setSidCookie(cookies, session);
  return session;
}

export async function logout(session: UserSession, cookies?: Cookies): Promise<void> {
  sessions.delete(session.id);

  await Promise.all(Iterator.from(session.backends.values()).map((b) => b.client.destroy()));

  if (cookies) {
    setSidCookie(cookies);
  }
}

function setSidCookie(cookies: Cookies, session?: UserSession): void {
  cookies.set('SID', session?.id ?? '', {
    httpOnly: true,
    sameSite: 'strict',
    priority: 'high',
    secure: false,
    expires: new Date(session?.expires ?? 0),
  });
}

const cleanup = setInterval(async () => {
  const now = Date.now();

  for (const session of sessions.values()) {
    if (session.expires < now) {
      await logout(session);
    }
  }
}, 5000);

process.on('sveltekit:shutdown', async () => {
  clearInterval(cleanup);
  await Promise.all(Iterator.from(sessions.values()).map((session) => logout(session)));
});
