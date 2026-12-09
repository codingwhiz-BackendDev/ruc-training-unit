import { SiteHeader } from "@/components/portal/site-header";
import { requireRole } from "@/lib/portal/session";

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  await requireRole("admin");

  return (
    <div className="portal-workspace flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="portal-main mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {children}
      </main>
    </div>
  );
}
