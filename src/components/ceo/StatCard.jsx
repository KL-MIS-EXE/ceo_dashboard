import React from 'react';

export default function StatCard({ label, value, sub, icon, color = 'brand', trend, loading }) {
  const colorMap = {
    brand: 'bg-brand-50 text-brand-600',
    green: 'bg-emerald-50 text-emerald-600',
    red: 'bg-red-50 text-red-600',
    yellow: 'bg-amber-50 text-amber-600',
    blue: 'bg-blue-50 text-blue-600',
    purple: 'bg-purple-50 text-purple-600',
  };

  return (
    <div className="card flex items-start gap-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0 ${colorMap[color]}`}>
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide truncate">{label}</p>
        {loading ? (
          <div className="h-7 w-20 bg-slate-100 rounded animate-pulse mt-1" />
        ) : (
          <p className="text-2xl font-display font-bold text-slate-900 mt-0.5 leading-none">{value}</p>
        )}
        {sub && !loading && (
          <p className="text-xs text-slate-500 mt-1">{sub}</p>
        )}
        {trend !== undefined && !loading && (
          <div className={`flex items-center gap-1 mt-1 text-xs font-medium ${
            trend >= 0 ? 'text-emerald-600' : 'text-red-600'
          }`}>
            <span>{trend >= 0 ? '↑' : '↓'}</span>
            <span>{Math.abs(trend).toFixed(1)}% vs last period</span>
          </div>
        )}
      </div>
    </div>
  );
}
