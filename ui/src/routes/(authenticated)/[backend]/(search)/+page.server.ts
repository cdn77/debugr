import type { SearchFilter } from '#lib/common/search.ts';
import { requireSession } from '#lib/server/auth.ts';
import type { SearchResult } from '#lib/server/elastic.ts';
import { withLogger } from '#lib/server/logger.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, url }) => {
  const { client } = requireSession.at(new URL(url), params.backend);
  const search = parseQuery(url.searchParams.get('q'));

  if (!search) {
    return {};
  }

  let tasks: SearchResult[] | undefined = undefined;
  let error: boolean = false;

  try {
    tasks = await withLogger(async () => client.search(search));
  } catch (e: any) {
    console.log(e);
    tasks = [];
    error = true;
  }

  return {
    search,
    tasks,
    error,
  };
};

function parseQuery(query: string | null): SearchFilter | undefined {
  if (!query?.length) {
    return undefined;
  }

  return JSON.parse(query); // no validation for now
}
