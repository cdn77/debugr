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

  /**
   * Returns cardinalities for indexes of the selected entry types,
   * normalized so that the smallest cardinality is 1.
   */
  async getIndexCardinalities(client: Elastic, entryTypes: string[]): Promise<Map<string, number>> {
    const cardinalities = await this.getCurrentAnalysis(client);
    return this.filterAndNormalize(cardinalities, entryTypes);
  }

  private filterAndNormalize(
    cardinalities: Map<string, number>,
    entryTypes: string[],
  ): Map<string, number> {
    let smallestCardinality = Number.POSITIVE_INFINITY;

    const filtered = Iterator.from(cardinalities)
      .filter(([entryType, cardinality]) => {
        if (cardinality < 1 || !entryTypes.includes(entryType)) {
          return false;
        }

        if (cardinality < smallestCardinality) {
          smallestCardinality = cardinality;
        }

        return true;
      })
      .toArray();

    return new Map(
      filtered.map(([entryType, cardinality]) => {
        return [entryType, Math.ceil(cardinality / smallestCardinality)];
      }),
    );
  }

  private async getCurrentAnalysis(client: Elastic): Promise<Map<string, number>> {
    if (this.lastResult) {
      if (this.lastResult.expires > Date.now()) {
        return this.lastResult.cardinalities;
      } else {
        this.lastResult = undefined;
      }
    }

    this.lastResult = await (this.pendingResult ??= this.analyse(client));
    return this.lastResult.cardinalities;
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
