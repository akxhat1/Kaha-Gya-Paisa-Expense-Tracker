alter table public.profiles
  add column if not exists theme_palette text not null default 'obsidian';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'profiles_theme_palette_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_theme_palette_check
      check (theme_palette in ('obsidian', 'midnight', 'emerald', 'royal', 'gold', 'cyber'));
  end if;
end $$;
