export function Servicios({ servicios }) {
  return (
    <section className="ancho" id="servicios">
      <h2>Lo que hacemos por tu negocio</h2>
      <div className="mosaico">
        {servicios.map(({ nombre, descripcion, beneficios }) => (
          <article key={nombre} className={beneficios.length > 0 ? 'principal' : undefined}>
            <h3>{nombre}</h3>
            <p>{descripcion}</p>
            {beneficios.length > 0 && (
              <ul>
                {beneficios.map((beneficio) => <li key={beneficio}>{beneficio}</li>)}
              </ul>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
