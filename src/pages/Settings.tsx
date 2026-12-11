import { Calendar, LogOut, Mail, ShieldCheck, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';

export function Settings() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const fullName =
    (user?.user_metadata?.full_name as string | undefined) || 'Not provided';
  const email = user?.email ?? 'Unknown';
  const createdAt = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'Unknown';

  async function handleLogout() {
    try {
      await signOut();
      toast.success('Signed out successfully');
      navigate('/login');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to sign out.');
    }
  }

  return (
    <DashboardLayout title="Settings">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-semibold text-slate-900">
            User Profile
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Your registered Stockroom account details.
          </p>

          <dl className="mt-6 divide-y divide-slate-100">
            <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <dt className="flex items-center gap-2 text-sm font-medium text-slate-500">
                <User className="h-4 w-4 text-slate-400" />
                Full Name
              </dt>
              <dd className="text-sm font-semibold text-slate-900">
                {fullName}
              </dd>
            </div>

            <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <dt className="flex items-center gap-2 text-sm font-medium text-slate-500">
                <Mail className="h-4 w-4 text-slate-400" />
                Registered Email
              </dt>
              <dd className="text-sm font-semibold text-slate-900">{email}</dd>
            </div>

            <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <dt className="flex items-center gap-2 text-sm font-medium text-slate-500">
                <ShieldCheck className="h-4 w-4 text-slate-400" />
                Account ID
              </dt>
              <dd className="font-mono text-xs text-slate-600">
                {user?.id ?? '—'}
              </dd>
            </div>

            <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <dt className="flex items-center gap-2 text-sm font-medium text-slate-500">
                <Calendar className="h-4 w-4 text-slate-400" />
                Member Since
              </dt>
              <dd className="text-sm text-slate-700">{createdAt}</dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Session Management
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Sign out of your Stockroom account on this device.
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
