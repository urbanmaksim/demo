import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAudit } from '@/lib/audit';
import { StatusBadge } from '@/components/status-badge';

export default async function TaskDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireAuth();
  const task = await prisma.task.findUnique({ where: { id }, include: { assignedTo: true } });
  if (!task) return <div>Nerasta</div>;

  const comments = await prisma.comment.findMany({ where: { entityType: 'TASK', entityId: id }, include: { author: true } });
  const audits = await prisma.auditLog.findMany({ where: { entityType: 'TASK', entityId: id }, orderBy: { createdAt: 'desc' } });

  async function done() {
    'use server';
    const user = await requireAuth();
    const old = await prisma.task.findUnique({ where: { id } });
    const updated = await prisma.task.update({ where: { id }, data: { status: 'DONE', completedAt: new Date() } });
    await logAudit({ userId: user.userId, action: 'TASK_DONE', entityType: 'TASK', entityId: id, oldValue: old, newValue: updated });
    redirect(`/tasks/${id}`);
  }

  async function addComment(formData: FormData) {
    'use server';
    const user = await requireAuth();
    await prisma.comment.create({ data: { entityType: 'TASK', entityId: id, authorId: user.userId, body: String(formData.get('body')) } });
    redirect(`/tasks/${id}`);
  }

  return (
    <div className="space-y-4">
      <div className="card">
        <h1 className="text-2xl font-semibold">{task.title}</h1>
        <p>{task.description}</p>
        <p>Priskirta: {task.assignedTo.name}</p>
        <p>Terminas: {task.dueDate?.toISOString().slice(0,10) ?? '-'}</p>
        <p>Priminimas: {task.reminderAt?.toISOString() ?? '-'}</p>
        <p>El. pašto šaltinis: {task.sourceEmailFrom} / {task.sourceEmailSubject}</p>
        <StatusBadge status={task.status} overdue={!!task.dueDate && task.dueDate < new Date() && task.status !== 'DONE'} />
        {task.status !== 'DONE' && <form action={done} className="mt-2"><button className="bg-green-600 text-white rounded px-3 py-2">Pažymėti kaip DONE</button></form>}
      </div>
      <div className="card">
        <h2 className="font-semibold">Komentarai</h2>
        <ul>{comments.map((c) => <li key={c.id}>{c.author.name}: {c.body}</li>)}</ul>
        <form action={addComment} className="flex gap-2 mt-2"><input name="body" className="border rounded p-2 flex-1" required /><button className="bg-slate-900 text-white px-3 rounded">Pridėti</button></form>
      </div>
      <div className="card">
        <h2 className="font-semibold">Audito istorija</h2>
        <ul>{audits.map((a) => <li key={a.id}>{a.createdAt.toISOString()} · {a.action}</li>)}</ul>
      </div>
    </div>
  );
}
