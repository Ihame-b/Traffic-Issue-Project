import { ResetDemoButton, SettingsForm } from "@/components/SettingsForm";
import { requireUser } from "@/lib/auth";
import { readStore } from "@/lib/db";

export default async function SettingsPage() {
  await requireUser(["admin"]);
  const { settings } = readStore();

  return (
    <div className="max-w-xl">
      <p className="stamp text-xs text-gold">System configuration</p>
      <h1 className="serif mt-2 text-4xl text-navy">Command settings</h1>
      <div className="panel mt-8 p-6">
        <SettingsForm {...settings} />
      </div>
      <div className="mt-8 border border-danger/30 p-5">
        <h2 className="font-semibold text-danger">Demo controls</h2>
        <p className="mt-2 mb-4 text-sm text-muted">
          Restore seeded users, dockets, and fines. Signed-in sessions stay valid if the same IDs exist.
        </p>
        <ResetDemoButton />
      </div>
    </div>
  );
}
