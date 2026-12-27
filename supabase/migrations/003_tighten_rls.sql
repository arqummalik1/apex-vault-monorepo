-- Require a signed-in user before conversation rows can be written from the client.
drop policy if exists "Users insert their conversations" on public.ai_conversations;

create policy "Users insert their conversations"
  on public.ai_conversations for insert
  with check (auth.uid() = user_id);
