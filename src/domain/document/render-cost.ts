/**
 * Predicts whether a document will render inside the performance budget.
 *
 * Both thresholds are measured, not chosen. See
 * docs/measurements/render-performance.md for the runs they come from.
 *
 * A single size threshold would be wrong: the pipeline's cost curve for tables
 * is superlinear, so 40 KB of table rows costs more than 100 KB of prose. The
 * two signals are checked independently.
 */

/** Prose at ~4.9 ms/KB exhausts the 500 ms budget at about this size. */
export const SIZE_WARNING_THRESHOLD_BYTES = 100 * 1024;

/** Table parsing turns clearly superlinear beyond roughly this many rows. */
export const TABLE_ROW_WARNING_THRESHOLD = 800;

const TABLE_ROW = /^[ \t]*\|.*\|[ \t]*$/;

export type RenderCostLevel = 'fast' | 'slow';

export interface RenderCost {
  readonly level: RenderCostLevel;
  /** Why it was judged slow. Empty when fast. Phrased for a reader, not a log. */
  readonly reasons: readonly string[];
  readonly byteLength: number;
  readonly tableRowCount: number;
}

export function countTableRows(source: string): number {
  let count = 0;
  for (const line of source.split('\n')) {
    if (TABLE_ROW.test(line)) count += 1;
  }
  return count;
}

export function assessRenderCost(source: string): RenderCost {
  const byteLength = new TextEncoder().encode(source).byteLength;
  const tableRowCount = countTableRows(source);
  const reasons: string[] = [];

  if (byteLength > SIZE_WARNING_THRESHOLD_BYTES) {
    reasons.push(
      `it is ${Math.round(byteLength / 1024)} KB, above the ${SIZE_WARNING_THRESHOLD_BYTES / 1024} KB where rendering starts to take noticeable time`,
    );
  }

  if (tableRowCount > TABLE_ROW_WARNING_THRESHOLD) {
    reasons.push(
      `it contains about ${tableRowCount} table rows, and large tables are disproportionately slow to parse`,
    );
  }

  return {
    level: reasons.length > 0 ? 'slow' : 'fast',
    reasons,
    byteLength,
    tableRowCount,
  };
}
