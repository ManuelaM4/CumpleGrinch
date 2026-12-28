const $ = (id) => document.getElementById(id);

$("nombre").textContent = REGALO.nombre;
$("texto-carta").textContent = REGALO.carta;

// 8 Stickers de la nena alrededor de la carta "Para ti"
const pantallaCarta = $("carta");
if (pantallaCarta && !pantallaCarta.querySelector(".stickers-carta")) {
  const capa = document.createElement("div");
  capa.className = "stickers-carta";
  capa.innerHTML = `
    <!-- Las 4 que ya tienes en las esquinas -->
    <img src="assets/img/cumplemini.png" class="sticker-c st-izq-arriba" alt="Mini tú">
    <img src="assets/img/cumplemini.png" class="sticker-c st-der-arriba" alt="Mini tú">
    <img src="assets/img/cumplemini.png" class="sticker-c st-izq-abajo" alt="Mini tú">
    <img src="assets/img/cumplemini.png" class="sticker-c st-der-abajo" alt="Mini tú">

    <!-- Las 4 nuevas -->
    <img src="assets/img/cumplemini_2.png" class="sticker-c st-centro-izq" alt="Mini tú">
    <img src="assets/img/cumplemini_2.png" class="sticker-c st-centro-der" alt="Mini tú">
    <img src="assets/img/cumplemini_2.png" class="sticker-c st-arriba-izq-2" alt="Mini tú">
    <img src="assets/img/cumplemini_2.png" class="sticker-c st-arriba-der-2" alt="Mini tú">
  `;
  pantallaCarta.appendChild(capa);
}

// Crea una puerta por cada sección de datos.js
REGALO.secciones.forEach((s) => {
  const puerta = document.createElement("a");
  puerta.className = "puerta";
  puerta.href = "#galeria/" + s.id;
  puerta.innerHTML = `<span class="icono">${s.icono}</span><span>${s.titulo}</span>`;
  $("puertas").appendChild(puerta);
});

function pintarGaleria(id) {
  const s = REGALO.secciones.find((x) => x.id === id);
  if (!s) return (location.hash = "bosque");
  $("titulo-galeria").textContent = `${s.icono} ${s.titulo}`;
  $("texto-galeria").textContent = s.texto;
  $("fotos").innerHTML = "";

  // Una puerta puede tener varias secciones (grupos) o solo una lista de fotos
  const grupos = s.grupos || [{ fotos: s.fotos || [] }];
  grupos.forEach(pintarGrupo);
}

function pintarGrupo(grupo) {
  const bloque = document.createElement("div");
  bloque.className = "grupo";

  if (grupo.subtitulo2) {
    const titulo2 = document.createElement("h4");
    titulo2.textContent = grupo.subtitulo2;
    bloque.appendChild(titulo2);
  }
  if (grupo.subtitulo) {
    const titulo = document.createElement("h3");
    titulo.textContent = grupo.subtitulo;
    bloque.appendChild(titulo);
  }

  const lista = document.createElement("div");
  lista.className = "lista";
  if (!grupo.fotos.length) lista.textContent = "Pronto habrá recuerdos aquí ✨";
  grupo.fotos.forEach((f) => lista.appendChild(crearFoto(f)));
  bloque.appendChild(lista);
  $("fotos").appendChild(bloque);
}

function crearFoto(f) {
  const tarjeta = document.createElement("button");
  tarjeta.className = "polaroid";
  const textoLimpio = f.recuerdo ? f.recuerdo.trim() : "";
  const imagen = document.createElement(f.archivo ? "img" : "div");
  if (f.archivo) {
    imagen.src = f.archivo;
    imagen.alt = textoLimpio;
    imagen.loading = "lazy";
    imagen.decoding = "async";
    tarjeta.onclick = () => {
      $("visor-img").src = f.archivo;
      $("visor-img").alt = textoLimpio;
      $("visor-texto").textContent = textoLimpio;

      $("visor-descargar").onclick = async () => {
        try {
          const respuesta = await fetch(f.archivo);
          const blob = await respuesta.blob();
          const url = URL.createObjectURL(blob);
          const enlace = document.createElement("a");
          enlace.href = url;
          const nombreLimpio = textoLimpio.replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ ]/g, "").trim() || "recuerdo";
          enlace.download = `${nombreLimpio}.jpg`;
          document.body.appendChild(enlace);
          enlace.click();
          enlace.remove();
          URL.revokeObjectURL(url);
        } catch (e) {
          window.open(f.archivo, "_blank");
        }
      };

      $("visor").showModal();
    };
  } else {
    imagen.className = "hueco";
    imagen.textContent = "📷";
  }
  tarjeta.append(imagen);
  if (textoLimpio) {
    const texto = document.createElement("span");
    texto.textContent = textoLimpio;
    tarjeta.appendChild(texto);
  }
  return tarjeta;
}

