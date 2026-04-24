import { prisma } from '@/lib/prisma';
import { StatsCharts } from '@/components/stats-charts';

export default async function StatisticsPage() {
  const projects = await prisma.project.findMany({ include: { projectParts: true } });
  const tasks = await prisma.task.findMany();

  const monthlyMap = new Map<string, { month: string; received: number; completed: number }>();
  for (const p of projects) {
    const month = p.createdAt.toISOString().slice(0, 7);
    const bucket = monthlyMap.get(month) ?? { month, received: 0, completed: 0 };
    bucket.received += 1;
    if (p.status === 'DONE') bucket.completed += 1;
    monthlyMap.set(month, bucket);
  }
  const monthly = [...monthlyMap.values()].sort((a, b) => a.month.localeCompare(b.month));

  const typeMap = new Map<string, number>();
  projects.flatMap((p) => p.projectParts).forEach((part) => typeMap.set(part.type, (typeMap.get(part.type) ?? 0) + 1));
  const partsByType = [...typeMap.entries()].map(([type, count]) => ({ type, count }));

  const doneProjects = projects.filter((p) => p.status === 'DONE');
  const avgCompletionDays = doneProjects.length
    ? Math.round(doneProjects.reduce((acc, p) => acc + (p.updatedAt.getTime() - p.createdAt.getTime()), 0) / doneProjects.length / 86400000)
    : 0;
  const overdueTasks = tasks.filter((t) => t.dueDate && t.dueDate < new Date() && t.status !== 'DONE').length;
  const completionPct = tasks.length ? Math.round((tasks.filter((t) => t.status === 'DONE').length / tasks.length) * 100) : 0;

  const workload = await prisma.projectPart.groupBy({ by: ['assignedToId'], _count: true });
  const users = await prisma.user.findMany();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Statistika</h1>
      <div className="grid md:grid-cols-4 gap-3">
        <div className="card">Vid. projekto trukmė: {avgCompletionDays} d.</div>
        <div className="card">Pavėluotų užduočių: {overdueTasks}</div>
        <div className="card">Užduočių užbaigimas: {completionPct}%</div>
        <div className="card">Krūviai: {workload.map((w) => `${users.find((u) => u.id === w.assignedToId)?.name ?? 'Nepriskirta'} (${w._count})`).join(', ')}</div>
      </div>
      <StatsCharts monthly={monthly} partsByType={partsByType} />
    </div>
  );
}
