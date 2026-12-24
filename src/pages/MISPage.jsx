import React, { useState, useEffect } from 'react';
import Layout from '../components/shared/Layout';
import { submitPerformance, getPerformance, getStores } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { format, getWeek, getMonth, getYear } from 'date-fns';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const MetricInput = ({ label, name, value, onChange, prefix, suffix, placeholder, type = 'number', step = '0.01' }) => (
  <div>
    <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
      {label}
    </label>
    <div className="relative">
      {prefix && (
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium pointer-events-none">
          {prefix}
        </span>
      )}
      <input
        name={name}
        type={type}
        step={step}
        min="0"
        className={`input-field ${prefix ? 'pl-8' : ''} ${suffix ? 'pr-16' : ''}`}
        placeholder={placeholder || '0.00'}
        value={value}
        onChange={onChange}
      />
      {suffix && (
        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-medium pointer-events-none">
          {suffix}
        </span>
      )}
    </div>
  </div>
);

export default function MISPage() {
  const { user } = useAuth();
  const [stores, setStores] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [recordsError, setRecordsError] = useState('');
  const [activeTab, setActiveTab] = useState('form');

  const now = new Date();

  const [form, setForm] = useState({
    store: '',
    week: getWeek(now),
    month: getMonth(now) + 1,
    year: getYear(now),
    target: '',
    achievement: '',
    conversion_percent: '',
    atv: '',
    upt: '',
  });

  // Auto-calc derived fields
  const achievementPct = form.target && form.achievement
    ? ((parseFloat(form.achievement) / parseFloat(form.target)) * 100).toFixed(1)
    : null;

  useEffect(() => {
    loadStores();
    loadRecords();
  }, []); // eslint-disable-line

  const loadStores = async () => {
    const { data, error: err } = await getStores();
    if (err) setError(`Could not load stores: ${err.message}`);
    if (data) setStores(data);
  };

  const loadRecords = async () => {
    setFetchLoading(true);
    const { data, error: err } = await getPerformance();
    setRecordsError(err ? `Could not load records: ${err.message}` : '');
    if (data) setRecords(data);
    setFetchLoading(false);
  };

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.store) { setError('Store is required'); return; }
    if (!form.target || parseFloat(form.target) <= 0) { setError('Target must be greater than 0'); return; }

    setLoading(true);
    setError('');

    const payload = {
      store: form.store,
      week: parseInt(form.week),
      month: parseInt(form.month),
      year: parseInt(form.year),
      target: parseFloat(form.target),
      achievement: parseFloat(form.achievement) || 0,
      conversion_percent: form.conversion_percent ? parseFloat(form.conversion_percent) : null,
      atv: form.atv ? parseFloat(form.atv) : null,
      upt: form.upt ? parseFloat(form.upt) : null,
      submitted_by: user.id,
    };

    const { error: err } = await submitPerformance(payload);

    if (err) {
      setError(err.message);
    } else {
      setSuccess(`Performance data saved for ${form.store} — Week ${form.week}`);
      setForm(prev => ({
        ...prev,
        target: '',
        achievement: '',
        conversion_percent: '',
        atv: '',
        upt: '',
      }));
      loadRecords();
      setTimeout(() => setSuccess(''), 4000);
    }
    setLoading(false);
  };

  const formatCurrency = (val) => {
    if (!val) return '—';
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <Layout
      title="Performance Entry"
      subtitle={`MIS Data Management · ${format(new Date(), 'MMMM yyyy')}`}
    >
      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl mb-6 w-fit">
        <button
          onClick={() => setActiveTab('form')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'form' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          ➕ New Entry
        </button>
        <button
          onClick={() => setActiveTab('records')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'records' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          📊 Records ({records.length})
        </button>
      </div>

      {activeTab === 'form' && (
        <div className="max-w-lg animate-fade-in">
          {success && (
            <div className="mb-4 px-4 py-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-sm font-medium flex items-center gap-2">
              <span>✅</span> {success}
            </div>
          )}
          {error && (
            <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-medium">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Period Selection */}
            <div className="card">
              <h3 className="card-header">Period & Store</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                    Store *
                  </label>
                  <select name="store" required className="input-field" value={form.store} onChange={handleChange}>
                    <option value="">Select store...</option>
                    {stores.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                      Week
                    </label>
                    <input
                      name="week"
                      type="number"
                      min="1"
                      max="53"
                      className="input-field"
                      value={form.week}
                      onChange={handleChange}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                      Month
                    </label>
                    <select name="month" className="input-field" value={form.month} onChange={handleChange}>
                      {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m.slice(0, 3)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                      Year
                    </label>
                    <input
                      name="year"
                      type="number"
                      min="2020"
                      max="2030"
                      className="input-field"
                      value={form.year}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Sales Metrics */}
            <div className="card">
              <h3 className="card-header">Sales Performance</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <MetricInput
                    label="Target *"
                    name="target"
                    value={form.target}
                    onChange={handleChange}
                    prefix="₹"
                    placeholder="500000"
                  />
                  <MetricInput
                    label="Achievement *"
                    name="achievement"
                    value={form.achievement}
                    onChange={handleChange}
                    prefix="₹"
                    placeholder="450000"
                  />
                </div>

                {/* Achievement % preview */}
                {achievementPct && (
                  <div className={`flex items-center justify-between px-4 py-3 rounded-xl ${
                    parseFloat(achievementPct) >= 100
                      ? 'bg-emerald-50 border border-emerald-200'
                      : parseFloat(achievementPct) >= 80
                      ? 'bg-amber-50 border border-amber-200'
                      : 'bg-red-50 border border-red-200'
                  }`}>
                    <span className="text-sm font-medium text-slate-700">Achievement Rate</span>
                    <span className={`text-lg font-bold ${
                      parseFloat(achievementPct) >= 100 ? 'text-emerald-600' :
                      parseFloat(achievementPct) >= 80 ? 'text-amber-600' : 'text-red-600'
                    }`}>
                      {achievementPct}%
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* KPI Metrics */}
            <div className="card">
              <h3 className="card-header">Key Performance Indicators</h3>
              <div className="space-y-4">
                <MetricInput
                  label="Conversion %"
                  name="conversion_percent"
                  value={form.conversion_percent}
                  onChange={handleChange}
                  suffix="%"
                  placeholder="12.5"
                  step="0.1"
                />
                <div className="grid grid-cols-2 gap-4">
                  <MetricInput
                    label="ATV (Avg Ticket Value)"
                    name="atv"
                    value={form.atv}
                    onChange={handleChange}
                    prefix="₹"
                    placeholder="2500"
                    step="1"
                  />
                  <MetricInput
                    label="UPT (Units Per Transaction)"
                    name="upt"
                    value={form.upt}
                    onChange={handleChange}
                    placeholder="2.5"
                    step="0.1"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  Save Performance Data
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {activeTab === 'records' && (
        <div className="animate-fade-in">
          <div className="card overflow-hidden p-0">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-semibold text-slate-900">Performance Records</h3>
              <button onClick={loadRecords} className="text-xs text-brand-600 hover:text-brand-700 font-medium">
                Refresh
              </button>
            </div>

            {fetchLoading ? (
              <div className="py-12 text-center text-slate-400">
                <div className="w-6 h-6 border-2 border-slate-200 border-t-brand-500 rounded-full animate-spin mx-auto mb-2" />
                Loading records...
              </div>
            ) : recordsError ? (
              <div className="m-4 px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-medium">
                ⚠️ {recordsError}
              </div>
            ) : records.length === 0 ? (
              <div className="py-12 text-center text-slate-400">
                <div className="text-4xl mb-3">📊</div>
                <p className="font-medium">No records yet</p>
                <p className="text-sm mt-1">Add your first performance entry</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Store</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Period</th>
                      <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Target</th>
                      <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Achievement</th>
                      <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">%</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {records.map(r => {
                      const pct = r.target ? ((r.achievement / r.target) * 100).toFixed(1) : 0;
                      return (
                        <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-5 py-3.5 font-medium text-slate-900">{r.store}</td>
                          <td className="px-4 py-3.5 text-slate-500">
                            W{r.week} · {MONTHS[r.month - 1]?.slice(0, 3)} {r.year}
                          </td>
                          <td className="px-4 py-3.5 text-right font-mono text-slate-700">{formatCurrency(r.target)}</td>
                          <td className="px-4 py-3.5 text-right font-mono text-slate-700">{formatCurrency(r.achievement)}</td>
                          <td className="px-4 py-3.5 text-right">
                            <span className={`badge ${
                              parseFloat(pct) >= 100 ? 'badge-green' :
                              parseFloat(pct) >= 80 ? 'badge-yellow' : 'badge-red'
                            }`}>
                              {pct}%
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
}
