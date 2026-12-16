-- Queisiños · esquema de la base de datos (PostgreSQL en Supabase)
-- Se ejecuta una vez en Supabase → SQL Editor. Después, 2-datos.sql.
-- Las columnas llevan los mismos nombres que en db.json (por eso van entre comillas).

create table public.convocatorias (
  id              integer primary key,
  codigo          text not null unique,
  provincia       text not null,
  estado          text not null check (estado in ('abierta', 'cerrada', 'resuelta')),
  "fechaApertura" date not null,
  "fechaCierre"   date not null,
  sorteo          date,
  unidades        integer not null,
  "rentaDesde"    integer
);

create table public.viviendas (
  id               integer primary key,
  referencia       text not null unique,
  "convocatoriaId" integer not null references public.convocatorias (id),
  provincia        text not null,
  municipio        text not null,
  "codigoPostal"   text not null,
  tipologia        text not null,
  dormitorios      integer not null,
  superficie       integer not null,
  renta            integer not null,
  planta           integer not null,
  ascensor         boolean not null,
  accesibilidad    text,
  eficiencia       text not null,
  adjudicada       boolean not null default false,
  descripcion      text not null
);
create index on public.viviendas ("convocatoriaId");

-- Una solicitud por usuario. Si se borra el usuario, se borra su solicitud.
create table public.solicitudes (
  id                  bigint generated always as identity primary key,
  "usuarioId"         uuid not null unique default auth.uid()
                      references auth.users (id) on delete cascade,
  "convocatoriaId"    integer not null references public.convocatorias (id),
  viviendas           integer[] not null,
  solicitante         jsonb not null,
  hogar               jsonb not null,
  estado              text not null default 'enviada',
  "fechaEnvio"        date not null default current_date,
  "fechaModificacion" date
);

-- Reglas que no se pueden saltar aunque alguien llame a la API sin usar la web
create function public.comprobar_solicitud() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(array_length(new.viviendas, 1), 0) not between 1 and 3 then
    raise exception 'La solicitud debe tener entre 1 y 3 viviendas';
  end if;
  if (select count(distinct v.id) from public.viviendas v
      where v.id = any (new.viviendas)
        and v."convocatoriaId" = new."convocatoriaId"
        and not v.adjudicada) <> array_length(new.viviendas, 1) then
    raise exception 'Las viviendas deben ser distintas, estar libres y ser de la misma convocatoria';
  end if;
  if not exists (select 1 from public.convocatorias c
                 where c.id = new."convocatoriaId" and c.estado = 'abierta') then
    raise exception 'La convocatoria no está abierta';
  end if;
  if tg_op = 'UPDATE' then
    new."fechaModificacion" := current_date;
  end if;
  return new;
end $$;
revoke all on function public.comprobar_solicitud() from public, anon, authenticated;

create trigger comprobar_solicitud
  before insert or update on public.solicitudes
  for each row execute function public.comprobar_solicitud();

-- Permisos (RLS): las viviendas las ve todo el mundo; cada solicitud, solo su dueño
alter table public.convocatorias enable row level security;
alter table public.viviendas     enable row level security;
alter table public.solicitudes   enable row level security;

revoke all on public.convocatorias, public.viviendas, public.solicitudes from anon, authenticated;
grant select on public.convocatorias, public.viviendas to anon, authenticated;
grant select, delete on public.solicitudes to authenticated;
grant insert ("convocatoriaId", viviendas, solicitante, hogar) on public.solicitudes to authenticated;
grant update (viviendas, solicitante, hogar) on public.solicitudes to authenticated;

create policy "Todos ven las convocatorias" on public.convocatorias for select using (true);
create policy "Todos ven las viviendas"     on public.viviendas     for select using (true);

create policy "Ver mi solicitud" on public.solicitudes
  for select to authenticated using ((select auth.uid()) = "usuarioId");
create policy "Crear mi solicitud" on public.solicitudes
  for insert to authenticated with check ((select auth.uid()) = "usuarioId");
create policy "Modificar mi solicitud" on public.solicitudes
  for update to authenticated
  using ((select auth.uid()) = "usuarioId") with check ((select auth.uid()) = "usuarioId");
create policy "Retirar mi solicitud con el plazo abierto" on public.solicitudes
  for delete to authenticated using (
    (select auth.uid()) = "usuarioId"
    and exists (select 1 from public.convocatorias c
                where c.id = "convocatoriaId" and c.estado = 'abierta'));

-- Botón «Eliminar mi cuenta»: cada uno solo puede borrarse a sí mismo
create function public.eliminar_mi_cuenta() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid();
$$;
revoke all on function public.eliminar_mi_cuenta() from public, anon;
grant execute on function public.eliminar_mi_cuenta() to authenticated;