// Cambia de "página" según el # de la dirección (así la música no se corta)
function navegar() {
  const [pantalla, id, sub] = (location.hash.slice(1) || "portada").split("/");
  const destino = ["portada", "bosque", "galeria", "carta"].includes(pantalla) ? pantalla : "portada";
  document.querySelectorAll(".pantalla").forEach((p) => (p.hidden = p.id !== destino));

  const btnTink = $("btn-tink-secreto");
  btnTink.hidden = true;

  if (destino === "galeria") {
    pintarGaleria(id);
    const seccionActual = REGALO.secciones.find((x) => x.id === id);
    const rinconActual = seccionActual?.rincones?.find((r) => r.id === sub);

    // Prioriza la carta secreta del rincón (ej. Periwinkle en "hermana"), si no usa la de la sección
    const carta = rinconActual?.cartaSecreta || seccionActual?.cartaSecreta;

    if (carta) {
      const imgHada = btnTink.querySelector("img");
      imgHada.src = carta.imagen || "assets/img/tink.png";
      btnTink.hidden = false;
      btnTink.onclick = () => {
        $("titulo-carta-secreta").textContent = carta.titulo;
        $("texto-carta-secreta").textContent = carta.texto;
        $("visor-carta").dataset.tema = carta.tema || rinconActual?.tema || seccionActual?.tema || "tink";
        $("visor-carta").showModal();
      };
    }
  }
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", navegar);
navegar();

// Música general y canción exclusiva de "Con tu hermana"
const musica = $("musica");
const musicaHermana = new Audio("assets/audio/musicaHermana.mp3");
musicaHermana.loop = true;

function actualizarBotonMusica(pista) {
  const btn = $("btn-musica");
  btn.hidden = false;
  btn.textContent = pista.paused ? "🔇" : "🔊";
  btn.title = pista.paused ? "Reproducir música" : "Pausar música";
}

$("btn-entrar").onclick = () => {
  musica.play().then(() => actualizarBotonMusica(musica)).catch(() => {});
  location.hash = "bosque";
};

$("btn-musica").onclick = () => {
  const esHermana = location.hash.includes("/hermana");
  const pista = esHermana ? musicaHermana : musica;
  if (pista.paused) {
    pista.play().then(() => actualizarBotonMusica(pista)).catch(() => {});
  } else {
    pista.pause();
    actualizarBotonMusica(pista);
  }
};

// Carta secreta: abre el sobre y lo reinicia al cerrar
const sobre = $("sobre");
const dialogoCarta = $("visor-carta");
let esperaCarta;

sobre.onclick = () => {
  sobre.classList.add("abriendo");
  esperaCarta = setTimeout(() => dialogoCarta.classList.add("abierta"), 800);
};

dialogoCarta.addEventListener("close", () => {
  clearTimeout(esperaCarta);
  sobre.classList.remove("abriendo");
  dialogoCarta.classList.remove("abierta");
});

/* ===== RINCONES DE MOMENTOS Y AMBIENTES ESPECIALES ===== */
const COPOS = { familia: "🍂", hermana: "❄", amigas: "🌸" };

function pintarRincones() {
  const [pantalla, id, sub] = location.hash.slice(1).split("/");
  const galeria = $("galeria");
  const volver = galeria.querySelector(":scope > .boton");

  // Primero se limpia lo del rincón o ambiente anterior
  delete galeria.dataset.ambiente;
  galeria.style.backgroundImage = "";
  galeria.querySelector(".lluvia")?.remove();
  galeria.querySelector(".banderines")?.remove();
  galeria.querySelector(".pasteles-flotan")?.remove();
  galeria.querySelector(".animalitos-frio")?.remove();
  galeria.querySelector(".animalitos-menu")?.remove();

  // Si salimos de "hermana", pausamos su canción y reanudamos la general
  if (sub !== "hermana" && !musicaHermana.paused) {
    musicaHermana.pause();
    musicaHermana.currentTime = 0;
    if (!$("btn-musica").hidden) {
      musica.play().then(() => actualizarBotonMusica(musica)).catch(() => {});
    }
  }

  volver.href = "#bosque";
  volver.textContent = "← Volver al bosque";

  if (pantalla !== "galeria") return;
  const seccion = REGALO.secciones.find((x) => x.id === id);

  // Ambiente especial Pixie Hollow Bake Off para Celebraciones
  if (id === "cumpleanos") {
    galeria.dataset.ambiente = "bakeoff";
    if (seccion?.fondo) {
      galeria.style.backgroundImage = `linear-gradient(rgba(74, 39, 18, 0.45), rgba(45, 22, 10, 0.72)), url("${seccion.fondo}")`;
    }
    const banderines = document.createElement("div");
    banderines.className = "banderines";
    banderines.innerHTML = Array.from({ length: 14 }, () => `<span></span>`).join("");
    galeria.prepend(banderines);

    // Pasteles y dulces flotando en el fondo
    const pasteles = document.createElement("div");
    pasteles.className = "pasteles-flotan";
    const dulces = ["🧁", "🎂", "🍰", "🥧", "🍩", "🍪", "🍓"];
    for (let i = 0; i < 24; i++) {
      const d = document.createElement("span");
      d.textContent = dulces[i % dulces.length];
      d.style.left = Math.random() * 96 + "%";
      d.style.top = Math.random() * 90 + "%";
      d.style.fontSize = 1.4 + Math.random() * 1.4 + "rem";
      d.style.animationDuration = 4 + Math.random() * 4 + "s";
      d.style.animationDelay = -Math.random() * 6 + "s";
      pasteles.appendChild(d);
    }
    galeria.appendChild(pasteles);
    return;
  }

  // Ambiente especial Aventuras (Salón de Minijuegos Mágicos)
  if (id === "viajes") {
    galeria.dataset.ambiente = "aventuras";
    $("titulo-galeria").textContent = "🧚‍♀️ Taller de Aventuras";
    $("texto-galeria").textContent = "¡Elige un juego mágico y diviértete en Pixie Hollow!";
    $("fotos").innerHTML = "";
    construirSalonJuegos($("fotos"), seccion?.fotos || []);
    return;
  }

  if (!seccion?.rincones) return;

  const rincon = seccion.rincones.find((r) => r.id === sub);
  $("fotos").innerHTML = "";

  // Sin rincón elegido: se muestran las casitas de hongo y los 4 animalitos alrededor
  if (!rincon) {
    const puertas = document.createElement("div");
    puertas.className = "portales";
    galeria.dataset.ambiente = "menu";
    seccion.rincones.forEach((r) => {
      const portal = document.createElement("a");
      portal.className = "portal " + r.id;
      portal.href = `#galeria/${id}/${r.id}`;
      const textoSub = r.texto ? r.texto : "";
      portal.innerHTML = `<span class="icono">${r.icono}</span><span class="casita"><strong>${r.titulo}</strong>${textoSub ? `<small>${textoSub}</small>` : ""}</span>`;
      puertas.appendChild(portal);
    });
    $("fotos").appendChild(puertas);

    // 4 animalitos en imagen alrededor del menú de hongos
    const animalitos = document.createElement("div");
    animalitos.className = "animalitos-menu";
    const bichos = [
      { src: "assets/img/conejito.png", alt: "Conejito", clase: "ani-1" },
      { src: "assets/img/nutria.png", alt: "Nutrias", clase: "ani-2" },
      { src: "assets/img/lucecita.png", alt: "Luciérnaga", clase: "ani-3" },
      { src: "assets/img/gatito.png", alt: "Gruff", clase: "ani-4" }
    ];
    bichos.forEach((b) => {
      const img = document.createElement("img");
      img.className = `animalito-item ${b.clase}`;
      img.src = b.src;
      img.alt = b.alt;
      animalitos.appendChild(img);
    });
    galeria.appendChild(animalitos);
    return;
  }

  // Dentro de un rincón: su ambiente, su texto y sus fotos
  galeria.dataset.ambiente = rincon.id;
  $("titulo-galeria").textContent = `${rincon.icono} ${rincon.titulo}`;
  $("texto-galeria").textContent = rincon.texto || "";
  volver.href = "#galeria/" + id;
  volver.textContent = "← Volver a " + seccion.titulo;

  if (rincon.fondo) {
    galeria.style.backgroundImage = `linear-gradient(rgba(0,0,0,.45), rgba(0,0,0,.6)), url("${rincon.fondo}")`;
  }

  if (rincon.id === "amigas") {
    construirCarruselAmigas($("fotos"), rincon.fotos);
  } else if (rincon.id === "hermana") {
    musica.pause();
    musicaHermana.play()
      .then(() => actualizarBotonMusica(musicaHermana))
      .catch(() => actualizarBotonMusica(musicaHermana));
    construirLibroHermana($("fotos"), rincon.fotos, galeria);
  } else {
    const lista = document.createElement("div");
    lista.className = "album album-" + rincon.id;
    rincon.fotos.forEach((f) => lista.appendChild(crearFoto(f)));
    $("fotos").appendChild(lista);
  }

  // Hojas, nieve o flores cayendo
  const lluvia = document.createElement("div");
  lluvia.className = "lluvia";
  for (let i = 0; i < 80; i++) {
    const copo = document.createElement("span");
    copo.textContent = COPOS[rincon.id] || "✨";
    copo.style.left = Math.random() * 100 + "%";
    copo.style.fontSize = (1 + Math.random() * 1.2) + "rem";
    copo.style.animationDuration = 7 + Math.random() * 8 + "s";
    copo.style.animationDelay = -Math.random() * 15 + "s";
    lluvia.appendChild(copo);
  }
  galeria.appendChild(lluvia);
}
window.addEventListener("hashchange", pintarRincones);
pintarRincones();

/* ===== HADAS VOLANDO EN EL BOSQUE (vuelo libre) ===== */
(() => {
  const bosque = $("bosque");
  const capa = document.createElement("div");
  capa.className = "hadas-vuelo";
  capa.setAttribute("aria-hidden", "true");

  const COLORES = ["#ffe27a", "#f6b8d0", "#a9dcf5", "#9fe3b0", "#ffd0a0", "#ec552f", "#3aa53f", "#df1c66", "#5fb6e2", "#5d20a1"];
  const CANTIDAD = 20;
  const VELOCIDAD = 1.6;
  const AGILIDAD = 0.05;

  const dibujo = `
    <svg viewBox="0 0 60 50">
      <g class="alas">
        <path d="M30,24 C14,2 0,6 4,20 C7,30 22,28 30,26 Z" fill="rgba(255,249,232,.45)" stroke="currentColor" stroke-width="1"/>
        <path d="M30,24 C46,2 60,6 56,20 C53,30 38,28 30,26 Z" fill="rgba(255,249,232,.45)" stroke="currentColor" stroke-width="1"/>
        <path d="M30,28 C18,32 12,44 20,46 C26,47 29,38 30,30 Z" fill="rgba(255,249,232,.35)" stroke="currentColor" stroke-width="1"/>
        <path d="M30,28 C42,32 48,44 40,46 C34,47 31,38 30,30 Z" fill="rgba(255,249,232,.35)" stroke="currentColor" stroke-width="1"/>
      </g>
      <circle cx="30" cy="27" r="6" fill="currentColor"/>
      <circle cx="30" cy="27" r="3" fill="#fff"/>
    </svg>`;

  const ancho = () => bosque.clientWidth;
  const alto = () => bosque.clientHeight;
  const azar = (a, b) => a + Math.random() * (b - a);

  const hadas = Array.from({ length: CANTIDAD }, (_, i) => {
    const el = document.createElement("div");
    el.className = "hada-vuela";
    el.style.color = COLORES[i % COLORES.length];
    el.style.setProperty("--tam", azar(34, 68) + "px");
    el.innerHTML = dibujo;
    capa.appendChild(el);
    return {
      el, x: azar(0, ancho()), y: azar(0, alto()),
      vx: azar(-1, 1), vy: azar(-1, 1),
      tx: azar(0, ancho()), ty: azar(0, alto()),
      tope: azar(0.5, 1) * VELOCIDAD, fase: azar(0, 6.28),
    };
  });
  bosque.prepend(capa);

  const nuevoDestino = (h) => { h.tx = azar(-30, ancho()); h.ty = azar(-20, alto()); };

  bosque.addEventListener("pointermove", (e) => {
    if (Math.random() > 0.04) return;
    const caja = bosque.getBoundingClientRect();
    const h = hadas[Math.floor(Math.random() * hadas.length)];
    h.tx = e.clientX - caja.left + azar(-40, 40);
    h.ty = e.clientY - caja.top + azar(-40, 40);
  });

  function volar(t) {
    if (!bosque.hidden) {
      hadas.forEach((h) => {
        const dx = h.tx - h.x, dy = h.ty - h.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 50) nuevoDestino(h);

        h.vx += (dx / d) * AGILIDAD + Math.sin(t / 400 + h.fase) * 0.025;
        h.vy += (dy / d) * AGILIDAD + Math.cos(t / 330 + h.fase) * 0.025;
        const v = Math.hypot(h.vx, h.vy);
        if (v > h.tope) { h.vx = (h.vx / v) * h.tope; h.vy = (h.vy / v) * h.tope; }

        h.x += h.vx; h.y += h.vy;
        const giro = Math.max(-25, Math.min(25, h.vy * 14));
        const voltear = h.vx < 0 ? -1 : 1;
        h.el.style.transform = `translate3d(${h.x}px, ${h.y}px, 0) rotate(${giro * voltear}deg) scaleX(${voltear})`;
      });
    }
    requestAnimationFrame(volar);
  }
  requestAnimationFrame(volar);
})();

