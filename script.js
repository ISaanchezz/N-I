/* =====================================================================
   CONFIGURACIÓN PRINCIPAL (Pega tu URL de Google Apps Script aquí)
   ===================================================================== */
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwTKart-qvOgIyFYJpHW0Z3O4VOVT2YYqQiWuET5yaHuygVwYZmPmgglR5eltLQnVRa/exec';

const WEDDING_DATE = new Date('2027-06-26T13:00:00+02:00').getTime();
const STORAGE_KEY = 'rsvp_nuria_ivan_2027';

document.addEventListener('DOMContentLoaded', () => {
  initPersonalization();
  initEnvelopeAndMusic();
  initMobileMenu();
  initLightbox();
  initCountdown();
  initScrollEffects();
  initCalendarDownload();
  initRsvpForm();
});

/* =====================================================================
   1. ANIMACIÓN DEL SOBRE + FADE-IN PROGRESIVO DE MÚSICA
   ===================================================================== */
function fadeInAudio(audio, targetVolume = 0.45, duration = 2600) {
  audio.volume = 0;
  const steps = 32;
  const stepTime = duration / steps;
  const stepVol = targetVolume / steps;
  let count = 0;

  const timer = setInterval(() => {
    count++;
    if (audio.paused || count >= steps) {
      audio.volume = targetVolume;
      clearInterval(timer);
    } else {
      audio.volume = Math.min(targetVolume, stepVol * count);
    }
  }, stepTime);
}

function initEnvelopeAndMusic() {
  const overlay = document.getElementById('envelope-overlay');
  const envelope = document.getElementById('envelope');
  const bgMusic = document.getElementById('bg-music');
  const musicBtn = document.getElementById('music-toggle');
  const iconOn = musicBtn.querySelector('.music-icon-on');
  const iconOff = musicBtn.querySelector('.music-icon-off');

  let isOpened = false;
  let isPlaying = false;

  const skipBtn = document.getElementById('skip-envelope-btn');
  const SEEN_KEY = 'sobre_visto_nuria_ivan';

  if (skipBtn && localStorage.getItem(SEEN_KEY)) {
    skipBtn.hidden = false;
    skipBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      isOpened = true;
      overlay.style.display = 'none';
      document.body.classList.remove('locked');
    });
  }

  function updateMusicIcon() {
    iconOn.hidden = !isPlaying;
    iconOff.hidden = isPlaying;
  }

  function openEnvelope() {
    if (isOpened) return;
    isOpened = true;
    localStorage.setItem(SEEN_KEY, '1');

    bgMusic.volume = 0;
    bgMusic.play()
      .then(() => {
        isPlaying = true;
        updateMusicIcon();
        fadeInAudio(bgMusic, 0.45, 2600);
      })
      .catch(() => {
        isPlaying = false;
        updateMusicIcon();
      });

    envelope.classList.add('open');

    // Fase 2: una vez sale la carta del bolsillo, pasa por delante y se posa encima del sobre
    setTimeout(() => {
      envelope.classList.add('card-front');
    }, 1250);

    // Damos margen para leer la tarjeta en primer plano antes de entrar a la web
    setTimeout(() => {
      overlay.classList.add('fade-out');
      document.body.classList.remove('locked');
    }, 3400);

    setTimeout(() => {
      overlay.style.display = 'none';
    }, 4300);
  }

  overlay.addEventListener('click', openEnvelope);
  overlay.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openEnvelope();
    }
  });

  musicBtn.addEventListener('click', () => {
    if (bgMusic.paused) {
      bgMusic.play().then(() => {
        isPlaying = true;
        updateMusicIcon();
        fadeInAudio(bgMusic, 0.45, 1000);
      }).catch(() => {});
    } else {
      bgMusic.pause();
      isPlaying = false;
      updateMusicIcon();
    }
  });
}

/* =====================================================================
   2. CONTADOR REGRESIVO
   ===================================================================== */
function initCountdown() {
  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');

  function update() {
    const diff = WEDDING_DATE - Date.now();
    if (diff <= 0) {
      daysEl.textContent = hoursEl.textContent = minutesEl.textContent = secondsEl.textContent = '00';
      return;
    }

    daysEl.textContent = String(Math.floor(diff / 86400000)).padStart(2, '0');
    hoursEl.textContent = String(Math.floor((diff / 3600000) % 24)).padStart(2, '0');
    minutesEl.textContent = String(Math.floor((diff / 60000) % 60)).padStart(2, '0');
    secondsEl.textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, '0');
  }

  update();
  setInterval(update, 1000);
}

