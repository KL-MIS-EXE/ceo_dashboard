import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line,
  Legend, Cell
} from 'recharts';

const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4', '#8b5cf6'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 text-white text-xs px-3 py-2 rounded-lg shadow-elevated">
        <p className="font-semibold mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }}>
            {p.name}: {typeof p.value === 'number' && p.value > 1000
              ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', notation: 'compact' }).format(p.value)
              : `${p.value}${p.name?.includes('%') ? '%' : ''}`}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function WeeklyTargetChart({ data, loading }) {
  if (loading) return <ChartSkeleton title="📈 Weekly Targets" />;

  // One bar pair per week (all stores combined), oldest to newest, last 8 weeks
  const byWeek = {};
  (data || []).forEach(d => {
    const key = d.year * 100 + d.week;
    if (!byWeek[key]) byWeek[key] = { key, name: `W${d.week}`, Target: 0, Achievement: 0 };
    byWeek[key].Target += parseFloat(d.target) || 0;
    byWeek[key].Achievement += parseFloat(d.achievement) || 0;
  });
  const chartData = Object.values(byWeek).sort((a, b) => a.key - b.key).slice(-8);

  return (
    <div className="card">
      <h3 className="card-header">📈 Weekly Target vs Achievement</h3>
      {chartData.length === 0 ? <EmptyChart /> : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false}
              tickFormatter={v => v >= 1000000 ? `₹${(v/100000).toFixed(0)}L` : v >= 1000 ? `₹${(v/1000).toFixed(0)}K` : v}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
            <Bar dataKey="Target" fill="#e0e7ff" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Achievement" fill="#6366f1" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export function MonthlyTargetChart({ data, loading }) {
  if (loading) return <ChartSkeleton title="📅 Monthly Performance" />;

  const chartData = MONTHS.map((m, i) => {
    const monthData = (data || []).filter(d => d.month === i + 1);
    const total_target = monthData.reduce((s, d) => s + (parseFloat(d.total_target) || 0), 0);
    const total_achievement = monthData.reduce((s, d) => s + (parseFloat(d.total_achievement) || 0), 0);
    return {
      name: m,
      Target: total_target || 0,
      Achievement: total_achievement || 0,
      '%': total_target ? Math.round((total_achievement / total_target) * 100) : 0,
    };
  }).filter(d => d.Target > 0);

  return (
    <div className="card">
      <h3 className="card-header">📅 Monthly Performance Overview</h3>
      {chartData.length === 0 ? <EmptyChart /> : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false}
              tickFormatter={v => v >= 100000 ? `₹${(v/100000).toFixed(0)}L` : v >= 1000 ? `₹${(v/1000).toFixed(0)}K` : v}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
            <Bar dataKey="Target" fill="#e0e7ff" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Achievement" radius={[4, 4, 0, 0]}>
              {chartData.map((d, i) => (
                <Cell key={i} fill={d['%'] >= 100 ? '#22c55e' : d['%'] >= 80 ? '#f59e0b' : '#ef4444'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export function AchievementLineChart({ data, loading }) {
  if (loading) return <ChartSkeleton title="📉 Achievement Trend" />;

  const chartData = (data || [])
    .map(d => ({
      name: d.week ? `${MONTHS[d.month - 1]} W${d.week}` : MONTHS[d.month - 1],
      Conversion: parseFloat(d.avg_conversion) || 0,
      ATV: parseFloat(d.avg_atv) || 0,
      UPT: parseFloat(d.avg_upt) || 0,
    }))
    .slice(-10);

  return (
    <div className="card">
      <h3 className="card-header">📉 KPI Trends (Conversion · ATV · UPT)</h3>
      {chartData.length === 0 ? <EmptyChart /> : (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
            <Line type="monotone" dataKey="Conversion" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="UPT" stroke="#22c55e" strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export function StorePerformanceChart({ data, loading }) {
  if (loading) return <ChartSkeleton title="🏪 Store Comparison" />;

  const chartData = (data || []).map((s, i) => ({
    store: s.store?.replace('Store ', ''),
    Achievement: parseFloat(s.achievement_percent) || 0,
    fill: COLORS[i % COLORS.length],
  }));

  return (
    <div className="card">
      <h3 className="card-header">🏪 Store Achievement %</h3>
      {chartData.length === 0 ? <EmptyChart /> : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData} layout="vertical" margin={{ top: 4, right: 24, bottom: 0, left: 16 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
            <XAxis type="number" domain={[0, 120]} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false}
              tickFormatter={v => `${v}%`}
            />
            <YAxis type="category" dataKey="store" tick={{ fontSize: 11, fill: '#334155' }} axisLine={false} tickLine={false} width={55} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="Achievement" radius={[0, 4, 4, 0]}>
              {chartData.map((d, i) => (
                <Cell key={i} fill={d.Achievement >= 100 ? '#22c55e' : d.Achievement >= 80 ? '#f59e0b' : '#ef4444'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

function ChartSkeleton({ title }) {
  return (
    <div className="card">
      <h3 className="card-header">{title}</h3>
      <div className="h-52 bg-slate-50 rounded-xl animate-pulse" />
    </div>
  );
}

function EmptyChart() {
  return (
    <div className="h-52 flex flex-col items-center justify-center text-slate-300">
      <span className="text-4xl mb-2">📊</span>
      <p className="text-sm">No data available</p>
    </div>
  );
}