/* ===== SALÓN DE MINIJUEGOS MÁGICOS (PESTAÑAS) ===== */
function construirSalonJuegos(contenedor, fotosElla = []) {
  const salon = document.createElement("div");
  salon.className = "salon-juegos";
  salon.innerHTML = `
    <div class="tabs-juegos">
      <button type="button" class="tab-btn activo" data-juego="pastel">🎂 Pastel de 18</button>
      <button type="button" class="tab-btn" data-juego="test">✨ ¿Qué hada eres?</button>
      <button type="button" class="tab-btn" data-juego="atrapa">🦋 Atrapa la magia</button>
      <button type="button" class="tab-btn" data-juego="galeria-ella">📸 Solo tú</button>
    </div>
    <div id="zona-juego"></div>
  `;
  contenedor.appendChild(salon);

  const zona = salon.querySelector("#zona-juego");
  const btns = salon.querySelectorAll(".tab-btn");

  function abrirJuego(tipo) {
    zona.innerHTML = "";
    btns.forEach((b) => b.classList.toggle("activo", b.dataset.juego === tipo));
    if (tipo === "pastel") construirJuegoPastel(zona);
    if (tipo === "test") construirTestHada(zona);
    if (tipo === "atrapa") construirJuegoAtrapa(zona);
    if (tipo === "galeria-ella") construirGaleriaElla(zona, fotosElla);
  }

  btns.forEach((b) => (b.onclick = () => abrirJuego(b.dataset.juego)));
  abrirJuego("pastel");
}

