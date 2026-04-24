import { prisma } from './prisma';

export async function logAudit(params: {
  userId: string;
  action: string;
  entityType: string;
  entityId: string;
  oldValue?: unknown;
  newValue?: unknown;
}) {
  await prisma.auditLog.create({
    data: {
      userId: params.userId,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      oldValue: (params.oldValue as object | undefined) ?? undefined,
      newValue: (params.newValue as object | undefined) ?? undefined
    }
  });
}
