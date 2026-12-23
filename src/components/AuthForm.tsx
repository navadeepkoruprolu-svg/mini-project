import {useState, type FormEvent} from 'react';
import {Link} from 'react-router-dom';
import {CheckCircle2, KeyRound, Mail, UserCheck} from 'lucide-react';
import {ErrorMessage} from './ErrorMessage';

interface AuthFormProps {
  mode: 'login' | 'register' | 'reset';
  loading?: boolean;
  error?: string | null;
  successMessage?: string | null;
  onLogin?: (email: string, password: string) => Promise<void>;
  onRegister?: (data: {
    fullName: string;
    email: string;
    password: string;
    department: string;
    academicYear: string;
  }) => Promise<void>;
  onResetPassword?: (email: string) => Promise<void>;
}

const DEPARTMENTS = [
  'Computer Science',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Physics & Mathematics',
  'Business & Economics',
  'Design & Architecture',
  'Life Sciences',
];

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Graduate / Masters', 'PhD'];

export function AuthForm({
  mode,
  loading = false,
  error,
  successMessage,
  onLogin,
  onRegister,
  onResetPassword,
}: AuthFormProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [academicYear, setAcademicYear] = useState(YEARS[0]);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!email.includes('@')) {
      setLocalError('Please enter a valid college email address.');
      return;
    }

    if (mode === 'reset') {
      await onResetPassword?.(email);
      return;
    }

    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'register') {
      if (fullName.trim().length < 2) {
        setLocalError('Please enter your full name.');
        return;
      }
      if (password !== confirmPassword) {
        setLocalError('Passwords do not match.');
        return;
      }
      await onRegister?.({fullName, email, password, department, academicYear});
      return;
    }

    await onLogin?.(email, password);
  };

  const inputClass =
    'w-full rounded-xl bg-white/[0.04] px-4 py-3 text-sm text-white ring-1 ring-white/15 outline-none transition placeholder:text-regolith/40 focus:ring-cyan-glow';

  const displayedError = localError || error;

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {displayedError && <ErrorMessage message={displayedError} />}

      {successMessage && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-400/35 bg-emerald-950/30 p-4 text-sm text-emerald-100">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-400" />
          <p>{successMessage}</p>
        </div>
      )}

      {mode === 'register' && (
        <label className="block">
          <span className="mb-1.5 block font-mono text-label uppercase text-regolith/70">
            Student Full Name
          </span>
          <input
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g., Aarav Mehta"
            className={inputClass}
          />
        </label>
      )}

      <label className="block">
        <span className="mb-1.5 block font-mono text-label uppercase text-regolith/70">
          College Email
        </span>
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@university.edu"
          className={inputClass}
        />
      </label>

      {mode === 'register' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block font-mono text-label uppercase text-regolith/70">
              Department
            </span>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className={`${inputClass} bg-void`}
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block font-mono text-label uppercase text-regolith/70">
              Academic Year
            </span>
            <select
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className={`${inputClass} bg-void`}
            >
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      {mode !== 'reset' && (
        <label className="block">
          <span className="mb-1.5 block font-mono text-label uppercase text-regolith/70">
            Password
          </span>
          <input
            type="password"
            required
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            className={inputClass}
          />
        </label>
      )}

      {mode === 'register' && (
        <label className="block">
          <span className="mb-1.5 block font-mono text-label uppercase text-regolith/70">
            Confirm Password
          </span>
          <input
            type="password"
            required
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repeat your password"
            className={inputClass}
          />
        </label>
      )}

      <button
        type="submit"
        disabled={loading}
        className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-glow to-electric px-5 py-3.5 font-mono text-label font-medium uppercase text-void shadow-[0_0_24px_rgba(56,189,248,0.3)] transition hover:brightness-110 disabled:opacity-50"
      >
        {mode === 'login' && <KeyRound className="size-4" />}
        {mode === 'register' && <UserCheck className="size-4" />}
        {mode === 'reset' && <Mail className="size-4" />}
        {loading
          ? 'Please wait...'
          : mode === 'login'
            ? 'Sign In to Campus'
            : mode === 'register'
              ? 'Create Student Account'
              : 'Send Reset Link'}
      </button>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-regolith/65">
        {mode === 'login' && (
          <>
            <Link to="/register" className="text-cyan-glow hover:underline">
              New student? Create account
            </Link>
            <Link to="/login?view=reset" className="hover:text-white">
              Forgot password?
            </Link>
          </>
        )}
        {mode === 'register' && (
          <Link to="/login" className="text-cyan-glow hover:underline">
            Already registered? Sign in
          </Link>
        )}
        {mode === 'reset' && (
          <Link to="/login" className="text-cyan-glow hover:underline">
            Back to Sign In
          </Link>
        )}
      </div>
    </form>
  );
}