/* =====================================================================
   3. SCROLL EFFECTS
   ===================================================================== */
function initScrollEffects() {
  const navbar = document.getElementById('navbar');
  const floatingRsvp = document.getElementById('floating-rsvp');
  const rsvpSection = document.getElementById('rsvp');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('visible', window.scrollY > 280);

    const rect = rsvpSection.getBoundingClientRect();
    const inRsvp = rect.top < window.innerHeight && rect.bottom > 0;
    floatingRsvp.style.opacity = inRsvp ? '0' : '1';
    floatingRsvp.style.pointerEvents = inRsvp ? 'none' : 'auto';
  });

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
   4. AÑADIR AL CALENDARIO (.ICS)
   ===================================================================== */
function initCalendarDownload() {
  const btn = document.getElementById('add-calendar-btn');
  if (!btn) return;

  btn.addEventListener('click', () => {
    const ics = [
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

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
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
   5. IBAN DESPLEGABLE + COPIAR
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
   6. CONFETI DORADO Y OLIVA AL CONFIRMAR ASISTENCIA
   ===================================================================== */
function launchConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#C4A265', '#DFC89B', '#F4E4BC', '#5E6F56', '#8FA385', '#FFFFFF'];
  const particles = Array.from({ length: 120 }, () => ({
    x: canvas.width * (0.2 + Math.random() * 0.6),
    y: canvas.height * 0.55,
    vx: (Math.random() - 0.5) * 11,
    vy: -(Math.random() * 11 + 6),
    size: Math.random() * 7 + 4,
    color: colors[Math.floor(Math.random() * colors.length)],
    rotation: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.22,
    gravity: 0.24,
    opacity: 1
  }));

  let frame = 0;
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;

    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.99;
      p.rotation += p.vRot;
      if (frame > 95) p.opacity = Math.max(0, p.opacity - 0.02);

      if (p.opacity > 0 && p.y < canvas.height + 30) {
        alive = true;
        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
        ctx.restore();
      }
    });

    frame++;
    if (alive && frame < 220) {
      requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  requestAnimationFrame(animate);
}

/* =====================================================================
   7. FORMULARIO RSVP: ACOMPAÑANTES DINÁMICOS + LOCALSTORAGE + ENVÍO
   ===================================================================== */
function initRsvpForm() {
  const form = document.getElementById('rsvp-form');
  const alreadySentBox = document.getElementById('rsvp-already-sent');
  const alreadySentSummary = document.getElementById('already-sent-summary');
  const resetRsvpBtn = document.getElementById('reset-rsvp-btn');

  const attendanceRadios = document.querySelectorAll('input[name="asistencia"]');
  const detailsBox = document.getElementById('attendance-details');
  const numAcompanantes = document.getElementById('num_acompanantes');
  const companionsContainer = document.getElementById('companions-container');

  const submitBtn = document.getElementById('submit-btn');
  const errorBox = document.getElementById('form-error');
  const responseBox = document.getElementById('rsvp-response');
  const responseIcon = document.getElementById('response-icon');
  const responseTitle = document.getElementById('response-title');
  const responseMessage = document.getElementById('response-message');

  // Comprobar si ya confirmó anteriormente desde este navegador
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const prev = JSON.parse(saved);
      form.hidden = true;
      alreadySentBox.hidden = false;
      alreadySentSummary.textContent = prev.asistencia === 'Sí'
        ? `¡Hola ${prev.nombre}! Ya tenemos registrada tu asistencia (${prev.total_personas} ${prev.total_personas === 1 ? 'persona' : 'personas'}).`
        : `¡Hola ${prev.nombre}! Ya tenemos registrada tu respuesta de que no podrás asistir.`;
    } catch (_) {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  resetRsvpBtn.addEventListener('click', () => {
    alreadySentBox.hidden = true;
    form.hidden = false;
  });

  // Generar campos individuales para cada acompañante
  function renderCompanions() {
    const count = parseInt(numAcompanantes.value, 10) || 0;
    const isAttending = form.querySelector('input[name="asistencia"]:checked')?.value === 'Sí';

    companionsContainer.innerHTML = '';
    companionsContainer.hidden = count === 0 || !isAttending;

    if (!isAttending || count === 0) return;

    for (let i = 1; i <= count; i++) {
      const card = document.createElement('div');
      card.className = 'companion-card';
      card.innerHTML = `
        <div class="companion-card-title">Acompañante ${i}</div>
        <div class="companion-grid">
          <div>
            <label for="comp-name-${i}">Nombre y apellidos *</label>
            <input type="text" id="comp-name-${i}" class="comp-name" placeholder="Nombre del acompañante ${i}" required />
          </div>
          <div>
            <label for="comp-menu-${i}">Tipo de menú</label>
            <select id="comp-menu-${i}" class="comp-menu">
              <option value="Adulto">Menú Adulto</option>
              <option value="Infantil">Menú Infantil</option>
            </select>
          </div>
        </div>
        <div>
          <label for="comp-diet-${i}">Alergia o dieta especial (opcional)</label>
          <input type="text" id="comp-diet-${i}" class="comp-diet" placeholder="Ej. Celíaco, sin lactosa, vegetariano..." />
        </div>
      `;
      companionsContainer.appendChild(card);
    }
  }

  attendanceRadios.forEach((radio) => {
    radio.addEventListener('change', (e) => {
      const attending = e.target.value === 'Sí';
      detailsBox.hidden = !attending;
      renderCompanions();
    });
  });

  numAcompanantes.addEventListener('change', renderCompanions);

  // Envío del formulario
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorBox.hidden = true;

    const asistencia = form.querySelector('input[name="asistencia"]:checked')?.value || '';
    const dietasTitular = Array.from(form.querySelectorAll('input[name="dietas"]:checked'))
      .map((cb) => cb.value);

    // Recopilar datos estructurados de cada acompañante
    let adultos = asistencia === 'Sí' ? 1 : 0;
    let ninos = 0;
    const listaAcompanantes = [];
    const alergiasAcompanantes = [];

    if (asistencia === 'Sí') {
      companionsContainer.querySelectorAll('.companion-card').forEach((card) => {
        const cName = card.querySelector('.comp-name').value.trim();
        const cMenu = card.querySelector('.comp-menu').value;
        const cDiet = card.querySelector('.comp-diet').value.trim();

        if (cMenu === 'Infantil') ninos++;
        else adultos++;

        const etiqueta = cDiet ? `${cName} (${cMenu} · ${cDiet})` : `${cName} (${cMenu})`;
        listaAcompanantes.push(etiqueta);

        if (cDiet) alergiasAcompanantes.push(`${cName}: ${cDiet}`);
      });
    }

    const totalPersonas = asistencia === 'Sí' ? adultos + ninos : 0;

    // Combinamos dietas del titular + acompañantes para que salga todo limpio en el resumen de cocina
    const dietasCombinadas = [];
    if (dietasTitular.length > 0) dietasCombinadas.push(`Titular: ${dietasTitular.join(', ')}`);
    if (alergiasAcompanantes.length > 0) dietasCombinadas.push(...alergiasAcompanantes);

    const payload = {
      nombre: form.nombre.value.trim(),
      telefono: form.telefono.value.trim(),
      email: form.email.value.trim(),
      asistencia,
      total_personas: totalPersonas,
      num_adultos: adultos,
      num_ninos: ninos,
      datos_acompanantes: listaAcompanantes.join(' | '),
      autobus: asistencia === 'Sí' ? form.autobus.value : 'No aplica',
      dietas: asistencia === 'Sí' ? dietasCombinadas.join(' | ') : '',
      otras_alergias: asistencia === 'Sí' ? form.otras_alergias.value.trim() : '',
      cancion: asistencia === 'Sí' ? form.cancion.value.trim() : '',
      mensaje: form.mensaje.value.trim()
    };

    submitBtn.disabled = true;
    submitBtn.textContent = 'Enviando...';

    try {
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

      // Guardamos en localStorage para recordar que ya respondió
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        nombre: payload.nombre.split(' ')[0],
        asistencia: payload.asistencia,
        total_personas: payload.total_personas
      }));

      form.hidden = true;
      responseBox.hidden = false;

      if (asistencia === 'Sí') {
        launchConfetti();
        responseIcon.textContent = '🥂';
        responseTitle.textContent = `¡Qué alegría, ${payload.nombre.split(' ')[0]}!`;
        responseMessage.textContent = payload.email
          ? 'Hemos recibido tu confirmación y te hemos enviado un resumen a tu correo. ¡Te esperamos en nuestro gran día!'
          : 'Hemos recibido tu confirmación. ¡Te esperamos con muchísima ilusión el 26 de junio de 2027!';
      } else {
        responseIcon.textContent = '💛';
        responseTitle.textContent = 'Gracias por avisarnos';
        responseMessage.textContent = `Sentimos mucho que no puedas acompañarnos, ${payload.nombre.split(' ')[0]}, pero te agradecemos de corazón que nos hayas respondido. ¡Brindaremos por ti!`;
      }
    } catch (err) {
      errorBox.textContent = 'Ha habido un problema al enviar tus datos. Por favor, inténtalo de nuevo o avísanos por WhatsApp.';
      errorBox.hidden = false;
      submitBtn.disabled = false;
      submitBtn.textContent = 'Enviar confirmación';
    }
  });
}

