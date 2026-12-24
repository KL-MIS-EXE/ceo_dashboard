import { createClient } from '@supabase/supabase-js';

// The client needs the bare project URL (https://<ref>.supabase.co) and adds
// /auth/v1 and /rest/v1 itself. Supabase also displays the REST URL, so strip
// that suffix if it was pasted here: with it, every login request fails.
const supabaseUrl = (process.env.REACT_APP_SUPABASE_URL || '')
  .trim()
  .replace(/\/+$/, '')
  .replace(/\/rest\/v1$/, '');
const supabaseAnonKey = (process.env.REACT_APP_SUPABASE_ANON_KEY || '').trim();

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Check your .env file.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

// Auth helpers
export const signIn = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  return { data, error };
};

export const signUp = async (email, password, metadata) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: metadata },
  });
  return { data, error };
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  return { error };
};

export const getProfile = async (userId) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  return { data, error };
};

// Attendance
export const submitAttendance = async (record) => {
  const { data, error } = await supabase.from('attendance').insert(record).select().single();
  return { data, error };
};

export const getAttendance = async (filters = {}) => {
  let query = supabase.from('attendance').select('*').order('date', { ascending: false });
  if (filters.store) query = query.eq('store', filters.store);
  if (filters.dateFrom) query = query.gte('date', filters.dateFrom);
  if (filters.dateTo) query = query.lte('date', filters.dateTo);
  const { data, error } = await query;
  return { data, error };
};

export const getAttendanceSummary = async () => {
  const { data, error } = await supabase
    .from('attendance_summary')
    .select('*')
    .order('date', { ascending: false });
  return { data, error };
};

// Performance
export const submitPerformance = async (record) => {
  const { data, error } = await supabase
    .from('performance')
    .upsert(record, { onConflict: 'store,week,month,year' })
    .select()
    .single();
  return { data, error };
};

export const getPerformance = async (filters = {}) => {
  let query = supabase.from('performance').select('*').order('created_at', { ascending: false });
  if (filters.store) query = query.eq('store', filters.store);
  if (filters.month) query = query.eq('month', filters.month);
  if (filters.year) query = query.eq('year', filters.year);
  const { data, error } = await query;
  return { data, error };
};

export const getMonthlyPerformance = async (year) => {
  let query = supabase.from('monthly_performance').select('*');
  if (year) query = query.eq('year', year);
  const { data, error } = await query;
  return { data, error };
};

export const getStoreRanking = async (year) => {
  let query = supabase.from('store_ranking').select('*').order('rank');
  if (year) query = query.eq('year', year);
  const { data, error } = await query;
  return { data, error };
};

export const getStores = async () => {
  const { data, error } = await supabase.from('stores').select('*').order('name');
  return { data, error };
};
