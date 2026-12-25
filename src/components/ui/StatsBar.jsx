import { ClipboardList, Clock, LoaderCircle, CheckCircle2 } from "lucide-react";

export default function StatsBar({
  total = 0,
  pending = 0,
  inProgress = 0,
  resolved = 0,
  loading = false,
  labels = {},
}) {
  const items = [
    {
      key: "total",
      label: labels.total || "Total Issues",
      value: total,
      icon: ClipboardList,
      tone: "cs-stat-icon--total",
    },
    {
      key: "pending",
      label: labels.pending || "Pending",
      value: pending,
      icon: Clock,
      tone: "cs-stat-icon--pending",
    },
    {
      key: "progress",
      label: labels.inProgress || "In Progress",
      value: inProgress,
      icon: LoaderCircle,
      tone: "cs-stat-icon--progress",
    },
    {
      key: "resolved",
      label: labels.resolved || "Resolved",
      value: resolved,
      icon: CheckCircle2,
      tone: "cs-stat-icon--resolved",
    },
  ];

  return (
    <section className="cs-stats-bar" aria-label="Issue summary">
      {items.map(({ key, label, value, icon: Icon, tone }) => (
        <div key={key} className="cs-stat-item">
          <div className={`cs-stat-icon ${tone}`}>
            <Icon size={22} strokeWidth={1.9} />
          </div>
          <div>
            <div className="cs-stat-value">{loading ? "···" : value}</div>
            <div className="cs-stat-label">{label}</div>
          </div>
        </div>
      ))}
    </section>
  );
}