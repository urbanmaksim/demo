import { Priority, TaskSourceType } from '@prisma/client';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAudit } from '@/lib/audit';

const priorityValues: Priority[] = ['LOW', 'NORMAL', 'HIGH', 'URGENT'];
const sourceTypeValues: TaskSourceType[] = ['MANUAL', 'EMAIL_FORWARD', 'PROJECT'];

export default async function NewTaskPage() {
  await requireAuth();
  const users = await prisma.user.findMany({ where: { active: true } });
  const projects = await prisma.project.findMany({ orderBy: { createdAt: 'desc' }, take: 50 });

  async function createTask(formData: FormData) {
    'use server';
    const session = await requireAuth();
    const rawPriority = String(formData.get('priority') ?? 'NORMAL');
    const priority = priorityValues.includes(rawPriority as Priority) ? (rawPriority as Priority) : 'NORMAL';

    const rawSourceType = String(formData.get('sourceType') ?? 'MANUAL');
    const sourceType = sourceTypeValues.includes(rawSourceType as TaskSourceType)
      ? (rawSourceType as TaskSourceType)
      : 'MANUAL';

    const task = await prisma.task.create({
      data: {
        title: String(formData.get('title')),
        description: String(formData.get('description') || ''),
        assignedToId: String(formData.get('assignedToId')),
        dueDate: String(formData.get('dueDate') || '') ? new Date(String(formData.get('dueDate'))) : null,
        reminderAt: String(formData.get('reminderAt') || '') ? new Date(String(formData.get('reminderAt'))) : null,
        priority,
        projectId: String(formData.get('projectId') || '') || null,
        sourceType,
        sourceEmailSubject: String(formData.get('sourceEmailSubject') || ''),
        sourceEmailFrom: String(formData.get('sourceEmailFrom') || ''),
        sourceEmailReceivedAt: String(formData.get('sourceEmailReceivedAt') || '') ? new Date(String(formData.get('sourceEmailReceivedAt'))) : null,
        createdById: session.userId
      }
    });
    await logAudit({ userId: session.userId, action: 'TASK_CREATED', entityType: 'TASK', entityId: task.id, newValue: task });
    redirect(`/tasks/${task.id}`);
  }

  return (
    <form action={createTask} className="max-w-3xl space-y-4">
      <h1 className="text-2xl font-semibold">Nauja užduotis</h1>
      <div className="card grid md:grid-cols-2 gap-3">
        <input name="title" required placeholder="Pavadinimas" className="border rounded p-2 md:col-span-2" />
        <textarea name="description" placeholder="Aprašymas" className="border rounded p-2 md:col-span-2" />
        <select name="assignedToId" className="border rounded p-2" required>{users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select>
        <select name="priority" className="border rounded p-2"><option>NORMAL</option><option>LOW</option><option>HIGH</option><option>URGENT</option></select>
        <input type="date" name="dueDate" className="border rounded p-2" />
        <input type="datetime-local" name="reminderAt" className="border rounded p-2" />
        <select name="projectId" className="border rounded p-2"><option value="">(be projekto)</option>{projects.map((p) => <option key={p.id} value={p.id}>{p.projectNumber} {p.title}</option>)}</select>
        <select name="sourceType" className="border rounded p-2"><option>MANUAL</option><option>EMAIL_FORWARD</option><option>PROJECT</option></select>
        <input name="sourceEmailSubject" placeholder="El. laiško tema" className="border rounded p-2" />
        <input name="sourceEmailFrom" placeholder="El. laiško siuntėjas" className="border rounded p-2" />
        <input type="datetime-local" name="sourceEmailReceivedAt" className="border rounded p-2" />
      </div>
      <button className="rounded bg-slate-900 text-white px-4 py-2">Sukurti</button>
    </form>
  );
}
