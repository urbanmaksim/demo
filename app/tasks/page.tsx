import { Priority, Prisma, TaskStatus } from '@prisma/client';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { StatusBadge } from '@/components/status-badge';
import { redirect } from 'next/navigation';

const taskStatusValues: TaskStatus[] = ['NEW', 'IN_PROGRESS', 'WAITING', 'DONE', 'CANCELLED'];
const priorityValues: Priority[] = ['LOW', 'NORMAL', 'HIGH', 'URGENT'];

function parseEnum<T extends string>(value: string | undefined, allowed: readonly T[]): T | undefined {
  return value && (allowed as readonly string[]).includes(value) ? (value as T) : undefined;
}

export default async function TasksPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const session = await requireAuth();
  const params = await searchParams;
  const now = new Date();

  const tab = params.tab ?? 'my';
  const tabWhere: Prisma.TaskWhereInput =
    tab === 'created'
      ? { createdById: session.userId }
      : tab === 'overdue'
        ? { dueDate: { lt: now }, status: { not: 'DONE' } }
        : tab === 'done'
          ? { status: 'DONE' }
          : tab === 'all'
            ? {}
            : { assignedToId: session.userId };

  const status = parseEnum(params.status, taskStatusValues);
  const priority = parseEnum(params.priority, priorityValues);

  const tasks = await prisma.task.findMany({
    where: {
      ...tabWhere,
      status,
      assignedToId: params.assignedToId || tabWhere.assignedToId,
      priority,
      dueDate: params.dueDate ? { lte: new Date(params.dueDate) } : undefined
    },
    include: { assignedTo: true },
    orderBy: { createdAt: 'desc' }
  });
  const users = await prisma.user.findMany({ where: { active: true } });

  async function quickUpdate(formData: FormData) {
    'use server';
    await requireAuth();
    const id = String(formData.get('id'));
    const rawStatus = String(formData.get('status') ?? 'NEW');
    const nextStatus = parseEnum(rawStatus, taskStatusValues) ?? 'NEW';

    await prisma.task.update({
      where: { id },
      data: {
        status: nextStatus,
        completedAt: nextStatus === 'DONE' ? new Date() : null
      }
    });
    redirect('/tasks');
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <h1 className="text-2xl font-semibold">Užduotys</h1>
        <Link href="/tasks/new" className="rounded bg-slate-900 text-white px-3 py-2">Nauja užduotis</Link>
      </div>
      <div className="flex gap-2">{['my', 'created', 'overdue', 'done', 'all'].map((tabName) => <Link key={tabName} href={`/tasks?tab=${tabName}`} className="px-3 py-1 rounded bg-white border">{tabName}</Link>)}</div>
      <form className="card grid md:grid-cols-5 gap-2">
        <select name="status" className="border rounded p-2"><option value="">Būsena</option><option>NEW</option><option>IN_PROGRESS</option><option>WAITING</option><option>DONE</option></select>
        <select name="assignedToId" className="border rounded p-2"><option value="">Priskirta</option>{users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select>
        <input name="dueDate" type="date" className="border rounded p-2" />
        <select name="priority" className="border rounded p-2"><option value="">Prioritetas</option><option>LOW</option><option>NORMAL</option><option>HIGH</option><option>URGENT</option></select>
        <button className="rounded bg-slate-900 text-white">Filtruoti</button>
      </form>
      <div className="card space-y-2">
        {tasks.map((t) => (
          <div key={t.id} className="border rounded p-3 flex items-center justify-between">
            <div>
              <Link href={`/tasks/${t.id}`} className="font-medium text-blue-600">{t.title}</Link>
              <p className={t.dueDate && t.dueDate < now && t.status !== 'DONE' ? 'text-red-600 text-sm' : 'text-sm'}>{t.assignedTo.name}</p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={t.status} overdue={!!t.dueDate && t.dueDate < now && t.status !== 'DONE'} />
              <form action={quickUpdate} className="flex gap-1"><input type="hidden" name="id" value={t.id} /><select name="status" className="border rounded"><option>NEW</option><option>IN_PROGRESS</option><option>WAITING</option><option>DONE</option><option>CANCELLED</option></select><button className="px-2 bg-slate-800 text-white rounded">OK</button></form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
