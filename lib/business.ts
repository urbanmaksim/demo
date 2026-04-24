import { ProjectPartStatus } from '@prisma/client';

export function canProjectBeDone(partStatuses: ProjectPartStatus[]) {
  return partStatuses.length > 0 && partStatuses.every((status) => status === ProjectPartStatus.DONE);
}
