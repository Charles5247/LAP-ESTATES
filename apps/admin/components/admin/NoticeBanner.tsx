import { adminNotices } from "@/components/admin/notices";

export function NoticeBanner({ notice }: { notice?: string }) {
  const item = notice ? adminNotices[notice] : undefined;
  if (!item) return null;

  return (
    <p
      role="status"
      className={
        item.tone === "success"
          ? "rounded-xl bg-green/10 px-4 py-3 text-[14px] font-bold text-green"
          : "rounded-xl bg-red-50 px-4 py-3 text-[14px] font-bold text-red-700"
      }
    >
      {item.text}
    </p>
  );
}