/* ===== APARTADO 4: GALERÍA "SOLO TÚ" (AMBIENTE MÁGICO + SUBIR FOTO) ===== */
function construirGaleriaElla(contenedor, fotos) {
  const wrap = document.createElement("div");
  wrap.className = "galeria-ella-card";

  wrap.innerHTML = `
    <p class="ella-subtitulo">✨ Pequeños instantes donde brillas sin darte cuenta ✨</p>
    <div class="ella-mural" id="ella-mural"></div>
  `;
  contenedor.appendChild(wrap);

  const mural = wrap.querySelector("#ella-mural");
  const adornos = ["✨", "🦋", "🌸", "💫", "⭐"];

  const agregarTarjeta = (f, i) => {
    const textoLimpio = f.recuerdo ? f.recuerdo.trim() : "";
    const card = document.createElement("button");
    card.type = "button";
    card.className = `ella-foto-item ${i % 2 === 0 ? "flota-a" : "flota-b"}`;
    card.style.animationDelay = `${-(i * 0.7)}s`;

    card.innerHTML = `
      <span class="ella-brillo">${adornos[i % adornos.length]}</span>
      ${f.archivo
        ? `<img src="${f.archivo}" alt="${textoLimpio}" loading="lazy" decoding="async">`
        : `<div class="hueco">📷</div>`}
      ${textoLimpio ? `<p class="ella-nota">${textoLimpio}</p>` : ""}
    `;

    if (f.archivo) {
      card.onclick = () => {
        $("visor-img").src = f.archivo;
        $("visor-img").alt = textoLimpio;
        $("visor-texto").textContent = textoLimpio;
        $("visor").showModal();
      };
    }

    mural.appendChild(card);
  };

  // Pintar fotos de datos.js
  if (fotos && fotos.length) {
    fotos.forEach((f, i) => agregarTarjeta(f, i));
  }

  // Cargar fotos guardadas en este navegador
  const KEY_FOTOS = "fotos_extra_solo_tu";
  const fotosGuardadas = JSON.parse(localStorage.getItem(KEY_FOTOS) || "[]");
  fotosGuardadas.forEach((f, i) => agregarTarjeta(f, (fotos ? fotos.length : 0) + i));

  // Si no hay ninguna foto ni en datos.js ni guardada
  if ((!fotos || !fotos.length) && !fotosGuardadas.length) {
    const aviso = document.createElement("p");
    aviso.className = "ella-vacio";
    aviso.innerHTML = `Pronto habrá fotos mágicas de ella aquí ✨<br>
      <small>Agrega sus fotos en <code>datos.js</code> o usa el botón de abajo.</small>`;
    mural.appendChild(aviso);
  }

  // Botón pequeño para subir una foto nueva
  const barraSubir = document.createElement("div");
  barraSubir.className = "subir-foto-wrap";
  barraSubir.innerHTML = `
    <label class="btn-subir-mini">
      ➕ Subir foto
      <input type="file" accept="image/*" hidden>
    </label>
  `;
  wrap.appendChild(barraSubir);

  barraSubir.querySelector("input").onchange = (e) => {
    const archivo = e.target.files[0];
    if (!archivo) return;

    const lector = new FileReader();
    lector.onload = () => {
      const recuerdo = prompt("Escribe una frase corta para este recuerdo (opcional):") || "";
      const nuevaFoto = { archivo: lector.result, recuerdo };

      mural.querySelector(".ella-vacio")?.remove();
      fotosGuardadas.push(nuevaFoto);
      try {
        localStorage.setItem(KEY_FOTOS, JSON.stringify(fotosGuardadas));
      } catch {
        alert("La foto se agregó, pero es muy pesada para guardarse al recargar.");
      }
      agregarTarjeta(nuevaFoto, (fotos ? fotos.length : 0) + fotosGuardadas.length);
    };
    lector.readAsDataURL(archivo);
    e.target.value = "";
  };
}

