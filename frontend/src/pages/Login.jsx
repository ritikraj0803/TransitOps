import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { KeyRound, Mail, AlertCircle, ShieldAlert } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (roleEmail) => {
    setError('');
    setLoading(true);
    try {
      await login(roleEmail, 'password123');
      navigate('/dashboard');
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-dark-bg px-4 relative overflow-hidden">
      {/* Background gradients */}
      <div className="absolute top-1/4 left-1/4 h-72 w-72 rounded-full bg-brand-primary/10 blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 h-72 w-72 rounded-full bg-brand-secondary/10 blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-md rounded-2xl border border-dark-border bg-dark-card/65 backdrop-blur-xl p-8 shadow-2xl z-1">
        <div className="flex flex-col items-center mb-8">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center font-bold text-lg text-white shadow-lg shadow-brand-primary/30 mb-3">
            TO
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-dark-text">TransitOps Control</h1>
          <p className="text-xs text-dark-muted mt-1.5 font-medium tracking-wide uppercase">Smart Transport Operations Platform</p>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-lg border border-brand-danger/25 bg-brand-danger/10 px-4 py-3 text-xs text-brand-danger font-medium animate-pulse">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-dark-muted mb-2 tracking-wide uppercase">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 text-dark-muted" size={16} />
              <input
                type="email"
                required
                placeholder="ops@transitops.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-dark-border bg-dark-bg/60 py-3 pl-11 pr-4 text-sm text-dark-text placeholder-dark-muted/65 outline-none transition focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-dark-muted mb-2 tracking-wide uppercase">Password</label>
            <div className="relative">
              <KeyRound className="absolute left-3.5 top-3.5 text-dark-muted" size={16} />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-dark-border bg-dark-bg/60 py-3 pl-11 pr-4 text-sm text-dark-text placeholder-dark-muted/65 outline-none transition focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-brand-primary py-3 text-sm font-semibold text-white shadow-md shadow-brand-primary/10 transition hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-dark-bg disabled:opacity-50"
          >
            {loading ? 'Verifying Session...' : 'Sign In to Dashboard'}
          </button>
        </form>

        <div className="mt-8 border-t border-dark-border pt-6">
          <p className="text-center text-xs font-semibold text-dark-muted mb-4 tracking-wider uppercase">Demo quick accounts</p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => handleQuickLogin('manager@transitops.com')}
              className="flex flex-col items-center justify-center p-2.5 rounded-lg bg-dark-bg border border-dark-border hover:border-brand-primary/50 text-left transition-all"
            >
              <span className="text-xs font-semibold text-dark-text truncate max-w-full">Fleet Manager</span>
              <span className="text-[10px] text-dark-muted mt-0.5 truncate">manager@transitops.com</span>
            </button>
            <button
              onClick={() => handleQuickLogin('driver@transitops.com')}
              className="flex flex-col items-center justify-center p-2.5 rounded-lg bg-dark-bg border border-dark-border hover:border-brand-secondary/50 text-left transition-all"
            >
              <span className="text-xs font-semibold text-dark-text truncate max-w-full">Driver</span>
              <span className="text-[10px] text-dark-muted mt-0.5 truncate">driver@transitops.com</span>
            </button>
            <button
              onClick={() => handleQuickLogin('safety@transitops.com')}
              className="flex flex-col items-center justify-center p-2.5 rounded-lg bg-dark-bg border border-dark-border hover:border-brand-success/50 text-left transition-all"
            >
              <span className="text-xs font-semibold text-dark-text truncate max-w-full">Safety Officer</span>
              <span className="text-[10px] text-dark-muted mt-0.5 truncate">safety@transitops.com</span>
            </button>
            <button
              onClick={() => handleQuickLogin('analyst@transitops.com')}
              className="flex flex-col items-center justify-center p-2.5 rounded-lg bg-dark-bg border border-dark-border hover:border-brand-warning/50 text-left transition-all"
            >
              <span className="text-xs font-semibold text-dark-text truncate max-w-full">Financial Analyst</span>
              <span className="text-[10px] text-dark-muted mt-0.5 truncate">analyst@transitops.com</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
export { Login };
