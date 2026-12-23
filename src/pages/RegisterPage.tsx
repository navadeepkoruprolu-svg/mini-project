import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {Database, Sparkles} from 'lucide-react';
import {AuthForm} from '../components/AuthForm';
import {useAuth} from '../context/AuthContext';
import {signUpStudent} from '../services/authService';

export function RegisterPage() {
  const navigate = useNavigate();
  const {isConfigured} = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleRegister = async (payload: {
    fullName: string;
    email: string;
    password: string;
    department: string;
    academicYear: string;
  }) => {
    setLoading(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const cred = await signUpStudent(payload);
      if (cred.user) {
        navigate('/dashboard', {replace: true});
      } else {
        setSuccessMessage(
          'Account created! Please check your college inbox to verify your email before signing in.',
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 pt-28 pb-20 sm:px-6">
      <div className="glass-panel rounded-3xl p-7 sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-violet-glow/15 px-3 py-1 font-mono text-[0.625rem] tracking-[0.15em] text-violet-300 uppercase ring-1 ring-violet-glow/30">
          <Sparkles className="size-3.5" />
          Join ReUseIt Campus
        </div>

        <h1 className="mt-4 font-display text-2xl text-white uppercase">Student Registration</h1>
        <p className="mt-2 text-sm text-regolith/70">
          Only your name, department, and year appear on public listings — your email stays private.
        </p>

        {!isConfigured && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-950/25 p-3.5 text-xs text-amber-100">
            <Database className="mt-0.5 size-4 shrink-0 text-amber-300" />
            <span>
              Firebase credentials are not configured yet. Follow{' '}
              <code className="font-mono">FIREBASE_SETUP.md</code> to connect live authentication.
            </span>
          </div>
        )}

        <div className="mt-6">
          <AuthForm
            mode="register"
            loading={loading}
            error={error}
            successMessage={successMessage}
            onRegister={handleRegister}
          />
        </div>
      </div>
    </div>
  );
}
