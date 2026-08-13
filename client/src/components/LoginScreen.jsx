import React, { useState } from 'react';
import { GraduationCap, AlertCircle, ArrowRight } from 'lucide-react';

const ADMIN_EMAILS = [
  'sangitkb.cs24@bitsathy.ac.in',
  'hemavarshanar.cs24@bitsathy.ac.in',
  'harinems.cs24@bitsathy.ac.in',
];

export default function LoginScreen({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e) => {
    e?.preventDefault();
    const targetEmail = email.trim().toLowerCase();
    
    if (!targetEmail) {
      setError('Please enter your institutional email address.');
      return;
    }

    if (!targetEmail.endsWith('@bitsathy.ac.in') && !targetEmail.includes('@')) {
      setError('Please use a valid college email address (e.g. user.cs24@bitsathy.ac.in).');
      return;
    }

    setError('');
    const isAdmin = ADMIN_EMAILS.includes(targetEmail);
    const role = isAdmin ? 'admin' : 'student';

    onLoginSuccess({
      email: targetEmail,
      name: targetEmail.split('@')[0].replace(/\./g, ' ').toUpperCase(),
      role,
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${targetEmail}`,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Background Soft Blue Orbs */}
      <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-blue-400/15 rounded-full blur-3xl pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/3 w-96 h-96 bg-sky-400/15 rounded-full blur-3xl pointer-events-none animate-pulse"></div>

      <div className="max-w-md w-full bg-white p-8 rounded-3xl shadow-xl border border-slate-200 space-y-6 relative z-10">
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 via-blue-500 to-sky-400 mx-auto flex items-center justify-center shadow-lg shadow-blue-500/25">
            <GraduationCap className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            CampusQuery Portal
          </h1>
          <p className="text-xs text-slate-500">
            Sign in with your BIT Sathy Google Institutional Account
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-4">
          {/* Non-functional Visual Google Button */}
          <div
            className="w-full py-3.5 px-4 bg-slate-100 text-slate-400 border border-slate-200 rounded-2xl font-semibold text-sm flex items-center justify-center gap-3 cursor-not-allowed opacity-75 select-none"
            title="Google OAuth Sign-In is disabled for demo. Please enter your email below."
          >
            {/* Google G Logo SVG */}
            <svg className="w-5 h-5 opacity-70" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Sign in with Google (Disabled)</span>
          </div>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-slate-200"></div>
            <span className="flex-shrink mx-4 text-[11px] text-slate-400 font-medium uppercase tracking-wider">
              Enter Email Address To Sign In
            </span>
            <div className="flex-grow border-t border-slate-200"></div>
          </div>

          {/* Functional Email Login Form */}
          <form onSubmit={handleLogin} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Institutional Email
              </label>
              <input
                type="email"
                required
                placeholder="e.g. user.cs24@bitsathy.ac.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 text-slate-900 placeholder-slate-400 text-xs px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600 focus:bg-white transition"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 transition"
            >
              <span>Continue to Portal</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
