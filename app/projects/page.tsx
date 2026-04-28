import { Priority, ProjectStatus, ProjectPartType, Prisma } from '@prisma/client';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { StatusBadge } from '@/components/status-badge';

const projectStatusValues: ProjectStatus[] = ['NEW', 'IN_REVIEW', 'IN_PROGRESS', 'WAITING', 'DONE', 'OFFER_SENT', 'WON', 'LOST', 'CANCELLED'];
const priorityValues: Priority[] = ['LOW', 'NORMAL', 'HIGH', 'URGENT'];
const partTypeValues: ProjectPartType[] = ['FIRE', 'SECURITY', 'CCTV', 'ACCESS_CONTROL', 'NETWORK', 'INTERCOM', 'OTHER'];

function parseEnum<T extends string>(value: string | undefined, allowed: readonly T[]): T | undefined {
  return value && (allowed as readonly string[]).includes(value) ? (value as T) : undefined;
}

export default async function ProjectsPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const status = parseEnum(params.status, projectStatusValues);
  const priority = parseEnum(params.priority, priorityValues);
  const partType = parseEnum(params.partType, partTypeValues);

  const where: Prisma.ProjectWhereInput = {
    status,
    priority,
    assignedManagerId: params.assignedUser || undefined,
    dueDate: params.dueDate ? { lte: new Date(params.dueDate) } : undefined,
    projectParts: partType ? { some: { type: partType } } : undefined,
    OR: params.q
      ? [
          { title: { contains: params.q, mode: 'insensitive' } },
          { objectAddress: { contains: params.q, mode: 'insensitive' } },
          { clientName: { contains: params.q, mode: 'insensitive' } }
        ]
      : undefined
  };

  const projects = await prisma.project.findMany({
    where,
    include: { projectParts: true, assignedManager: true },
    orderBy: { createdAt: 'desc' }
  });
  const users = await prisma.user.findMany({ where: { active: true } });

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <h1 className="text-2xl font-semibold">Projektai</h1>
        <Link href="/projects/new" className="rounded bg-slate-900 text-white px-3 py-2">Naujas projektas</Link>
      </div>
      <form className="card grid md:grid-cols-7 gap-2">
        <input name="q" placeholder="Paieška" className="border rounded p-2" defaultValue={params.q} />
        <select name="status" className="border rounded p-2" defaultValue={params.status}>
          <option value="">Būsena</option><option>NEW</option><option>IN_PROGRESS</option><option>WAITING</option><option>DONE</option>
        </select>
        <select name="priority" className="border rounded p-2" defaultValue={params.priority}>
          <option value="">Prioritetas</option><option>LOW</option><option>NORMAL</option><option>HIGH</option><option>URGENT</option>
        </select>
        <select name="partType" className="border rounded p-2" defaultValue={params.partType}>
          <option value="">Dalies tipas</option>{partTypeValues.map((type) => <option key={type}>{type}</option>)}
        </select>
        <select name="assignedUser" className="border rounded p-2" defaultValue={params.assignedUser}>
          <option value="">Vadovas</option>
          {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
        <input name="dueDate" type="date" className="border rounded p-2" defaultValue={params.dueDate} />
        <button className="rounded bg-slate-900 text-white">Filtruoti</button>
      </form>
      <div className="card overflow-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-left border-b"><th>Nr.</th><th>Pavadinimas</th><th>Adresas</th><th>Klientas</th><th>Dalių</th><th>Priskirti</th><th>Būsena</th><th>Terminas</th><th>Prioritetas</th></tr></thead>
          <tbody>
            {projects.map((p) => (
              <tr key={p.id} className="border-b hover:bg-slate-50">
                <td><Link className="text-blue-600" href={`/projects/${p.id}`}>{p.projectNumber}</Link></td>
                <td>{p.title}</td><td>{p.objectAddress}</td><td>{p.clientName}</td>
                <td>{p.projectParts.length}</td><td>{p.assignedManager?.name ?? '-'}</td>
                <td><StatusBadge status={p.status} overdue={p.dueDate < new Date() && p.status !== 'DONE'} /></td>
                <td className={p.dueDate < new Date() && p.status !== 'DONE' ? 'text-red-600 font-medium' : ''}>{p.dueDate.toISOString().slice(0, 10)}</td>
                <td>{p.priority}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
