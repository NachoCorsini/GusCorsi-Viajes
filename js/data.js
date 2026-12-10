/* =====================================================================
   DATOS DEL CATÁLOGO — editá este archivo para cambiar los viajes.
   ---------------------------------------------------------------------
   Cada destino tiene:
   - id:          identificador único, sin espacios
   - nombre:      título grande del viaje
   - lugar:       subtítulo (provincia / país)
   - categoria:   'Argentina' | 'Sudamérica' | 'Caribe' | 'Europa'  (o la que quieras: el filtro se arma solo)
   - dias/noches: duración
   - transporte:  texto libre ('Bus semi-cama', 'Aéreo', etc.)
   - salida:      fecha o período de salida
   - precio:      texto libre ('Consultar', 'Desde USD 1.200', etc.)
   - destacado:   true para mostrarlo con la etiqueta "Destacado"
   - resumen:     una o dos frases
   - incluye:     lista de lo que incluye
   - itinerario:  lista corta de momentos del viaje
   - lat/lon:     coordenadas (para el globo 3D)
   - colores:     [cielo arriba, cielo abajo, sol]  -> colores de la ilustración
   - escena:      'montana' | 'cataratas' | 'glaciar' | 'cerros' | 'playa' | 'ruinas' | 'ciudad'
   - imagen:      (opcional) ruta a una foto real, ej: 'img/bariloche.jpg'.
                  Si está vacía se usa la ilustración automática.
   ⚠ Los destinos de abajo son DE EJEMPLO hasta confirmar los viajes reales.
   ===================================================================== */

window.CONTACTO = {
  nombre: 'Gustavo Corsini',
  marca: 'Guscorsi',
  whatsapp: '5493564501849',          // formato internacional, sin + ni espacios
  whatsappVisible: '3564 50-1849',
  // Punto de partida de los viajes (origen de las rutas en el globo)
  origen: { nombre: 'San Francisco, Córdoba', lat: -31.43, lon: -62.08 },
};

