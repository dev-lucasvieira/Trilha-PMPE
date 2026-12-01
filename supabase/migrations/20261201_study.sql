-- Execute no projeto Supabase dedicado à Trilha PMPE.
begin;
create table if not exists public.study_states (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null check (jsonb_typeof(state) = 'object' and coalesce(state->>'version','') = '2' and octet_length(state::text) <= 5242880),
  revision integer not null default 1 check (revision > 0),
  updated_at timestamptz not null default now()
);
alter table public.study_states enable row level security;
revoke all on public.study_states from anon, authenticated;
grant select, insert, update on public.study_states to authenticated;
drop policy if exists study_state_select on public.study_states;
create policy study_state_select on public.study_states for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists study_state_insert on public.study_states;
create policy study_state_insert on public.study_states for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists study_state_update on public.study_states;
create policy study_state_update on public.study_states for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create or replace function public.save_study_state(p_user uuid,p_state jsonb,p_expected integer)
returns integer language plpgsql security invoker set search_path = ''
as $$
declare v_uid uuid := auth.uid(); v_revision integer;
begin
  if v_uid is null or v_uid is distinct from p_user then raise exception 'Authentication required for this user'; end if;
  if p_expected = 0 then
    insert into public.study_states(user_id,state,revision) values(v_uid,p_state,1)
      on conflict (user_id) do nothing returning revision into v_revision;
  else
    update public.study_states set state=p_state,revision=revision+1,updated_at=now()
      where user_id=v_uid and revision=p_expected returning revision into v_revision;
  end if;
  return coalesce(v_revision,-1);
end $$;
revoke all on function public.save_study_state(uuid,jsonb,integer) from public,anon;
grant execute on function public.save_study_state(uuid,jsonb,integer) to authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('study-pdfs','study-pdfs',false,20971520,array['application/pdf'])
on conflict(id) do update set public=false,file_size_limit=20971520,allowed_mime_types=array['application/pdf'];
drop policy if exists study_pdf_select on storage.objects;
create policy study_pdf_select on storage.objects for select to authenticated using (bucket_id='study-pdfs' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists study_pdf_insert on storage.objects;
create policy study_pdf_insert on storage.objects for insert to authenticated with check (bucket_id='study-pdfs' and (storage.foldername(name))[1]=(select auth.uid())::text and lower(storage.extension(name))='pdf');
drop policy if exists study_pdf_update on storage.objects;
create policy study_pdf_update on storage.objects for update to authenticated using (bucket_id='study-pdfs' and (storage.foldername(name))[1]=(select auth.uid())::text) with check (bucket_id='study-pdfs' and (storage.foldername(name))[1]=(select auth.uid())::text and lower(storage.extension(name))='pdf');
drop policy if exists study_pdf_delete on storage.objects;
create policy study_pdf_delete on storage.objects for delete to authenticated using (bucket_id='study-pdfs' and (storage.foldername(name))[1]=(select auth.uid())::text);
commit;
