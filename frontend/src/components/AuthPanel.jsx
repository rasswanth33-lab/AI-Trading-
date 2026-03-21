export function AuthPanel({ user, onLogin, onSignup }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <form
        className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4"
        onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          onLogin({ email: String(formData.get('loginEmail')) });
          event.currentTarget.reset();
        }}
      >
        <h3 className="text-lg font-semibold text-white">Login</h3>
        <div className="mt-3 space-y-3">
          <input name="loginEmail" type="email" placeholder="demo@aitrading.app" className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none ring-0 focus:border-accent-400" required />
          <button type="submit" className="w-full rounded-xl bg-accent-500 px-4 py-2 text-sm font-semibold text-slate-950">Access workspace</button>
        </div>
      </form>

      <form
        className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4"
        onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          onSignup({
            name: String(formData.get('name')),
            email: String(formData.get('email')),
          });
          event.currentTarget.reset();
        }}
      >
        <h3 className="text-lg font-semibold text-white">Signup</h3>
        <div className="mt-3 space-y-3">
          <input name="name" type="text" placeholder="Trader name" className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none ring-0 focus:border-accent-400" required />
          <input name="email" type="email" placeholder="name@example.com" className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none ring-0 focus:border-accent-400" required />
          <button type="submit" className="w-full rounded-xl border border-accent-400 px-4 py-2 text-sm font-semibold text-accent-300">Create account</button>
        </div>
      </form>

      <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-sm text-slate-300">
        Active user: <span className="font-semibold text-white">{user?.name || 'Guest trader'}</span> {user?.email ? `(${user.email})` : ''}
      </div>
    </div>
  );
}
