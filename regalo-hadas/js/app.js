const $ = (id) => document.getElementById(id);

$("nombre").textContent = REGALO.nombre;
$("texto-carta").textContent = REGALO.carta;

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
  const imagen = document.createElement(f.archivo ? "img" : "div");
  if (f.archivo) {
    imagen.src = f.archivo;
    imagen.alt = f.recuerdo;
    imagen.loading = "lazy";
   tarjeta.onclick = () => {
      $("visor-img").src = f.archivo;
      $("visor-img").alt = f.recuerdo;
      $("visor-texto").textContent = f.recuerdo;

      $("visor-descargar").onclick = async () => {
        try {
          const respuesta = await fetch(f.archivo);
          const blob = await respuesta.blob();
          const url = URL.createObjectURL(blob);
          const enlace = document.createElement("a");
          enlace.href = url;
          // Limpia caracteres raros del recuerdo para usarlo como nombre de archivo
          const nombreLimpio = f.recuerdo.replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ ]/g, "").trim() || "recuerdo";
          enlace.download = `${nombreLimpio}.jpg`;
          document.body.appendChild(enlace);
          enlace.click();
          enlace.remove();
          URL.revokeObjectURL(url);
        } catch (e) {
          // Respaldo por si se abre sin Live Server
          window.open(f.archivo, "_blank");
        }
      };

      $("visor").showModal();
    };
  } else {
    imagen.className = "hueco";
    imagen.textContent = "📷";
  }
  const texto = document.createElement("span");
  texto.textContent = f.recuerdo;
  tarjeta.append(imagen, texto);
  return tarjeta;
}

// Cambia de "página" según el # de la dirección (así la música no se corta)
// Cambia de "página" según el # de la dirección (así la música no se corta)
function navegar() {
  const [pantalla, id] = (location.hash.slice(1) || "portada").split("/");
  const destino = ["portada", "bosque", "galeria", "carta"].includes(pantalla) ? pantalla : "portada";
  document.querySelectorAll(".pantalla").forEach((p) => (p.hidden = p.id !== destino));

  // Oculta por defecto el botón flotante de Tinker Bell
  const btnTink = $("btn-tink-secreto");
  btnTink.hidden = true;

  if (destino === "galeria") {
    pintarGaleria(id);
    const seccionActual = REGALO.secciones.find((x) => x.id === id);
    if (seccionActual && seccionActual.cartaSecreta) {
      btnTink.hidden = false;
      btnTink.onclick = () => {
        $("titulo-carta-secreta").textContent = seccionActual.cartaSecreta.titulo;
        $("texto-carta-secreta").textContent = seccionActual.cartaSecreta.texto;
        $("visor-carta").showModal();
      };
    }
  }
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", navegar);
navegar();

// Música: el navegador solo la deja sonar después de un toque
const musica = $("musica");
$("btn-entrar").onclick = () => {
  musica.play().then(() => ($("btn-musica").hidden = false)).catch(() => {});
  location.hash = "bosque";
};
$("btn-musica").onclick = () => (musica.paused ? musica.play() : musica.pause());
