import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST() {
  const now = new Date();

  const dueTasks = await prisma.task.findMany({
    where: {
      OR: [{ reminderAt: { lte: now } }, { dueDate: { lte: now } }],
      status: { not: 'DONE' }
    },
    include: { assignedTo: true }
  });

  const dueParts = await prisma.projectPart.findMany({
    where: {
      reminderAt: { lte: now },
      status: { not: 'DONE' }
    },
    include: { assignedTo: true }
  });

  for (const task of dueTasks) {
    console.log(`[Reminder] Task ${task.id}: ${task.title} -> ${task.assignedTo.email}`);
    await prisma.reminder.create({
      data: {
        entityType: 'TASK',
        entityId: task.id,
        remindAt: now,
        emailTo: task.assignedTo.email,
        sentAt: now,
        status: 'SENT'
      }
    });
  }

  for (const part of dueParts) {
    const email = part.assignedTo?.email ?? 'manager@local';
    console.log(`[Reminder] ProjectPart ${part.id}: ${part.title} -> ${email}`);
    await prisma.reminder.create({
      data: {
        entityType: 'PROJECT_PART',
        entityId: part.id,
        remindAt: now,
        emailTo: email,
        sentAt: now,
        status: 'SENT'
      }
    });
  }

  return NextResponse.json({ ok: true, tasks: dueTasks.length, parts: dueParts.length });
}
