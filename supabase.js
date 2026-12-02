import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'

const supabaseUrl = 'https://bntwszbddppqatjjibsh.supabase.co'
const supabaseKey = 'sb_publishable_nJ7NMx8j1D8P_qiXr6jwOA_Q_ZwAxSa'

const supabase = createClient(
    supabaseUrl,
    supabaseKey
)
