import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { supabase, getProfile } from '../lib/supabase';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileError, setProfileError] = useState('');
  const [loading, setLoading] = useState(true);
  const currentUserId = useRef(null);

  useEffect(() => {
    // Fires once with the stored session on load, then on every auth change
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      const nextId = nextUser?.id ?? null;
      setUser(nextUser);
      if (!nextId) {
        currentUserId.current = null;
        setProfile(null);
        setProfileError('');
        setLoading(false);
      } else if (nextId !== currentUserId.current) {
        // Only for a new user: token refreshes must not unmount a half-filled form
        currentUserId.current = nextId;
        setProfile(null);
        setLoading(true);
        // Supabase calls made inside this callback can deadlock, so defer
        setTimeout(() => fetchProfile(nextId), 0);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId) => {
    const { data, error } = await getProfile(userId);
    if (currentUserId.current !== userId) return; // signed out or switched meanwhile
    if (!error) setProfile(data);
    setProfileError(error ? error.message : '');
    setLoading(false);
  };

  const refreshProfile = async () => {
    if (!user) return;
    setLoading(true);
    await fetchProfile(user.id);
  };

  return (
    <AuthContext.Provider value={{ user, profile, profileError, loading, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
