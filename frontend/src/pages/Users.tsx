import React, { useEffect, useState } from 'react';
import { Shield, UserCheck } from 'lucide-react';
import { api } from '../services/api';
import { UserProfile, UserRole } from '../types';
import { PageHeader } from '../components/common/PageHeader';
import { GlassCard } from '../components/common/GlassCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { formatRelativeTime } from '../utils/format';

export const Users: React.FC = () => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const res = await api.getUsers();
      setUsers(res.users);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load personnel.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRoleChange = async (id: string, role: UserRole) => {
    await api.updateUserRole(id, { role });
    load();
  };

  const handleToggleActive = async (id: string, isActive: boolean) => {
    await api.updateUserRole(id, { isActive: !isActive });
    load();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Access Control · Guild Clearance"
        title="Personnel & Roles"
        description="Role-based access roster synced with Supabase Auth profiles when configured (Commander, Security Officer, Analyst, Engineer, Viewer)."
        simulated={false}
      />

      {error && (
        <div className="rounded-lg border border-[#DC2626]/40 bg-[#DC2626]/15 px-4 py-2 text-xs text-[#FCA5A5]">
          {error}
        </div>
      )}

      <GlassCard>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#D97706]/20 text-[10px] uppercase tracking-wider text-[#B5A992]">
                <th className="py-2.5 pr-3">Operative</th>
                <th className="py-2.5 pr-3">Callsign</th>
                <th className="py-2.5 pr-3">Department</th>
                <th className="py-2.5 pr-3">Clearance</th>
                <th className="py-2.5 pr-3">Role</th>
                <th className="py-2.5 pr-3">Last Seen</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D97706]/10">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-[#221F19]/60">
                  <td className="py-3 pr-3">
                    <p className="font-semibold text-[#F5F0E6]">{u.fullName}</p>
                    <p className="text-[11px] text-[#B5A992]">{u.email}</p>
                  </td>
                  <td className="py-3 pr-3 font-mono text-[#EAB308]">{u.callsign}</td>
                  <td className="py-3 pr-3 text-[#B5A992]">{u.department}</td>
                  <td className="py-3 pr-3">
                    <span className="inline-flex items-center gap-1 font-mono text-[#F5F0E6]">
                      <Shield className="h-3.5 w-3.5 text-[#D97706]" /> L{u.clearanceLevel}
                    </span>
                  </td>
                  <td className="py-3 pr-3">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                      className="tactical-input w-auto py-1 text-xs"
                    >
                      <option value="commander">Commander</option>
                      <option value="security_officer">Security Officer</option>
                      <option value="analyst">Analyst</option>
                      <option value="engineer">Engineer</option>
                      <option value="viewer">Viewer</option>
                    </select>
                  </td>
                  <td className="py-3 pr-3 font-mono text-[#B5A992]">
                    {formatRelativeTime(u.lastLoginAt)}
                  </td>
                  <td className="py-3">
                    <button
                      onClick={() => handleToggleActive(u.id, u.isActive)}
                      className="transition hover:opacity-80"
                    >
                      <StatusBadge
                        label={u.isActive ? 'Active' : 'Suspended'}
                        tone={u.isActive ? 'low' : 'critical'}
                        dot
                      />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 flex items-center gap-2 text-[11px] text-[#B5A992]">
          <UserCheck className="h-4 w-4 text-[#16A34A]" />
          Click any status badge to suspend or restore operative access. Row-level security policies live in <code className="text-[#EAB308]">database/policies.sql</code>.
        </p>
      </GlassCard>
    </div>
  );
};
