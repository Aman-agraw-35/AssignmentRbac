const toneMap = {
  done: "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30",
  "in-progress": "bg-amber-50 text-amber-600 dark:bg-amber-900/30",
  todo: "bg-slate-100 text-slate-600 dark:bg-slate-800",
  active: "bg-blue-50 text-blue-600 dark:bg-blue-900/30",
  blocked: "bg-rose-50 text-rose-600 dark:bg-rose-900/30",
  planning: "bg-purple-50 text-purple-600 dark:bg-purple-900/30",
  complete: "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30",
};

type Props = {
  label: string;
  tone?: keyof typeof toneMap;
};

export default function StatusPill({ label, tone = "active" }: Props) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        toneMap[tone]
      }`}
    >
      {label}
    </span>
  );
}

