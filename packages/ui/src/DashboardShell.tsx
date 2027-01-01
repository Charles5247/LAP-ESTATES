import Link from "next/link";
import { Container } from "./Container";
import { cn } from "@lap/core";

export interface DashboardNavItem {
  label: string;
  href: string;
}

interface DashboardShellProps {
  title: string;
  subtitle: string;
  userName: string;
  nav: DashboardNavItem[];
  /** Server action that signs the user out of this dashboard. */
  logoutAction: () => Promise<void>;
  children: React.ReactNode;
}

/*
 * Shared layout for the admin and landlord dashboards. Navigation wraps on
 * small screens, so nothing overflows horizontally on a phone.
 */
export function DashboardShell({ title, subtitle, userName, nav, logoutAction, children }: DashboardShellProps) {
  return (
    <section className="bg-soft py-10 sm:py-12">
      <Container className="flex flex-col gap-8">
        <header className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-green">{subtitle}</p>
            <h1 className="mt-2 text-[26px] font-extrabold leading-tight tracking-tight text-ink sm:text-[30px]">
              {title}
            </h1>
            <p className="mt-1 text-[13px] text-body">Signed in as {userName}</p>
          </div>

          <form action={logoutAction}>
            <button
              type="submit"
              className="inline-flex h-10 items-center rounded-lg border border-navy px-4 text-[13px] font-bold text-navy hover:bg-navy hover:text-white"
            >
              Sign out
            </button>
          </form>
        </header>

        <nav aria-label="Dashboard" className="flex flex-wrap gap-2">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "inline-flex h-10 items-center rounded-lg bg-white px-4 text-[13px] font-bold text-ink",
                "border border-line hover:border-navy hover:text-navy",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="min-w-0">{children}</div>
      </Container>
    </section>
  );
}
