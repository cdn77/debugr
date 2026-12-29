import type { SearchFilter } from '#lib/common/search.ts';
import { requireSession } from '#lib/server/auth.ts';
import type { SearchResult } from '#lib/server/elastic.ts';
import { log, type LogEntry } from '#lib/server/logger.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, url }) => {
  const { client } = requireSession.at(new URL(url), params.backend);
  const search = parseQuery(url.searchParams.get('q'));

  if (!search) {
    return {};
  }

  let tasks: SearchResult[] | undefined = undefined;
  let error: LogEntry[] | undefined = undefined;

  [tasks, error] = await log.run(async () => {
    try {
      const tasks = await client.search(search);
      return [tasks];
    } catch (e: any) {
      log(e.message, e.stack);
      return [undefined, log.dump()];
    }
  });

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
