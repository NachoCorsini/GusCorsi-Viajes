/* =====================================================================
   DATOS DE LA WEB — editá este archivo para cambiar los viajes.
   ---------------------------------------------------------------------
   Cada destino tiene:
   - id:          identificador único, sin espacios
   - nombre:      título grande del viaje
   - lugar:       subtítulo (ciudad / provincia)
   - categoria:   región ('Norte', 'Litoral', 'Cuyo', 'Patagonia', 'Buenos Aires'...).
                  El filtro del catálogo se arma solo con estas regiones.
   - dias/noches: duración
   - transporte:  texto libre ('Bus', 'Bus semi-cama', etc.)
   - nivel:       para qué cursos está pensado ('Secundaria', 'Primaria y secundaria'...)
   - resumen:     una o dos frases
   - aprenden:    contenidos que se trabajan en el viaje
   - recorrido:   lugares o momentos principales del viaje
   - lat/lon:     coordenadas (para el globo 3D). Se sacan de Google Maps:
                  click derecho sobre el lugar → copiar coordenadas.
   - colores:     [cielo arriba, cielo abajo, sol]  -> colores de la ilustración
   - escena:      'montana' | 'cataratas' | 'glaciar' | 'cerros' | 'playa' | 'ruinas' | 'ciudad'
   - imagen:      (opcional) ruta a una foto real, ej: 'img/bariloche.jpg'.
                  Si está vacía se usa la ilustración automática.
   - credito:     (opcional) autor y licencia de la foto, si no es propia.
                  Aparece en "Créditos de las fotos", al pie de la página.
                  Si la foto es de Gustavo, se puede borrar esta línea.
   ⚠ Los destinos de abajo son DE EJEMPLO hasta confirmar con Gustavo los viajes reales.
   ===================================================================== */

window.CONTACTO = {
  nombre: 'Gustavo Corsini',
  marca: 'Guscorsi',
  whatsapp: '5493564501849',          // formato internacional, sin + ni espacios
  whatsappVisible: '3564 50-1849',
  // Foto de Gustavo para la sección "Quién soy". Vacía = se muestran sus iniciales.
  foto: 'img/gustavo.webp',
  // Punto de partida de los viajes (origen de las rutas en el globo)
  origen: { nombre: 'San Francisco, Córdoba', lat: -31.43, lon: -62.08 },
};

