import { readFile } from 'node:fs/promises';
import { resolve } from 'path';
import { parse } from 'yaml';
import { type Config, configSchema } from '#lib/common/config.ts';

let config: Promise<Config>;

export async function getConfig(): Promise<Config> {
  return (config ??= loadConfig());
}

async function loadConfig(): Promise<Config> {
  const configPath = resolve('./config.yml');
  const content = await readFile(configPath, 'utf-8');
  const data = parse(content);
  return configSchema.parse(data);
}