/* =====================================================================
   PERSONALIZACIÓN DE INVITACIÓN MEDIANTE ENLACE (?para=Nombre)
   ===================================================================== */
function initPersonalization() {
  const params = new URLSearchParams(window.location.search);
  const rawName = params.get('para');
  if (!rawName) return;

  // Permite usar "+" o "_" como espacios para que WhatsApp nunca corte el enlace
  const guestName = rawName.replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
  if (!guestName) return;

  // Detecta automáticamente si es plural (parejas, familias, grupos) o si añades &p=2
  const lower = guestName.toLowerCase();
  const isPlural =
    params.get('p') === '2' ||
    /\s(y|e|&)\s/.test(lower) ||
    guestName.includes(',') ||
    /\b(familia|chicos|chicas|padres|tios|tíos|primos|abuelos|amigos|todos)\b/.test(lower);

  const pretitleEl = document.getElementById('envelope-pretitle');
  const cardGuestEl = document.getElementById('card-guest');
  const heroMsgEl = document.getElementById('hero-personal-msg');

  if (pretitleEl) {
    pretitleEl.textContent = isPlural
      ? `${guestName}, tenéis una invitación especial`
      : `${guestName}, tienes una invitación especial`;
  }

  if (cardGuestEl) {
    cardGuestEl.textContent = `Para ${guestName}`;
    cardGuestEl.hidden = false;
  }

  if (heroMsgEl) {
    heroMsgEl.textContent = isPlural
      ? `${guestName}, queremos compartir este gran día con vosotros`
      : `${guestName}, queremos compartir este gran día contigo`;
  }
}

