import Link from 'next/link';
import { labels } from '@/lib/i18n';

export function Sidebar() {
  const items = [
    ['dashboard', '/dashboard'],
    ['projects', '/projects'],
    ['tasks', '/tasks'],
    ['statistics', '/statistics'],
    ['users', '/users']
  ] as const;

  return (
    <aside className="w-64 bg-slate-900 text-white min-h-screen p-4">
      <h1 className="font-bold text-xl mb-6">PRIM Projects Desk</h1>
      <nav className="space-y-2">
        {items.map(([key, href]) => (
          <Link key={key} href={href} className="block rounded px-3 py-2 hover:bg-slate-800">
            {labels[key]}
          </Link>
        ))}
      </nav>
      <form action="/api/auth/logout" method="post" className="mt-6">
        <button className="rounded bg-red-600 px-3 py-2 text-sm">{labels.logout}</button>
      </form>
    </aside>
  );
}
