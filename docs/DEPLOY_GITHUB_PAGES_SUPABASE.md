# Deploy gratuito com GitHub Pages + Supabase

Este projeto tem duas partes:

- `public/`: site estatico que pode rodar no GitHub Pages.
- `server/`: backend Node/Express local, que nao roda no GitHub Pages.

Para publicar de graca e manter o agendamento funcionando, o caminho recomendado e:

1. GitHub Pages publica a pasta `public/`.
2. Supabase substitui as rotas `/api/slots` e `/api/bookings`.
3. O Pix fica como simulacao de portfolio, ou vira uma Edge Function se for pagamento real.

## 1. GitHub Pages

O workflow `.github/workflows/pages.yml` ja publica a pasta `public/`.

No GitHub:

1. Abra o repositorio.
2. Va em `Settings > Pages`.
3. Em `Build and deployment > Source`, selecione `GitHub Actions`.
4. Faca push na branch `main`.
5. Aguarde a action terminar.

O site ficara em:

```text
https://iuryfso.github.io/barbershop-retro/
```

## 2. Supabase

No Supabase:

1. Crie um projeto gratuito.
2. Abra `Project Settings > API`.
3. Copie:
   - `Project URL`
   - `Publishable key` ou, em projetos antigos, `anon public key`
4. Nunca use `secret key` ou `service_role` no navegador.

## 3. SQL inicial

Rode este SQL no `SQL Editor` do Supabase.

