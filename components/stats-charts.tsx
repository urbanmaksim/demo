'use client';

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export function StatsCharts({ monthly, partsByType }: { monthly: { month: string; received: number; completed: number }[]; partsByType: { type: string; count: number }[] }) {
  return (
    <div className="grid md:grid-cols-2 gap-4">
      <div className="card h-72">
        <h3 className="font-semibold mb-2">Projektai per mėnesį</h3>
        <ResponsiveContainer width="100%" height="90%">
          <BarChart data={monthly}><XAxis dataKey="month" /><YAxis /><Tooltip /><Bar dataKey="received" fill="#1e3a8a" /><Bar dataKey="completed" fill="#16a34a" /></BarChart>
        </ResponsiveContainer>
      </div>
      <div className="card h-72">
        <h3 className="font-semibold mb-2">Dalių tipai</h3>
        <ResponsiveContainer width="100%" height="90%">
          <PieChart>
            <Pie data={partsByType} dataKey="count" nameKey="type" outerRadius={90}>
              {partsByType.map((_, i) => <Cell key={i} fill={['#2563eb','#16a34a','#dc2626','#ca8a04','#7c3aed','#0891b2','#475569'][i % 7]} />)}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
