import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://yypapdeexrkegpuzsghy.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl5cGFwZGVleHJrZWdwdXpzZ2h5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA4MjQ5MTksImV4cCI6MjA3NjQwMDkxOX0.HBNhn81rlQXX_MHqseCJr44AgUmFYbHA8QcC6s5Y29c';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);