import { invalid, redirect } from '@sveltejs/kit';
import { z } from 'zod';
import { authenticate } from '#lib/server/auth.ts';
import { resolve } from '$app/paths';
import { form, getRequestEvent } from '$app/server';

export const login = form(
  z.object({
    backend: z.string().nonempty(),
    login: z.string().nonempty({ error: 'Please provide your username' }),
    password: z.string().nonempty({ error: 'Please provide your password' }),
  }),
  async (params) => {
    const { cookies, url } = getRequestEvent();

    try {
      await authenticate(cookies, params);
    } catch {
      invalid('Invalid credentials');
    }

    redirect(
      303,
      url.searchParams.get('ref') ??
        resolve('/(authenticated)/[backend]/(search)', {
          backend: params.backend,
        }),
    );
  },
);
