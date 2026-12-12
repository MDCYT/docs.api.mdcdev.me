export interface OpenApiSpec {
  openapi: string;
  'x-lang': string;
  'x-error-codes': { code: number; status: number; message: string }[];
  info: { title: string; version: string; description: string };
  servers: { url: string }[];
  tags: Tag[];
  components: {
    schemas: Record<string, unknown>;
    securitySchemes: Record<string, unknown>;
  };
  paths: Record<string, PathItem>;
}

export interface Tag {
  name: string;
  'x-slug': string;
  'x-displayName': string;
  description: string;
}

export type PathItem = Partial<Record<HttpMethod, Operation>>;
export type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete';

export interface Operation {
  operationId: string;
  tags: string[];
  summary: string;
  description: string;
  deprecated?: boolean;
  security?: Record<string, string[]>[];
  parameters?: Parameter[];
  responses: Record<string, ApiResponse>;
  'x-sample'?: { path: string };
  'x-example-source'?: string;
}

export interface Parameter {
  name: string;
  in: 'path' | 'query' | 'header' | 'cookie';
  required?: boolean;
  description?: string;
  schema?: {
    type?: string;
    format?: string;
    pattern?: string;
    enum?: (string | number)[];
    default?: unknown;
    minimum?: number;
    maximum?: number;
    minLength?: number;
    maxLength?: number;
  };
}

export interface ApiResponse {
  description: string;
  content?: Record<string, { schema?: unknown; example?: unknown }>;
}

export interface NavGroup {
  label: string;
  tags: Tag[];
}