/* =====================================================================
   MENÚ DESPLEGABLE EN MÓVIL
   ===================================================================== */
function initMobileMenu() {
  const toggleBtn = document.getElementById('menu-toggle');
  const navLinks = document.getElementById('nav-links');
  if (!toggleBtn || !navLinks) return;

  function closeMenu() {
    toggleBtn.classList.remove('active');
    navLinks.classList.remove('open');
    toggleBtn.setAttribute('aria-expanded', 'false');
  }

  toggleBtn.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    toggleBtn.classList.toggle('active', isOpen);
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });
}

/* =====================================================================
   GALERÍA AMPLIABLE (LIGHTBOX CON TECLADO Y SWIPE EN MÓVIL)
   ===================================================================== */
function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbCaption = document.getElementById('lightbox-caption');
  const closeBtn = document.getElementById('lightbox-close');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');

  const photos = Array.from(document.querySelectorAll('.story-photo img'));
  if (!lightbox || photos.length === 0) return;

  let currentIndex = 0;
  let touchStartX = 0;

  function showPhoto(index) {
    currentIndex = (index + photos.length) % photos.length;
    const img = photos[currentIndex];
    const card = img.closest('.story-card');
    const year = card?.querySelector('.story-date-badge')?.textContent || '';
    const title = card?.querySelector('h3')?.textContent || img.alt || '';

    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCaption.textContent = year ? `${year} · ${title}` : title;
  }

  function openLightbox(index) {
    showPhoto(index);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  photos.forEach((img, idx) => {
    img.addEventListener('click', () => openLightbox(idx));
  });

  closeBtn.addEventListener('click', closeLightbox);
  prevBtn.addEventListener('click', () => showPhoto(currentIndex - 1));
  nextBtn.addEventListener('click', () => showPhoto(currentIndex + 1));

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showPhoto(currentIndex - 1);
    if (e.key === 'ArrowRight') showPhoto(currentIndex + 1);
  });

  // Deslizar con el dedo en móvil
  lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  lightbox.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(diff) > 45) {
      showPhoto(diff > 0 ? currentIndex - 1 : currentIndex + 1);
    }
  }, { passive: true });
}