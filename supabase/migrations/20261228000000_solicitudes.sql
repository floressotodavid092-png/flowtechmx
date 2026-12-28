-- Solicitudes de contacto. Solo la Edge Function (service_role) puede entrar.

create extension if not exists pg_cron with schema pg_catalog;

create table public.solicitudes (
  id             bigint generated always as identity primary key,
  creada_en      timestamptz not null default now(),
  nombre         text    not null check (char_length(nombre) between 2 and 80),
  whatsapp       text    not null check (whatsapp ~ '^[0-9]{10}$'),
  tipo_negocio   text    not null check (char_length(tipo_negocio) between 2 and 60),
  mensaje        text    not null check (char_length(mensaje) between 5 and 1000),
  aviso_aceptado boolean not null check (aviso_aceptado),
  version_aviso  text    not null check (char_length(version_aviso) between 1 and 40)
);
create index solicitudes_creada_en_idx on public.solicitudes (creada_en);

-- Tabla temporal para limitar intentos. Guarda una huella de la IP, nunca la IP.
create table public.intentos_envio (
  id        bigint generated always as identity primary key,
  huella    text        not null check (char_length(huella) = 64),
  creado_en timestamptz not null default now()
);
create index intentos_envio_huella_idx on public.intentos_envio (huella, creado_en);
create index intentos_envio_creado_en_idx on public.intentos_envio (creado_en);

alter table public.solicitudes    enable row level security;
alter table public.intentos_envio enable row level security;
-- Sin políticas a propósito: anon y authenticated no pueden hacer nada.

revoke all on public.solicitudes, public.intentos_envio from anon, authenticated, service_role;
grant select, insert on public.solicitudes    to service_role;
grant select, insert on public.intentos_envio to service_role;

-- Máximo 5 intentos cada 10 minutos por huella.
create function public.permitir_intento(p_huella text)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(p_huella, 0));
  if (select count(*) from public.intentos_envio
      where huella = p_huella and creado_en > now() - interval '10 minutes') >= 5 then
    return false;
  end if;
  insert into public.intentos_envio (huella) values (p_huella);
  return true;
end;
$$;

-- Tope de 50 solicitudes guardadas por hora, entre todos los visitantes.
-- Regresa false si se alcanzó el tope.
create function public.guardar_solicitud(
  p_nombre text, p_whatsapp text, p_tipo_negocio text, p_mensaje text,
  p_aviso_aceptado boolean, p_version_aviso text)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  if p_aviso_aceptado is not true then
    raise exception 'El aviso de privacidad no fue aceptado' using errcode = 'check_violation';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('guardar_solicitud', 0));
  if (select count(*) from public.solicitudes
      where creada_en > now() - interval '1 hour') >= 50 then
    return false;
  end if;
  insert into public.solicitudes
    (nombre, whatsapp, tipo_negocio, mensaje, aviso_aceptado, version_aviso)
  values
    (p_nombre, p_whatsapp, p_tipo_negocio, p_mensaje, p_aviso_aceptado, p_version_aviso);
  return true;
end;
$$;

revoke execute on function public.permitir_intento(text) from public, anon, authenticated;
revoke execute on function public.guardar_solicitud(text, text, text, text, boolean, text)
  from public, anon, authenticated;
grant execute on function public.permitir_intento(text) to service_role;
grant execute on function public.guardar_solicitud(text, text, text, text, boolean, text)
  to service_role;

-- Cada hora borra las huellas de más de 23 horas, así ninguna pasa de 24.
select cron.schedule(
  'borrar-huellas',
  '0 * * * *',
  $$delete from public.intentos_envio where creado_en < now() - interval '23 hours'$$
);
