import { Role } from '@prisma/client';
import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

const roleValues: Role[] = ['ADMIN', 'MANAGER', 'ESTIMATOR', 'VIEWER'];

export default async function UsersPage() {
  await requireAuth(['ADMIN', 'MANAGER']);
  const users = await prisma.user.findMany({ orderBy: { createdAt: 'desc' } });

  async function createUser(formData: FormData) {
    'use server';
    await requireAuth(['ADMIN', 'MANAGER']);
    const passwordHash = await bcrypt.hash(String(formData.get('password')), 10);
    const rawRole = String(formData.get('role') ?? 'ESTIMATOR');
    const role = roleValues.includes(rawRole as Role) ? (rawRole as Role) : 'ESTIMATOR';

    await prisma.user.create({
      data: {
        name: String(formData.get('name')),
        email: String(formData.get('email')),
        passwordHash,
        role,
        active: true
      }
    });
    redirect('/users');
  }

  async function updateUser(formData: FormData) {
    'use server';
    await requireAuth(['ADMIN', 'MANAGER']);
    const rawRole = String(formData.get('role') ?? 'ESTIMATOR');
    const role = roleValues.includes(rawRole as Role) ? (rawRole as Role) : 'ESTIMATOR';

    await prisma.user.update({
      where: { id: String(formData.get('id')) },
      data: {
        role,
        active: formData.get('active') === 'on'
      }
    });
    redirect('/users');
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Vartotojai</h1>
      <form action={createUser} className="card grid md:grid-cols-5 gap-2">
        <input name="name" placeholder="Vardas" className="border rounded p-2" required />
        <input name="email" type="email" placeholder="El. paštas" className="border rounded p-2" required />
        <input name="password" type="password" placeholder="Slaptažodis" className="border rounded p-2" required />
        <select name="role" className="border rounded p-2"><option>ESTIMATOR</option><option>MANAGER</option><option>ADMIN</option><option>VIEWER</option></select>
        <button className="rounded bg-slate-900 text-white">Sukurti</button>
      </form>
      <div className="card space-y-2">
        {users.map((u) => (
          <form key={u.id} action={updateUser} className="grid grid-cols-12 gap-2 items-center border rounded p-2">
            <input type="hidden" name="id" value={u.id} />
            <div className="col-span-3">{u.name}<br /><span className="text-xs">{u.email}</span></div>
            <select name="role" defaultValue={u.role} className="border rounded p-1 col-span-3"><option>ESTIMATOR</option><option>MANAGER</option><option>ADMIN</option><option>VIEWER</option></select>
            <label className="col-span-2"><input type="checkbox" name="active" defaultChecked={u.active} /> aktyvus</label>
            <button className="col-span-2 rounded bg-slate-800 text-white px-2 py-1">Išsaugoti</button>
          </form>
        ))}
      </div>
    </div>
  );
}
