import type { TeamMember } from "@/types/api";

type Props = {
  members: TeamMember[];
};

export default function TeamPanel({ members }: Props) {
  return (
    <div className="mt-8 grid gap-4 md:grid-cols-2">
      {members.map((member) => (
        <div
          key={member.id}
          className="rounded-3xl border border-[color:rgb(var(--border))] p-5"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-semibold">{member.name}</p>
              <p className="text-sm text-muted capitalize">{member.role}</p>
            </div>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600 dark:bg-blue-900/30">
              {member.team || "Unassigned"}
            </span>
          </div>
          <p className="mt-3 text-sm text-muted">{member.email}</p>
          <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-[rgb(var(--border))]/30 p-3">
              <dt className="text-xs text-muted uppercase">Total</dt>
              <dd className="text-xl font-semibold">
                {member.taskSummary.total}
              </dd>
            </div>
            <div className="rounded-2xl bg-green-50 p-3 text-green-700 dark:bg-green-900/30 dark:text-green-200">
              <dt className="text-xs uppercase">Done</dt>
              <dd className="text-xl font-semibold">
                {member.taskSummary.done}
              </dd>
            </div>
            <div className="rounded-2xl bg-amber-50 p-3 text-amber-700 dark:bg-amber-900/30 dark:text-amber-200">
              <dt className="text-xs uppercase">Active</dt>
              <dd className="text-xl font-semibold">
                {member.taskSummary.active}
              </dd>
            </div>
          </dl>
        </div>
      ))}
      {members.length === 0 && (
        <p className="rounded-3xl border border-dashed border-[color:rgb(var(--border))] p-6 text-center text-sm text-muted">
          No teammates found
        </p>
      )}
    </div>
  );
}