/* ===== MINIJUEGO MEJORADO: ARMA TU PASTEL MÁGICO DE 18 AÑOS ===== */
function construirJuegoPastel(contenedor) {
  const estado = {
    pisos: 3,
    colores: ["#f6b8d0", "#d5b8f6", "#9fe3b0"],
    pisoActivo: 0,
    glaseado: "#fffdf7",
    adorno: "🌸",
    mensaje: "¡Felices 18, Cami!",
    encendida: true
  };

  const PALETA = [
    { nombre: "Rosa", color: "#f6b8d0" },
    { nombre: "Lavanda", color: "#d5b8f6" },
    { nombre: "Celeste", color: "#a9dcf5" },
    { nombre: "Menta", color: "#9fe3b0" },
    { nombre: "Dorado", color: "#ffe27a" },
    { nombre: "Durazno", color: "#f8c4a0" },
    { nombre: "Crema", color: "#fff1d0" },
    { nombre: "Chocolate", color: "#7a4f2e" }
  ];

  const GLASEADOS = [
    { nombre: "Vainilla", color: "#fffdf7" },
    { nombre: "Fresa", color: "#ffb8c9" },
    { nombre: "Chocolate", color: "#5c341d" },
    { nombre: "Oro mágico", color: "#ffe27a" },
    { nombre: "Cielo", color: "#bfe6ff" }
  ];

  const ADORNOS = ["🌸", "🍓", "🦋", "✨", "💖", "🍒", "👑", "🎀"];

  const juego = document.createElement("div");
  juego.className = "juego-pastel";
  juego.innerHTML = `
    <div class="pastel-escena">
      <div class="confeti-capa" id="confeti-capa"></div>
      <div class="pastel-vista" id="pastel-vista"></div>
      <p class="pastel-mensaje-vista" id="pastel-mensaje-vista"></p>
      <div class="pastel-acciones">
        <button type="button" class="boton" id="btn-soplar">🎂 ¡Soplar la velita del 18!</button>
        <button type="button" class="boton btn-sorpresa" id="btn-sorpresa">🎲 Sorpréndeme</button>
      </div>
    </div>

    <div class="pastel-controles">
      <div class="ctrl-grupo">
        <label>1. ¿Cuántos pisos?</label>
        <div class="ctrl-botones" id="ctrl-pisos">
          <button type="button" data-p="1">1 piso</button>
          <button type="button" data-p="2">2 pisos</button>
          <button type="button" data-p="3" class="activo">3 pisos</button>
        </div>
      </div>

      <div class="ctrl-grupo">
        <label>2. Elige qué piso pintar y su color</label>
        <div class="ctrl-botones" id="ctrl-piso-sel"></div>
        <div class="ctrl-colores" id="ctrl-colores"></div>
      </div>

      <div class="ctrl-grupo">
        <label>3. Color del betún / drip</label>
        <div class="ctrl-colores" id="ctrl-glaseados"></div>
      </div>

      <div class="ctrl-grupo">
        <label>4. Adorno mágico</label>
        <div class="ctrl-botones" id="ctrl-adornos"></div>
      </div>

      <div class="ctrl-grupo">
        <label>5. Mensaje en tu pastel</label>
        <input type="text" id="ctrl-mensaje" maxlength="32" value="${estado.mensaje}" placeholder="Escribe tu mensaje...">
      </div>
    </div>
  `;
  contenedor.appendChild(juego);

  const vista = juego.querySelector("#pastel-vista");
  const msgVista = juego.querySelector("#pastel-mensaje-vista");
  const btnSoplar = juego.querySelector("#btn-soplar");
  const contPisoSel = juego.querySelector("#ctrl-piso-sel");
  const confetiCapa = juego.querySelector("#confeti-capa");

  function lanzarConfeti() {
    confetiCapa.innerHTML = "";
    const piezas = ["✨", "🎉", "⭐", "💖", "🦋", "🌸"];
    for (let i = 0; i < 28; i++) {
      const c = document.createElement("span");
      c.className = "confeti-pieza";
      c.textContent = piezas[i % piezas.length];
      c.style.left = Math.random() * 96 + "%";
      c.style.animationDuration = 1.4 + Math.random() * 1.4 + "s";
      c.style.animationDelay = Math.random() * 0.4 + "s";
      confetiCapa.appendChild(c);
    }
    setTimeout(() => (confetiCapa.innerHTML = ""), 3200);
  }

  function renderSelectoresPiso() {
    contPisoSel.innerHTML = "";
    const nombres = ["Piso arriba", "Piso medio", "Piso abajo"];
    for (let i = 0; i < estado.pisos; i++) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = estado.pisos === 1 ? "Único piso" : nombres[i];
      if (i === estado.pisoActivo) b.classList.add("activo");
      b.onclick = () => {
        estado.pisoActivo = i;
        renderSelectoresPiso();
      };
      contPisoSel.appendChild(b);
    }
  }

  function renderPastel() {
    vista.innerHTML = `
      <div class="velita-18">
        <span class="llama ${estado.encendida ? "" : "apagada"}">🔥</span>
        <span class="num-18">18</span>
      </div>
    `;

    for (let i = 0; i < estado.pisos; i++) {
      const piso = document.createElement("div");
      piso.className = "pastel-piso";
      const ancho = 132 + i * 54;
      piso.style.width = ancho + "px";
      piso.style.background = estado.colores[i];
      piso.innerHTML = `
        <div class="drip-capa" style="background: ${estado.glaseado};"></div>
        <div class="adornos-fila">${estado.adorno.repeat(i + 3)}</div>
      `;
      vista.appendChild(piso);
    }

    const pedestal = document.createElement("div");
    pedestal.className = "pastel-pedestal";
    pedestal.innerHTML = `<div class="pastel-plato"></div><div class="pastel-pie"></div>`;
    vista.appendChild(pedestal);

    msgVista.textContent = estado.mensaje;
    btnSoplar.textContent = estado.encendida ? "🎂 ¡Soplar la velita del 18!" : "✨ Encender velita de nuevo";
  }

  juego.querySelectorAll("#ctrl-pisos button").forEach((b) => {
    b.onclick = () => {
      estado.pisos = Number(b.dataset.p);
      if (estado.pisoActivo >= estado.pisos) estado.pisoActivo = 0;
      juego.querySelectorAll("#ctrl-pisos button").forEach((x) => x.classList.remove("activo"));
      b.classList.add("activo");
      renderSelectoresPiso();
      renderPastel();
    };
  });

  const contColores = juego.querySelector("#ctrl-colores");
  PALETA.forEach((p) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "color-chip";
    btn.title = p.nombre;
    btn.style.background = p.color;
    btn.onclick = () => {
      estado.colores[estado.pisoActivo] = p.color;
      renderPastel();
    };
    contColores.appendChild(btn);
  });

  const contGlaseados = juego.querySelector("#ctrl-glaseados");
  GLASEADOS.forEach((g) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "color-chip";
    btn.title = g.nombre;
    btn.style.background = g.color;
    btn.onclick = () => {
      estado.glaseado = g.color;
      renderPastel();
    };
    contGlaseados.appendChild(btn);
  });

  const contAdornos = juego.querySelector("#ctrl-adornos");
  ADORNOS.forEach((a) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = a;
    if (a === estado.adorno) btn.classList.add("activo");
    btn.onclick = () => {
      estado.adorno = a;
      contAdornos.querySelectorAll("button").forEach((x) => x.classList.remove("activo"));
      btn.classList.add("activo");
      renderPastel();
    };
    contAdornos.appendChild(btn);
  });

  juego.querySelector("#ctrl-mensaje").oninput = (e) => {
    estado.mensaje = e.target.value;
    msgVista.textContent = estado.mensaje;
  };

  btnSoplar.onclick = () => {
    estado.encendida = !estado.encendida;
    if (!estado.encendida) {
      msgVista.textContent = "✨ ¡Deseo pedido! Que tus 18 sean mágicos ✨";
      lanzarConfeti();
    }
    renderPastel();
  };

  juego.querySelector("#btn-sorpresa").onclick = () => {
    const azar = (arr) => arr[Math.floor(Math.random() * arr.length)];
    estado.colores = [azar(PALETA).color, azar(PALETA).color, azar(PALETA).color];
    estado.glaseado = azar(GLASEADOS).color;
    estado.adorno = azar(ADORNOS);
    renderPastel();
    lanzarConfeti();
  };

  renderSelectoresPiso();
  renderPastel();
}

