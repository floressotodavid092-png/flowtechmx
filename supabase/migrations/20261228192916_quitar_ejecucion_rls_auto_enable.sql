-- Supabase crea public.rls_auto_enable para activar RLS en tablas nuevas. Nadie necesita
-- llamarla: el disparador de eventos la ejecuta sin revisar este permiso.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end $$;
