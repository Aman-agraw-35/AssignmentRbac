type StatCardProps = {
  label: string;
  value: string | number;
  hint?: string;
  tone?: "default" | "success" | "warning";
};

const toneMap: Record<
  NonNullable<StatCardProps["tone"]>,
  { bg: string; text: string }
> = {
  default: { bg: "bg-blue-50 dark:bg-blue-950/40", text: "text-blue-600" },
  success: { bg: "bg-green-50 dark:bg-green-900/30", text: "text-green-600" },
  warning: { bg: "bg-amber-50 dark:bg-amber-900/30", text: "text-amber-600" },
};

export default function StatCard({
  label,
  value,
  hint,
  tone = "default",
}: StatCardProps) {
  const display = value ?? "—";
  const formatted =
    typeof display === "number"
      ? new Intl.NumberFormat().format(display)
      : display;
  return (
    <div className="surface">
      <p className="text-muted text-sm">{label}</p>
      <p className="mt-3 text-3xl font-semibold">{formatted}</p>
      {hint && (
        <span
          className={`mt-4 inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${toneMap[tone].bg} ${toneMap[tone].text}`}
        >
          {hint}
        </span>
      )}
    </div>
  );
}

