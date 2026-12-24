import React, { useState, useEffect, useCallback } from 'react';
import Layout from '../components/shared/Layout';
import StatCard from '../components/ceo/StatCard';
import StoreRanking from '../components/ceo/StoreRanking';
import AttendanceSummary from '../components/ceo/AttendanceSummary';
import {
  WeeklyTargetChart,
  MonthlyTargetChart,
  AchievementLineChart,
  StorePerformanceChart
} from '../components/ceo/Charts';
import {
  getAttendanceSummary,
  getMonthlyPerformance,
  getStoreRanking,
  getPerformance
} from '../lib/supabase';
import { format, getYear } from 'date-fns';

const YEAR = getYear(new Date());

export default function CEOPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);
  const [activeSection, setActiveSection] = useState('overview');

  const [attendance, setAttendance] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [ranking, setRanking] = useState([]);
  const [weekly, setWeekly] = useState([]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    const [attRes, monthRes, rankRes, weekRes] = await Promise.all([
      getAttendanceSummary(),
      getMonthlyPerformance(YEAR),
      getStoreRanking(YEAR),
      getPerformance({ year: YEAR }),
    ]);

    if (attRes.data) setAttendance(attRes.data);
    if (monthRes.data) setMonthly(monthRes.data);
    if (rankRes.data) setRanking(rankRes.data);
    if (weekRes.data) setWeekly(weekRes.data);

    const failed = [attRes, monthRes, rankRes, weekRes].find(r => r.error);
    setError(failed ? `Some data could not be loaded: ${failed.error.message}` : '');
    if (!failed) setLastUpdated(new Date());
    setLoading(false);
  }, []);

  useEffect(() => {
    loadAll();
    // Auto-refresh every 5 minutes
    const interval = setInterval(loadAll, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [loadAll]);

  // KPI summary
  const totalTarget = monthly.reduce((s, d) => s + (parseFloat(d.total_target) || 0), 0);
  const totalAchievement = monthly.reduce((s, d) => s + (parseFloat(d.total_achievement) || 0), 0);
  const overallPct = totalTarget ? ((totalAchievement / totalTarget) * 100).toFixed(1) : 0;
  const avgConversion = monthly.length ? (monthly.reduce((s, d) => s + (parseFloat(d.avg_conversion) || 0), 0) / monthly.length).toFixed(1) : 0;
  const avgATV = monthly.length ? (monthly.reduce((s, d) => s + (parseFloat(d.avg_atv) || 0), 0) / monthly.length).toFixed(0) : 0;

  const totalAttendance = attendance.reduce((s, r) => s + (parseInt(r.total_employees) || 0), 0);
  const totalIssues = attendance.reduce((s, r) => s + (parseInt(r.non_informed_leaves) || 0) + (parseInt(r.late_comings) || 0), 0);

  const formatCurrency = (val) => {
    if (!val) return '₹0';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency', currency: 'INR',
      notation: 'compact', maximumFractionDigits: 1
    }).format(val);
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '🏠' },
    { id: 'attendance', label: 'Attendance', icon: '👥' },
    { id: 'performance', label: 'Performance', icon: '📈' },
    { id: 'ranking', label: 'Rankings', icon: '🏆' },
  ];

  return (
    <Layout
      title={`Executive Dashboard · ${YEAR}`}
      subtitle={lastUpdated ? `Last updated ${format(lastUpdated, 'hh:mm a')}` : 'Loading data...'}
    >
      {/* Refresh button */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex gap-1 bg-slate-100 p-1 rounded-xl overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveSection(tab.id)}
              className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all flex items-center gap-1.5 ${
                activeSection === tab.id
                  ? 'bg-white text-brand-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>{tab.icon}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        <button
          onClick={loadAll}
          disabled={loading}
          className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-brand-600 transition-colors px-3 py-2 rounded-lg hover:bg-white border border-transparent hover:border-slate-200 hover:shadow-sm"
        >
          <svg className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {error && (
        <div className="mb-5 px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-medium">
          ⚠️ {error}
        </div>
      )}

      {/* OVERVIEW */}
      {activeSection === 'overview' && (
        <div className="space-y-5 animate-fade-in">
          {/* KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            <StatCard
              label="Total Target"
              value={formatCurrency(totalTarget)}
              sub={`FY ${YEAR}`}
              icon="🎯"
              color="brand"
              loading={loading}
            />
            <StatCard
              label="Achievement"
              value={formatCurrency(totalAchievement)}
              sub={`${overallPct}% of target`}
              icon="💰"
              color={parseFloat(overallPct) >= 100 ? 'green' : parseFloat(overallPct) >= 80 ? 'yellow' : 'red'}
              loading={loading}
            />
            <StatCard
              label="Avg Conversion"
              value={`${avgConversion}%`}
              sub="Across all stores"
              icon="🔄"
              color="blue"
              loading={loading}
            />
            <StatCard
              label="Avg ATV"
              value={`₹${parseInt(avgATV).toLocaleString('en-IN')}`}
              sub="Per transaction"
              icon="🧾"
              color="purple"
              loading={loading}
            />
            <StatCard
              label="Stores Tracked"
              value={ranking.length || 0}
              sub="Active locations"
              icon="🏪"
              color="green"
              loading={loading}
            />
            <StatCard
              label="Attendance Entries"
              value={totalAttendance}
              sub={`${totalIssues} issues flagged`}
              icon="👥"
              color={totalIssues > 10 ? 'red' : 'green'}
              loading={loading}
            />
            <StatCard
              label="Overall Achievement"
              value={`${overallPct}%`}
              sub={parseFloat(overallPct) >= 100 ? '🎉 Target met!' : `${(100 - parseFloat(overallPct)).toFixed(1)}% to go`}
              icon={parseFloat(overallPct) >= 100 ? '✅' : '📊'}
              color={parseFloat(overallPct) >= 100 ? 'green' : 'yellow'}
              loading={loading}
            />
            <StatCard
              label="Top Store"
              value={ranking[0]?.store?.replace('Store ', '') || '—'}
              sub={ranking[0] ? `${ranking[0].achievement_percent}% achieved` : 'No data'}
              icon="🥇"
              color="yellow"
              loading={loading}
            />
          </div>

          {/* Charts row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <MonthlyTargetChart data={monthly} loading={loading} />
            <StorePerformanceChart data={ranking} loading={loading} />
          </div>

          {/* Bottom row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <StoreRanking data={ranking} loading={loading} />
            <AttendanceSummary data={attendance} loading={loading} />
          </div>
        </div>
      )}

      {/* ATTENDANCE */}
      {activeSection === 'attendance' && (
        <div className="space-y-5 animate-fade-in">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard label="Total Entries" value={totalAttendance} icon="📋" color="brand" loading={loading} />
            <StatCard label="Late Comings" value={attendance.reduce((s, r) => s + (parseInt(r.late_comings) || 0), 0)} icon="⏰" color="yellow" loading={loading} />
            <StatCard label="Unplanned Absent" value={attendance.reduce((s, r) => s + (parseInt(r.non_informed_leaves) || 0), 0)} icon="🚫" color="red" loading={loading} />
            <StatCard label="Half Days" value={attendance.reduce((s, r) => s + (parseInt(r.half_days) || 0), 0)} icon="🌗" color="blue" loading={loading} />
          </div>
          <AttendanceSummary data={attendance} loading={loading} />
        </div>
      )}

      {/* PERFORMANCE */}
      {activeSection === 'performance' && (
        <div className="space-y-4 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <WeeklyTargetChart data={weekly} loading={loading} />
            <MonthlyTargetChart data={monthly} loading={loading} />
          </div>
          <AchievementLineChart data={monthly} loading={loading} />

          {/* Monthly table */}
          <div className="card overflow-hidden p-0">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="font-semibold text-slate-900">Monthly Performance Breakdown</h3>
            </div>
            {loading ? (
              <div className="py-8 text-center"><div className="w-6 h-6 border-2 border-slate-200 border-t-brand-500 rounded-full animate-spin mx-auto" /></div>
            ) : monthly.length === 0 ? (
              <div className="py-8 text-center text-slate-400"><p>No monthly data available</p></div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      {['Store', 'Month', 'Target', 'Achievement', '%', 'Conversion', 'ATV', 'UPT'].map(h => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {monthly.map((r, i) => {
                      const pct = parseFloat(r.achievement_percent) || 0;
                      const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
                      return (
                        <tr key={i} className="hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">{r.store}</td>
                          <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{MONTHS[r.month - 1]} {r.year}</td>
                          <td className="px-4 py-3 font-mono text-slate-700 whitespace-nowrap">{formatCurrency(r.total_target)}</td>
                          <td className="px-4 py-3 font-mono text-slate-700 whitespace-nowrap">{formatCurrency(r.total_achievement)}</td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className={`badge ${pct >= 100 ? 'badge-green' : pct >= 80 ? 'badge-yellow' : 'badge-red'}`}>
                              {pct.toFixed(1)}%
                            </span>
                          </td>
                          <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{r.avg_conversion ? `${parseFloat(r.avg_conversion).toFixed(1)}%` : '—'}</td>
                          <td className="px-4 py-3 font-mono text-slate-600 whitespace-nowrap">{r.avg_atv ? `₹${Math.round(r.avg_atv).toLocaleString('en-IN')}` : '—'}</td>
                          <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{r.avg_upt ? parseFloat(r.avg_upt).toFixed(1) : '—'}</td>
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

      {/* RANKINGS */}
      {activeSection === 'ranking' && (
        <div className="space-y-4 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <StoreRanking data={ranking} loading={loading} />
            <StorePerformanceChart data={ranking} loading={loading} />
          </div>

          {/* Detailed ranking table */}
          <div className="card overflow-hidden p-0">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="font-semibold text-slate-900">Detailed Store Ranking — {YEAR}</h3>
            </div>
            {loading ? (
              <div className="py-8 text-center"><div className="w-6 h-6 border-2 border-slate-200 border-t-brand-500 rounded-full animate-spin mx-auto" /></div>
            ) : ranking.length === 0 ? (
              <div className="py-8 text-center text-slate-400">No ranking data available</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Rank</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Store</th>
                      <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Target</th>
                      <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Achievement</th>
                      <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">% Achieved</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {ranking.map((r) => {
                      const pct = parseFloat(r.achievement_percent) || 0;
                      const medals = ['🥇', '🥈', '🥉'];
                      return (
                        <tr key={r.store} className="hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-3.5">
                            <span className="text-lg">{r.rank <= 3 ? medals[r.rank - 1] : `#${r.rank}`}</span>
                          </td>
                          <td className="px-4 py-3.5 font-semibold text-slate-900">{r.store}</td>
                          <td className="px-4 py-3.5 text-right font-mono text-slate-700">{formatCurrency(r.total_target)}</td>
                          <td className="px-4 py-3.5 text-right font-mono text-slate-700">{formatCurrency(r.total_achievement)}</td>
                          <td className="px-4 py-3.5 text-right">
                            <span className={`badge ${pct >= 100 ? 'badge-green' : pct >= 80 ? 'badge-yellow' : 'badge-red'}`}>
                              {pct.toFixed(1)}%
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
