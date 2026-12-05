const entrada = document.getElementById("ciudad");
const botonBuscar = document.getElementById("buscar");
const mensaje = document.getElementById("mensaje");
const actual = document.getElementById("actual");
const pronostico = document.getElementById("pronostico");

const lugar = document.getElementById("lugar");
const icono = document.getElementById("icono");
const temperatura = document.getElementById("temperatura");
const descripcion = document.getElementById("descripcion");
const sensacion = document.getElementById("sensacion");
const humedad = document.getElementById("humedad");
const viento = document.getElementById("viento");

const codigos = {
  0: ["Despejado", "☀️"],
  1: ["Mayormente despejado", "🌤️"],
  2: ["Parcialmente nublado", "⛅"],
  3: ["Nublado", "☁️"],
  45: ["Niebla", "🌫️"],
  48: ["Niebla con escarcha", "🌫️"],
  51: ["Llovizna ligera", "🌦️"],
  53: ["Llovizna", "🌦️"],
  55: ["Llovizna intensa", "🌦️"],
  56: ["Llovizna helada", "🌧️"],
  57: ["Llovizna helada fuerte", "🌧️"],
  61: ["Lluvia ligera", "🌧️"],
  63: ["Lluvia", "🌧️"],
  65: ["Lluvia fuerte", "🌧️"],
  66: ["Lluvia helada", "🌧️"],
  67: ["Lluvia helada fuerte", "🌧️"],
  71: ["Nevada ligera", "🌨️"],
  73: ["Nevada", "🌨️"],
  75: ["Nevada fuerte", "❄️"],
  77: ["Granizo fino", "🌨️"],
  80: ["Chubascos ligeros", "🌦️"],
  81: ["Chubascos", "🌧️"],
  82: ["Chubascos fuertes", "⛈️"],
  85: ["Nevadas ligeras", "🌨️"],
  86: ["Nevadas fuertes", "❄️"],
  95: ["Tormenta", "⛈️"],
  96: ["Tormenta con granizo", "⛈️"],
  99: ["Tormenta fuerte con granizo", "⛈️"]
};

function describir(codigo) {
  return codigos[codigo] || ["Clima desconocido", "🌡️"];
}

function nombreDia(fecha) {
  const dia = new Date(fecha + "T00:00:00");
  const texto = dia.toLocaleDateString("es", { weekday: "short" });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function mostrarMensaje(texto) {
  mensaje.textContent = texto;
}

function ocultarResultados() {
  actual.classList.add("oculto");
  pronostico.classList.add("oculto");
}

async function buscarCiudad(nombre) {
  const url =
    "https://geocoding-api.open-meteo.com/v1/search?name=" +
    encodeURIComponent(nombre) +
    "&count=1&language=es&format=json";

  const respuesta = await fetch(url);

  if (!respuesta.ok) {
    throw new Error("No se pudo buscar la ciudad");
  }

  const datos = await respuesta.json();

  if (!datos.results || datos.results.length === 0) {
    return null;
  }

  return datos.results[0];
}

async function obtenerClima(latitud, longitud) {
  const url =
    "https://api.open-meteo.com/v1/forecast?latitude=" +
    latitud +
    "&longitude=" +
    longitud +
    "&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code" +
    "&daily=weather_code,temperature_2m_max,temperature_2m_min" +
    "&timezone=auto&forecast_days=5";

  const respuesta = await fetch(url);

  if (!respuesta.ok) {
    throw new Error("No se pudo obtener el clima");
  }

  return await respuesta.json();
}

function mostrarActual(ciudad, clima) {
  const ahora = clima.current;
  const info = describir(ahora.weather_code);

  lugar.textContent = ciudad.name + ", " + ciudad.country;
  icono.textContent = info[1];
  temperatura.textContent = Math.round(ahora.temperature_2m) + "°C";
  descripcion.textContent = info[0];
  sensacion.textContent = Math.round(ahora.apparent_temperature) + "°C";
  humedad.textContent = ahora.relative_humidity_2m + "%";
  viento.textContent = Math.round(ahora.wind_speed_10m) + " km/h";
}

function mostrarPronostico(diario) {
  pronostico.innerHTML = "";

  diario.time.forEach(function (fecha, indice) {
    const dia = document.createElement("div");
    dia.className = "dia";

    const nombre = document.createElement("span");
    nombre.textContent = indice === 0 ? "Hoy" : nombreDia(fecha);

    const emoji = document.createElement("div");
    emoji.className = "emoji";
    emoji.textContent = describir(diario.weather_code[indice])[1];

    const maxima = document.createElement("strong");
    maxima.textContent = Math.round(diario.temperature_2m_max[indice]) + "°";

    const minima = document.createElement("small");
    minima.textContent = Math.round(diario.temperature_2m_min[indice]) + "°";

    dia.appendChild(nombre);
    dia.appendChild(emoji);
    dia.appendChild(maxima);
    dia.appendChild(minima);
    pronostico.appendChild(dia);
  });
}

async function buscarClima() {
  const nombre = entrada.value.trim();

  if (nombre === "") {
    mostrarMensaje("Escribe el nombre de una ciudad");
    return;
  }

  mostrarMensaje("Buscando...");
  ocultarResultados();

  try {
    const ciudad = await buscarCiudad(nombre);

    if (ciudad === null) {
      mostrarMensaje("No encontré esa ciudad. Revisa cómo la escribiste.");
      return;
    }

    const clima = await obtenerClima(ciudad.latitude, ciudad.longitude);

    mostrarActual(ciudad, clima);
    mostrarPronostico(clima.daily);

    actual.classList.remove("oculto");
    pronostico.classList.remove("oculto");
    mostrarMensaje("");

    localStorage.setItem("ultimaCiudad", nombre);
  } catch (error) {
    mostrarMensaje("No se pudo obtener el clima. Revisa tu conexión e inténtalo de nuevo.");
  }
}

botonBuscar.addEventListener("click", buscarClima);

entrada.addEventListener("keydown", function (evento) {
  if (evento.key === "Enter") {
    buscarClima();
  }
});

const guardada = localStorage.getItem("ultimaCiudad");

if (guardada !== null) {
  entrada.value = guardada;
  buscarClima();
}