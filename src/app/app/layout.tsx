import { AppShell } from "@/components/AppShell";
import { requireUser } from "@/lib/auth";
import { readStore } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: LayoutProps<"/app">) {
  const user = await requireUser();
  const unread = readStore().notifications.filter((item) => item.userId === user.id && !item.read).length;

  return (
    <AppShell name={user.name} role={user.role} unread={unread}>
      {children}
    </AppShell>
  );
}
