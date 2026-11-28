/* =====================================================================
   CONFIGURACIÓN PRINCIPAL (Rellena aquí tu enlace de Google Apps Script)
   ===================================================================== */
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwTKart-qvOgIyFYJpHW0Z3O4VOVT2YYqQiWuET5yaHuygVwYZmPmgglR5eltLQnVRa/exec';

// Fecha exacta de la boda: 26 de Junio de 2027 a las 13:00 (Hora España)
const WEDDING_DATE = new Date('2027-06-26T13:00:00+02:00').getTime();

document.addEventListener('DOMContentLoaded', () => {
  initEnvelopeAndMusic();
  initCountdown();
  initScrollEffects();
  initCalendarDownload();
  initIbanToggle();
  initRsvpForm();
});

/* =====================================================================
   1. ANIMACIÓN DEL SOBRE + MÚSICA DE FONDO
   ===================================================================== */
function initEnvelopeAndMusic() {
  const overlay = document.getElementById('envelope-overlay');
  const envelope = document.getElementById('envelope');
  const bgMusic = document.getElementById('bg-music');
  const musicBtn = document.getElementById('music-toggle');
  const iconOn = musicBtn.querySelector('.music-icon-on');
  const iconOff = musicBtn.querySelector('.music-icon-off');

  let isOpened = false;
  let isPlaying = false;

  function updateMusicIcon() {
    iconOn.hidden = !isPlaying;
    iconOff.hidden = isPlaying;
  }

  function openEnvelope() {
    if (isOpened) return;
    isOpened = true;

    // 1) Arrancamos la música justo dentro del gesto del usuario (clave para iOS/Safari)
    bgMusic.volume = 0.45;
    bgMusic.play()
      .then(() => {
        isPlaying = true;
        updateMusicIcon();
      })
      .catch(() => {
        // Si no existe musica.mp3 todavía o el navegador bloquea el audio
        isPlaying = false;
        updateMusicIcon();
      });

    // 2) Ejecutamos la animación de apertura del sobre y salida de la tarjeta
    envelope.classList.add('open');

    // 3) Tras ver salir la tarjeta, ocultamos el sobre suavemente
    setTimeout(() => {
      overlay.classList.add('fade-out');
      document.body.classList.remove('locked');
    }, 1450);

    setTimeout(() => {
      overlay.style.display = 'none';
    }, 2350);
  }

  overlay.addEventListener('click', openEnvelope);
  overlay.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openEnvelope();
    }
  });

  // Botón flotante para silenciar / activar la música
  musicBtn.addEventListener('click', () => {
    if (bgMusic.paused) {
      bgMusic.play().then(() => {
        isPlaying = true;
        updateMusicIcon();
      }).catch(() => {});
    } else {
      bgMusic.pause();
      isPlaying = false;
      updateMusicIcon();
    }
  });
}

/* =====================================================================
   2. CONTADOR REGRESIVO EN TIEMPO REAL
   ===================================================================== */
function initCountdown() {
  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');

  function update() {
    const now = Date.now();
    const diff = WEDDING_DATE - now;

    if (diff <= 0) {
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minutesEl.textContent = '00';
      secondsEl.textContent = '00';
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    daysEl.textContent = String(days).padStart(2, '0');
    hoursEl.textContent = String(hours).padStart(2, '0');
    minutesEl.textContent = String(minutes).padStart(2, '0');
    secondsEl.textContent = String(seconds).padStart(2, '0');
  }

  update();
  setInterval(update, 1000);
}

/* =====================================================================
   3. NAVBAR AL HACER SCROLL + APARICIÓN DE SECCIONES
   ===================================================================== */
function initScrollEffects() {
  const navbar = document.getElementById('navbar');
  const floatingRsvp = document.getElementById('floating-rsvp');
  const rsvpSection = document.getElementById('rsvp');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 280) {
      navbar.classList.add('visible');
    } else {
      navbar.classList.remove('visible');
    }

    // Ocultar botón flotante de RSVP cuando ya estás viendo el formulario
    const rect = rsvpSection.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      floatingRsvp.style.opacity = '0';
      floatingRsvp.style.pointerEvents = 'none';
    } else {
      floatingRsvp.style.opacity = '1';
      floatingRsvp.style.pointerEvents = 'auto';
    }
  });

  // Animación reveal con IntersectionObserver
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });

  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
}

/* =====================================================================
   4. EXTRA: BOTÓN "AÑADIR AL CALENDARIO" (.ICS)
   ===================================================================== */