/* ===== JUEGO 2: ¿QUÉ HADA DE PIXIE HOLLOW ERES? ===== */
function construirTestHada(contenedor) {
  const preguntas = [
    {
      texto: "1. ¿Cuál es tu plan perfecto de domingo?",
      opciones: [
        { label: "Crear, remendar y arreglar algo con mis manos", hada: "tink" },
        { label: "Abrigarme y ver películas o tomar algo rico", hada: "periwinkle" },
        { label: "Consentirme, arreglarme y disfrutar cosas bonitas", hada: "rosetta" },
        { label: "Salir a pasear y jugar con animalitos", hada: "fawn" }
      ]
    },
    {
      texto: "2. ¿Qué estación del año va más contigo?",
      opciones: [
        { label: "Verano brillante, calor y lleno de energía", hada: "tink" },
        { label: "Invierno con frío rico y estrellas", hada: "periwinkle" },
        { label: "Primavera llena de flores", hada: "rosetta" },
        { label: "Otoño cálido y dorado", hada: "fawn" }
      ]
    },
    {
      texto: "3. ¿Qué te describe mejor cuando estás con tus amigas?",
      opciones: [
        { label: "La inteligente que siempre resuelve todo", hada: "tink" },
        { label: "La leal, curiosa y de buen corazón", hada: "periwinkle" },
        { label: "La dulce y que da los mejores consejos", hada: "rosetta" },
        { label: "La valiente, divertida e inquieta", hada: "fawn" }
      ]
    },
    {
      texto: "4. Elige tu elemento mágico favorito:",
      opciones: [
        { label: "Polvo de estrellas dorado", hada: "tink" },
        { label: "Cristales de hielo brillantes", hada: "periwinkle" },
        { label: "Pétalos de rosa perfumados", hada: "rosetta" },
        { label: "Hojas doradas y luz del bosque", hada: "fawn" }
      ]
    }
  ];

  const resultados = {
    tink: {
      nombre: "Tinker Bell",
      icono: "🧚‍♀️",
      color: "#a8e0b8",
      desc: "Eres creativa, decidida y con una chispa única. A veces tienes tu genio, pero siempre das todo por los que amas y logras lo que te propones."
    },
    periwinkle: {
      nombre: "Periwinkle",
      icono: "❄️",
      color: "#c5d8ff",
      desc: "Eres dulce, curiosa y leal. Tienes una magia tranquila pero poderosa, y tu corazón hace que todos se sientan en casa contigo."
    },
    rosetta: {
      nombre: "Rosetta",
      icono: "🌹",
      color: "#ffd1de",
      desc: "Eres encantadora, cálida y con un gusto impecable. Sabes ver la belleza en cada detalle y llenas de ternura cualquier lugar."
    },
    fawn: {
      nombre: "Fawn",
      icono: "🍂",
      color: "#f5cba7",
      desc: "Eres valiente, alegre y tienes un alma noble. Tu energía contagia sonrisas y siempre encuentras una aventura nueva por vivir."
    }
  };

  let paso = 0;
  const puntos = { tink: 0, periwinkle: 0, rosetta: 0, fawn: 0 };

  const caja = document.createElement("div");
  caja.className = "juego-card";
  contenedor.appendChild(caja);

  function pintar() {
    if (paso < preguntas.length) {
      const p = preguntas[paso];
      caja.innerHTML = `
        <p class="test-progreso">Pregunta ${paso + 1} de ${preguntas.length}</p>
        <h3 class="test-titulo">${p.texto}</h3>
        <div class="test-opciones"></div>
      `;
      const lista = caja.querySelector(".test-opciones");
      p.opciones.forEach((op) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "test-opcion";
        b.textContent = op.label;
        b.onclick = () => {
          puntos[op.hada]++;
          paso++;
          pintar();
        };
        lista.appendChild(b);
      });
    } else {
      const ganadora = Object.entries(puntos).sort((a, b) => b[1] - a[1])[0][0];
      const r = resultados[ganadora];
      caja.innerHTML = `
        <div class="test-resultado" style="--res-color: ${r.color}">
          <span class="res-icono">${r.icono}</span>
          <p class="res-sub">¡Tu hada alma gemela es...</p>
          <h3 class="res-nombre">${r.nombre}!</h3>
          <p class="res-desc">${r.desc}</p>
          <button type="button" class="boton" id="btn-reintentar-test">🔄 Hacer el test de nuevo</button>
        </div>
      `;
      caja.querySelector("#btn-reintentar-test").onclick = () => {
        paso = 0;
        Object.keys(puntos).forEach((k) => (puntos[k] = 0));
        pintar();
      };
    }
  }
  pintar();
}

