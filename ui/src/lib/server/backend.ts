import type { BackendConfig } from '#lib/common/config.ts';
import { getConfig } from './config.ts';

const config = await getConfig();

export async function getBackendConfigs(): Promise<Record<string, BackendConfig>> {
  return config.backends;
}

export async function getBackendConfig(id: string): Promise<BackendConfig> {
  const backend = config.backends[id];

  if (!backend) {
    throw new Error(`Unknown backend '${id}'`);
  }

  return backend;
}
