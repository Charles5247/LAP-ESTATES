import { describeAction } from "@lap/core";

export interface ReviewHistoryItem {
  id: string;
  action: string;
  note: string | null;
  createdAt: Date;
  actor: { name: string; role: string };
}

/** Audit trail shown on both dashboards. Newest first. */
export function ReviewHistory({ items }: { items: ReviewHistoryItem[] }) {
  if (items.length === 0) {
    return <p className="text-[14px] text-body">No activity yet.</p>;
  }

  return (
    <ol className="flex flex-col gap-4">
      {items.map((item) => (
        <li key={item.id} className="flex flex-col gap-1 border-l-2 border-line pl-4">
          <p className="text-[14px] font-bold text-ink">{describeAction(item.action)}</p>
          <p className="text-[12px] text-body">
            {item.actor.name} ({item.actor.role === "ADMIN" ? "Admin" : "Landlord"}) ·{" "}
            <time dateTime={item.createdAt.toISOString()}>
              {item.createdAt.toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })}
            </time>
          </p>
          {item.note && <p className="text-[13px] leading-relaxed text-body">{item.note}</p>}
        </li>
      ))}
    </ol>
  );
}
