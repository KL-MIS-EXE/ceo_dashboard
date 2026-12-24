import React, { useState, useEffect } from 'react';
import Layout from '../components/shared/Layout';
import { submitAttendance, getAttendance, getStores } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { format } from 'date-fns';

const ToggleField = ({ label, name, value, onChange, icon }) => (
  <div className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0">
    <div className="flex items-center gap-2.5">
      <span className="text-lg">{icon}</span>
      <span className="text-sm font-medium text-slate-700">{label}</span>
    </div>
    <label className="toggle-switch">
      <input type="checkbox" name={name} checked={value} onChange={onChange} />
      <span className="toggle-slider" />
    </label>
  </div>
);

export default function ManagerPage() {
  const { profile, user } = useAuth();
  const [stores, setStores] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [recordsError, setRecordsError] = useState('');
  const [activeTab, setActiveTab] = useState('form');

  const today = format(new Date(), 'yyyy-MM-dd');

  const [form, setForm] = useState({
    date: today,
    store: profile?.store || '',
    employee_name: '',
    half_day: false,
    late_coming: false,
    non_informed_leave: false,
    planned_leave: false,
    remarks: '',
  });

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
    const { data, error: err } = await getAttendance({ store: profile?.store });
    setRecordsError(err ? `Could not load records: ${err.message}` : '');
    if (data) setRecords(data);
    setFetchLoading(false);
  };

  const handleChange = (e) => {
    const { name, type, value, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.employee_name.trim()) { setError('Employee name is required'); return; }
    if (!form.store) { setError('Store is required'); return; }

    setLoading(true);
    setError('');

    const { error: err } = await submitAttendance({
      ...form,
      submitted_by: user.id,
    });

    if (err) {
      setError(err.message);
    } else {
      setSuccess(`Attendance recorded for ${form.employee_name}`);
      setForm(prev => ({
        ...prev,
        employee_name: '',
        half_day: false,
        late_coming: false,
        non_informed_leave: false,
        planned_leave: false,
        remarks: '',
      }));
      loadRecords();
      setTimeout(() => setSuccess(''), 4000);
    }
    setLoading(false);
  };

  const getStatusBadge = (record) => {
    if (record.non_informed_leave) return <span className="badge-red">Absent (NI)</span>;
    if (record.planned_leave) return <span className="badge-yellow">On Leave</span>;
    if (record.half_day) return <span className="badge-blue">Half Day</span>;
    if (record.late_coming) return <span className="badge-yellow">Late</span>;
    return <span className="badge-green">Present</span>;
  };

  return (
    <Layout
      title="Attendance Entry"
      subtitle={`${format(new Date(), 'EEEE, MMMM d yyyy')} · ${profile?.store || 'All Stores'}`}
    >
      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl mb-6 w-fit">
        <button
          onClick={() => setActiveTab('form')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'form'
              ? 'bg-white text-brand-700 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          ➕ New Entry
        </button>
        <button
          onClick={() => setActiveTab('records')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'records'
              ? 'bg-white text-brand-700 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          📋 Records ({records.length})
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
            {/* Basic Info */}
            <div className="card">
              <h3 className="card-header">Basic Information</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                      Date *
                    </label>
                    <input
                      name="date"
                      type="date"
                      required
                      className="input-field"
                      value={form.date}
                      onChange={handleChange}
                      max={today}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                      Store *
                    </label>
                    <select
                      name="store"
                      required
                      className="input-field"
                      value={form.store}
                      onChange={handleChange}
                    >
                      <option value="">Select...</option>
                      {stores.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                    Employee Name *
                  </label>
                  <input
                    name="employee_name"
                    type="text"
                    required
                    className="input-field"
                    placeholder="Enter full name"
                    value={form.employee_name}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* Attendance Status */}
            <div className="card">
              <h3 className="card-header">Attendance Status</h3>
              <div className="bg-slate-50 rounded-xl px-4">
                <ToggleField
                  label="Half Day"
                  name="half_day"
                  value={form.half_day}
                  onChange={handleChange}
                  icon="🌗"
                />
                <ToggleField
                  label="Late Coming"
                  name="late_coming"
                  value={form.late_coming}
                  onChange={handleChange}
                  icon="⏰"
                />
                <ToggleField
                  label="Non-Informed Leave"
                  name="non_informed_leave"
                  value={form.non_informed_leave}
                  onChange={handleChange}
                  icon="🚫"
                />
                <ToggleField
                  label="Planned Leave"
                  name="planned_leave"
                  value={form.planned_leave}
                  onChange={handleChange}
                  icon="📅"
                />
              </div>

              {/* Status preview */}
              <div className="mt-3 pt-3 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500">Status preview:</span>
                  <span className={`badge ${
                    form.non_informed_leave ? 'badge-red' :
                    form.planned_leave ? 'badge-yellow' :
                    form.half_day ? 'badge-blue' :
                    form.late_coming ? 'badge-yellow' : 'badge-green'
                  }`}>
                    {form.non_informed_leave ? '🚫 Absent (NI)' :
                     form.planned_leave ? '📅 On Leave' :
                     form.half_day ? '🌗 Half Day' :
                     form.late_coming ? '⏰ Late' : '✅ Present'}
                  </span>
                </div>
              </div>
            </div>

            {/* Remarks */}
            <div className="card">
              <h3 className="card-header">Remarks</h3>
              <textarea
                name="remarks"
                rows={3}
                className="input-field resize-none"
                placeholder="Optional notes or comments..."
                value={form.remarks}
                onChange={handleChange}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Submit Attendance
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
              <h3 className="font-semibold text-slate-900">Recent Attendance Records</h3>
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
                <div className="text-4xl mb-3">📋</div>
                <p className="font-medium">No records yet</p>
                <p className="text-sm mt-1">Submit your first attendance entry</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-50">
                {records.slice(0, 20).map(record => (
                  <div key={record.id} className="px-5 py-3.5 hover:bg-slate-50 transition-colors">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 text-sm truncate">{record.employee_name}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {record.store} · {format(new Date(record.date + 'T00:00:00'), 'MMM d, yyyy')}
                        </p>
                        {record.remarks && (
                          <p className="text-xs text-slate-400 mt-0.5 truncate">{record.remarks}</p>
                        )}
                      </div>
                      <div className="flex-shrink-0">
                        {getStatusBadge(record)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
}
