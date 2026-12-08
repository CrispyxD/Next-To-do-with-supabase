# Dayleaf

A shared Next.js and Supabase to-do list. Anyone who opens the app can add, rename, complete, reopen, and delete tasks.

## Set up Supabase

1. Open your Supabase project's SQL Editor. Paste the contents of [the shared list migration](supabase/migrations/202612080002_shared_todos.sql) and run it once. This file works on a fresh project or alongside the earlier private list.
2. In Table Editor, check for `public.shared_todos`. Keep the Data API enabled for the public schema.
3. In `.env.local`, set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to the Project URL and publishable key from the same project's Connect dialog.

## Run locally

Use Node.js 24, run `npm ci`, then `npm run dev`. Open [Dayleaf](http://localhost:3000). Select **Edit** beside a task to change its title, then **Save** or **Cancel**. Changes persist in Supabase and appear for other visitors when they refresh.

## Deploy to Vercel

Import the repository using the Next.js preset and the default build settings. Set both public Supabase environment variables for the deployment environment, then deploy. Redeploy after changing either variable.

## Verify

Run `npm run lint` and `npm run build`. Add a task, edit its title, toggle completion, and refresh the page. Open the app in a private window to check that the same list appears, then delete the test task.
