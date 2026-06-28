-- OneClick Studio — chat pelanggan & admin
-- Jalankan di Supabase Dashboard → SQL Editor

create table if not exists conversations (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_phone text,
  project_note text,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  last_message_at timestamptz not null default now()
);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations(id) on delete cascade,
  sender text not null check (sender in ('customer', 'admin')),
  body text not null,
  created_at timestamptz not null default now()
);

create index if not exists messages_conversation_id_idx on messages(conversation_id);
create index if not exists conversations_last_message_idx on conversations(last_message_at desc);

create or replace function public.touch_conversation_on_message()
returns trigger
language plpgsql
as $$
begin
  update public.conversations
  set last_message_at = now()
  where id = new.conversation_id;
  return new;
end;
$$;

drop trigger if exists messages_touch_conversation on public.messages;
create trigger messages_touch_conversation
after insert on public.messages
for each row execute function public.touch_conversation_on_message();

alter table public.conversations enable row level security;
alter table public.messages enable row level security;

drop policy if exists "public read conversations" on public.conversations;
drop policy if exists "public insert conversations" on public.conversations;
drop policy if exists "public update conversations" on public.conversations;
drop policy if exists "public read messages" on public.messages;
drop policy if exists "public insert messages" on public.messages;

create policy "public read conversations"
on public.conversations for select using (true);

create policy "public insert conversations"
on public.conversations for insert with check (true);

create policy "public update conversations"
on public.conversations for update using (true);

create policy "public read messages"
on public.messages for select using (true);

create policy "public insert messages"
on public.messages for insert with check (true);

alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.conversations;
