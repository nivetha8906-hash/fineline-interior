import { useState } from 'react';
import { KeyRound, Save, UserCog } from 'lucide-react';

import AdminPageHeader from './components/AdminPageHeader';
import { TextField } from './components/FormField';
import { Spinner } from '../components/Feedback';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authApi } from '../services';
import { formatDateTime } from '../utils/helpers';

export default function Account() {
  const { admin, setAdmin } = useAuth();
  const toast = useToast();

  const [name, setName] = useState(admin?.name || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [savingPassword, setSavingPassword] = useState(false);

  const handleProfile = async (event) => {
    event.preventDefault();
    if (!name.trim()) {
      toast.error('Your name cannot be empty');
      return;
    }
    setSavingProfile(true);
    try {
      const updated = await authApi.updateProfile({ name: name.trim() });
      setAdmin(updated);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.message || 'Could not update your profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePassword = async (event) => {
    event.preventDefault();
    const next = {};
    if (!passwords.currentPassword) next.currentPassword = 'Enter your current password';
    if (!passwords.newPassword) next.newPassword = 'Enter a new password';
    else if (passwords.newPassword.length < 8) next.newPassword = 'Use at least 8 characters';
    if (passwords.newPassword !== passwords.confirm) next.confirm = 'Passwords do not match';
    setPasswordErrors(next);
    if (Object.keys(next).length) return;

    setSavingPassword(true);
    try {
      await authApi.changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' });
      toast.success('Password updated — use it next time you sign in');
    } catch (err) {
      toast.error(err.message || 'Could not change your password');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <>
      <AdminPageHeader
        title="My account"
        description="Update the name shown in the dashboard and change your password."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleProfile} className="border border-forest/10 bg-white p-5 sm:p-6 lg:col-span-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center bg-linen text-forest">
              <UserCog size={16} />
            </span>
            <h2 className="font-display text-xl text-forest-deep">Profile</h2>
          </div>

          <div className="mt-5 space-y-5">
            <div>
              <span className="field-label">Email address</span>
              <p className="border border-forest/10 bg-bone px-4 py-3 text-[14px] text-charcoal/60">
                {admin?.email}
              </p>
            </div>
            <TextField
              label="Display name"
              name="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <div className="flex items-center justify-between border-t border-forest/10 pt-4">
              <p className="text-[11px] text-charcoal/45">
                Role: <span className="capitalize text-forest">{admin?.role}</span>
                {admin?.lastLoginAt ? ` · Last sign-in ${formatDateTime(admin.lastLoginAt)}` : ''}
              </p>
              <button
                type="submit"
                disabled={savingProfile}
                className="btn btn-primary btn-sm disabled:opacity-60"
              >
                {savingProfile ? <Spinner size={13} /> : <Save size={13} />} Save
              </button>
            </div>
          </div>
        </form>

        <form onSubmit={handlePassword} className="border border-forest/10 bg-white p-5 sm:p-6 lg:col-span-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center bg-linen text-forest">
              <KeyRound size={16} />
            </span>
            <h2 className="font-display text-xl text-forest-deep">Change password</h2>
          </div>

          <div className="mt-5 space-y-5">
            <TextField
              label="Current password"
              name="currentPassword"
              type="password"
              value={passwords.currentPassword}
              onChange={(event) =>
                setPasswords((current) => ({ ...current, currentPassword: event.target.value }))
              }
              error={passwordErrors.currentPassword}
              autoComplete="current-password"
            />
            <TextField
              label="New password"
              name="newPassword"
              type="password"
              value={passwords.newPassword}
              onChange={(event) =>
                setPasswords((current) => ({ ...current, newPassword: event.target.value }))
              }
              error={passwordErrors.newPassword}
              hint="At least 8 characters."
              autoComplete="new-password"
            />
            <TextField
              label="Confirm new password"
              name="confirm"
              type="password"
              value={passwords.confirm}
              onChange={(event) =>
                setPasswords((current) => ({ ...current, confirm: event.target.value }))
              }
              error={passwordErrors.confirm}
              autoComplete="new-password"
            />
            <div className="flex justify-end border-t border-forest/10 pt-4">
              <button
                type="submit"
                disabled={savingPassword}
                className="btn btn-primary btn-sm disabled:opacity-60"
              >
                {savingPassword ? <Spinner size={13} /> : null} Update password
              </button>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}
