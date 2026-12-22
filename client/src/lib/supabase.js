// Import Supabase
import { createClient } from "@supabase/supabase-js";

// Get frontend environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Check configuration
if (!supabaseUrl || !supabaseKey) {
    throw new Error("Supabase frontend environment variables are missing");
}

// Create Supabase client
export const supabase = createClient(
    supabaseUrl,
    supabaseKey
);