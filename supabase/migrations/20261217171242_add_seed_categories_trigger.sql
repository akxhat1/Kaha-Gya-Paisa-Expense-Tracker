create schema if not exists private;

create or replace function private.seed_default_categories_for_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.categories (user_id, name, icon, color, is_default)
  values
    (new.id, 'Food & Snacks', '🍔', '#e11d48', true),
    (new.id, 'Transport', '🚇', '#94a3b8', true),
    (new.id, 'Shopping', '🛍️', '#f43f5e', true),
    (new.id, 'Entertainment', '🎮', '#cbd5e1', true),
    (new.id, 'Bills & Recharge', '⚡', '#f59e0b', true),
    (new.id, 'Studies & Books', '📚', '#64748b', true),
    (new.id, 'Health', '🩺', '#10b981', true),
    (new.id, 'Other', '📦', '#71717a', true);
  return new;
end;
$$;

revoke execute on function private.seed_default_categories_for_profile() from public, anon, authenticated, service_role;

drop trigger if exists on_profile_created_seed_categories on public.profiles;
create trigger on_profile_created_seed_categories
  after insert on public.profiles
  for each row
  execute function private.seed_default_categories_for_profile();
