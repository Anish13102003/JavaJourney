/**
 * AuthForm.jsx
 *
 * Self-contained Login / Register form.
 * Manages ALL its own input state locally so keystrokes never re-render App.
 * Calls onSuccess(result) once auth succeeds so App can react (e.g. navigate).
 */

import React, { useState, memo, useCallback } from 'react';
import {
  User, Mail, Lock, Eye, EyeOff,
  ArrowRight, XCircle, Shield, Sparkles,
  BookOpen, Code2, Trophy, Terminal
} from 'lucide-react';

// ── Shared input field — defined OUTSIDE any component so it never re-creates ──
const InputField = memo(function InputField({
  icon: Icon,
  type = 'text',
  placeholder,
  value,
  onChange,
  showToggle,
  onToggle,
  showValue,
  autoComplete
}) {
  return (
    <div className="relative">
      <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
      <input
        type={showToggle ? (showValue ? 'text' : 'password') : type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-3 pl-10 pr-10 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-sm"
      />
      {showToggle && (
        <button
          type="button"
          onClick={onToggle}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
        >
          {showValue ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      )}
    </div>
  );
});

// ── Main AuthForm component ──────────────────────────────────────────────────
const AuthForm = memo(function AuthForm({ login, register }) {
  const [mode, setMode]     = useState('login'); // 'login' | 'register'
  const [error, setError]   = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Local field state — keystrokes only re-render THIS small component
  const [username, setUsername]           = useState('');
  const [email, setEmail]                 = useState('');
  const [password, setPassword]           = useState('');
  const [confirmPwd, setConfirmPwd]       = useState('');
  const [showPwd, setShowPwd]             = useState(false);
  const [showConfirm, setShowConfirm]     = useState(false);

  const switchMode = useCallback((next) => {
    setMode(next);
    setError('');
    setSuccessMsg('');
    setUsername('');
    setEmail('');
    setPassword('');
    setConfirmPwd('');
    setShowPwd(false);
    setShowConfirm(false);
  }, []);

  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (mode === 'login') {
      if (!email.trim())    return setError('Please enter your email or username');
      if (!password)        return setError('Please enter your password');

      const res = login(email.trim(), password);
      if (!res.success) setError(res.message);
      // On success App re-renders automatically because user context changes

    } else {
      if (!username.trim())              return setError('Please enter a username');
      if (username.trim().length < 3)    return setError('Username must be at least 3 characters');
      if (!email.trim())                 return setError('Please enter your email');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Please enter a valid email');
      if (!password)                     return setError('Please enter a password');
      if (password.length < 6)          return setError('Password must be at least 6 characters');
      if (password !== confirmPwd)      return setError('Passwords do not match');

      const res = register(username.trim(), email.trim(), password);
      if (!res.success) {
        setError(res.message);
      } else {
        setMode('login');
        setSuccessMsg('Account created successfully! Please sign in.');
        setUsername('');
        setPassword('');
        setConfirmPwd('');
      }
    }
  }, [mode, username, email, password, confirmPwd, login, register]);

  return (
    <div className="glass p-8 rounded-2xl shadow-2xl relative">
      <div className="absolute top-0 right-0 p-3 text-xs text-indigo-400 flex items-center gap-1">
        <Shield className="w-3.5 h-3.5" /> Secured
      </div>

      {/* Tab toggles */}
      <div className="flex border-b border-slate-800/60 pb-4 mb-6">
        <button
          type="button"
          onClick={() => switchMode('login')}
          className={`flex-1 text-center font-bold pb-2 transition-all ${mode === 'login' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-slate-400 hover:text-slate-200'}`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => switchMode('register')}
          className={`flex-1 text-center font-bold pb-2 transition-all ${mode === 'register' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-slate-400 hover:text-slate-200'}`}
        >
          Create Account
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Username — register only */}
        {mode === 'register' && (
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Username</label>
            <InputField
              icon={User}
              placeholder="e.g. james_gosling"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
            />
          </div>
        )}

        {/* Email / Username */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            {mode === 'login' ? 'Email or Username' : 'Email Address'}
          </label>
          <InputField
            icon={Mail}
            type="text"
            placeholder={mode === 'login' ? 'email@example.com or username' : 'email@example.com'}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </div>

        {/* Password */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Password</label>
          <InputField
            icon={Lock}
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            showToggle
            onToggle={() => setShowPwd(p => !p)}
            showValue={showPwd}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          />
        </div>

        {/* Confirm Password — register only */}
        {mode === 'register' && (
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Confirm Password</label>
            <InputField
              icon={Lock}
              type="password"
              placeholder="Re-enter your password"
              value={confirmPwd}
              onChange={(e) => setConfirmPwd(e.target.value)}
              showToggle
              onToggle={() => setShowConfirm(p => !p)}
              showValue={showConfirm}
              autoComplete="new-password"
            />
          </div>
        )}

        {error && (
          <div className="text-rose-400 bg-rose-500/10 border border-rose-500/20 p-3 rounded-lg text-xs flex items-center gap-2">
            <XCircle className="w-4 h-4 shrink-0" /> {error}
          </div>
        )}

        {successMsg && (
          <div className="text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-lg text-xs flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" /> {successMsg}
          </div>
        )}

        <button
          type="submit"
          className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-semibold py-3 rounded-xl shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
        >
          {mode === 'login' ? 'Sign In to Account' : 'Create Account'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <div className="text-center mt-5 text-xs text-slate-500">
        {mode === 'login' ? (
          <span>Don't have an account?{' '}
            <button type="button" onClick={() => switchMode('register')} className="text-indigo-400 font-semibold hover:underline">
              Sign up free
            </button>
          </span>
        ) : (
          <span>Already registered?{' '}
            <button type="button" onClick={() => switchMode('login')} className="text-indigo-400 font-semibold hover:underline">
              Sign in
            </button>
          </span>
        )}
      </div>
    </div>
  );
});

export { InputField };
export default AuthForm;
