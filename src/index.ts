import Response from './response/index.ts';
import type { Options } from './types.ts';

export type { FileTypeResult } from './lib/file-type.ts';
export { default as fileType } from './lib/file-type.ts';
export { default as Response } from './response/index.ts';
export { default as getBasename } from './source-stats/basename.ts';
export type * from './types.ts';

export default function getRemote(endpoint: string, options: Options = {}) {
  return new Response(endpoint, options);
}
