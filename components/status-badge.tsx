import clsx from 'clsx';

export function StatusBadge({ status, overdue = false }: { status: string; overdue?: boolean }) {
  return (
    <span
      className={clsx('badge', {
        'bg-green-100 text-green-700': status === 'DONE',
        'bg-yellow-100 text-yellow-700': status.includes('WAIT'),
        'bg-red-100 text-red-700': overdue,
        'bg-slate-100 text-slate-700': !overdue && status !== 'DONE' && !status.includes('WAIT')
      })}
    >
      {status}
    </span>
  );
}
