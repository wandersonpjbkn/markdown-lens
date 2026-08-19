import { describe, expect, it } from 'vitest';

import {
  assessRenderCost,
  countTableRows,
  SIZE_WARNING_THRESHOLD_BYTES,
  TABLE_ROW_WARNING_THRESHOLD,
} from '@/domain/document/render-cost';

describe('assessRenderCost', () => {
  it('judges an ordinary document fast', () => {
    const cost = assessRenderCost('# Heading\n\nA short paragraph.');
    expect(cost.level).toBe('fast');
    expect(cost.reasons).toHaveLength(0);
  });

  it('warns on size alone', () => {
    const cost = assessRenderCost('a'.repeat(SIZE_WARNING_THRESHOLD_BYTES + 1));
    expect(cost.level).toBe('slow');
    expect(cost.reasons[0]).toContain('KB');
  });

  it('warns on table rows even when the document is small', () => {
    const rows = '| a | b |\n'.repeat(TABLE_ROW_WARNING_THRESHOLD + 1);
    const cost = assessRenderCost(rows);

    expect(cost.level).toBe('slow');
    expect(cost.byteLength).toBeLessThan(SIZE_WARNING_THRESHOLD_BYTES);
    expect(cost.reasons.join(' ')).toContain('table rows');
  });

  it('reports both reasons when both apply', () => {
    const rows = '| aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa | b |\n'.repeat(3000);
    expect(assessRenderCost(rows).reasons).toHaveLength(2);
  });

  it('counts multi-byte characters as bytes, not as characters', () => {
    expect(assessRenderCost('é').byteLength).toBe(2);
  });
});

describe('countTableRows', () => {
  it('counts pipe-delimited lines', () => {
    expect(countTableRows('| a | b |\n|---|---|\n| 1 | 2 |')).toBe(3);
  });

  it('ignores prose containing a pipe', () => {
    expect(countTableRows('a | b')).toBe(0);
  });

  it('tolerates leading whitespace', () => {
    expect(countTableRows('  | a | b |  ')).toBe(1);
  });
});
