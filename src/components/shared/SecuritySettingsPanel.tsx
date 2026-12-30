import React, { useState } from 'react';
import { Shield } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';

export function SecuritySettingsPanel() {
  const { user, apiFetch } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }
    setSaving(true);
    try {
      await apiFetch('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      toast.success('Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 rounded-2xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-5 max-w-xl">
      <div className="flex items-center gap-2.5">
        <Shield className="w-5 h-5 text-[#2563EB]" />
        <h2 className="font-display text-lg font-bold">Account &amp; Password Security</h2>
      </div>
      <div className="text-xs text-[#526477] dark:text-[#A8B8CC] space-y-1 p-3.5 rounded-lg bg-[#F5F8FC] dark:bg-[#071426] border border-slate-200 dark:border-blue-500/15">
        <p><span className="font-semibold text-[#0B1D33] dark:text-white">Signed in as:</span> {user?.email}</p>
        <p><span className="font-semibold text-[#0B1D33] dark:text-white">Active Role:</span> <span className="font-mono">{user?.role}</span></p>
      </div>
      <form onSubmit={handleChangePassword} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-[#526477] dark:text-[#A8B8CC] mb-1">Current Password</label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#526477] dark:text-[#A8B8CC] mb-1">New Password (min 8 chars)</label>
          <input
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#526477] dark:text-[#A8B8CC] mb-1">Confirm New Password</label>
          <input
            type="password"
            required
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold disabled:opacity-60"
        >
          {saving ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
}
