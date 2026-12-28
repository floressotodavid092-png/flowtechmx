import { useEffect, useRef, useSyncExternalStore } from 'react';
import { ErrorDeEnvio } from '../../nucleo/errores/ErrorDeEnvio.js';
import { Solicitud } from '../../nucleo/modelos/Solicitud.js';
import { EnvioSolicitud } from '../../nucleo/servicios/EnvioSolicitud.js';
import { AvisoDePrivacidad } from './AvisoDePrivacidad.js';

const INSTAGRAM = <a href="https://www.instagram.com/flowtech.mx">escríbenos por Instagram</a>;

const MENSAJES = {
  [ErrorDeEnvio.LIMITE]: 'Ahora no podemos recibir más solicitudes.',
  [ErrorDeEnvio.SERVIDOR]: 'No pudimos enviar tu solicitud.',
  [ErrorDeEnvio.VERIFICACION]: 'No pudimos comprobar que no eres un robot. Intenta de nuevo.',
  [ErrorDeEnvio.DATOS]: 'Revisa tus datos o recarga la página.',
};

const CAMPOS = [
  { nombre: 'nombre', etiqueta: 'Nombre', autoComplete: 'name', maxLength: Solicitud.LIMITES.nombre.maximo },
  { nombre: 'whatsapp', etiqueta: 'WhatsApp (10 dígitos)', type: 'tel', autoComplete: 'tel', maxLength: 24 },
  { nombre: 'tipoNegocio', etiqueta: 'Tipo de negocio', maxLength: Solicitud.LIMITES.tipoNegocio.maximo },
  { nombre: 'mensaje', etiqueta: 'Mensaje', maxLength: Solicitud.LIMITES.mensaje.maximo, rows: 4 },
];

export function FormularioContacto({ contacto }) {
  if (!contacto) {
    return <p className="formulario">El formulario no está disponible por ahora; {INSTAGRAM}.</p>;
  }
  return <Formulario envio={contacto.envio} verificador={contacto.verificador} />;
}

function Formulario({ envio, verificador }) {
  const { estado, errores, motivo } = useSyncExternalStore(envio.suscribir, envio.instantanea);
  const formulario = useRef(null);
  const reto = useRef(null);
  const enviando = estado === EnvioSolicitud.ENVIANDO;

  useEffect(() => () => verificador.destruir(), [verificador]);

  useEffect(() => {
    if (estado === EnvioSolicitud.ENVIADO) verificador.destruir(); // El formulario ya no está.
  }, [estado, verificador]);

  useEffect(() => {
    formulario.current?.querySelector('[aria-invalid="true"]')?.focus();
  }, [errores]);

  // El script de Cloudflare se carga hasta que la persona usa el formulario.
  const preparar = () => verificador.montar(reto.current);

  const alEnviar = (evento) => {
    evento.preventDefault();
    const datos = Object.fromEntries(new FormData(evento.currentTarget));
    preparar();
    envio.enviar({ ...datos, avisoAceptado: datos.avisoAceptado === 'si' });
  };

  if (estado === EnvioSolicitud.ENVIADO) {
    return <p className="formulario" role="status">¡Listo! Recibimos tu solicitud y te escribiremos por WhatsApp.</p>;
  }

  const fallo = (nombre) => errores[nombre] && { 'aria-invalid': true, 'aria-describedby': `error-${nombre}` };
  const textoDeFallo = (nombre) => errores[nombre] && <span className="fallo" id={`error-${nombre}`}>{errores[nombre]}</span>;

  return (
    <form className="formulario" ref={formulario} onSubmit={alEnviar} onFocus={preparar} noValidate>
      {CAMPOS.map(({ nombre, etiqueta, rows, ...atributos }) => {
        const Control = rows ? 'textarea' : 'input';
        return (
          <div key={nombre} className={rows ? 'campo ancho-completo' : 'campo'}>
            <label htmlFor={`campo-${nombre}`}>{etiqueta}</label>
            <Control id={`campo-${nombre}`} name={nombre} rows={rows} required {...atributos} {...fallo(nombre)} />
            {textoDeFallo(nombre)}
          </div>
        );
      })}
      <div className="campo ancho-completo">
        <label className="casilla">
          <input type="checkbox" name="avisoAceptado" value="si" {...fallo('avisoAceptado')} />
          Acepto el aviso de privacidad
        </label>
        {textoDeFallo('avisoAceptado')}
        <AvisoDePrivacidad />
      </div>
      <div className="ancho-completo" ref={reto} />
      {estado === EnvioSolicitud.ERROR && (
        <p className="fallo ancho-completo" role="alert">{MENSAJES[motivo]} También puedes {INSTAGRAM}.</p>
      )}
      <p className="ancho-completo">
        <button type="submit" className="boton" aria-disabled={enviando}>{enviando ? 'Enviando…' : 'Enviar solicitud'}</button>
      </p>
    </form>
  );
}
