import React, { useState } from 'react';
import { format } from 'date-fns';

export default function AttendanceSummary({ data, loading }) {
  const [expanded, setExpanded] = useState(null);

  // Group by date
  const byDate = {};
  (data || []).forEach(r => {
    if (!byDate[r.date]) byDate[r.date] = [];
    byDate[r.date].push(r);
  });

  const sortedDates = Object.keys(byDate).sort((a, b) => new Date(b) - new Date(a)).slice(0, 7);

  // Total summary
  const totals = (data || []).reduce((acc, r) => ({
    total: acc.total + (parseInt(r.total_employees) || 0),
    half_days: acc.half_days + (parseInt(r.half_days) || 0),
    late_comings: acc.late_comings + (parseInt(r.late_comings) || 0),
    non_informed: acc.non_informed + (parseInt(r.non_informed_leaves) || 0),
    planned: acc.planned + (parseInt(r.planned_leaves) || 0),
  }), { total: 0, half_days: 0, late_comings: 0, non_informed: 0, planned: 0 });

  if (loading) {
    return (
      <div className="card">
        <h3 className="card-header">📋 Attendance Summary</h3>
        <div className="space-y-2">
          {[1, 2, 3].map(i => <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h3 className="card-header">📋 Attendance Summary</h3>

      {/* Quick stats */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="bg-slate-50 rounded-xl p-3 text-center">
          <p className="text-2xl font-bold text-slate-900">{totals.total}</p>
          <p className="text-xs text-slate-500 mt-0.5">Total Entries</p>
        </div>
        <div className="bg-red-50 rounded-xl p-3 text-center">
          <p className="text-2xl font-bold text-red-600">{totals.non_informed}</p>
          <p className="text-xs text-slate-500 mt-0.5">Unplanned Absences</p>
        </div>
        <div className="bg-amber-50 rounded-xl p-3 text-center">
          <p className="text-2xl font-bold text-amber-600">{totals.late_comings}</p>
          <p className="text-xs text-slate-500 mt-0.5">Late Comings</p>
        </div>
        <div className="bg-blue-50 rounded-xl p-3 text-center">
          <p className="text-2xl font-bold text-blue-600">{totals.half_days}</p>
          <p className="text-xs text-slate-500 mt-0.5">Half Days</p>
        </div>
      </div>

      {/* Date breakdown */}
      {sortedDates.length === 0 ? (
        <div className="text-center py-6 text-slate-400">
          <p className="text-2xl mb-1">📅</p>
          <p className="text-sm">No attendance data</p>
        </div>
      ) : (
        <div className="space-y-2">
          {sortedDates.map(date => {
            const dateRecords = byDate[date];
            const dayTotals = dateRecords.reduce((acc, r) => ({
              total: acc.total + (parseInt(r.total_employees) || 0),
              issues: acc.issues + (parseInt(r.non_informed_leaves) || 0) + (parseInt(r.late_comings) || 0),
            }), { total: 0, issues: 0 });

            return (
              <div key={date}>
                <button
                  onClick={() => setExpanded(expanded === date ? null : date)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors text-left"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {format(new Date(date + 'T00:00:00'), 'EEE, MMM d')}
                    </p>
                    <p className="text-xs text-slate-500">{dayTotals.total} employees across {dateRecords.length} stores</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {dayTotals.issues > 0 && (
                      <span className="badge-red">{dayTotals.issues} issues</span>
                    )}
                    <svg
                      className={`w-4 h-4 text-slate-400 transition-transform ${expanded === date ? 'rotate-180' : ''}`}
                      fill="none" viewBox="0 0 24 24" stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </button>

                {expanded === date && (
                  <div className="mt-1 space-y-1 pl-2 animate-fade-in">
                    {dateRecords.map((r, i) => (
                      <div key={i} className="px-4 py-2.5 bg-white border border-slate-100 rounded-xl">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-slate-700">{r.store}</p>
                          <div className="flex gap-1">
                            {parseInt(r.non_informed_leaves) > 0 && (
                              <span className="badge-red">{r.non_informed_leaves} NI</span>
                            )}
                            {parseInt(r.late_comings) > 0 && (
                              <span className="badge-yellow">{r.late_comings} late</span>
                            )}
                            {parseInt(r.half_days) > 0 && (
                              <span className="badge-blue">{r.half_days} HD</span>
                            )}
                          </div>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{r.total_employees} total entries</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
