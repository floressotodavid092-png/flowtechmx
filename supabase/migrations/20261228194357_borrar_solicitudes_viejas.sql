-- El aviso de privacidad promete guardar las solicitudes como máximo 12 meses.
-- La tarea corre una vez al día (09:30 UTC) y borra un día antes de cumplirlos, para nunca pasarse.
select cron.schedule(
  'borrar-solicitudes-viejas',
  '30 9 * * *',
  $$delete from public.solicitudes where creada_en < now() - interval '12 months' + interval '1 day'$$
);
