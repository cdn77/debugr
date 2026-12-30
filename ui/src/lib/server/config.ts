import { readFile } from 'node:fs/promises';
import { resolve } from 'path';
import { parse } from 'yaml';
import { type Config, configSchema } from '#lib/common/config.ts';

let config: Promise<Config>;

export async function getConfig(): Promise<Config> {
  return (config ??= loadConfig());
}

async function loadConfig(): Promise<Config> {
  for (const candidate of ['./etc/config.yml', './config.yml']) {
    try {
      const configPath = resolve(candidate);
      const content = await readFile(configPath, 'utf-8');
      const data = parse(content);
      return configSchema.parse(data);
    } catch (e: any) {
      if (e.code !== 'ENOENT') {
        throw e;
      }
    }
  }

  throw new Error('No config file found');
}
