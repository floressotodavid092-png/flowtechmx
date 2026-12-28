import { Servicio } from './Servicio.js';

/** Servicios en el orden en que se muestran. El primero es el principal. */
export const serviciosDeFlowtech = Object.freeze([
  new Servicio({
    nombre: 'Agente de IA para WhatsApp',
    descripcion: 'Lo configuramos con tus precios, horarios y forma de atender.',
    beneficios: [
      'Contesta preguntas frecuentes',
      'Agenda citas',
      'Ayuda a facturar',
      'Recomienda otros productos',
      'Se conecta con tus anuncios de Meta',
    ],
  }),
  new Servicio({
    nombre: 'Automatizaciones',
    descripcion: 'Conectamos tus herramientas para que las tareas repetidas se hagan solas.',
  }),
  new Servicio({
    nombre: 'Páginas web',
    descripcion: 'Un sitio claro, listo para celular y con botón directo a tu WhatsApp.',
  }),
  new Servicio({
    nombre: 'Cámaras de videovigilancia',
    descripcion: 'Las instalamos para que veas tu local desde el celular.',
  }),
  new Servicio({
    nombre: 'Computadoras y respaldos',
    descripcion: 'Mantenimiento, más RAM, cambio a SSD y tu información a salvo.',
  }),
]);
