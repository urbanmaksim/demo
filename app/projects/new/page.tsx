import { Priority, ProjectPartType } from '@prisma/client';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAudit } from '@/lib/audit';

const checklist = [
  ['FIRE', 'Gaisro signalizacija'],
  ['SECURITY', 'Apsaugos signalizacija'],
  ['CCTV', 'CCTV'],
  ['ACCESS_CONTROL', 'Praėjimo kontrolė'],
  ['NETWORK', 'Tinklas'],
  ['INTERCOM', 'Domofonas'],
  ['OTHER', 'Kita']
] as const;

const priorityValues: Priority[] = ['LOW', 'NORMAL', 'HIGH', 'URGENT'];

export default async function NewProjectPage() {
  await requireAuth();
  const users = await prisma.user.findMany({ where: { active: true } });

  async function createProject(formData: FormData) {
    'use server';
    const current = await requireAuth();
    const selectedParts = checklist
      .map(([type]) => type)
      .filter((type) => formData.get(`part-${type}`) === 'on')
      .slice(0, 6);

    if (selectedParts.length < 1) throw new Error('Projektas turi turėti bent 1 dalį');

    const rawPriority = String(formData.get('priority') ?? 'NORMAL');
    const priority = priorityValues.includes(rawPriority as Priority) ? (rawPriority as Priority) : 'NORMAL';

    const count = await prisma.project.count();
    const project = await prisma.project.create({
      data: {
        projectNumber: `PR-${String(count + 1).padStart(5, '0')}`,
        title: String(formData.get('title')),
        objectAddress: String(formData.get('objectAddress')),
        clientName: String(formData.get('clientName')),
        clientEmail: String(formData.get('clientEmail')),
        dueDate: new Date(String(formData.get('dueDate'))),
        priority,
        notes: String(formData.get('notes') ?? ''),
        createdById: current.userId,
        assignedManagerId: String(formData.get('assignedManagerId') || '') || null,
        projectParts: {
          create: selectedParts.map((type) => ({
            type: type as ProjectPartType,
            title: checklist.find((x) => x[0] === type)?.[1] || type,
            assignedToId: String(formData.get(`assigned-${type}`) || '') || null
          }))
        }
      }
    });
    await logAudit({
      userId: current.userId,
      action: 'PROJECT_CREATED',
      entityType: 'PROJECT',
      entityId: project.id,
      newValue: project
    });
    redirect(`/projects/${project.id}`);
  }

  return (
    <form action={createProject} className="space-y-4 max-w-4xl">
      <h1 className="text-2xl font-semibold">Naujas projektas</h1>
      <div className="grid md:grid-cols-2 gap-4 card">
        <input name="title" required placeholder="Pavadinimas" className="border rounded p-2" />
        <input name="objectAddress" required placeholder="Adresas" className="border rounded p-2" />
        <input name="clientName" required placeholder="Kliento vardas" className="border rounded p-2" />
        <input name="clientEmail" required type="email" placeholder="Kliento el. paštas" className="border rounded p-2" />
        <input name="dueDate" required type="date" className="border rounded p-2" />
        <select name="priority" className="border rounded p-2"><option>NORMAL</option><option>LOW</option><option>HIGH</option><option>URGENT</option></select>
        <select name="assignedManagerId" className="border rounded p-2"><option value="">Vadovas</option>{users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select>
        <textarea name="notes" placeholder="Pastabos" className="border rounded p-2 md:col-span-2" />
      </div>
      <div className="card">
        <h2 className="font-semibold mb-2">Projekto dalys</h2>
        <div className="space-y-2">
          {checklist.map(([type, label]) => (
            <div key={type} className="grid grid-cols-12 gap-2 items-center">
              <input type="checkbox" name={`part-${type}`} className="col-span-1" defaultChecked={type !== 'OTHER'} />
              <span className="col-span-5">{label}</span>
              <select name={`assigned-${type}`} className="border rounded p-2 col-span-6">
                <option value="">Nepriskirta</option>
                {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
          ))}
        </div>
      </div>
      <button className="rounded bg-slate-900 text-white px-4 py-2">Sukurti</button>
    </form>
  );
}
