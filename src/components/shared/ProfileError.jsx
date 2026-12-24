import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import { signOut } from '../../lib/supabase';

// Signed in, but the profile (which holds the role) could not be loaded
export default function ProfileError() {
  const { profileError, refreshProfile } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="card max-w-md w-full text-center">
        <h2 className="font-display font-bold text-lg text-slate-900">Could not load your profile</h2>
        <p className="text-sm text-slate-500 mt-2">
          You are signed in, but your account details could not be read. Try again, or contact your administrator.
        </p>
        {profileError && <p className="text-xs text-red-600 mt-3">{profileError}</p>}
        <div className="flex gap-3 mt-5">
          <button onClick={refreshProfile} className="btn-primary flex-1">Try again</button>
          <button onClick={signOut} className="flex-1 text-sm font-medium text-slate-600 hover:text-slate-900">
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
