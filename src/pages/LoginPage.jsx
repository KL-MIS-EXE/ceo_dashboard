import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signIn, signUp } from '../lib/supabase';

const STORES = ['Store Alpha', 'Store Beta', 'Store Gamma', 'Store Delta', 'Store Epsilon'];

export default function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    email: '',
    password: '',
    fullName: '',
    role: 'manager',
    store: '',
  });

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const { data, error } = await signIn(form.email, form.password);
    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      navigate('/');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim()) { setError('Full name is required'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true);
    setError('');

    const { error } = await signUp(form.email, form.password, {
      full_name: form.fullName,
      role: form.role,
      store: form.store,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      setError('');
      setMode('login');
      setLoading(false);
      // Show success message
      setError('✅ Account created! Please sign in.');
    }
  };

  const demoAccounts = [
    { label: 'CEO Demo', email: 'ceo@demo.com', password: 'demo123', role: 'CEO' },
    { label: 'MIS Demo', email: 'mis@demo.com', password: 'demo123', role: 'MIS' },
    { label: 'Manager Demo', email: 'manager@demo.com', password: 'demo123', role: 'Manager' },
  ];

  const fillDemo = (acc) => {
    setForm(prev => ({ ...prev, email: acc.email, password: acc.password }));
    setMode('login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-950 via-brand-900 to-slate-900 flex flex-col items-center justify-center p-4">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-600 rounded-full opacity-5 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-400 rounded-full opacity-5 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 backdrop-blur rounded-2xl mb-4">
            <svg className="w-9 h-9 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h1 className="font-display font-bold text-3xl text-white">CEO Dashboard</h1>
          <p className="text-brand-300 text-sm mt-1">Business Intelligence Platform</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-elevated overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-slate-100">
            <button
              onClick={() => setMode('login')}
              className={`flex-1 py-3.5 text-sm font-semibold transition-colors ${
                mode === 'login'
                  ? 'text-brand-600 border-b-2 border-brand-600 bg-brand-50/50'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setMode('register')}
              className={`flex-1 py-3.5 text-sm font-semibold transition-colors ${
                mode === 'register'
                  ? 'text-brand-600 border-b-2 border-brand-600 bg-brand-50/50'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Register
            </button>
          </div>

          <div className="p-6">
            {error && (
              <div className={`mb-4 px-4 py-3 rounded-xl text-sm font-medium ${
                error.startsWith('✅')
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}>
                {error}
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                    Email Address
                  </label>
                  <input
                    name="email"
                    type="email"
                    required
                    className="input-field"
                    placeholder="you@company.com"
                    value={form.email}
                    onChange={handleChange}
                    autoComplete="email"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                    Password
                  </label>
                  <input
                    name="password"
                    type="password"
                    required
                    className="input-field"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full text-center justify-center flex items-center gap-2 mt-2"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Signing in...
                    </>
                  ) : 'Sign In'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                    Full Name
                  </label>
                  <input
                    name="fullName"
                    type="text"
                    required
                    className="input-field"
                    placeholder="Jane Smith"
                    value={form.fullName}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                    Email Address
                  </label>
                  <input
                    name="email"
                    type="email"
                    required
                    className="input-field"
                    placeholder="you@company.com"
                    value={form.email}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                    Password
                  </label>
                  <input
                    name="password"
                    type="password"
                    required
                    minLength={6}
                    className="input-field"
                    placeholder="At least 6 characters"
                    value={form.password}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                    Role
                  </label>
                  <select
                    name="role"
                    className="input-field"
                    value={form.role}
                    onChange={handleChange}
                  >
                    <option value="manager">Manager</option>
                    <option value="mis">MIS Executive</option>
                    <option value="ceo">CEO</option>
                  </select>
                </div>
                {form.role === 'manager' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                      Store Assignment
                    </label>
                    <select
                      name="store"
                      className="input-field"
                      value={form.store}
                      onChange={handleChange}
                    >
                      <option value="">Select store...</option>
                      {STORES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full text-center justify-center flex items-center gap-2 mt-2"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Creating account...
                    </>
                  ) : 'Create Account'}
                </button>
              </form>
            )}

            {/* Demo Accounts */}
            <div className="mt-6 pt-5 border-t border-slate-100">
              <p className="text-xs text-slate-400 text-center font-medium mb-3">Quick Demo Access</p>
              <div className="grid grid-cols-3 gap-2">
                {demoAccounts.map(acc => (
                  <button
                    key={acc.label}
                    onClick={() => fillDemo(acc)}
                    className="text-center py-2 px-2 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors border border-slate-200"
                  >
                    <div className="text-base mb-0.5">
                      {acc.role === 'CEO' ? '🏢' : acc.role === 'MIS' ? '📊' : '👔'}
                    </div>
                    <div className="text-xs font-medium text-slate-700">{acc.role}</div>
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-400 text-center mt-2">
                Demo credentials pre-filled — just click Sign In
              </p>
            </div>
          </div>
        </div>

        <p className="text-center text-brand-400 text-xs mt-6">
          Secure access · Role-based permissions · Real-time data
        </p>
      </div>
    </div>
  );
}
