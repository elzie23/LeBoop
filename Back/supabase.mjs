// <reference types="vite/client" />
import { createClient } from "@supabase/supabase-js";


const supabaseUrl = 'https://roqzfynnqqodjtbwekhj.supabase.co';
const supabaseKey = 'sb_publishable_FyxgGv81ra6j2liBx8rAZw_YE6Dnsqt';

export const supabase = createClient(supabaseUrl, supabaseKey);