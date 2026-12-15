-- Only the OneSIT feedback function can call this interface with the server key.
create schema feedback;
revoke all on schema feedback from public, anon, authenticated;

create table feedback.settings (
  singleton boolean primary key default true check (singleton),
  key_hash bytea not null check (octet_length(key_hash) = 32)
);
create table feedback.entries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  audience text not null check (audience in ('public', 'private')),
  category text not null check (category in ('Academics','Facilities','Food','Student life','OneSIT','Other')),
  message text not null check (char_length(btrim(message)) between 1 and 1000),
  status text not null default 'New' check (status in ('New','Under Review','In Progress','Resolved'))
);
create index on feedback.entries (audience, created_at desc, id desc);
create table feedback.votes (
  entry_id uuid not null references feedback.entries(id) on delete cascade,
  voter text not null check (char_length(voter) = 64),
  primary key (entry_id, voter)
);
create table feedback.limits (
  bucket text primary key,
  expires_at timestamptz not null default now() + interval '10 minutes',
  hits int not null default 1
);
create index on feedback.limits (expires_at);
alter table feedback.settings enable row level security;
alter table feedback.entries enable row level security;
alter table feedback.votes enable row level security;
alter table feedback.limits enable row level security;
revoke all on all tables in schema feedback from public, anon, authenticated;

-- The exposed wrapper has no table privileges. Authorise before any operation.
create function feedback.dispatch(server_key text, op text, payload jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  item uuid;
  hit_count int;
  result jsonb;
begin
  if auth.uid() is not null or not exists (
    select 1 from feedback.settings
    where key_hash = sha256(convert_to(server_key, 'UTF8'))
  ) then
    raise insufficient_privilege using message = 'Forbidden';
  end if;

  if op = 'list' then
    select coalesce(jsonb_agg(t order by t.created_at desc, t.id desc), '[]'::jsonb)
    into result from (
      select e.id, e.created_at, e.category, e.message, e.status, e.audience,
        (select count(*) from feedback.votes v where v.entry_id = e.id) as votes
      from feedback.entries e where e.audience = payload->>'audience'
      order by e.created_at desc, e.id desc limit 21
      offset greatest(0, (payload->>'offset')::int)
    ) t;
    return result;
  end if;

  if op in ('post','vote') then
    delete from feedback.limits where expires_at <= now();
    insert into feedback.limits(bucket) values (payload->>'bucket')
      on conflict (bucket) do update set hits = feedback.limits.hits + 1
      returning hits into hit_count;
    if hit_count > (case when op = 'post' then 12 else 120 end) then
      return '{"error":"limited"}'::jsonb;
    end if;
  end if;

  if op = 'post' then
    insert into feedback.entries(audience, category, message)
      values (payload->>'audience', payload->>'category', payload->>'message')
      returning id into item;
    return jsonb_build_object('id', item);
  end if;

  item := (payload->>'id')::uuid;
  if op = 'vote' then
    perform 1 from feedback.entries where id = item and audience = 'public' for update;
    if not found then return '{"error":"missing"}'::jsonb; end if;
    if (payload->>'active')::boolean then
      insert into feedback.votes(entry_id, voter) values (item, payload->>'voter')
        on conflict do nothing;
    else
      delete from feedback.votes where entry_id = item and voter = payload->>'voter';
    end if;
    return jsonb_build_object('votes', (select count(*) from feedback.votes where entry_id = item));
  elsif op = 'status' then
    update feedback.entries set status = payload->>'status' where id = item;
  elsif op = 'delete' then
    delete from feedback.entries where id = item;
  else
    raise invalid_parameter_value using message = 'Invalid operation';
  end if;
  if not found then return '{"error":"missing"}'::jsonb; end if;
  return '{"ok":true}'::jsonb;
end;
$$;

create function public.onesit_feedback(server_key text, op text, payload jsonb)
returns jsonb language sql security invoker set search_path = '' as $$
  select feedback.dispatch(server_key, op, payload);
$$;
revoke all on function feedback.dispatch(text,text,jsonb) from public, authenticated;
revoke all on function public.onesit_feedback(text,text,jsonb) from public, authenticated;
grant usage on schema feedback to anon;
grant execute on function feedback.dispatch(text,text,jsonb) to anon;
grant execute on function public.onesit_feedback(text,text,jsonb) to anon;
notify pgrst, 'reload schema';
