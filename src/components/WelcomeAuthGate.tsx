import React, { useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import { Lock, ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { motion } from 'motion/react';
import {
  auth,
  ensureUserProfile,
  signInWithGoogleAndCaptureToken,
} from '../firebase';
import { AmbientVideoLayer } from './AmbientVideoLayer';

interface WelcomeAuthGateProps {
  isOpen: boolean;
  brandName: string;
  onOpenOwnerAuth: () => void;
  onAuthenticated: (label: string) => void;
  onBackToWebsite?: () => void;
}

export const WelcomeAuthGate: React.FC<WelcomeAuthGateProps> = ({
  isOpen,
  brandName,
  onOpenOwnerAuth,
  onAuthenticated,
  onBackToWebsite,
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen || !onBackToWebsite) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onBackToWebsite();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onBackToWebsite]);

  if (!isOpen) return null;

  const formatAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code ?? '';
    switch (code) {
      case 'auth/popup-closed-by-user':
        return 'Google sign-in window was closed before completing.';
      case 'auth/cancelled-popup-request':
        return 'Another sign-in popup is already open. Close it and try again.';
      case 'auth/popup-blocked':
        return 'Popup was blocked by your browser. Please allow popups for this site and try again.';
      case 'auth/unauthorized-domain':
        return 'This preview domain is not yet authorized in Firebase Authentication settings.';
      case 'auth/user-disabled':
        return 'This account has been disabled. Please contact store support.';
      case 'auth/account-exists-with-different-credential':
        return 'An account already exists with this email using a different sign-in method.';
      case 'auth/too-many-requests':
        return 'Too many attempts. Please wait a moment and try again.';
      case 'auth/network-request-failed':
        return 'Network error. Please check your internet connection and try again.';
      case 'auth/operation-not-allowed':
        return 'Email/Password sign-in is not yet enabled in your Firebase Console. Use Continue with Google, or enable Email/Password under Authentication → Sign-in method.';
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Invalid email or password. Please check your credentials and try again.';
      case 'auth/email-already-in-use':
        return 'An account with this email already exists. Try signing in instead.';
      case 'auth/weak-password':
        return 'Password must be at least 6 characters.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      default:
        return err instanceof Error ? err.message : 'Authentication failed. Please try again.';
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setIsLoading(true);
    try {
      const result = await signInWithGoogleAndCaptureToken();
      await ensureUserProfile(result.user).catch(() => {
        // Profile sync also runs in App auth listener
      });
      onAuthenticated(
        result.user.displayName || result.user.email || 'Google user'
      );
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (mode === 'signup' && !trimmedName) {
      setErrorMsg('Please enter your full name to create an account.');
      return;
    }
    if (!trimmedEmail || !password) {
      setErrorMsg('Please enter both your email address and password.');
      return;
    }
    if (mode === 'signup' && password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setIsLoading(true);
    try {
      if (mode === 'signup') {
        const cred = await createUserWithEmailAndPassword(
          auth,
          trimmedEmail,
          password
        );
        await updateProfile(cred.user, { displayName: trimmedName });
        await ensureUserProfile(cred.user, trimmedName).catch(() => {
          // Profile sync also runs in App auth listener
        });
        sendEmailVerification(cred.user).catch(() => {
          // Verification email is best-effort
        });
        onAuthenticated(trimmedName);
      } else {
        const cred = await signInWithEmailAndPassword(auth, trimmedEmail, password);
        await ensureUserProfile(cred.user).catch(() => {
          // Profile sync also runs in App auth listener
        });
        onAuthenticated(
          cred.user.displayName || cred.user.email || 'Customer'
        );
      }
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.22 }}
      onClick={() => onBackToWebsite?.()}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0B0D11]/85 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-auth-title"
    >
      {/* Subtle 406KB looping ambient circuit backdrop */}
      <AmbientVideoLayer
        variant="loop-only"
        className="fixed inset-0 z-0 opacity-45"
        overlayClassName="bg-gradient-to-b from-[#0B0D11]/55 via-[#0B0D11]/35 to-[#0B0D11]/85"
      />

      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 w-full max-w-md lg:max-w-4xl bg-white dark:bg-[#14171F] border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden lg:grid lg:grid-cols-12 my-auto"
      >
        {/* Desktop Portrait Showcase Panel matching 9:16 ambient circuit video */}
        <div className="hidden lg:flex lg:col-span-5 relative flex-col justify-between p-6 bg-[#06090F] text-white border-r border-white/10 overflow-hidden min-h-[540px]">
          <AmbientVideoLayer
            variant="loop-only"
            className="absolute inset-0 z-0"
            overlayClassName="bg-gradient-to-t from-[#06090F]/90 via-transparent to-[#06090F]/45"
            posterUrl="/assets/aistudio/VG_logo_2x_334e486e.png"
          />

          <div className="relative z-10 flex items-center gap-2.5">
            <img
              src="/assets/aistudio/VG_logo_2x_334e486e.png"
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-lg bg-[#0B0D11] object-cover object-[50%_28%] border border-white/10"
            />
            <span className="text-xs font-semibold tracking-wider uppercase text-slate-200">
              {brandName}
            </span>
          </div>

          <div className="relative z-10 space-y-1.5">
            <p className="text-[11px] font-medium uppercase tracking-widest text-[#2CF6DC]">
              Game On
            </p>
            <p className="text-sm font-semibold text-white leading-snug">
              Active cooling, high-refresh AMOLED panels, and bypass power.
            </p>
            <p className="text-[11px] text-slate-400">
              Sign in to explore the lineup and manage orders.
            </p>
          </div>
        </div>

        {/* Form Column */}
        <div className="lg:col-span-7 p-6 sm:p-8">
          {onBackToWebsite && (
            <div className="mb-4 flex justify-start">
              <button
                type="button"
                onClick={onBackToWebsite}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#0B0D11] dark:hover:text-[#2CF6DC] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Back to Website</span>
              </button>
            </div>
          )}

          {/* Brand Identity */}
          <div className="flex flex-col items-center text-center">
            <img
              src="/assets/aistudio/VG_logo_2x_334e486e.png"
              alt={`${brandName} logo`}
              referrerPolicy="no-referrer"
              className="lg:hidden w-12 h-12 rounded-xl bg-[#0B0D11] object-cover object-[50%_28%] mb-3"
            />
            <h1
              id="welcome-auth-title"
              className="text-xl font-bold tracking-tight text-[#0B0D11] dark:text-white"
            >
              Welcome to {brandName}
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-xs">
              Sign in or create an account to save orders, track purchases, and chat with Customer Support.
            </p>
          </div>

        {/* Owner Mode Quick Bypass */}
        <div className="mt-5 p-3 rounded-xl bg-slate-50 dark:bg-[#0B0D11] border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#0B0D11] dark:text-white">
              Store Owner?
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              Skip customer login and manage inventory
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenOwnerAuth}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#0B0D11] dark:bg-[#2CF6DC] dark:text-[#0B0D11] hover:bg-slate-800 dark:hover:bg-[#57f8e3] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Owner Mode</span>
          </button>
        </div>

        {/* Continue with Google */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isLoading}
          className="mt-5 w-full inline-flex items-center justify-center gap-2.5 py-2.5 px-4 text-sm font-medium text-[#0B0D11] dark:text-white bg-white dark:bg-[#0B0D11] border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/80 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.3 0 6.08-1.09 8.105-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.225 1.18-3.25 0-6-2.19-6.98-5.14H1.01v3.14C3.025 21.18 7.205 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.02 14.03c-.25-.74-.39-1.54-.39-2.36 0-.82.14-1.62.39-2.36V6.17H1.01C.37 7.45 0 8.89 0 10.4c0 1.51.37 2.95 1.01 4.23l4.01-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.79 0 3.4.62 4.67 1.83l3.5-3.5C18.07 1.19 15.29 0 12 0 7.205 0 3.025 2.82 1.01 6.83l4.01 3.14C6 7.02 8.75 4.75 12 4.75Z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            or with email
          </span>
          <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        </div>

        {/* Sign In / Sign Up Tabs */}
        <div
          role="tablist"
          aria-label="Account mode"
          className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-[#0B0D11] rounded-lg mb-4"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signin'}
            onClick={() => {
              setMode('signin');
              setErrorMsg('');
            }}
            className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              mode === 'signin'
                ? 'bg-white dark:bg-slate-800 text-[#0B0D11] dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            onClick={() => {
              setMode('signup');
              setErrorMsg('');
            }}
            className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              mode === 'signup'
                ? 'bg-white dark:bg-slate-800 text-[#0B0D11] dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Sign Up
          </button>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 leading-relaxed"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleEmailSubmit} className="space-y-3.5">
          {mode === 'signup' && (
            <div>
              <label
                htmlFor="auth-fullname"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Full Name
              </label>
              <input
                id="auth-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Alex Mercer"
                autoComplete="name"
                className="w-full px-3.5 py-2 text-sm bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              className="w-full px-3.5 py-2 text-sm bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'signup' ? 'At least 6 characters' : 'Enter password'}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                className="w-full pl-3.5 pr-10 py-2 text-sm bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium text-white bg-[#0D9488] hover:bg-[#0f766e] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
          >
            <span>
              {isLoading
                ? 'Please wait...'
                : mode === 'signin'
                ? 'Sign In'
                : 'Create Account'}
            </span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>
        </div>
      </motion.div>
    </motion.div>
  );
};
