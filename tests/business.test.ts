import { describe, it, expect } from 'vitest';
import { canProjectBeDone } from '../lib/business';

describe('canProjectBeDone', () => {
  it('returns true only when all project parts are done', () => {
    expect(canProjectBeDone(['DONE', 'DONE'] as any)).toBe(true);
    expect(canProjectBeDone(['DONE', 'IN_PROGRESS'] as any)).toBe(false);
    expect(canProjectBeDone([] as any)).toBe(false);
  });
});
