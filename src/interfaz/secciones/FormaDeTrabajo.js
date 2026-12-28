const ETAPAS = [
  ['Platicamos', 'Nos cuentas cómo atiendes hoy y qué te quita más tiempo.'],
  ['Te cotizamos', 'Recibes el costo por servicio y el tiempo aproximado.'],
  ['Pruebas una primera versión', 'Le escribes tú mismo y nos dices qué cambiar.'],
  ['Lo encendemos y lo mejoramos', 'Ajustamos con lo que preguntan tus clientes reales.'],
];

export function FormaDeTrabajo() {
  return (
    <section className="franja">
      <div className="ancho dos arriba">
        <div>
          <h2>Empezamos chico y lo ves funcionar pronto</h2>
          <p className="grande">Pagas un anticipo para arrancar y el resto cuando tu proyecto está terminado.</p>
        </div>
        <ol className="etapas">
          {ETAPAS.map(([titulo, texto]) => (
            <li key={titulo}>
              <h3>{titulo}</h3>
              <p>{texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
