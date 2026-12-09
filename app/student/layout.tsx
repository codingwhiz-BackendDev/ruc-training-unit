import { SiteHeader } from "@/components/portal/site-header";
import { requireRole } from "@/lib/portal/session";

export default async function StudentLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  await requireRole("student");

  return (
    <div className="portal-workspace flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="portal-main mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {children}
      </main>
    </div>
  );
}
