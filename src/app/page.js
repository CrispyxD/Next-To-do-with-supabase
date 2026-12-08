"use client";

import { createClient } from "@supabase/supabase-js";
import Tasks from "./tasks";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
let client;
if (url && key) {
  try {
    client = createClient(url, key, {
      // All requests use the publishable key and the database's anon role.
      accessToken: async () => null,
    });
  } catch {
    // Show the setup message for invalid project settings.
  }
}

export default function Home() {
  return <main>
    {client ? <Tasks client={client} /> :
      <p role="alert" className="notice">Check the Supabase URL and publishable key in your environment settings.</p>}
  </main>;
}
