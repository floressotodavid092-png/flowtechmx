const DUDAS = [
  ['¿Es un chatbot de menú con opciones?', 'No. Tu cliente escribe como le escribiría a una persona y el agente entiende lo que necesita.'],
  ['¿Qué pasa si no sabe la respuesta?', 'Lo configuramos para que te pase la conversación y contestes tú.'],
  ['¿Cuánto cuesta?', 'Depende de lo que quieras automatizar. Primero platicamos y luego te mandamos la cotización.'],
  ['¿En qué zona dan servicio?', 'Los agentes y las páginas web los hacemos a distancia. Instalaciones y soporte, en Ecatepec y Gustavo A. Madero.'],
];

export function Dudas() {
  return (
    <section className="ancho dos arriba" id="dudas">
      <h2>Dudas comunes</h2>
      <div>
        {DUDAS.map(([pregunta, respuesta], i) => (
          <details key={pregunta} open={i === 0}>
            <summary>{pregunta}</summary>
            <p>{respuesta}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
