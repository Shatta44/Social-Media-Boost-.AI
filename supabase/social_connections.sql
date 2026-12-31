-- Run this in the Supabase SQL Editor before testing Meta OAuth.
-- Access tokens are encrypted by the Next.js server before they reach this table.
create table if not exists public.social_connections (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references public.customer_packages(id) on delete cascade,
  provider text not null check (provider in ('meta')),
  encrypted_access_token text not null,
  token_type text not null default 'bearer',
  expires_at timestamptz,
  status text not null default 'authorized',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (package_id, provider)
);

alter table public.social_connections enable row level security;

-- No client-facing policies are intentionally created. All reads/writes must go
-- through authenticated server routes using the server-only service role key.
