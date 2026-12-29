import { redirect } from '@sveltejs/kit';
import { getBackendConfigs } from '#lib/server/backend.ts';
import { resolve, match } from '$app/paths';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url, cookies }) => {
  let backend = await getRefBackend(url.searchParams.get('ref'));

  if (backend && locals.session?.backends.has(backend)) {
    redirect(303, resolve('/(authenticated)/[backend]/(search)', { backend }));
  }

  const existingSessions = Iterator.from(locals.session?.backends.values() ?? [])
    .map((backend) => ({ user: backend.name, backend: backend.config.id }))
    .toArray();

  const options = [...Object.values(await getBackendConfigs())]
    .filter(({ id }) => !locals.session?.backends.has(id))
    .map(({ id, name }) => ({ value: id, label: name }));

  backend ??= cookies.get('last-backend');
  return { existingSessions, options, backend };
};

async function getRefBackend(ref: string | null): Promise<string | undefined> {
  if (!ref) {
    return undefined;
  }

  const route = await match(ref);
  return route && 'backend' in route.params ? route.params.backend : undefined;
}
