import { createClient } from '@supabase/supabase-js';
// The publishable key is safe in the browser: row level security protects the data.
export const supabase = createClient('https://pqdikkukrqivflrakfuu.supabase.co', 'sb_publishable_OQRGoQHhlkI5TuEY4dLUgQ_tX9h91s8');
