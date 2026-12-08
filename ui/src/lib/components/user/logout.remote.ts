import { redirect } from '@sveltejs/kit';
import { logout as logoutSession, requireSession } from '#lib/server/auth.ts';
import { form, getRequestEvent } from '$app/server';

export const logout = form(async () => {
  const session = requireSession();
  const { cookies } = getRequestEvent();
  await logoutSession(session, cookies);
  redirect(303, '/auth/login');
});