window.DESTINOS = [
  {
    id: 'buenos-aires',
    nombre: 'Buenos Aires histórica',
    lugar: 'Ciudad de Buenos Aires',
    categoria: 'Buenos Aires',
    dias: 4, noches: 3,
    transporte: 'Bus',
    nivel: 'Primaria y secundaria',
    resumen: 'Recorrer los lugares donde se escribió la historia argentina: del Cabildo a la Casa Rosada y el Congreso.',
    aprenden: ['Revolución de Mayo e independencia', 'Cómo funcionan las instituciones democráticas', 'Patrimonio y arquitectura de la ciudad', 'Inmigración y barrios porteños'],
    recorrido: ['Plaza de Mayo, Cabildo y Casa Rosada', 'Visita al Congreso de la Nación', 'Museo Histórico Nacional', 'La Boca y Caminito'],
    lat: -34.61, lon: -58.38,
    colores: ['#1d2b55', '#e98a6a', '#ffd9a0'],
    escena: 'ciudad',
    imagen: 'img/buenos-aires.webp',
    credito: { autor: 'Lars Curfs', licencia: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:Casa_Rosada_exterior_from_Plaza_de_Mayo.JPG' },
  },
  {
    id: 'tucuman',
    nombre: 'Tucumán, cuna de la Independencia',
    lugar: 'San Miguel de Tucumán · Tafí del Valle',
    categoria: 'Norte',
    dias: 5, noches: 4,
    transporte: 'Bus',
    nivel: 'Primaria y secundaria',
    resumen: 'La Casa Histórica donde se declaró la Independencia, los valles tucumanos y la Ciudad Sagrada de Quilmes.',
    aprenden: ['El Congreso de Tucumán de 1816', 'Pueblos originarios del noroeste', 'Yungas y valles: cambios de ambiente', 'Producción regional: la caña de azúcar'],
    recorrido: ['Casa Histórica de la Independencia', 'Tafí del Valle y el Parque de los Menhires', 'Ciudad Sagrada de Quilmes', 'Cerro San Javier y las yungas'],
    lat: -26.83, lon: -65.22,
    colores: ['#2a1d45', '#e8875f', '#ffd08a'],
    escena: 'ruinas',
    imagen: 'img/tucuman.webp',
    credito: { autor: 'Fulviusbsas', licencia: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:Tucuman-CasaIndependencia2.jpg' },
  },
  {
    id: 'salta-jujuy',
    nombre: 'Salta y Jujuy',
    lugar: 'Norte argentino',
    categoria: 'Norte',
    dias: 7, noches: 6,
    transporte: 'Bus',
    nivel: 'Secundaria',
    resumen: 'La Quebrada de Humahuaca, Patrimonio de la Humanidad, las Salinas Grandes y la cultura andina viva.',
    aprenden: ['Relieve y clima de la Puna', 'Culturas andinas y el Camino del Inca', 'Patrimonio de la Humanidad (UNESCO)', 'Güemes y la guerra gaucha'],
    recorrido: ['Salta: Cabildo y Museo de Arqueología de Alta Montaña', 'Purmamarca y el Cerro de los Siete Colores', 'Tilcara: el Pucará y Humahuaca', 'Salinas Grandes'],
    lat: -23.2, lon: -65.35,
    colores: ['#3a1748', '#f0855a', '#ffcf6e'],
    escena: 'cerros',
    imagen: 'img/salta-jujuy.webp',
    credito: { autor: 'P. Hughes', licencia: 'CC BY 4.0', url: 'https://commons.wikimedia.org/wiki/File:Purmamarca_-_Cerro_de_los_Siete_Colores_(Hill_of_Seven_Colors).jpg' },
  },
  {
    id: 'iguazu',
    nombre: 'Iguazú y Misiones',
    lugar: 'Misiones · Litoral',
    categoria: 'Litoral',
    dias: 6, noches: 5,
    transporte: 'Bus',
    nivel: 'Primaria y secundaria',
    resumen: 'Las Cataratas, la selva paranaense y las ruinas jesuíticas de San Ignacio Miní.',
    aprenden: ['Biodiversidad de la selva paranaense', 'El agua y la formación de las cataratas', 'Las misiones jesuítico-guaraníes', 'Áreas protegidas y conservación'],
    recorrido: ['Ruinas de San Ignacio Miní', 'Parque Nacional Iguazú y Garganta del Diablo', 'Hito de las Tres Fronteras', 'Minas de Wanda'],
    lat: -25.69, lon: -54.44,
    colores: ['#0f3d3a', '#58c49a', '#f7f0a8'],
    escena: 'cataratas',
    imagen: 'img/iguazu.webp',
    credito: { autor: 'Martin St-Amant', licencia: 'CC BY 3.0', url: 'https://commons.wikimedia.org/wiki/File:Iguazu_D%C3%A9cembre_2007_-_Panorama_8.jpg' },
  },
  {
    id: 'mendoza',
    nombre: 'Mendoza y el Cruce de los Andes',
    lugar: 'Mendoza · Cuyo',
    categoria: 'Cuyo',
    dias: 5, noches: 4,
    transporte: 'Bus',
    nivel: 'Secundaria',
    resumen: 'Tras los pasos de San Martín: del Campo Histórico El Plumerillo a la alta montaña y el Aconcagua.',
    aprenden: ['La campaña libertadora del general San Martín', 'La cordillera de los Andes y el Aconcagua', 'Oasis y sistemas de riego', 'Economías regionales'],
    recorrido: ['Campo Histórico El Plumerillo', 'Cerro de la Gloria', 'Alta montaña: Uspallata y Puente del Inca', 'Mirador del Aconcagua'],
    lat: -32.89, lon: -68.84,
    colores: ['#1c2752', '#d9826a', '#ffd7a0'],
    escena: 'montana',
    imagen: 'img/mendoza.webp',
    credito: { autor: 'Bjørn Christian Tørrissen', licencia: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Aconcagua2016.jpg' },
  },
  {
    id: 'ischigualasto',
    nombre: 'Ischigualasto y Talampaya',
    lugar: 'San Juan · La Rioja',
    categoria: 'Cuyo',
    dias: 5, noches: 4,
    transporte: 'Bus',
    nivel: 'Secundaria',
    resumen: 'Un viaje al Triásico: el Valle de la Luna guarda algunos de los dinosaurios más antiguos del mundo.',
    aprenden: ['Paleontología y tiempo geológico', 'Erosión y formación del paisaje', 'Patrimonio Natural de la Humanidad', 'Arte rupestre: los petroglifos'],
    recorrido: ['Parque Provincial Ischigualasto', 'Centro de interpretación paleontológica', 'Cañón de Talampaya', 'Petroglifos de Talampaya'],
    lat: -30.0, lon: -67.9,
    colores: ['#3d1a2e', '#e0744f', '#ffc879'],
    escena: 'cerros',
    imagen: 'img/ischigualasto.webp',
    credito: { autor: 'Enrique Guardia', licencia: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:El_Hongo,_Ischigualasto,_Valle_F%C3%A9rtil,_prov._de_San_Juan,_Argentina.JPG' },
  },
  {
    id: 'bariloche',
    nombre: 'Bariloche y la Patagonia andina',
    lugar: 'Río Negro · Patagonia',
    categoria: 'Patagonia',
    dias: 7, noches: 6,
    transporte: 'Bus',
    nivel: 'Secundaria',
    resumen: 'Lagos, bosques y montañas del Parque Nacional Nahuel Huapi, el primer parque nacional del país.',
    aprenden: ['Glaciaciones y formación de los lagos', 'El bosque andino-patagónico', 'Parques nacionales y conservación', 'Historia de la Patagonia y pueblos originarios'],
    recorrido: ['Centro Cívico y Museo de la Patagonia', 'Circuito Chico y Llao Llao', 'Isla Victoria y Bosque de Arrayanes', 'Cerro Catedral'],
    lat: -41.13, lon: -71.31,
    colores: ['#1b2a6b', '#f29b6c', '#ffd28a'],
    escena: 'montana',
    imagen: 'img/bariloche.webp',
    credito: { autor: 'Stevage', licencia: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:Puerto_Panuelo_Stevage.jpg' },
  },
  {
    id: 'peninsula-valdes',
    nombre: 'Península Valdés',
    lugar: 'Chubut · Patagonia',
    categoria: 'Patagonia',
    dias: 6, noches: 5,
    transporte: 'Bus',
    nivel: 'Secundaria',
    resumen: 'Ballenas, lobos y elefantes marinos en uno de los ecosistemas costeros más ricos del planeta.',
    aprenden: ['Fauna marina y cadenas alimentarias', 'Ecosistemas costeros', 'Patrimonio Natural de la Humanidad', 'La colonización galesa en Chubut'],
    recorrido: ['Puerto Madryn y el Ecocentro', 'Avistaje de ballenas en Puerto Pirámides', 'Lobos y elefantes marinos', 'Gaiman y las casas de té galesas'],
    lat: -42.5, lon: -64.0,
    colores: ['#0e3a62', '#f0957a', '#fff0c0'],
    escena: 'playa',
    imagen: 'img/peninsula-valdes.webp',
    credito: { autor: 'Michaël Catanzariti', licencia: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:Southern_right_whale.jpg' },
  },
];
