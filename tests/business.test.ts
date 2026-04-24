import { ProjectPartStatus } from '@prisma/client';
import { describe, it, expect } from 'vitest';
import { canProjectBeDone } from '../lib/business';

describe('canProjectBeDone', () => {
  it('returns true only when all project parts are done', () => {
    expect(canProjectBeDone([ProjectPartStatus.DONE, ProjectPartStatus.DONE])).toBe(true);
    expect(canProjectBeDone([ProjectPartStatus.DONE, ProjectPartStatus.IN_PROGRESS])).toBe(false);
    expect(canProjectBeDone([])).toBe(false);
  });
});
