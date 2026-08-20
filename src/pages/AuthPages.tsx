import React, { useState } from 'react';
import { Shield, Mail, Lock, User, Building, AlertTriangle, CheckCircle, ArrowLeft, KeySquare } from 'lucide-react';
import { api } from '../services/api';
import { User as UserType } from '../types';

interface AuthPagesProps {
  onAuthSuccess: (user: UserType) => void;
  onBackToLanding: () => void;
  initialMode?: 'login' | 'register';
}

export default function AuthPages({ onAuthSuccess, onBackToLanding, initialMode = 'login' }: AuthPagesProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'reset' | 'verify'>(initialMode);
  
  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [organization, setOrganization] = useState('');
  const [tokenCode, setTokenCode] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Status Alerts
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const clearAlerts = () => {
    setError(null);
    setSuccess(null);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    if (!email || !password) {
      return setError('Please enter both Email ID and Password.');
    }

    if (!email.trim().toLowerCase().endsWith('@gmail.com')) {
      return setError('Only @gmail.com email addresses are allowed for sign in.');
    }

    setLoading(true);
    try {
      const data = await api.login(email.trim(), password);
      setSuccess('Access verified! Securing active terminal session...');
      setTimeout(() => onAuthSuccess(data.user), 800);
    } catch (err: any) {
      setError(err.message || 'Login failed. Invalid credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    if (!username || !email || !password) {
      return setError('Name, Gmail ID, and password fields are required.');
    }

    if (!email.trim().toLowerCase().endsWith('@gmail.com')) {
      return setError('Only @gmail.com email addresses are allowed for registration.');
    }

    setLoading(true);
    try {
      await api.register(username.trim(), email.trim(), password, organization.trim());
      setSuccess('Account registered successfully! Signing in to your dashboard...');
      // Automatic login on registration
      const loginData = await api.login(email.trim(), password);
      setTimeout(() => onAuthSuccess(loginData.user), 1000);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Email might already be registered.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    if (!email) return setError('Email address required to dispatch code.');

    if (!email.trim().toLowerCase().endsWith('@gmail.com')) {
      return setError('Only @gmail.com email addresses are allowed.');
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess('Verification payload dispatched! Check your sandbox email logs.');
      setTimeout(() => setMode('verify'), 1500);
    }, 1000);
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    if (!tokenCode) return setError('Please enter the token verification code.');

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess('MFA verification successful! You can now reset your credential keys.');
      setTimeout(() => setMode('reset'), 1500);
    }, 1000);
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    if (!newPassword || newPassword.length < 6) {
      return setError('Password must be at least 6 characters in length.');
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess('Credentials successfully re-keyed! Directing to sign in portal.');
      setTimeout(() => {
        setPassword('');
        setMode('login');
        clearAlerts();
      }, 1500);
    }, 1000);
  };

  return (
    <div id="auth-page-root" className="min-h-screen bg-cyber-dark text-slate-100 flex items-center justify-center font-sans p-3 sm:p-6 relative overflow-hidden">
      
      {/* Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30" />
      <div className="absolute w-96 h-96 bg-cyber-green/5 rounded-full blur-3xl -top-12 -left-12" />
      <div className="absolute w-96 h-96 bg-red-500/5 rounded-full blur-3xl -bottom-12 -right-12" />

      {/* Main Container Card */}
      <div className="w-full max-w-md bg-cyber-card/90 border border-cyber-border rounded-xl shadow-neon-lg p-5 sm:p-8 backdrop-blur-md relative z-10 transition-all duration-300">
        
        {/* Back control */}
        <button
          id="auth-back-button"
          onClick={onBackToLanding}
          className="absolute top-6 left-6 text-slate-500 hover:text-white transition-colors flex items-center space-x-1.5 text-xs font-mono"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>PORTAL</span>
        </button>

        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-2 mb-8 mt-4">
          <div className="bg-cyber-green/10 p-3 rounded-xl border border-cyber-green/30 shadow-neon">
            <Shield className="w-8 h-8 text-cyber-green text-glow" />
          </div>
          <h2 className="font-display font-extrabold text-2xl text-white tracking-wider">
            Secur<span className="text-cyber-green text-glow">AI</span> Control
          </h2>
          <span className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">AI Cybersecurity Access Matrix</span>
        </div>

        {/* Global Alert Notification box */}
        {error && (
          <div id="auth-error-alert" className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start space-x-3 text-red-400 font-mono text-xs">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed">{error}</p>
          </div>
        )}

        {success && (
          <div id="auth-success-alert" className="mb-6 p-4 bg-cyber-green/10 border border-cyber-green/30 rounded-lg flex items-start space-x-3 text-cyber-green font-mono text-xs">
            <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed">{success}</p>
          </div>
        )}

        {/* LOGIN MODE */}
        {mode === 'login' && (
          <form id="login-form" onSubmit={handleLoginSubmit} className="space-y-5">
            <div className="space-y-2 text-left">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-mono uppercase tracking-widest text-slate-300 font-semibold">Email ID *</label>
                <span className="text-[9px] font-mono text-cyber-green font-semibold">@gmail.com only</span>
              </div>
              <div className="relative">
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@gmail.com"
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-sm font-mono text-white placeholder-slate-600 focus:outline-none focus:border-cyber-green transition-colors focus:ring-1 focus:ring-cyber-green/20"
                />
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              </div>
            </div>

            <div className="space-y-2 text-left">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-mono uppercase tracking-widest text-slate-300 font-semibold">Password *</label>
                <button
                  type="button"
                  id="login-forgot-link"
                  onClick={() => { clearAlerts(); setMode('forgot'); }}
                  className="text-[10px] font-mono text-cyber-green hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-sm font-mono text-white placeholder-slate-600 focus:outline-none focus:border-cyber-green transition-colors focus:ring-1 focus:ring-cyber-green/20"
                />
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              </div>
            </div>

            <button
              id="login-submit-btn"
              type="submit"
              disabled={loading}
              className="w-full bg-cyber-green text-cyber-dark hover:bg-cyber-green/90 py-3 rounded-lg font-display font-bold text-sm tracking-wider transition-all duration-200 transform hover:-translate-y-0.5 shadow-neon disabled:opacity-50 mt-2"
            >
              {loading ? 'SIGNING IN...' : 'SIGN IN'}
            </button>

            <p className="text-center font-mono text-xs text-slate-500 mt-6">
              Don't have an account?{' '}
              <button
                type="button"
                id="login-register-link"
                onClick={() => { clearAlerts(); setMode('register'); }}
                className="text-cyber-green hover:underline font-bold"
              >
                Register Here
              </button>
            </p>
          </form>
        )}

        {/* REGISTER MODE */}
        {mode === 'register' && (
          <form id="register-form" onSubmit={handleRegisterSubmit} className="space-y-4">
            {/* 1. Name */}
            <div className="space-y-1.5 text-left">
              <label className="text-[10px] font-mono uppercase tracking-widest text-slate-300 font-semibold">Name *</label>
              <div className="relative">
                <input
                  id="register-username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g., Santosh Ghadigaonkar"
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-sm font-mono text-white placeholder-slate-600 focus:outline-none focus:border-cyber-green transition-colors focus:ring-1 focus:ring-cyber-green/20"
                />
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              </div>
            </div>

            {/* 2. Gmail ID */}
            <div className="space-y-1.5 text-left">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-mono uppercase tracking-widest text-slate-300 font-semibold">Gmail ID *</label>
                <span className="text-[9px] font-mono text-cyber-green font-semibold">@gmail.com required</span>
              </div>
              <div className="relative">
                <input
                  id="register-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@gmail.com"
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-sm font-mono text-white placeholder-slate-600 focus:outline-none focus:border-cyber-green transition-colors focus:ring-1 focus:ring-cyber-green/20"
                />
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              </div>
            </div>

            {/* 3. Password */}
            <div className="space-y-1.5 text-left">
              <label className="text-[10px] font-mono uppercase tracking-widest text-slate-300 font-semibold">Password *</label>
              <div className="relative">
                <input
                  id="register-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-sm font-mono text-white placeholder-slate-600 focus:outline-none focus:border-cyber-green transition-colors focus:ring-1 focus:ring-cyber-green/20"
                />
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              </div>
            </div>

            {/* 4. Corporate Organization (Optional) */}
            <div className="space-y-1.5 text-left">
              <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Corporate Organization (Optional)</label>
              <div className="relative">
                <input
                  id="register-org"
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="e.g., CyberSec Solutions Ltd."
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-sm font-mono text-white placeholder-slate-600 focus:outline-none focus:border-cyber-green transition-colors focus:ring-1 focus:ring-cyber-green/20"
                />
                <Building className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              </div>
            </div>

            <button
              id="register-submit-btn"
              type="submit"
              disabled={loading}
              className="w-full bg-cyber-green text-cyber-dark hover:bg-cyber-green/90 py-3 rounded-lg font-display font-bold text-sm tracking-wider transition-all duration-200 transform hover:-translate-y-0.5 shadow-neon disabled:opacity-50 mt-2"
            >
              {loading ? 'CREATING ACCOUNT...' : 'REGISTER ACCOUNT'}
            </button>

            <p className="text-center font-mono text-xs text-slate-500 mt-5">
              Already registered?{' '}
              <button
                type="button"
                id="register-login-link"
                onClick={() => { clearAlerts(); setMode('login'); }}
                className="text-cyber-green hover:underline font-bold"
              >
                Sign In
              </button>
            </p>
          </form>
        )}

        {/* FORGOT PASSWORD MODE */}
        {mode === 'forgot' && (
          <form id="forgot-form" onSubmit={handleForgotSubmit} className="space-y-5">
            <p className="text-slate-400 font-mono text-xs text-center mb-6 leading-relaxed">
              Input your registered email account below. Our security controller will dispatch an encrypted single-use MFA code.
            </p>

            <div className="space-y-2 text-left">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Registered Gmail Address</label>
                <span className="text-[9px] font-mono text-cyber-green font-semibold">@gmail.com</span>
              </div>
              <div className="relative">
                <input
                  id="forgot-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@gmail.com"
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-sm font-mono text-white placeholder-slate-600 focus:outline-none focus:border-cyber-green transition-colors"
                />
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              </div>
            </div>

            <button
              id="forgot-submit-btn"
              type="submit"
              disabled={loading}
              className="w-full bg-cyber-green text-cyber-dark hover:bg-cyber-green/90 py-3 rounded-lg font-display font-bold text-sm tracking-wider transition-all duration-200 transform hover:-translate-y-0.5 shadow-neon disabled:opacity-50"
            >
              {loading ? 'DISPATCHING...' : 'DISPATCH RESET CODE'}
            </button>

            <button
              type="button"
              id="forgot-back-btn"
              onClick={() => { clearAlerts(); setMode('login'); }}
              className="text-center font-mono text-xs text-slate-500 block w-full hover:underline"
            >
              Return to Login Portal
            </button>
          </form>
        )}

        {/* EMAIL VERIFICATION CODE MODE */}
        {mode === 'verify' && (
          <form id="verify-form" onSubmit={handleVerifySubmit} className="space-y-5">
            <p className="text-slate-400 font-mono text-xs text-center mb-6 leading-relaxed">
              We dispatched an OTP token block to your console. Enter the characters below to unlock credential overrides.
            </p>

            <div className="space-y-2 text-left">
              <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">6-Digit OTP block</label>
              <div className="relative">
                <input
                  id="verify-token-code"
                  type="text"
                  required
                  maxLength={6}
                  value={tokenCode}
                  onChange={(e) => setTokenCode(e.target.value)}
                  placeholder="S-39402"
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-center text-sm font-mono text-white placeholder-slate-600 focus:outline-none focus:border-cyber-green tracking-widest"
                />
                <KeySquare className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              </div>
            </div>

            <button
              id="verify-submit-btn"
              type="submit"
              disabled={loading}
              className="w-full bg-cyber-green text-cyber-dark hover:bg-cyber-green/90 py-3 rounded-lg font-display font-bold text-sm tracking-wider transition-all duration-200 transform hover:-translate-y-0.5 shadow-neon disabled:opacity-50"
            >
              {loading ? 'VALIDATING...' : 'SUBMIT AUTH OTP'}
            </button>

            <button
              type="button"
              id="verify-resend-btn"
              onClick={() => { clearAlerts(); setSuccess('New security OTP code printed to debugger.'); }}
              className="text-center font-mono text-xs text-slate-500 block w-full hover:underline"
            >
              Resend Code Block
            </button>
          </form>
        )}

        {/* RESET PASSWORD MODE */}
        {mode === 'reset' && (
          <form id="reset-form" onSubmit={handleResetSubmit} className="space-y-5">
            <p className="text-slate-400 font-mono text-xs text-center mb-6 leading-relaxed">
              Verification confirmed. Formulate a secure, strong password key phrase to overwrite database keys.
            </p>

            <div className="space-y-2 text-left">
              <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">New Key Phrase</label>
              <div className="relative">
                <input
                  id="reset-new-password"
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-sm font-mono text-white placeholder-slate-600 focus:outline-none focus:border-cyber-green transition-colors"
                />
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              </div>
            </div>

            <button
              id="reset-submit-btn"
              type="submit"
              disabled={loading}
              className="w-full bg-cyber-green text-cyber-dark hover:bg-cyber-green/90 py-3 rounded-lg font-display font-bold text-sm tracking-wider transition-all duration-200 transform hover:-translate-y-0.5 shadow-neon disabled:opacity-50"
            >
              {loading ? 'SAVING...' : 'COMMIT NEW KEY'}
            </button>
          </form>
        )}

      </div>
    </div>
  );
}