/* ===== JUEGO 3: ATRAPA EL POLVO DE HADAS ===== */
function construirJuegoAtrapa(contenedor) {
  let puntos = 0;
  let tiempo = 15;
  let timer = null;
  let spawner = null;

  const caja = document.createElement("div");
  caja.className = "juego-card";
  caja.innerHTML = `
    <div class="atrapa-hud">
      <span>✨ Puntos: <strong id="atrapa-puntos">0</strong></span>
      <span>⏳ Tiempo: <strong id="atrapa-tiempo">15</strong>s</span>
    </div>
    <div class="atrapa-campo" id="atrapa-campo">
      <p class="atrapa-inicio">¡Atrapa todas las chispas, mariposas y estrellas que puedas en 15 segundos!</p>
    </div>
    <button type="button" class="boton" id="btn-iniciar-atrapa">▶️ ¡Empezar!</button>
  `;
  contenedor.appendChild(caja);

  const campo = caja.querySelector("#atrapa-campo");
  const elPuntos = caja.querySelector("#atrapa-puntos");
  const elTiempo = caja.querySelector("#atrapa-tiempo");
  const btnInicio = caja.querySelector("#btn-iniciar-atrapa");
  const iconos = ["✨", "🦋", "⭐", "🌸", "💫"];

  function crearChispa() {
    const ch = document.createElement("button");
    ch.type = "button";
    ch.className = "chispa-juego";
    ch.textContent = iconos[Math.floor(Math.random() * iconos.length)];
    ch.style.left = Math.random() * 86 + 4 + "%";
    ch.style.top = Math.random() * 76 + 6 + "%";
    ch.onclick = () => {
      puntos++;
      elPuntos.textContent = puntos;
      ch.remove();
    };
    campo.appendChild(ch);
    setTimeout(() => ch.remove(), 2500);
  }

  btnInicio.onclick = () => {
    clearInterval(timer);
    clearInterval(spawner);
    puntos = 0;
    tiempo = 15;
    elPuntos.textContent = puntos;
    elTiempo.textContent = tiempo;
    campo.innerHTML = "";
    btnInicio.disabled = true;
    btnInicio.textContent = "¡Atrápalas!";

    crearChispa();
    spawner = setInterval(crearChispa, 900);
    timer = setInterval(() => {
      tiempo--;
      elTiempo.textContent = tiempo;
      if (tiempo <= 0) {
        clearInterval(timer);
        clearInterval(spawner);
        btnInicio.disabled = false;
        btnInicio.textContent = "🔄 Jugar otra vez";
        campo.innerHTML = `<p class="atrapa-inicio">🎉 ¡Atrapaste <strong>${puntos}</strong> chispas mágicas! ✨</p>`;
      }
    }, 1000);
  };
}

/* ===== CARRUSEL MÁGICO DE BURBUJAS (AMIGAS) ===== */
function construirCarruselAmigas(contenedor, fotos) {
  let actual = 0;
  const total = fotos.length;
  if (!total) return;

  const wrap = document.createElement("div");
  wrap.className = "carrusel-amigas";
  wrap.innerHTML = `
    <div class="carrusel-escenario">
      <button type="button" class="carrusel-flecha" id="carr-prev" aria-label="Anterior">←</button>
      <div class="carrusel-pista" id="carr-pista"></div>
      <button type="button" class="carrusel-flecha" id="carr-next" aria-label="Siguiente">→</button>
    </div>
    <p class="carrusel-recuerdo" id="carr-recuerdo"></p>
    <div class="carrusel-puntos" id="carr-puntos"></div>
  `;
  contenedor.appendChild(wrap);

  const pista = wrap.querySelector("#carr-pista");
  const elRecuerdo = wrap.querySelector("#carr-recuerdo");
  const elPuntos = wrap.querySelector("#carr-puntos");

  function render() {
    pista.innerHTML = "";
    const prevIdx = (actual - 1 + total) % total;
    const nextIdx = (actual + 1) % total;

    const orden = total >= 3
      ? [
          { idx: prevIdx, pos: "lado izq" },
          { idx: actual, pos: "centro" },
          { idx: nextIdx, pos: "lado der" }
        ]
      : [{ idx: actual, pos: "centro" }];

    orden.forEach(({ idx, pos }) => {
      const f = fotos[idx];
      const burbuja = document.createElement("button");
      burbuja.type = "button";
      burbuja.className = `burbuja-item ${pos}`;

      if (f.archivo) {
        const img = document.createElement("img");
        img.src = f.archivo;
        img.alt = f.recuerdo || "";
        burbuja.appendChild(img);
      } else {
        const hueco = document.createElement("div");
        hueco.className = "hueco";
        hueco.textContent = "📷";
        burbuja.appendChild(hueco);
      }

      burbuja.onclick = () => {
        if (pos === "centro" && f.archivo) {
          $("visor-img").src = f.archivo;
          $("visor-img").alt = f.recuerdo || "";
          $("visor-texto").textContent = f.recuerdo || "";
          $("visor").showModal();
        } else {
          actual = idx;
          render();
        }
      };

      pista.appendChild(burbuja);
    });

    elRecuerdo.textContent = fotos[actual].recuerdo ? `✨ ${fotos[actual].recuerdo} ✨` : "";

    elPuntos.innerHTML = "";
    fotos.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = i === actual ? "dot activo" : "dot";
      dot.onclick = () => {
        actual = i;
        render();
      };
      elPuntos.appendChild(dot);
    });
  }

  wrap.querySelector("#carr-prev").onclick = () => {
    actual = (actual - 1 + total) % total;
    render();
  };
  wrap.querySelector("#carr-next").onclick = () => {
    actual = (actual + 1) % total;
    render();
  };

  render();

  // Navegación con flechas del teclado (solo en el rincón de amigas)
  const manejarTecladoAmigas = (e) => {
    const galeria = $("galeria");
    if (galeria.hidden || galeria.dataset.ambiente !== "amigas") return;
    if ($("visor").open) return;

    if (e.key === "ArrowRight") {
      actual = (actual + 1) % total;
      render();
    } else if (e.key === "ArrowLeft") {
      actual = (actual - 1 + total) % total;
      render();
    }
  };

  window.removeEventListener("keydown", window._tecladoCarruselAmigas);
  window._tecladoCarruselAmigas = manejarTecladoAmigas;
  window.addEventListener("keydown", manejarTecladoAmigas);
}

