import type { Elastic } from './elastic.ts';

const analyzers: Map<string, ElasticIndexAnalyzer> = new Map();

export function getAnalyzer(backendId: string): ElasticIndexAnalyzer {
  let analyzer = analyzers.get(backendId);

  if (!analyzer) {
    analyzers.set(backendId, (analyzer = new ElasticIndexAnalyzer()));
  }

  return analyzer;
}

export class ElasticIndexAnalyzer {
  private lastResult?: AnalysisResult;
  private pendingResult?: Promise<AnalysisResult>;

  async getIndexCardinalities(client: Elastic, entryTypes: string[]): Promise<Map<string, number>> {
    const cardinalities = await this.getCurrentAnalysis(client);
    return new Map(entryTypes.map((entryType) => [entryType, cardinalities.get(entryType) ?? 0]));
  }

  private async getCurrentAnalysis(client: Elastic): Promise<Map<string, number>> {
    if (this.lastResult) {
      if (this.lastResult.expires > Date.now()) {
        return this.lastResult.cardinalities;
      } else {
        this.lastResult = undefined;
      }
    }

    const result = await (this.pendingResult ??= this.analyse(client));
    return result.cardinalities;
  }

  private async analyse(client: Elastic): Promise<AnalysisResult> {
    const cardinalities = await client.getIndexCardinalities();
    const expires = Date.now() + 6 * 3600_000;
    return { cardinalities, expires };
  }
}

type AnalysisResult = {
  cardinalities: Map<string, number>;
  expires: number;
};
