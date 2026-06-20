import React from 'react';

const medals = ['🥇', '🥈', '🥉'];

export default function StoreRanking({ data, loading }) {
  const formatCurrency = (val) => {
    if (!val) return '—';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency', currency: 'INR',
      notation: 'compact', maximumFractionDigits: 1
    }).format(val);
  };

  if (loading) {
    return (
      <div className="card">
        <h3 className="card-header">🏆 Store Rankings</h3>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="h-14 bg-slate-100 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="card">
        <h3 className="card-header">🏆 Store Rankings</h3>
        <div className="py-8 text-center text-slate-400">
          <p className="text-3xl mb-2">📊</p>
          <p className="text-sm">No ranking data yet</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h3 className="card-header">🏆 Store Rankings</h3>
      <div className="space-y-2">
        {data.map((store, idx) => {
          const pct = parseFloat(store.achievement_percent) || 0;
          const isTop = idx < 3;

          return (
            <div
              key={store.store}
              className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${
                isTop ? 'bg-brand-50/60' : 'bg-slate-50 hover:bg-slate-100'
              }`}
            >
              {/* Rank */}
              <div className="w-8 h-8 flex items-center justify-center flex-shrink-0">
                {idx < 3 ? (
                  <span className="text-xl">{medals[idx]}</span>
                ) : (
                  <span className="text-sm font-bold text-slate-400">#{store.rank}</span>
                )}
              </div>

              {/* Store name + progress */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-semibold text-slate-900 truncate">{store.store}</p>
                  <span className={`text-sm font-bold ml-2 flex-shrink-0 ${
                    pct >= 100 ? 'text-emerald-600' :
                    pct >= 80 ? 'text-amber-600' : 'text-red-600'
                  }`}>
                    {pct.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full transition-all duration-700 ${
                      pct >= 100 ? 'bg-emerald-500' :
                      pct >= 80 ? 'bg-amber-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${Math.min(pct, 100)}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {formatCurrency(store.total_achievement)} / {formatCurrency(store.total_target)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
