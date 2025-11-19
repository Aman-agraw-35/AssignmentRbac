import LoginForm from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[rgb(var(--background))] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-5xl grid gap-8 lg:grid-cols-2">
        <div className="hidden rounded-3xl bg-gradient-to-br from-slate-900 to-blue-700 p-8 text-white lg:flex lg:flex-col lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-white/70">
              Control Center
            </p>
            <h1 className="mt-6 text-4xl font-semibold leading-tight">
              RBAC Dashboard
            </h1>
            <p className="mt-4 text-lg text-white/80">
              Manage users, projects, and tasks from one secure workspace with
              guardrails baked in.
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-4 text-white">
            <div>
              <dt className="text-sm text-white/60">Roles</dt>
              <dd className="text-3xl font-semibold">3</dd>
            </div>
            <div>
              <dt className="text-sm text-white/60">Demo Accounts</dt>
              <dd className="text-3xl font-semibold">admin, manager, user</dd>
            </div>
          </dl>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}

