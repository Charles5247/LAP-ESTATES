import { DashboardShell } from "@lap/ui";
import { adminSignOut } from "../actions/auth";
import { requireRole } from "@lap/server";

/*
 * Blocking layout: the signed-in check finishes before the response starts, so
 * unauthorized requests get a proper redirect and unknown records get a 404.
 * Every page under this folder requires a signed-in admin.
 */
export const instant = false;

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await requireRole("ADMIN");

  return (
    <DashboardShell
      title="Admin dashboard"
      subtitle="Property management"
      userName={user.name}
      logoutAction={adminSignOut}
      nav={[
        { label: "Overview", href: "/admin" },
        { label: "All properties", href: "/admin/properties" },
        { label: "Add property", href: "/admin/properties/new" },
        { label: "Landlords", href: "/admin/landlords" },
      ]}
    >
      {children}
    </DashboardShell>
  );
}
