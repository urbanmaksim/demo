import Link from 'next/link';
import { redirect } from 'next/navigation';
import { canProjectBeDone } from '@/lib/business';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAudit } from '@/lib/audit';
import { StatusBadge } from '@/components/status-badge';

export default async function ProjectDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireAuth();
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      projectParts: { include: { assignedTo: true } },
      tasks: true
    }
  });
  if (!project) return <div>Nerasta</div>;

  const users = await prisma.user.findMany({ where: { active: true } });
  const comments = await prisma.comment.findMany({ where: { entityType: 'PROJECT', entityId: id }, include: { author: true } });
  const audits = await prisma.auditLog.findMany({ where: { entityType: 'PROJECT', entityId: id }, orderBy: { createdAt: 'desc' }, take: 20 });
  const totalMinutes = project.projectParts.reduce((acc, p) => acc + p.actualMinutes, 0);

  async function markPartDone(formData: FormData) {
    'use server';
    const user = await requireAuth();
    const partId = String(formData.get('partId'));
    const old = await prisma.projectPart.findUnique({ where: { id: partId } });
    const updated = await prisma.projectPart.update({
      where: { id: partId },
      data: { status: 'DONE', completedAt: new Date() }
    });
    await logAudit({ userId: user.userId, action: 'PART_DONE', entityType: 'PROJECT_PART', entityId: partId, oldValue: old, newValue: updated });
    redirect(`/projects/${id}`);
  }

  async function startTimer(formData: FormData) {
    'use server';
    const user = await requireAuth();
    const partId = String(formData.get('partId'));
    await prisma.timeEntry.create({ data: { userId: user.userId, projectId: id, projectPartId: partId, startedAt: new Date() } });
    await prisma.projectPart.update({ where: { id: partId }, data: { status: 'IN_PROGRESS', startedAt: new Date() } });
    redirect(`/projects/${id}`);
  }

  async function stopTimer(formData: FormData) {
    'use server';
    const partId = String(formData.get('partId'));
    const entry = await prisma.timeEntry.findFirst({ where: { projectPartId: partId, stoppedAt: null }, orderBy: { startedAt: 'desc' } });
    if (entry) {
      const now = new Date();
      const minutes = Math.max(1, Math.round((now.getTime() - entry.startedAt.getTime()) / 60000));
      await prisma.timeEntry.update({ where: { id: entry.id }, data: { stoppedAt: now, durationMinutes: minutes } });
      await prisma.projectPart.update({ where: { id: partId }, data: { actualMinutes: { increment: minutes } } });
    }
    redirect(`/projects/${id}`);
  }

  async function addComment(formData: FormData) {
    'use server';
    const user = await requireAuth();
    await prisma.comment.create({ data: { entityType: 'PROJECT', entityId: id, authorId: user.userId, body: String(formData.get('body')) } });
    redirect(`/projects/${id}`);
  }

  async function markProjectDone() {
    'use server';
    const user = await requireAuth();
    const parts = await prisma.projectPart.findMany({ where: { projectId: id } });
    if (!canProjectBeDone(parts.map((p) => p.status))) throw new Error('Ne visos dalys baigtos');
    const old = await prisma.project.findUnique({ where: { id } });
    const updated = await prisma.project.update({ where: { id }, data: { status: 'DONE' } });
    await logAudit({ userId: user.userId, action: 'PROJECT_DONE', entityType: 'PROJECT', entityId: id, oldValue: old, newValue: updated });
    redirect(`/projects/${id}`);
  }

  return (
    <div className="space-y-4">
      <div className="card">
        <h1 className="text-2xl font-semibold">{project.projectNumber} · {project.title}</h1>
        <p>{project.objectAddress} · {project.clientName} ({project.clientEmail})</p>
        <p>Bendra trukmė: {totalMinutes} min.</p>
        <StatusBadge status={project.status} overdue={project.dueDate < new Date() && project.status !== 'DONE'} />
      </div>
      <div className="card">
        <h2 className="font-semibold mb-2">Projekto dalys</h2>
        <ul className="space-y-3">
          {project.projectParts.map((part) => (
            <li key={part.id} className="border rounded p-3">
              <div className="flex justify-between">
                <div>{part.title} ({part.type}) - {part.assignedTo?.name ?? 'Nepriskirta'}</div>
                <StatusBadge status={part.status} />
              </div>
              <div className="flex gap-2 mt-2">
                <form action={startTimer}><input type="hidden" name="partId" value={part.id} /><button className="px-2 py-1 bg-blue-600 text-white rounded">Start</button></form>
                <form action={stopTimer}><input type="hidden" name="partId" value={part.id} /><button className="px-2 py-1 bg-amber-600 text-white rounded">Stop</button></form>
                {part.status !== 'DONE' && <form action={markPartDone}><input type="hidden" name="partId" value={part.id} /><button className="px-2 py-1 bg-green-600 text-white rounded">Done</button></form>}
              </div>
            </li>
          ))}
        </ul>
        {canProjectBeDone(project.projectParts.map((p) => p.status)) && project.status !== 'DONE' && (
          <form action={markProjectDone} className="mt-3"><button className="px-3 py-2 bg-green-700 text-white rounded">Pažymėti projektą kaip DONE</button></form>
        )}
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card">
          <h2 className="font-semibold">Susietos užduotys</h2>
          <ul>{project.tasks.map((task) => <li key={task.id}><Link href={`/tasks/${task.id}`} className="text-blue-600">{task.title}</Link></li>)}</ul>
        </div>
        <div className="card">
          <h2 className="font-semibold">Komentarai</h2>
          <ul className="space-y-2 my-2">{comments.map((c) => <li key={c.id}>{c.author.name}: {c.body}</li>)}</ul>
          <form action={addComment} className="flex gap-2"><input name="body" className="border rounded p-2 flex-1" required /><button className="bg-slate-900 text-white px-3 rounded">Pridėti</button></form>
        </div>
      </div>
      <div className="card">
        <h2 className="font-semibold">Audito istorija</h2>
        <ul>{audits.map((a) => <li key={a.id}>{a.createdAt.toISOString()} · {a.action}</li>)}</ul>
      </div>
    </div>
  );
}
