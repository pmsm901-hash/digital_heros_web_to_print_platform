// Load environment variables before reading them
import "dotenv/config";

import { createClient } from "@supabase/supabase-js";

// Read Supabase credentials
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Check whether credentials are available
if (!supabaseUrl || !supabaseKey) {
    throw new Error(
        "Supabase environment variables are missing. Check server/.env"
    );
}

// Connect to Supabase
const supabase = createClient(supabaseUrl, supabaseKey);

export default supabase;