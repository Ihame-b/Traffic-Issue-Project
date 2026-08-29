import { StatusBadge } from "@/components/StatusBadge";
import { setRoleAction, setUserStatusAction } from "@/lib/actions";
import { requireUser } from "@/lib/auth";
import { readStore } from "@/lib/db";
import { roleLabel } from "@/lib/format";

export default async function UsersPage() {
  const actor = await requireUser(["admin", "moderator"]);
  const users = readStore().users;

  return (
    <div>
      <p className="stamp text-xs text-gold">Access control</p>
      <h1 className="serif mt-2 text-4xl text-navy">Users</h1>
      <div className="panel mt-8 overflow-x-auto">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="stamp text-[10px] text-muted">
            <tr className="border-b border-line">
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Identity</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-line/70 align-top">
                <td className="px-4 py-3">
                  <p className="font-medium text-navy">{user.name}</p>
                  <p className="font-mono text-xs text-muted">{user.email}</p>
                </td>
                <td className="px-4 py-3">{roleLabel(user.role)}</td>
                <td className="px-4 py-3">
                  <StatusBadge value={user.status} />
                </td>
                <td className="px-4 py-3">
                  <StatusBadge value={user.verification} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    {user.role !== "admin" ? (
                      <>
                        <form action={setUserStatusAction}>
                          <input type="hidden" name="id" value={user.id} />
                          <input
                            type="hidden"
                            name="status"
                            value={user.status === "suspended" ? "active" : "suspended"}
                          />
                          <button className="border border-line px-2 py-1 text-xs">
                            {user.status === "suspended" ? "Reinstate" : "Suspend"}
                          </button>
                        </form>
                        {actor.role === "admin" ? (
                          <form action={setRoleAction} className="flex gap-1">
                            <input type="hidden" name="id" value={user.id} />
                            <select name="role" defaultValue={user.role} className="py-1 text-xs">
                              <option value="citizen">citizen</option>
                              <option value="officer">officer</option>
                              <option value="moderator">Ihame Trust LTD</option>
                              <option value="admin">admin</option>
                            </select>
                            <button className="border border-line px-2 py-1 text-xs">Set</button>
                          </form>
                        ) : null}
                      </>
                    ) : (
                      <span className="text-xs text-muted">Protected</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
