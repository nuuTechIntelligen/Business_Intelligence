/**
 * Configuración central — Preparada para futura personalización multi-empresa
 */
const APP_CONFIG = {
  nombreEmpresa: "Control de Rutas Nocturnas",
  subtitulo: "Asignación en Tienda",

  // Pega aquí la URL de implementación de tu Google Apps Script
  APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbyk42wQHsz1h6Rs0pXXwv1vCiSoGdH_vxcjiCA1nJXQLuNJd87KivWta6G4iWLTQBMHzg/exec",

  // Capacidad estándar por unidad para ocultamiento automático cuando se llena (4/4)
  CAPACIDAD_UNIDAD: 4,

  // Mínimo de pasajeros del mismo rumbo para activar el botón de orden de llegada ("Llegó")
  MIN_PASAJEROS_RUMBO_COMPARTIDO: 3,

  // Diccionario de Macro-zonas (equivalencias de colonias que cuentan como el mismo rumbo)
  GRUPOS_ZONAS: {
    "Villas / Fuentes / Javer": [
      "villas del rey",
      "javer",
      "fuentes",
      "fuentes de balvanera",
      "javer / fuentes"
    ],
    "La Estancia": ["la estancia"],
    "Santa Bárbara": ["santa barbara", "santa bárbara"],
    "Lourdes": ["lourdes", "prados de lourdes"]
  },

  // Datos iniciales de respaldo (se reemplazan al importar desde Numbers/Excel)
  DATOS_EJEMPLO: [
    {
      id: "r1", nombre: "Ruta 1", conductor: "Heriberto", llegadaOrden: null, llegadaHora: null,
      pasajeros: [
        { id: "p1", zona: "La estancia", nombre: "Adrián Aguilar", depto: "Abarrotes", abordado: false, esExtra: false },
        { id: "p2", zona: "La estancia", nombre: "Erendira Ballesteros", depto: "Repostería", abordado: false, esExtra: false },
        { id: "p3", zona: "La estancia", nombre: "Fernanda Solis", depto: "Cajas", abordado: false, esExtra: false },
        { id: "p4", zona: "La estancia", nombre: "Guadalupe Morales", depto: "Salchichonería", abordado: false, esExtra: false }
      ]
    },
    {
      id: "r2", nombre: "Ruta 2", conductor: "Gerardo", llegadaOrden: null, llegadaHora: null,
      pasajeros: [
        { id: "p5", zona: "Fuentes de Balvanera", nombre: "Fidel Sánchez", depto: "Seguridad", abordado: false, esExtra: false },
        { id: "p6", zona: "Fuentes de Balvanera", nombre: "Irma Elia García", depto: "Café", abordado: false, esExtra: false },
        { id: "p7", zona: "Fuentes de Balvanera", nombre: "Miriam Lorena", depto: "Cajas", abordado: false, esExtra: false },
        { id: "p8", zona: "Fuentes de Balvanera", nombre: "Mónica Dayana", depto: "Cocina", abordado: false, esExtra: false }
      ]
    },
    {
      id: "r3", nombre: "Ruta 3", conductor: "Kenya", llegadaOrden: null, llegadaHora: null,
      pasajeros: [
        { id: "p9", zona: "La estancia", nombre: "José Ordóñez", depto: "Farmacia", abordado: false, esExtra: false },
        { id: "p10", zona: "La estancia", nombre: "Lazaro Velasco", depto: "Frutas y Verduras", abordado: false, esExtra: false },
        { id: "p11", zona: "La estancia", nombre: "Leopoldo Martínez", depto: "Frutas y Verduras", abordado: false, esExtra: false },
        { id: "p12", zona: "El Pueblito", nombre: "Jonathan Michel", depto: "Abarrotes", abordado: false, esExtra: false }
      ]
    },
    {
      id: "r4", nombre: "Ruta 4", conductor: "Jesús", llegadaOrden: null, llegadaHora: null,
      pasajeros: [
        { id: "p13", zona: "Javer / FUENTES", nombre: "Fredi", depto: "Panadería", abordado: false, esExtra: false },
        { id: "p14", zona: "Villas del Rey", nombre: "Alma Luna", depto: "LCC", abordado: false, esExtra: false },
        { id: "p15", zona: "Villas del Rey", nombre: "Aquilino Cruz", depto: "Prevención", abordado: false, esExtra: false },
        { id: "p16", zona: "San Antonio Calichar", nombre: "Rosalba", depto: "Limpieza", abordado: false, esExtra: false }
      ]
    },
    {
      id: "r6", nombre: "Ruta 6", conductor: "Julio", llegadaOrden: null, llegadaHora: null,
      pasajeros: [
        { id: "p17", zona: "Villas del Rey", nombre: "Jeny Cortes", depto: "Cajas", abordado: false, esExtra: false },
        { id: "p18", zona: "Villas del Rey", nombre: "Luis Alberto", depto: "Abarrotes", abordado: false, esExtra: false },
        { id: "p19", zona: "Villas del Rey", nombre: "Marcela", depto: "LCC", abordado: false, esExtra: false },
        { id: "p20", zona: "Villas del Rey", nombre: "Rafael Leyva", depto: "Carnes", abordado: false, esExtra: false }
      ]
    }
  ]
};
