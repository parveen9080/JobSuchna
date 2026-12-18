const SUPABASE_URL = "https://irflmshiieasogtptled.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_6HqC1xAE-soJTqWvnTQBjw__LL7Yvp9";

const { createClient } = supabase;

const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
