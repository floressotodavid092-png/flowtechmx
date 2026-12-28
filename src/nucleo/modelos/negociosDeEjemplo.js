import { Negocio } from './Negocio.js';

const crear = (nombre, cuenta, preguntas) => new Negocio({
  nombre,
  cuenta,
  preguntas: preguntas.map(([etiqueta, pregunta, respuesta]) => ({ etiqueta, pregunta, respuesta })),
});

/** Datos inventados para la demostración. Los precios y horarios son de ejemplo. */
export const negociosDeEjemplo = Object.freeze([
  crear('Dentista', 'Consultorio dental', [
    ['¿Cuánto cuesta?', '¿Cuánto cuesta una limpieza?', 'La limpieza cuesta $600 e incluye revisión. ¿Quieres que te busque un horario?'],
    ['¿Abren sábado?', '¿Abren los sábados?', 'Sí, los sábados de 9 a 2. Entre semana abrimos de 10 a 7.'],
    ['Agendar cita', 'Quiero una cita el sábado', 'Listo, te agendé el sábado a las 11:00. Te mando un recordatorio un día antes.'],
  ]),
  crear('Veterinaria', 'Clínica veterinaria', [
    ['¿Cuánto cuesta?', '¿Cuánto cuesta la consulta?', 'La consulta cuesta $350. ¿Es para perro, gato u otra mascota?'],
    ['¿Tienen vacunas?', '¿Ponen vacunas para cachorro?', 'Sí. En la primera visita revisamos su cartilla y te decimos cuáles le tocan.'],
    ['Agendar cita', '¿Me agendas mañana en la tarde?', 'Claro, te aparté mañana a las 5:00. ¿Cómo se llama tu mascota?'],
  ]),
  crear('Gimnasio', 'Gimnasio', [
    ['¿Cuánto cuesta?', '¿Cuánto cuesta la mensualidad?', 'La mensualidad es de $450 e incluye pesas y clases. ¿Quieres venir a conocer?'],
    ['¿Qué horario tienen?', '¿A qué hora abren?', 'De lunes a viernes de 6 de la mañana a 10 de la noche, y sábados de 8 a 3.'],
    ['Agendar visita', 'Quiero ir a conocer hoy', 'Perfecto, te espero hoy a las 7:00. Trae ropa cómoda y una toalla.'],
  ]),
]);