window.DESTINOS = [
  {
    id: 'bariloche',
    nombre: 'Bariloche',
    lugar: 'Río Negro · Patagonia',
    categoria: 'Argentina',
    dias: 7, noches: 6,
    transporte: 'Bus semi-cama',
    salida: 'Julio 2027',
    precio: 'Consultar',
    destacado: true,
    resumen: 'Lagos espejados, cerros nevados y chocolate caliente. Un clásico que nunca falla.',
    incluye: ['Traslados en bus', 'Hotel con desayuno', 'Excursión Circuito Chico', 'Cerro Catedral', 'Coordinador permanente'],
    itinerario: ['Llegada y city tour', 'Circuito Chico y Llao Llao', 'Día de nieve en Catedral', 'Isla Victoria y Bosque de Arrayanes'],
    lat: -41.13, lon: -71.31,
    colores: ['#1b2a6b', '#f29b6c', '#ffd28a'],
    escena: 'montana',
    imagen: '',
  },
  {
    id: 'iguazu',
    nombre: 'Cataratas del Iguazú',
    lugar: 'Misiones · Argentina',
    categoria: 'Argentina',
    dias: 5, noches: 4,
    transporte: 'Bus semi-cama',
    salida: 'Abril 2027',
    precio: 'Consultar',
    destacado: false,
    resumen: 'Sentí el rugido de la Garganta del Diablo y la selva misionera en estado puro.',
    incluye: ['Traslados en bus', 'Hotel con desayuno', 'Parque Nacional (lado argentino)', 'Hito Tres Fronteras', 'Coordinador permanente'],
    itinerario: ['Llegada a Puerto Iguazú', 'Garganta del Diablo', 'Paseo náutico bajo los saltos', 'Minas de Wanda'],
    lat: -25.69, lon: -54.44,
    colores: ['#0f3d3a', '#58c49a', '#f7f0a8'],
    escena: 'cataratas',
    imagen: '',
  },
  {
    id: 'calafate',
    nombre: 'Glaciar Perito Moreno',
    lugar: 'El Calafate · Santa Cruz',
    categoria: 'Argentina',
    dias: 6, noches: 5,
    transporte: 'Aéreo',
    salida: 'Noviembre 2027',
    precio: 'Consultar',
    destacado: true,
    resumen: 'Paredes de hielo azul que crujen y se desploman frente a vos. Inolvidable.',
    incluye: ['Vuelos ida y vuelta', 'Hotel con desayuno', 'Pasarelas del glaciar', 'Navegación Ríos de Hielo', 'Coordinador permanente'],
    itinerario: ['Llegada a El Calafate', 'Pasarelas del Perito Moreno', 'Navegación lago Argentino', 'Día libre o El Chaltén'],
    lat: -50.34, lon: -72.26,
    colores: ['#0d2340', '#7fc8e8', '#e9fbff'],
    escena: 'glaciar',
    imagen: '',
  },
  {
    id: 'salta-jujuy',
    nombre: 'Salta y Jujuy',
    lugar: 'Norte argentino',
    categoria: 'Argentina',
    dias: 8, noches: 7,
    transporte: 'Bus semi-cama',
    salida: 'Septiembre 2027',
    precio: 'Consultar',
    destacado: false,
    resumen: 'Cerros de siete colores, salinas infinitas y empanadas salteñas en cada parada.',
    incluye: ['Traslados en bus', 'Hoteles con desayuno', 'Quebrada de Humahuaca', 'Salinas Grandes', 'Coordinador permanente'],
    itinerario: ['Salta la Linda', 'Purmamarca y el Cerro de 7 Colores', 'Humahuaca y Tilcara', 'Cafayate y sus bodegas'],
    lat: -23.2, lon: -65.35,
    colores: ['#3a1748', '#f0855a', '#ffcf6e'],
    escena: 'cerros',
    imagen: '',
  },
  {
    id: 'floripa',
    nombre: 'Florianópolis',
    lugar: 'Santa Catarina · Brasil',
    categoria: 'Sudamérica',
    dias: 10, noches: 7,
    transporte: 'Bus semi-cama',
    salida: 'Enero 2028',
    precio: 'Consultar',
    destacado: false,
    resumen: 'Más de 40 playas, caipirinhas al atardecer y el mar más lindo del sur de Brasil.',
    incluye: ['Traslados en bus', 'Posada con desayuno', 'City tour por la isla', 'Excursión en barco', 'Coordinador permanente'],
    itinerario: ['Llegada a la isla', 'Playas del norte: Jurerê y Canasvieiras', 'Lagoa da Conceição', 'Paseo en barco a Ilha do Campeche'],
    lat: -27.6, lon: -48.55,
    colores: ['#0e4a7a', '#ff9f80', '#fff1b8'],
    escena: 'playa',
    imagen: '',
  },
  {
    id: 'machu-picchu',
    nombre: 'Cusco y Machu Picchu',
    lugar: 'Perú',
    categoria: 'Sudamérica',
    dias: 9, noches: 8,
    transporte: 'Aéreo + tren',
    salida: 'Mayo 2027',
    precio: 'Consultar',
    destacado: true,
    resumen: 'Caminá entre las nubes por la ciudadela inca más famosa del mundo.',
    incluye: ['Vuelos', 'Hoteles con desayuno', 'Tren a Aguas Calientes', 'Entrada a Machu Picchu', 'Valle Sagrado'],
    itinerario: ['Cusco colonial', 'Valle Sagrado de los Incas', 'Tren a Aguas Calientes', 'Amanecer en Machu Picchu'],
    lat: -13.16, lon: -72.54,
    colores: ['#1d2b45', '#d98b6a', '#ffe0a3'],
    escena: 'ruinas',
    imagen: '',
  },
  {
    id: 'riviera-maya',
    nombre: 'Riviera Maya',
    lugar: 'Quintana Roo · México',
    categoria: 'Caribe',
    dias: 10, noches: 9,
    transporte: 'Aéreo',
    salida: 'Octubre 2027',
    precio: 'Consultar',
    destacado: false,
    resumen: 'Agua turquesa, cenotes escondidos y pirámides mayas frente al mar.',
    incluye: ['Vuelos', 'All inclusive', 'Traslados aeropuerto', 'Excursión a Tulum', 'Cenotes'],
    itinerario: ['Playa del Carmen', 'Ruinas de Tulum', 'Nado en cenotes', 'Isla Mujeres'],
    lat: 20.63, lon: -87.07,
    colores: ['#0b5c78', '#5fe0d0', '#fff5c2'],
    escena: 'playa',
    imagen: '',
  },
  {
    id: 'punta-cana',
    nombre: 'Punta Cana',
    lugar: 'República Dominicana',
    categoria: 'Caribe',
    dias: 8, noches: 7,
    transporte: 'Aéreo',
    salida: 'Marzo 2028',
    precio: 'Consultar',
    destacado: false,
    resumen: 'Palmeras, arena blanca y un all inclusive para desconectarte de todo.',
    incluye: ['Vuelos', 'All inclusive', 'Traslados aeropuerto', 'Isla Saona', 'Asistencia al viajero'],
    itinerario: ['Llegada al resort', 'Isla Saona en catamarán', 'Día de playa en Bávaro', 'Santo Domingo colonial'],
    lat: 18.58, lon: -68.4,
    colores: ['#5a1e5c', '#ff7a6b', '#ffd36e'],
    escena: 'playa',
    imagen: '',
  },
  {
    id: 'europa',
    nombre: 'Europa Clásica',
    lugar: 'Madrid · París · Roma',
    categoria: 'Europa',
    dias: 16, noches: 14,
    transporte: 'Aéreo + bus',
    salida: 'Junio 2027',
    precio: 'Consultar',
    destacado: true,
    resumen: 'Tres capitales, mil historias. El viaje soñado, con todo organizado.',
    incluye: ['Vuelos', 'Hoteles con desayuno', 'Bus entre ciudades', 'Guías en español', 'Coordinador permanente'],
    itinerario: ['Madrid y Toledo', 'París: Torre Eiffel y Louvre', 'Costa Azul', 'Roma y el Vaticano'],
    lat: 48.85, lon: 2.35,
    colores: ['#22203f', '#c77dab', '#ffd2a1'],
    escena: 'ciudad',
    imagen: '',
  },
];
