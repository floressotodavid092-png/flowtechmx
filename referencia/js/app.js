// Pon aquí tu número con lada, por ejemplo '5215512345678'. Vacío: los botones no abren WhatsApp.
const WHATSAPP = '';
if (WHATSAPP) document.querySelectorAll('[data-whatsapp]').forEach((a) => { a.href = 'https://wa.me/' + WHATSAPP; });

const $ = (id) => document.getElementById(id);
const raiz = document.documentElement;
const calma = matchMedia('(prefers-reduced-motion: reduce)');

// Modo claro y oscuro
const sistema = matchMedia('(prefers-color-scheme: dark)');
const esOscuro = () => raiz.dataset.theme ? raiz.dataset.theme === 'dark' : sistema.matches;
const pintarTema = () => raiz.classList.toggle('oscuro', esOscuro());
$('tema').addEventListener('click', () => {
  raiz.dataset.theme = esOscuro() ? 'light' : 'dark';
  try { localStorage.setItem('tema', raiz.dataset.theme); } catch (e) {}
});
new MutationObserver(pintarTema).observe(raiz, { attributes: true, attributeFilter: ['data-theme'] });
sistema.addEventListener('change', pintarTema);
pintarTema();

// Animaciones Lottie: solo se mueven cuando están a la vista
document.querySelectorAll('[data-lottie]').forEach((caja) => {
  const anim = lottie.loadAnimation({ container: caja, renderer: 'svg', loop: true, autoplay: false, animationData: ANIMACIONES[caja.dataset.lottie] });
  let visible = false;
  const mover = () => {
    if (calma.matches) anim.goToAndStop(Math.floor(anim.totalFrames * 0.85), true);
    else if (visible) anim.play(); else anim.pause();
  };
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !visible && !calma.matches) anim.goToAndStop(0, true);
    visible = e.isIntersecting; mover();
  }, { threshold: 0.25 }).observe(caja);
  calma.addEventListener('change', mover);
});

// Recorrido de tres pantallas
const pistas = $('pistas'), pasos = [...pistas.children];
let paso = 0;
$('puntos').innerHTML = pasos.map((_, i) => `<button type="button" aria-label="Paso ${i + 1}"><i></i></button>`).join('');
const puntos = [...$('puntos').children];
const marcar = () => {
  puntos.forEach((p, i) => p.setAttribute('aria-current', i === paso));
  $('siguiente').textContent = paso === 2 ? 'Pruébalo' : 'Siguiente';
  $('saltar').style.visibility = paso === 2 ? 'hidden' : 'visible';
};
const ir = (i) => pistas.scrollTo({ left: i * pistas.clientWidth, behavior: calma.matches ? 'auto' : 'smooth' });
const aPrueba = () => $('prueba').scrollIntoView();
pistas.addEventListener('scroll', () => { paso = Math.round(pistas.scrollLeft / pistas.clientWidth); marcar(); });
puntos.forEach((p, i) => p.addEventListener('click', () => ir(i)));
$('siguiente').addEventListener('click', () => paso === 2 ? aPrueba() : ir(paso + 1));
$('saltar').addEventListener('click', aPrueba);
marcar();

// Chat de demostración
const DEMOS = {
  Dentista: ['Consultorio dental', [
    ['¿Cuánto cuesta?', '¿Cuánto cuesta una limpieza?', 'La limpieza cuesta $600 e incluye revisión. ¿Quieres que te busque un horario?'],
    ['¿Abren sábado?', '¿Abren los sábados?', 'Sí, los sábados de 9 a 2. Entre semana abrimos de 10 a 7.'],
    ['Agendar cita', 'Quiero una cita el sábado', 'Listo, te agendé el sábado a las 11:00. Te mando un recordatorio un día antes.']]],
  Veterinaria: ['Clínica veterinaria', [
    ['¿Cuánto cuesta?', '¿Cuánto cuesta la consulta?', 'La consulta cuesta $350. ¿Es para perro, gato u otra mascota?'],
    ['¿Tienen vacunas?', '¿Ponen vacunas para cachorro?', 'Sí. En la primera visita revisamos su cartilla y te decimos cuáles le tocan.'],
    ['Agendar cita', '¿Me agendas mañana en la tarde?', 'Claro, te aparté mañana a las 5:00. ¿Cómo se llama tu mascota?']]],
  Gimnasio: ['Gimnasio', [
    ['¿Cuánto cuesta?', '¿Cuánto cuesta la mensualidad?', 'La mensualidad es de $450 e incluye pesas y clases. ¿Quieres venir a conocer?'],
    ['¿Qué horario tienen?', '¿A qué hora abren?', 'De lunes a viernes de 6 de la mañana a 10 de la noche, y sábados de 8 a 3.'],
    ['Agendar visita', 'Quiero ir a conocer hoy', 'Perfecto, te espero hoy a las 7:00. Trae ropa cómoda y una toalla.']]]
};
// El robot del chat mueve la boca mientras escribe
const avatar = lottie.loadAnimation({ container: $('avatar'), renderer: 'svg', loop: true, autoplay: false, animationData: JSON.parse(JSON.stringify(ANIMACIONES.habla)) });
const hablar = (si) => si && !calma.matches ? avatar.play() : avatar.goToAndStop(0, true);
let espera;
const decir = (texto, clase) => {
  const p = document.createElement('p');
  p.textContent = texto; if (clase) p.className = clase;
  $('mensajes').append(p); $('mensajes').scrollTop = 1e6;
  return p;
};
const abrir = (nombre) => {
  clearTimeout(espera); espera = 0; hablar(false);
  const [cuenta, qa] = DEMOS[nombre];
  $('cuenta').textContent = cuenta; $('mensajes').replaceChildren();
  decir('Hola, ¿en qué te ayudo?');
  $('preguntas').innerHTML = qa.map((q) => `<button type="button">${q[0]}</button>`).join('');
  [...$('preguntas').children].forEach((b, i) => b.addEventListener('click', () => {
    if (espera) return;
    decir(qa[i][1], 'yo');
    const p = decir('Escribiendo…');
    hablar(true);
    espera = setTimeout(() => { p.textContent = qa[i][2]; $('mensajes').scrollTop = 1e6; espera = 0; hablar(false); }, 1200);
  }));
  [...$('negocios').children].forEach((b) => b.setAttribute('aria-pressed', b.textContent === nombre));
};
$('negocios').innerHTML = Object.keys(DEMOS).map((n) => `<button type="button">${n}</button>`).join('');
[...$('negocios').children].forEach((b) => b.addEventListener('click', () => abrir(b.textContent)));
abrir('Dentista');
decir('¿Cuánto cuesta una limpieza?', 'yo');
decir(DEMOS.Dentista[1][0][2]);