function initCalendarDownload() {
  const btn = document.getElementById('add-calendar-btn');
  if (!btn) return;

  btn.addEventListener('click', () => {
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Boda Nuria e Ivan//ES',
      'BEGIN:VEVENT',
      'DTSTART:20270626T110000Z',
      'DTEND:20270627T003000Z',
      'SUMMARY:Boda de Nuria e Iván',
      'DESCRIPTION:Ceremonia en La Ermita de Sotillo de la Adrada (13:00) y banquete en Restaurante La Cabaña (La Adrada).',
      'LOCATION:Ermita de Sotillo de la Adrada, Ávila',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Boda-Nuria-e-Ivan.ics';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  });
}

/* =====================================================================
   5. EXTRA: MOSTRAR Y COPIAR IBAN
   ===================================================================== */
function initIbanToggle() {
  const toggleBtn = document.getElementById('toggle-iban-btn');
  const ibanBox = document.getElementById('iban-box');
  const copyBtn = document.getElementById('copy-iban-btn');
  const ibanText = document.getElementById('iban-text');

  if (!toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    ibanBox.hidden = !ibanBox.hidden;
    toggleBtn.textContent = ibanBox.hidden ? 'Ver número de cuenta' : 'Ocultar número de cuenta';
  });

  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(ibanText.textContent.trim()).then(() => {
      copyBtn.textContent = '¡Copiado!';
      setTimeout(() => { copyBtn.textContent = 'Copiar'; }, 2000);
    });
  });
}

/* =====================================================================
   6. FORMULARIO RSVP + ENVÍO A GOOGLE SHEETS
   ===================================================================== */
function initRsvpForm() {
  const form = document.getElementById('rsvp-form');
  const attendanceRadios = document.querySelectorAll('input[name="asistencia"]');
  const detailsBox = document.getElementById('attendance-details');
  const numAcompanantes = document.getElementById('num_acompanantes');
  const acompanantesGroup = document.getElementById('acompanantes-names-group');
  const submitBtn = document.getElementById('submit-btn');
  const errorBox = document.getElementById('form-error');

  const responseBox = document.getElementById('rsvp-response');
  const responseIcon = document.getElementById('response-icon');
  const responseTitle = document.getElementById('response-title');
  const responseMessage = document.getElementById('response-message');

  // Mostrar/ocultar detalles según si viene o no
  attendanceRadios.forEach((radio) => {
    radio.addEventListener('change', (e) => {
      detailsBox.hidden = e.target.value !== 'Sí';
    });
  });

  // Mostrar campo de nombres de acompañantes solo si selecciona 1 o más
  numAcompanantes.addEventListener('change', (e) => {
    acompanantesGroup.hidden = e.target.value === '0';
  });

  // Envío del formulario
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorBox.hidden = true;

    const asistencia = form.querySelector('input[name="asistencia"]:checked')?.value || '';
    const dietasSeleccionadas = Array.from(form.querySelectorAll('input[name="dietas"]:checked'))
      .map((cb) => cb.value)
      .join(', ');

    const payload = {
      nombre: form.nombre.value.trim(),
      telefono: form.telefono.value.trim(),
      email: form.email.value.trim(),
      asistencia: asistencia,
      num_acompanantes: asistencia === 'Sí' ? form.num_acompanantes.value : '0',
      datos_acompanantes: asistencia === 'Sí' ? form.datos_acompanantes.value.trim() : '',
      autobus: asistencia === 'Sí' ? form.autobus.value : 'No aplica',
      dietas: asistencia === 'Sí' ? dietasSeleccionadas : '',
      otras_alergias: asistencia === 'Sí' ? form.otras_alergias.value.trim() : '',
      cancion: asistencia === 'Sí' ? form.cancion.value.trim() : '',
      mensaje: form.mensaje.value.trim()
    };

    submitBtn.disabled = true;
    submitBtn.textContent = 'Enviando...';

    try {
      // Si aún estás probando en local sin haber puesto la URL del script, simulamos el envío
      if (GOOGLE_SCRIPT_URL === 'PEGA_AQUI_TU_URL_DE_GOOGLE_APPS_SCRIPT') {
        await new Promise((res) => setTimeout(res, 700));
      } else {
        const res = await fetch(GOOGLE_SCRIPT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error('Error en el servidor');
      }

      // Mostrar mensaje personalizado según si viene o no
      form.hidden = true;
      responseBox.hidden = false;

      if (asistencia === 'Sí') {
        responseIcon.textContent = '🥂';
        responseTitle.textContent = `¡Qué alegría, ${payload.nombre.split(' ')[0]}!`;
        responseMessage.textContent = 'Hemos recibido tu confirmación. ¡Te esperamos con muchísima ilusión en nuestro gran día el 26 de junio de 2027!';
      } else {
        responseIcon.textContent = '💛';
        responseTitle.textContent = 'Gracias por avisarnos';
        responseMessage.textContent = `Sentimos mucho que no puedas acompañarnos, ${payload.nombre.split(' ')[0]}, pero te agradecemos de corazón que nos hayas respondido. ¡Te tendremos muy presente y brindaremos por ti!`;
      }
    } catch (err) {
      errorBox.textContent = 'Ha habido un problema al enviar tus datos. Por favor, inténtalo de nuevo o avísanos por WhatsApp.';
      errorBox.hidden = false;
      submitBtn.disabled = false;
      submitBtn.textContent = 'Enviar confirmación';
    }
  });
}