-- Optional: run once in Neon if you set DATABASE_URL.
create table if not exists outbox (
  id bigserial primary key,
  kind text not null,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
create index if not exists outbox_pending on outbox (id) where sent_at is null;
