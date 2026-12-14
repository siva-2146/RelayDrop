import { useEffect, useState } from 'react';
import { Search, Ban, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';

export function UserManagementPage() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const loadUsers = () => {
    setLoading(true);
    api
      .get('/admin/users', { params: { search, role: roleFilter } })
      .then((res) => setUsers(res.data?.data?.users || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadUsers();
  }, [roleFilter]);

  const toggleStatus = async (user) => {
    const nextStatus = user.accountStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    const reason =
      nextStatus === 'SUSPENDED'
        ? window.prompt('Enter suspension reason:', 'Suspicious activity / policy violation')
        : '';
    if (nextStatus === 'SUSPENDED' && reason === null) return;

    await api.patch(`/admin/users/${user._id}/status`, {
      accountStatus: nextStatus,
      suspensionReason: reason || '',
    });
    loadUsers();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">User Management</h1>
        <p className="text-sm text-slate-600">
          Inspect registered senders and travellers, filter by role, and suspend suspicious accounts.
        </p>
      </div>

      <div className="flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-1 min-w-[220px] gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
          <button
            type="button"
            onClick={loadUsers}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2 text-xs font-bold text-white"
          >
            <Search className="h-3.5 w-3.5" />
            Search
          </button>
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
        >
          <option value="">All Roles</option>
          <option value="user">Senders / Receivers</option>
          <option value="traveller">Travellers</option>
        </select>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500">Loading users...</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="pb-3 font-semibold">User</th>
                <th className="pb-3 font-semibold">Role</th>
                <th className="pb-3 font-semibold">Verification</th>
                <th className="pb-3 font-semibold">Account</th>
                <th className="pb-3 font-semibold">Joined</th>
                <th className="pb-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="py-3">
                    <p className="font-bold text-slate-900">{u.name}</p>
                    <p className="text-xs text-slate-500">{u.email} • {u.phone}</p>
                  </td>
                  <td className="py-3 text-xs font-semibold uppercase text-slate-700">{u.role}</td>
                  <td className="py-3">
                    <StatusBadge status={u.verificationStatus} />
                  </td>
                  <td className="py-3">
                    <StatusBadge status={u.accountStatus} />
                  </td>
                  <td className="py-3 text-xs text-slate-500">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => toggleStatus(u)}
                      className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold ${
                        u.accountStatus === 'ACTIVE'
                          ? 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                          : 'bg-emeraldBrand-600 text-white hover:bg-emeraldBrand-700'
                      }`}
                    >
                      {u.accountStatus === 'ACTIVE' ? (
                        <>
                          <Ban className="h-3.5 w-3.5" /> Suspend
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" /> Reactivate
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
