alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.chat_sessions enable row level security;
alter table public.chat_messages enable row level security;

grant select on public.orders, public.order_items, public.chat_sessions, public.chat_messages to authenticated;

create policy "Consultants can read orders"
  on public.orders for select to authenticated using (true);

create policy "Consultants can read order items"
  on public.order_items for select to authenticated using (true);

create policy "Consultants can read chat sessions"
  on public.chat_sessions for select to authenticated using (true);

create policy "Consultants can read chat messages"
  on public.chat_messages for select to authenticated using (true);