import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Scale, Loader2, Mail, Lock, ArrowRight, CheckCircle2 } from 'lucide-react';
import ConnectionTest from './ConnectionTest';

interface SignupPageProps {
  onSwitchToLogin: () => void;
}

export default function SignupPage({ onSwitchToLogin }: SignupPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const { signUp, signUpWithGoogle } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);

    try {
      await signUp(email, password);
      setSuccess(true);

      setTimeout(() => {
        onSwitchToLogin();
      }, 2000);
    } catch (err: any) {
      console.error('Signup error details:', {
        error: err,
        message: err.message,
        name: err.name,
        stack: err.stack
      });

      let errorMessage = 'An error occurred. Please try again.';

      if (err.message?.includes('Failed to fetch')) {
        errorMessage = 'Cannot connect to server. Please check your internet connection and try again.';
      } else if (err.message?.includes('User already registered')) {
        errorMessage = 'This email is already registered. Please sign in instead.';
      } else if (err.message?.includes('Email not confirmed')) {
        errorMessage = 'Please check your email to confirm your account.';
      } else if (err.message?.includes('fetch')) {
        errorMessage = 'Network error. Please check your connection and try again.';
      } else if (err.message) {
        errorMessage = err.message;
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setError('');
    setGoogleLoading(true);

    try {
      await signUpWithGoogle();
    } catch (err: any) {
      console.error('Google sign up error:', err);
      let errorMessage = 'Failed to sign up with Google. Please try again.';
      
      if (err.message?.includes('popup_closed_by_user')) {
        errorMessage = 'Sign up was cancelled. Please try again.';
      } else if (err.message?.includes('access_denied')) {
        errorMessage = 'Access denied. Please grant permission to continue.';
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
    } finally {
      setGoogleLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-slate-900 to-slate-800 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-2xl p-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Account Created!</h2>
            <p className="text-slate-600 mb-4">
              Your account has been created successfully.
            </p>
            <p className="text-sm text-slate-500">
              Redirecting to login page...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen sloth-gradient-bg-deep-cool flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 sloth-gradient-primary rounded-xl mb-4 shadow-lg">
            <Scale className="w-8 h-8 text-neutral-text-inverse" />
          </div>
          <h1 className="sloth-heading-xl text-neutral-text-inverse mb-2">Join LegalAI</h1>
          <p className="sloth-body-muted text-neutral-text-inverse opacity-80">Start creating professional contracts in minutes</p>
        </div>

        <div className="sloth-card">
          <h2 className="sloth-heading-lg mb-6">Create your account</h2>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-state-error rounded-lg sloth-body flex items-start gap-2">
              <div className="flex-shrink-0 mt-0.5">
                <div className="w-4 h-4 rounded-full bg-red-200 flex items-center justify-center">
                  <span className="text-state-error sloth-caption">!</span>
                </div>
              </div>
              <div>{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="block sloth-label mb-2">
                Email Address
              </label>
              <div className="sloth-input">
                <Mail className="sloth-input-icon" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@company.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block sloth-label mb-2">
                Password
              </label>
              <div className="sloth-input">
                <Lock className="sloth-input-icon" />
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  placeholder="At least 6 characters"
                />
              </div>
              <p className="mt-1 sloth-caption">Must be at least 6 characters long</p>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block sloth-label mb-2">
                Confirm Password
              </label>
              <div className="sloth-input">
                <Lock className="sloth-input-icon" />
                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                  placeholder="Re-enter your password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || googleLoading}
              className="sloth-btn sloth-btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-neutral-border-subtle" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-neutral-bg-surface sloth-body-muted">Or continue with</span>
              </div>
            </div>

            <button
              onClick={handleGoogleSignUp}
              disabled={loading || googleLoading}
              className="mt-4 w-full flex items-center justify-center gap-3 px-4 py-3 border border-neutral-border-default rounded-lg hover:bg-neutral-bg-surface-subtle transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {googleLoading ? (
                <Loader2 className="w-5 h-5 animate-spin text-slate-600" />
              ) : (
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
              )}
              <span className="sloth-body font-medium text-neutral-text-primary">
                {googleLoading ? 'Creating account...' : 'Continue with Google'}
              </span>
            </button>
          </div>

          <div className="mt-6 pt-6 border-t border-neutral-border-subtle">
            <p className="text-center sloth-body-muted">
              Already have an account?{' '}
              <button
                onClick={onSwitchToLogin}
                className="sloth-link"
                disabled={loading || googleLoading}
              >
                Sign in
              </button>
            </p>
          </div>

          <p className="mt-6 sloth-caption text-center leading-relaxed">
            By creating an account, you agree to our{' '}
            <span className="text-brand-primary-500 font-medium">Terms of Service</span> and{' '}
            <span className="text-brand-primary-500 font-medium">Privacy Policy</span>
          </p>
        </div>

        <div className="mt-8 text-center">
          <p className="sloth-body text-neutral-text-inverse opacity-80">
            Join 1000+ businesses generating contracts with AI
          </p>
        </div>
      </div>
      <ConnectionTest />
    </div>
  );
}
