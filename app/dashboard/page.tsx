import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { StatusBadge } from '@/components/status-badge';

export default async function DashboardPage() {
  const session = await requireAuth();
  const now = new Date();

  const [
    newProjects,
    inProgressProjects,
    overdueProjects,
    openTasks,
    overdueTasks,
    completedThisMonth,
    myTasks,
    myParts
  ] = await Promise.all([
    prisma.project.count({ where: { status: 'NEW' } }),
    prisma.project.count({ where: { status: 'IN_PROGRESS' } }),
    prisma.project.count({ where: { dueDate: { lt: now }, status: { not: 'DONE' } } }),
    prisma.task.count({ where: { status: { notIn: ['DONE', 'CANCELLED'] } } }),
    prisma.task.count({ where: { dueDate: { lt: now }, status: { not: 'DONE' } } }),
    prisma.project.count({
      where: { status: 'DONE', updatedAt: { gte: new Date(now.getFullYear(), now.getMonth(), 1) } }
    }),
    prisma.task.findMany({ where: { assignedToId: session.userId }, take: 8, orderBy: { dueDate: 'asc' } }),
    prisma.projectPart.findMany({ where: { assignedToId: session.userId }, take: 8, orderBy: { updatedAt: 'desc' } })
  ]);

  const cards = [
    ['Nauji projektai', newProjects],
    ['Projektai vykdomi', inProgressProjects],
    ['Pavėluoti projektai', overdueProjects],
    ['Atviros užduotys', openTasks],
    ['Pavėluotos užduotys', overdueTasks],
    ['Užbaigti šį mėnesį', completedThisMonth]
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Skydelis</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cards.map(([title, value]) => (
          <div key={title} className="card">
            <div className="text-sm text-slate-500">{title}</div>
            <div className="text-3xl font-bold mt-2">{value}</div>
          </div>
        ))}
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card">
          <h2 className="font-semibold mb-3">Mano užduotys</h2>
          <ul className="space-y-2">
            {myTasks.map((task) => (
              <li key={task.id} className="flex justify-between items-center">
                <span className={task.dueDate && task.dueDate < now && task.status !== 'DONE' ? 'text-red-600' : ''}>
                  {task.title}
                </span>
                <StatusBadge status={task.status} overdue={!!task.dueDate && task.dueDate < now && task.status !== 'DONE'} />
              </li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h2 className="font-semibold mb-3">Mano projekto dalys</h2>
          <ul className="space-y-2">
            {myParts.map((part) => (
              <li key={part.id} className="flex justify-between items-center">
                <span>{part.title}</span>
                <StatusBadge status={part.status} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
