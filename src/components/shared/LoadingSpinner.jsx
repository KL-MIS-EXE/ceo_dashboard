import React from 'react';

export default function LoadingSpinner({ fullScreen = false, size = 'md', message = 'Loading...' }) {
  const sizes = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-2',
    lg: 'w-12 h-12 border-3',
  };

  const spinner = (
    <div className="flex flex-col items-center justify-center gap-3">
      <div
        className={`${sizes[size]} border-brand-200 border-t-brand-600 rounded-full animate-spin`}
      />
      {message && <p className="text-sm text-slate-500 font-medium">{message}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-slate-50 flex items-center justify-center z-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-3 border-brand-100 border-t-brand-600 rounded-full animate-spin" />
          <p className="text-sm text-slate-500 font-medium">{message}</p>
        </div>
      </div>
    );
  }

  return spinner;
}
