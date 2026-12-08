import type { estypes } from '@elastic/elasticsearch';

export type NumericEnumOption = { value: number; label: string };
export type StringEnumOption = { value: string; label: string };
export type EnumDefinition =
  | Record<string, number>
  | Record<string, string>
  | NumericEnumOption[]
  | StringEnumOption[]
  | string[];

export type KeyNormalizeOption = 'lower' | 'upper';

export type MappingUiOptions = {
  label?: string;
  enum?: EnumDefinition;
  keys?: KeyNormalizeOption;
};

declare module '@elastic/elasticsearch/lib/api/types' {
  export interface MappingPropertyBase {
    ui?: MappingUiOptions;
  }

  export interface MappingMatchOnlyTextProperty {
    ui?: MappingUiOptions;
  }

  export interface MappingSemanticTextProperty {
    ui?: MappingUiOptions;
  }
}

export type ElasticMappingOptions = estypes.MappingProperty;
export type ElasticMapping = Record<string, ElasticMappingOptions>;

export type ElasticTypes = {
  binary: string;
  boolean: boolean;
  keyword: string;
  constant_keyword: string;
  wildcard: string;
  long: string;
  integer: number;
  short: number;
  byte: number;
  double: number;
  float: number;
  half_float: number;
  scaled_float: number;
  unsigned_long: string;
  date: string | number;
  object: Record<string, any>;
  flattened: Record<string, any>;
  nested: Record<string, any>[];
  ip: string;
  text: string;
  match_only_text: string;
  pattern_text: string;
};

type ExtractProperties<O> = O extends { properties: infer M extends ElasticMapping }
  ? ElasticData<M>
  : Record<string, any>;

export type ElasticData<Mapping extends ElasticMapping> = { [unmapped: string]: any } & {
  [P in keyof Mapping]?: Mapping[P] extends {
    type?: 'object';
    properties: infer M extends ElasticMapping;
  }
    ? ElasticData<M> | undefined | null
    : Mapping[P] extends { type: 'flattened' }
      ? ExtractProperties<Mapping[P]> | undefined | null
      : Mapping[P] extends { type: 'nested' }
        ? ExtractProperties<Mapping[P]>[] | undefined | null
        : Mapping[P]['type'] extends keyof ElasticTypes
          ? ElasticTypes[Mapping[P]['type']][] | ElasticTypes[Mapping[P]['type']] | undefined | null
          : any;
};
