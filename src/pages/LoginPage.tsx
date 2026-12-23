import {useState, type FormEvent} from 'react';
import {useLocation, useNavigate, useSearchParams} from 'react-router-dom';
import {Database, ShieldCheck} from 'lucide-react';
import {AuthForm} from '../components/AuthForm';
import {ErrorMessage} from '../components/ErrorMessage';
import {useAuth} from '../context/AuthContext';
import {
  sendPasswordReset,
  signInStudent,
  updateStudentPassword,
} from '../services/authService';

export function LoginPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const {isConfigured} = useAuth();

  const viewParam = searchParams.get('view');
  const isRecovery = searchParams.get('reset') === '1';
  const mode = viewParam === 'reset' ? 'reset' : 'login';

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');

  const from = (location.state as {from?: string} | null)?.from || '/dashboard';

  const handleLogin = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      await signInStudent(email, password);
      navigate(from, {replace: true});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetRequest = async (email: string) => {
    setLoading(true);
    setError(null);
    setSuccessMessage(null);
    try {
      await sendPasswordReset(email);
      setSuccessMessage('Password reset email sent! Check your campus inbox.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send reset email.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await updateStudentPassword(newPassword);
      setSuccessMessage('Password updated! Redirecting to dashboard...');
      setTimeout(() => navigate('/dashboard'), 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 pt-28 pb-20 sm:px-6">
      <div className="glass-panel rounded-3xl p-7 sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-cyan-glow/10 px-3 py-1 font-mono text-[0.625rem] tracking-[0.15em] text-cyan-glow uppercase ring-1 ring-cyan-glow/25">
          <ShieldCheck className="size-3.5" />
          Student Access
        </div>

        <h1 className="mt-4 font-display text-2xl text-white uppercase">
          {isRecovery ? 'Set New Password' : mode === 'reset' ? 'Reset Password' : 'Welcome Back'}
        </h1>
        <p className="mt-2 text-sm text-regolith/70">
          {isRecovery
            ? 'Enter your new password below.'
            : mode === 'reset'
              ? 'We will email you a secure password recovery link.'
              : 'Sign in with your college email to manage listings and requests.'}
        </p>

        {!isConfigured && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-950/25 p-3.5 text-xs text-amber-100">
            <Database className="mt-0.5 size-4 shrink-0 text-amber-300" />
            <span>
              Firebase credentials are not configured yet. Add your{' '}
              <code className="font-mono">VITE_FIREBASE_*</code> keys to <code className="font-mono">.env</code>{' '}
              (see <code className="font-mono">FIREBASE_SETUP.md</code>).
            </span>
          </div>
        )}

        <div className="mt-6">
          {isRecovery ? (
            <form onSubmit={handleUpdatePassword} className="space-y-4">
              {error && <ErrorMessage message={error} />}
              {successMessage && (
                <p className="rounded-xl bg-emerald-500/15 p-3 text-xs text-emerald-200">
                  {successMessage}
                </p>
              )}
              <label className="block">
                <span className="mb-1.5 block font-mono text-label uppercase text-regolith/70">
                  New Password
                </span>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl bg-white/[0.04] px-4 py-3 text-sm text-white ring-1 ring-white/15 outline-none focus:ring-cyan-glow"
                />
              </label>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-cyan-glow px-5 py-3.5 font-mono text-label font-medium uppercase text-void"
              >
                {loading ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          ) : (
            <AuthForm
              mode={mode}
              loading={loading}
              error={error}
              successMessage={successMessage}
              onLogin={handleLogin}
              onResetPassword={handleResetRequest}
            />
          )}
        </div>
      </div>
    </div>
  );
}