```sql
create extension if not exists pgcrypto;

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique,
  servico text not null check (
    servico in (
      'corte-classico',
      'barba-tradicional',
      'combo-cavalheiro',
      'tratamento-capilar'
    )
  ),
  servico_nome text not null,
  barbeiro text not null check (barbeiro in ('1', '2', '3')),
  data date not null,
  hora time not null,
  cliente_nome text not null check (char_length(cliente_nome) between 3 and 120),
  cliente_telefone text not null check (char_length(cliente_telefone) between 10 and 20),
  cliente_email text,
  cliente_observacoes text,
  valor numeric(10, 2) not null check (valor >= 0),
  status text not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
  payment_status text not null default 'confirmed' check (payment_status in ('pending', 'confirmed', 'failed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.blocked_slots (
  id uuid primary key default gen_random_uuid(),
  barbeiro text check (barbeiro in ('1', '2', '3')),
  data date not null,
  hora time not null,
  motivo text,
  created_at timestamptz not null default now()
);

create unique index if not exists bookings_unique_active_slot
on public.bookings (data, hora, barbeiro)
where status <> 'cancelled';

alter table public.bookings enable row level security;
alter table public.blocked_slots enable row level security;

revoke all on public.bookings from anon, authenticated;
revoke all on public.blocked_slots from anon, authenticated;

create or replace function public.get_available_slots(
  p_date date,
  p_barbeiro text default 'any'
)
returns table("time" text, available boolean, reason text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_day int := extract(dow from p_date)::int;
  v_open time;
  v_close time;
  v_total_barbers int := 3;
begin
  if v_day = 2 then
    v_open := time '09:00';
    v_close := time '19:00';
  elsif v_day = 3 then
    v_open := time '09:00';
    v_close := time '19:00';
  elsif v_day = 4 then
    v_open := time '09:00';
    v_close := time '19:00';
  elsif v_day = 5 then
    v_open := time '09:00';
    v_close := time '20:00';
  elsif v_day = 6 then
    v_open := time '09:00';
    v_close := time '18:00';
  else
    return;
  end if;

  return query
  with slots as (
    select gs::time as slot_time
    from generate_series(
      p_date::timestamp + v_open,
      p_date::timestamp + v_close - interval '1 hour',
      interval '30 minutes'
    ) as gs
  ),
  booking_counts as (
    select b.hora, count(distinct b.barbeiro) as busy_count
    from public.bookings b
    where b.data = p_date
      and b.status <> 'cancelled'
      and (p_barbeiro = 'any' or b.barbeiro = p_barbeiro)
    group by b.hora
  ),
  blocked as (
    select bs.hora
    from public.blocked_slots bs
    where bs.data = p_date
      and (p_barbeiro = 'any' or bs.barbeiro = p_barbeiro)
  )
  select
    to_char(s.slot_time, 'HH24:MI') as "time",
    case
      when exists (select 1 from blocked x where x.hora = s.slot_time) then false
      when p_barbeiro = 'any' then
        coalesce((select bc.busy_count from booking_counts bc where bc.hora = s.slot_time), 0) < v_total_barbers
      else
        not exists (select 1 from booking_counts bc where bc.hora = s.slot_time)
    end as available,
    case
      when exists (select 1 from blocked x where x.hora = s.slot_time) then 'blocked'
      when p_barbeiro = 'any'
        and coalesce((select bc.busy_count from booking_counts bc where bc.hora = s.slot_time), 0) >= v_total_barbers
        then 'reserved'
      when p_barbeiro <> 'any'
        and exists (select 1 from booking_counts bc where bc.hora = s.slot_time)
        then 'reserved'
      else null
    end as reason
  from slots s
  order by s.slot_time;
end;
$$;

create or replace function public.create_booking(
  p_codigo text,
  p_servico text,
  p_servico_nome text,
  p_barbeiro text,
  p_data date,
  p_hora time,
  p_cliente_nome text,
  p_cliente_telefone text,
  p_cliente_email text,
  p_cliente_observacoes text,
  p_valor numeric
)
returns table(id uuid, codigo text, barbeiro text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_barbeiro text;
  v_id uuid;
begin
  if p_barbeiro not in ('1', '2', '3', 'any') then
    raise exception 'Barbeiro invalido';
  end if;

  if p_data < current_date then
    raise exception 'Data invalida';
  end if;

  if p_barbeiro = 'any' then
    select candidate.barbeiro into v_barbeiro
    from (values ('1'), ('2'), ('3')) as candidate(barbeiro)
    where not exists (
      select 1
      from public.bookings b
      where b.data = p_data
        and b.hora = p_hora
        and b.barbeiro = candidate.barbeiro
        and b.status <> 'cancelled'
    )
    and not exists (
      select 1
      from public.blocked_slots bs
      where bs.data = p_data
        and bs.hora = p_hora
        and bs.barbeiro = candidate.barbeiro
    )
    order by candidate.barbeiro
    limit 1;

    if v_barbeiro is null then
      raise exception 'Horario ja reservado';
    end if;
  else
    v_barbeiro := p_barbeiro;

    if exists (
      select 1
      from public.bookings b
      where b.data = p_data
        and b.hora = p_hora
        and b.barbeiro = v_barbeiro
        and b.status <> 'cancelled'
    ) then
      raise exception 'Horario ja reservado';
    end if;

    if exists (
      select 1
      from public.blocked_slots bs
      where bs.data = p_data
        and bs.hora = p_hora
        and bs.barbeiro = v_barbeiro
    ) then
      raise exception 'Horario bloqueado';
    end if;
  end if;

  insert into public.bookings (
    codigo,
    servico,
    servico_nome,
    barbeiro,
    data,
    hora,
    cliente_nome,
    cliente_telefone,
    cliente_email,
    cliente_observacoes,
    valor,
    payment_status
  )
  values (
    p_codigo,
    p_servico,
    p_servico_nome,
    v_barbeiro,
    p_data,
    p_hora,
    trim(p_cliente_nome),
    trim(p_cliente_telefone),
    nullif(trim(p_cliente_email), ''),
    nullif(trim(p_cliente_observacoes), ''),
    p_valor,
    'confirmed'
  )
  returning public.bookings.id into v_id;

  return query select v_id, p_codigo, v_barbeiro;
end;
$$;

revoke all on function public.get_available_slots(date, text) from public;
revoke all on function public.create_booking(text, text, text, text, date, time, text, text, text, text, numeric) from public;

grant execute on function public.get_available_slots(date, text) to anon, authenticated;
grant execute on function public.create_booking(text, text, text, text, date, time, text, text, text, text, numeric) to anon, authenticated;
```

## 4. Proxima alteracao no frontend

Depois de criar o projeto no Supabase, o frontend precisa trocar:

- `fetch("http://localhost:3000/api/slots")` por `supabase.rpc("get_available_slots")`.
- `fetch("http://localhost:3000/api/bookings")` por `supabase.rpc("create_booking")`.
- A CSP de `public/agendamento.html` precisa permitir o CDN do Supabase e o `connect-src` do seu projeto Supabase.

Exemplo de config publica:

```js
window.BARBERSHOP_SUPABASE = {
  url: 'https://SEU-PROJETO.supabase.co',
  publishableKey: 'SUA_CHAVE_PUBLICA'
};
```

Exemplo de script no HTML:

```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="js/supabase-config.js"></script>
<script src="js/booking.js"></script>
```

## 5. Observacao sobre Pix

O Pix atual e uma simulacao boa para portfolio. Pix real nao deve ser feito direto no GitHub Pages, porque credenciais de pagamento nao podem ficar no navegador.

Para Pix real, use uma Supabase Edge Function ou outro backend seguro integrado a um provedor de pagamento.
