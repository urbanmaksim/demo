export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <form action="/api/auth/login" method="post" className="card w-full max-w-md space-y-4">
        <h1 className="text-xl font-semibold">Prisijungimas</h1>
        <div>
          <label className="block text-sm">El. paštas</label>
          <input name="email" type="email" className="mt-1 w-full rounded border p-2" required />
        </div>
        <div>
          <label className="block text-sm">Slaptažodis</label>
          <input name="password" type="password" className="mt-1 w-full rounded border p-2" required />
        </div>
        <button className="w-full rounded bg-slate-900 py-2 text-white">Prisijungti</button>
      </form>
    </div>
  );
}
