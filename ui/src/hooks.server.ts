import type { Handle } from '@sveltejs/kit/hooks';
import { getUserSession } from '#lib/server/auth.ts';

export const handle: Handle = async ({ event, resolve }) => {
  event.locals.session = await getUserSession(event.cookies);
  return resolve(event);
};