/* ===== LIBRO DE LA VIDA MÁGICO CON PORTADA (HERMANA / TIERRA DEL FRÍO) ===== */
function construirLibroHermana(contenedor, fotos, galeria) {
  const porVista = 2;
  let pagina = 0;
  let abierto = false;
  const totalPaginas = Math.max(1, Math.ceil(fotos.length / porVista));

  const libroWrap = document.createElement("div");
  libroWrap.className = "libro-contenedor";
  libroWrap.innerHTML = `
    <!-- PORTADA CERRADA -->
    <button type="button" class="libro-portada" id="libro-portada" aria-label="Abrir el libro de recuerdos">
      <span class="esquinero tl"></span>
      <span class="esquinero tr"></span>
      <span class="esquinero bl"></span>
      <span class="esquinero br"></span>
      <div class="portada-lomo">
        <span></span><span></span><span></span><span></span>
      </div>
      <div class="portada-marco">
        <img src="assets/img/cumplemini.png" class="portada-foto-nena" alt="Mini tú">
        <h3 class="portada-titulo">Nuestro Libro de Invierno</h3>
        <p class="portada-sub">✦ Hermanas por siempre ✦</p>
        <span class="portada-cta">✨ Toca la portada para abrir ✨</span>
      </div>
    </button>

    <!-- LIBRO ABIERTO -->
    <div class="libro-vista-abierta" id="libro-vista-abierta" hidden>
      <div class="libro-mesa">
        <div class="libro-abierto" id="libro-abierto">
          <span class="esquinero tl"></span>
          <span class="esquinero tr"></span>
          <span class="esquinero bl"></span>
          <span class="esquinero br"></span>

          <div class="marcapaginas"><span>❄️</span></div>
          <div class="libro-grosor izq"></div>

          <div class="libro-hoja izq">
            <div class="hoja-encabezado">✦ Diario de Invierno ✦</div>
            <div class="hoja-contenido" id="hoja-izq"></div>
            <div class="hoja-pie" id="num-izq"></div>
          </div>

          <div class="libro-lomo">
            <span></span><span></span><span></span><span></span>
          </div>

          <div class="libro-hoja der">
            <div class="hoja-encabezado">✦ Hermanas por Siempre ✦</div>
            <div class="hoja-contenido" id="hoja-der"></div>
            <div class="hoja-pie" id="num-der"></div>
          </div>

          <div class="libro-grosor der"></div>
        </div>
      </div>

      <div class="libro-controles">
        <button type="button" class="boton btn-hielo" id="libro-prev">← Página anterior</button>
        <span class="libro-indicador" id="libro-num"></span>
        <button type="button" class="boton btn-hielo" id="libro-next">Página siguiente →</button>
        <button type="button" class="boton btn-cerrar-libro" id="libro-cerrar">📕 Cerrar libro</button>
      </div>
    </div>
  `;
  contenedor.appendChild(libroWrap);

  const portadaEl = libroWrap.querySelector("#libro-portada");
  const vistaAbierta = libroWrap.querySelector("#libro-vista-abierta");
  const hojaIzq = libroWrap.querySelector("#hoja-izq");
  const hojaDer = libroWrap.querySelector("#hoja-der");
  const numIzq = libroWrap.querySelector("#num-izq");
  const numDer = libroWrap.querySelector("#num-der");
  const libroEl = libroWrap.querySelector("#libro-abierto");
  const elNum = libroWrap.querySelector("#libro-num");
  const btnPrev = libroWrap.querySelector("#libro-prev");
  const btnNext = libroWrap.querySelector("#libro-next");
  const btnCerrar = libroWrap.querySelector("#libro-cerrar");

  const sellos = ["❄️", "💙", "✨", "🦋"];

  function crearFotoPegada(f, idx) {
    if (!f) {
      return `
        <div class="hoja-vacia">
          <div class="sello-lacre">❄️</div>
          <p>Este espacio espera<br>nuestra próxima aventura...</p>
        </div>`;
    }
    const card = document.createElement("button");
    card.type = "button";
    card.className = `foto-libro ${idx % 2 === 0 ? "inc-izq" : "inc-der"}`;

    const textoLimpio = f.recuerdo ? f.recuerdo.trim() : "";

    card.innerHTML = `
      <span class="bandita bandita-1"></span>
      <span class="bandita bandita-2"></span>
      <span class="doodle-foto">${sellos[idx % sellos.length]}</span>
      ${f.archivo ? `<img src="${f.archivo}" alt="${textoLimpio}" loading="lazy" decoding="async">` : `<div class="hueco">📷</div>`}
      ${textoLimpio ? `<p class="nota-libro">${textoLimpio}</p>` : ""}
    `;
    if (f.archivo) {
      card.onclick = () => {
        $("visor-img").src = f.archivo;
        $("visor-img").alt = textoLimpio;
        $("visor-texto").textContent = textoLimpio;
        $("visor").showModal();
      };
    }
    return card;
  }

  function render() {
    libroEl.classList.remove("pasando");
    void libroEl.offsetWidth;
    libroEl.classList.add("pasando");

    hojaIzq.innerHTML = "";
    hojaDer.innerHTML = "";

    const inicio = pagina * porVista;
    const fIzq = fotos[inicio];
    const fDer = fotos[inicio + 1];

    const elIzq = crearFotoPegada(fIzq, 0);
    if (typeof elIzq === "string") hojaIzq.innerHTML = elIzq;
    else hojaIzq.appendChild(elIzq);

    const elDer = crearFotoPegada(fDer, 1);
    if (typeof elDer === "string") hojaDer.innerHTML = elDer;
    else hojaDer.appendChild(elDer);

    numIzq.textContent = `— ${pagina * 2 + 1} —`;
    numDer.textContent = `— ${pagina * 2 + 2} —`;
    elNum.textContent = `Capítulo ${pagina + 1} de ${totalPaginas}`;
    btnPrev.disabled = pagina === 0;
    btnNext.disabled = pagina >= totalPaginas - 1;
  }

  portadaEl.onclick = () => {
    portadaEl.classList.add("abriendo");
    setTimeout(() => {
      abierto = true;
      portadaEl.hidden = true;
      portadaEl.classList.remove("abriendo");
      vistaAbierta.hidden = false;
      render();
    }, 350);
  };

  btnCerrar.onclick = () => {
    abierto = false;
    vistaAbierta.hidden = true;
    portadaEl.hidden = false;
  };

  btnPrev.onclick = () => { if (pagina > 0) { pagina--; render(); } };
  btnNext.onclick = () => { if (pagina < totalPaginas - 1) { pagina++; render(); } };

  // Navegación con flechas del teclado
  const manejarTeclado = (e) => {
    if (galeria.hidden || galeria.dataset.ambiente !== "hermana") return;
    if ($("visor").open) return;

    if (!abierto) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        portadaEl.click();
      }
      return;
    }

    if (e.key === "ArrowRight") {
      if (pagina < totalPaginas - 1) { pagina++; render(); }
    } else if (e.key === "ArrowLeft") {
      if (pagina > 0) { pagina--; render(); }
    } else if (e.key === "Escape") {
      btnCerrar.click();
    }
  };

  window.removeEventListener("keydown", window._tecladoLibroHermana);
  window._tecladoLibroHermana = manejarTeclado;
  window.addEventListener("keydown", manejarTeclado);
}