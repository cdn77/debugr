import { searchFilterSchema } from '#lib/common/search.ts';
import { requireSession } from '#lib/server/auth.ts';
import type { SearchResult } from '#lib/server/elastic.ts';
import { log, withLogger } from '#lib/server/logger.ts';
import { form, getRequestEvent } from '$app/server';

export const searchForm = form(searchFilterSchema, async (search) => {
  const { params } = getRequestEvent();

  if (!params.backend) {
    return { tasks: [], error: false };
  }

  const { client } = requireSession(params.backend);
  let tasks: SearchResult[];
  let error: boolean = false;

  try {
    tasks = await withLogger(async () => {
      const result = await client.search(search);
      log.flush();
      return result;
    });
  } catch (e: any) {
    console.log(e);
    tasks = [];
    error = true;
  }

  return {
    tasks,
    error,
  };
});
