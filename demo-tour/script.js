/**
 * VÍA HA' MÉXICO - MOTOR DE RESERVAS ONLINE
 * Versión Estable - Adultos iniciales: 3 (mínimo 2) + Emojis en WhatsApp (api.whatsapp.com UTF-8) + Multi-Idioma ES/EN/FR
 */

// VARIABLES DE ESTADO LOCAL GLOBAL ELEVADAS
let adultos = 3;                
let ninos = 0; 
let fp = null;                  
let fechaSeleccionada = ""; 
let idiomaActual = "es";        

let modalidadActiva = 'single';
let singleTourSeleccionado = "";
let singleComplementoIndex = 0; 
let circuitoEstado = []; 
let pasoActual = 1; 
let elementoEnfocarTrasAlerta = null; 
let ocasionEspecialSeleccionada = "Cumpleaños"; 
let restaurandoEstado = false; 

// CACHÉ DE BASE DE DATOS E INTERFAZ
let fechasBloqueadasGlobal = [];
let catalogoToursDinamico = {}; 

const STORAGE_KEY = 'viaha_cotizador_estado_v2';

// CONTENIDO DE RESPALDO DE QUIÉNES SOMOS
let contenidoQuienesSomos = {
    es: {
        titulo: "🌿 Quiénes Somos",
        tipoMedia: "galeria",
        videoUrl: "",
        fotos: [
            "img/portada/Portada.webp",
            "img/portada/Portada2.webp",
            "img/portada/Portada4.webp"
        ],
        parrafo1: "Somos <strong>Vía Há México</strong>, un proyecto creado por <strong>Roberto y Romain</strong> con una misión clara: transformar la manera en que descubres la Península de Yucatán, alejándonos del turismo masivo para ofrecer expediciones privadas, auténticas y a tu propio ritmo.",
        parrafo2: "Combinamos la interpretación cultural de guías federales certificados con <strong>fotografía profesional incluida</strong> en cada recorrido, para que vivas el presente sin preocuparte por la cámara mientras nosotros capturamos tus mejores recuerdos.",
        pilares: [
            { icono: "📸", titulo: "Fotografía Pro", desc: "Sesión documental incluida durante toda tu experiencia." },
            { icono: "🧭", titulo: "100% Privado", desc: "Itinerarios flexibles diseñados a la medida de tu grupo." },
            { icono: "🌱", titulo: "Impacto Local", desc: "Apoyo directo a comunidades mayas y conservación." }
        ],
        btnAgendar: "📞 Conócenos en una Llamada",
        btnCerrar: "Volver a mi Cotización"
    },
    en: {
        titulo: "🌿 About Us",
        tipoMedia: "galeria",
        videoUrl: "",
        fotos: [
            "img/portada/Portada.webp",
            "img/portada/Portada2.webp",
            "img/portada/Portada4.webp"
        ],
        parrafo1: "We are <strong>Vía Há México</strong>, founded by <strong>Roberto and Romain</strong> with a clear mission: transforming the way you explore the Yucatán Peninsula, moving away from mass tourism to craft private, authentic expeditions at your own pace.",
        parrafo2: "We blend certified cultural guiding with <strong>professional photography included</strong> on every journey, so you can stay present in the moment while we capture your best memories.",
        pilares: [
            { icono: "📸", titulo: "Pro Photography", desc: "Documentary photo session included throughout your tour." },
            { icono: "🧭", titulo: "100% Private", desc: "Flexible itineraries tailored specifically to your group." },
            { icono: "🌱", titulo: "Local Impact", desc: "Direct support for Mayan communities and nature." }
        ],
        btnAgendar: "📞 Meet Us on a Call",
        btnCerrar: "Back to My Quote"
    },
    fr: {
        titulo: "🌿 Qui Sommes-Nous",
        tipoMedia: "galeria",
        videoUrl: "",
        fotos: [
            "img/portada/Portada.webp",
            "img/portada/Portada2.webp",
            "img/portada/Portada4.webp"
        ],
        parrafo1: "Nous sommes <strong>Vía Há México</strong>, un projet créé par <strong>Roberto et Romain</strong> avec une mission claire : transformer votre façon de découvrir la péninsule du Yucatán, loin du tourisme de masse, pour offrir des expéditions privées, authentiques et à votre propre rythme.",
        parrafo2: "Nous allions l'accompagnement de guides culturels certifiés à une <strong>séance photo professionnelle incluse</strong> à chaque sortie, afin que vous viviez l'instant présent pendant que nous immortalisons vos plus beaux souvenirs.",
        pilares: [
            { icono: "📸", titulo: "Photo Pro", desc: "Séance photo documentaire incluse tout au long de l'expérience." },
            { icono: "🧭", titulo: "100% Privé", desc: "Itinéraires flexibles conçus sur mesure pour votre groupe." },
            { icono: "🌱", titulo: "Impact Local", desc: "Soutien direct aux communautés mayas et à la nature." }
        ],
        btnAgendar: "📞 Échangeons par Appel",
        btnCerrar: "Retour à mon Devis"
    }
};

let posicionCarruselQuienes = 0;

// DICCIONARIO TRILINGÜE DE RESPALDO
const traducciones = { 
    es: { 
        hero_badge: "✨ Sumérgete al Mayab",
        btn_quienes: "🌿 Quiénes Somos",
        btn_agendar: "📞 Agendar Llamada",
        tab_single: "🌅 Tour de 1 Día",
        tab_circuit: "🗺️ Circuito Via Há",
        titulo_cotizador: "Cotiza tu grupo",
        label_nombre: "Nombre",
        ph_nombre: "Escribe tu nombre completo...",
        label_idioma_guia: "🗣️ Idioma del Guía",
        opt_lang_es: "🇲🇽 Español",
        opt_lang_en: "🇬🇧 Inglés",
        opt_lang_fr: "🇫🇷 Francés",
        opt_lang_other: "Otro idioma...",
        ph_otro_idioma: "Especificar idioma...",
        label_fecha: "Fecha del Recorrido",
        label_periodo: "Período del Circuito (Fechas)",
        ph_fecha: "Selecciona una fecha o rango...",
        label_adultos: "Adultos",
        label_ninos: "Niños (-12 años)",
        label_ocasion_check: "🎉 ¿Celebran alguna ocasión especial?",
        subtexto_ocasion: "Cuéntanos qué celebran para preparar un detalle especial en su recorrido:",
        oc_cumple: "🎂 Cumpleaños",
        oc_aniv: "💍 Aniversario / Luna de miel",
        oc_prop: "💖 Propuesta de matrimonio",
        oc_grad: "🎓 Graduación / Logro especial",
        oc_otro: "✨ Otra ocasión...",
        oc_chip_cumple: "🎂 Cumpleaños",
        oc_chip_aniv: "💍 Aniversario",
        oc_chip_prop: "💖 Propuesta",
        oc_chip_grad: "🎓 Graduación",
        oc_chip_otro: "✨ Otro",
        ph_otra_ocasion: "Escribe qué celebran (ej. Bodas de plata, viaje de amigas...)",
        btn_wizard_next: "Siguiente: Ver Resumen y Total ➔",
        btn_wizard_prev: "⬅ Modificar Itinerario",
        titulo_resumen: "📋 Resumen de tu Selección",
        texto_mexcellent: "<strong>Compromiso Mexcellent:</strong> Al contratar tu experiencia con Vía Há México, el <strong>5% de tu pago</strong> se destina directamente al desarrollo sustentable de las comunidades mayas y la preservación de su entorno natural.",
        link_quienes: "Conoce nuestra historia y equipo ➔",
        label_inversion_pax: "Inversión por persona:",
        tip_ahorro: "💡 Agrega más personas para reducir el costo por viajero",
        total_estimado: "Total Estimado (Servicio Privado):",
        mexcellent_breakdown_txt: "🌱 De este total, <strong>${monto} MXN (5%)</strong> corresponden a tu <strong>Garantía Mexcellent</strong>.",
        btn_reservar: "Reservar por WhatsApp",
        footer_redes: "⭐ VISITA NUESTRAS REDES SOCIALES",
        comp_titulo_personaliza: "📍 Personaliza tu Ruta (Elige 1)",
        comp_titulo_contempla: "✨ Este tour contempla:",
        comp_ruta_completa: "📋 Ruta Integrada Completa",
        comp_ruta_completa_desc: "Este itinerario incluye toda la ruta clásica optimizada.",
        nota_flamencos: "🦩 Nota: La temporada de avistamiento de Flamencos en esta reserva natural es de Noviembre a Febrero.",
        circ_titulo: "🗺️ Itinerario del Circuito Privado (Por Días)",
        circ_dia: "☀️ DÍA",
        circ_quitar: "❌ Quitar",
        circ_elige_destino: "Elige el Destino para este día:",
        circ_ruta_dia: "📍 Ruta del Día",
        circ_agregar_dia: "➕ Agregar Siguiente Día al Itinerario",
        res_cliente: "Cliente:",
        res_destino: "Destino:",
        res_ruta: "Ruta:",
        res_idioma_guia: "Idioma del guía:",
        res_fecha: "Fecha:",
        res_periodo: "Período:",
        res_grupo: "Grupo:",
        res_adultos: "Adultos",
        res_ninos: "Niños",
        res_por_definir: "Por definir",
        res_ocasion: "Ocasión Especial:",
        res_incluye: "🟢 Incluye",
        res_incluye_circ: "🟢 Incluye el Circuito",
        res_inc_1: "Transporte privado desde tu hospedaje.",
        res_inc_2: "Guía Federal Certificado.",
        res_inc_3: "Hielera con agua.",
        res_inc_4: "Estacionamientos.",
        res_inc_5: "Peajes.",
        res_no_incluye: "🔴 No Incluye",
        res_no_inc_1: "Entradas a los sitios arqueológicos o cenotes.",
        res_no_inc_2_single: "Alimentos no especificados.",
        res_no_inc_2_circ: "Hospedaje y alimentos no especificados.",
        ahorro_badge: "🎉 ¡Ahorras ${monto} MXN ({pct}% dto. grupo)!",
        btn_entendido: "Entendido",
        alert_titulo_nombre: "Falta tu nombre",
        alert_nombre: "Por favor, ingresa tu nombre completo para personalizar tu cotización.",
        alert_titulo_fecha: "Selecciona una fecha",
        alert_fecha: "Por favor, selecciona una fecha disponible para tu recorrido.",
        alert_titulo_idioma: "Especifica el idioma",
        alert_idioma: "Por favor, especifica el idioma en el que necesitas tu guía.",
        alert_titulo_ocasion: "Ocasión especial",
        alert_ocasion: "Por favor, cuéntanos qué ocasión especial celebran.",
        alert_titulo_rango: "Revisa las fechas",
        alert_rango: "Tu itinerario está configurado para exactamente {dias} días. Por favor, selecciona un rango de exactamente {dias} días en el calendario.",
        agenda_titulo: "Agendar Llamada",
        agenda_desc: "Selecciona el día y el bloque de horario de tu preferencia para coordinar tu llamada o videollamada personalizada con el equipo.",
        agenda_p1: "1. Tu Nombre",
        agenda_p2: "2. Elige la Fecha",
        agenda_ph_fecha: "Haz clic para abrir el calendario...",
        agenda_p3: "3. Horario Disponible (Hora CDMX)",
        agenda_h1: "Mañana (9:00 AM - 12:00 PM)",
        agenda_h2: "Tarde (2:00 PM - 5:00 PM)",
        agenda_h3: "Sabatino (10:00 AM - 1:00 PM)",
        agenda_btn: "Confirmar e ir a WhatsApp ↗",
        wa_single: "¡Hola! Me interesa reservar un *TOUR PRIVADO DE 1 DÍA* con *VÍA HA' MÉXICO*:\n\n👤 *Nombre:* {nombre}\n🌴 *Destino:* {tour}\n📍 *Ruta seleccionada:* {ruta}\n🗣️ *Idioma del guía:* {idioma}\n📅 *Fecha del recorrido:* {fecha}\n👥 *Grupo:* {adultos} Adultos, {ninos} Niños{ocasion}\n💵 *Inversión por persona:* {pax}\n💰 *Total estimado:* {total}\n🌱 *Garantía Mexcellent (5%):* ${mexcellent} MXN\n\n¿Tienen disponibilidad para esta fecha?",
        wa_circ_intro: "¡Hola! Me interesa cotizar un *CIRCUITO PRIVADO MULTIDÍAS* con *VÍA HA' MÉXICO*:\n\n👤 *Nombre:* {nombre}\n🗣️ *Idioma del guía:* {idioma}\n📅 *Período del circuito:* {fecha}\n👥 *Grupo:* {adultos} Adultos, {ninos} Niños{ocasion}\n\n🗺️ *ITINERARIO PLANIFICADO ({dias} DÍAS):*",
        wa_circ_dia: "\n\n☀️ *DÍA {num}:* {tour}\n   📍 Ruta: {ruta}\n   💲 Subtotal día: ${sub} MXN",
        wa_circ_fin: "\n\n💵 *Inversión por persona:* {pax}\n💰 *TOTAL ESTIMADO DEL CIRCUITO:* {total}\n🌱 *Garantía Mexcellent (5%):* ${mexcellent} MXN\n\n¿Tienen disponibilidad para coordinar estos días con el equipo?",
        wa_agenda: "¡Hola! Soy *{nombre}* y me gustaría coordinar mi llamada de personalización de viaje con *Vía Há México*.\n\n👤 *Nombre:* {nombre}\n📅 *Fecha:* {fecha}\n⏰ *Horario propuesto:* {bloque}\n\n¿Me confirman si Roberto y Romain tienen espacio disponible?"
    }, 
    en: { 
        hero_badge: "✨ Immerse yourself in the Mayab",
        btn_quienes: "🌿 About Us",
        btn_agendar: "📞 Book a Call",
        tab_single: "🌅 1-Day Tour",
        tab_circuit: "🗺️ Vía Há Circuit",
        titulo_cotizador: "Quote your group",
        label_nombre: "Full Name",
        ph_nombre: "Enter your full name...",
        label_idioma_guia: "🗣️ Guide Language",
        opt_lang_es: "🇲🇽 Spanish",
        opt_lang_en: "🇬🇧 English",
        opt_lang_fr: "🇫🇷 French",
        opt_lang_other: "Other language...",
        ph_otro_idioma: "Specify language...",
        label_fecha: "Tour Date",
        label_periodo: "Circuit Period (Dates)",
        ph_fecha: "Select a date or date range...",
        label_adultos: "Adults",
        label_ninos: "Children (Under 12)",
        label_ocasion_check: "🎉 Are you celebrating a special occasion?",
        subtexto_ocasion: "Tell us what you are celebrating so we can prepare a special touch:",
        oc_cumple: "🎂 Birthday",
        oc_aniv: "💍 Anniversary / Honeymoon",
        oc_prop: "💖 Marriage Proposal",
        oc_grad: "🎓 Graduation / Milestone",
        oc_otro: "✨ Other occasion...",
        oc_chip_cumple: "🎂 Birthday",
        oc_chip_aniv: "💍 Anniversary",
        oc_chip_prop: "💖 Proposal",
        oc_chip_grad: "🎓 Graduation",
        oc_chip_otro: "✨ Other",
        ph_otra_ocasion: "Tell us what you're celebrating (e.g., Silver wedding, girls trip...)",
        btn_wizard_next: "Next: View Summary & Total ➔",
        btn_wizard_prev: "⬅ Edit Itinerary",
        titulo_resumen: "📋 Selection Summary",
        texto_mexcellent: "<strong>Mexcellent Commitment:</strong> When booking with Vía Há México, <strong>5% of your payment</strong> goes directly toward the sustainable development of Mayan communities and preserving their natural environment.",
        link_quienes: "Meet our story & team ➔",
        label_inversion_pax: "Investment per person:",
        tip_ahorro: "💡 Add more travelers to lower the cost per person",
        total_estimado: "Estimated Total (Private Service):",
        mexcellent_breakdown_txt: "🌱 Of this total, <strong>${monto} MXN (5%)</strong> goes to your <strong>Mexcellent Guarantee</strong>.",
        btn_reservar: "Book via WhatsApp",
        footer_redes: "⭐ FOLLOW US ON SOCIAL MEDIA",
        comp_titulo_personaliza: "📍 Customize Your Route (Choose 1)",
        comp_titulo_contempla: "✨ This tour includes:",
        comp_ruta_completa: "📋 Full Integrated Route",
        comp_ruta_completa_desc: "This itinerary includes the complete classic optimized route.",
        nota_flamencos: "🦩 Note: Flamingo sighting season in this nature reserve runs from November to February.",
        circ_titulo: "🗺️ Private Circuit Itinerary (By Day)",
        circ_dia: "☀️ DAY",
        circ_quitar: "❌ Remove",
        circ_elige_destino: "Choose the Destination for this day:",
        circ_ruta_dia: "📍 Route for Day",
        circ_agregar_dia: "➕ Add Next Day to Itinerary",
        res_cliente: "Client:",
        res_destino: "Destination:",
        res_ruta: "Route:",
        res_idioma_guia: "Guide language:",
        res_fecha: "Date:",
        res_periodo: "Period:",
        res_grupo: "Group:",
        res_adultos: "Adults",
        res_ninos: "Children",
        res_por_definir: "To be defined",
        res_ocasion: "Special Occasion:",
        res_incluye: "🟢 Included",
        res_incluye_circ: "🟢 Circuit Includes",
        res_inc_1: "Private transportation from your accommodation.",
        res_inc_2: "Certified Federal Guide.",
        res_inc_3: "Cooler with water.",
        res_inc_4: "Parking fees.",
        res_inc_5: "Road tolls.",
        res_no_incluye: "🔴 Not Included",
        res_no_inc_1: "Entrance tickets to archaeological sites or cenotes.",
        res_no_inc_2_single: "Unspecified meals.",
        res_no_inc_2_circ: "Accommodation and unspecified meals.",
        ahorro_badge: "🎉 You save ${monto} MXN ({pct}% group discount)!",
        btn_entendido: "Got it",
        alert_titulo_nombre: "Name required",
        alert_nombre: "Please enter your full name to personalize your quote.",
        alert_titulo_fecha: "Select a date",
        alert_fecha: "Please select an available date for your tour.",
        alert_titulo_idioma: "Specify language",
        alert_idioma: "Please specify the language you need for your guide.",
        alert_titulo_ocasion: "Special occasion",
        alert_ocasion: "Please tell us what special occasion you are celebrating.",
        alert_titulo_rango: "Check your dates",
        alert_rango: "Your itinerary is set for {dias} days. Please select a range of {dias} days on the calendar.",
        agenda_titulo: "Schedule a Call",
        agenda_desc: "Select your preferred day and time block to schedule a personalized call or video chat with our team.",
        agenda_p1: "1. Your Name",
        agenda_p2: "2. Choose the Date",
        agenda_ph_fecha: "Click to open calendar...",
        agenda_p3: "3. Available Time (CDMX Time)",
        agenda_h1: "Morning (9:00 AM - 12:00 PM)",
        agenda_h2: "Afternoon (2:00 PM - 5:00 PM)",
        agenda_h3: "Saturday (10:00 AM - 1:00 PM)",
        agenda_btn: "Confirm & go to WhatsApp ↗",
        wa_single: "Hello! I would like to book a *PRIVATE 1-DAY TOUR* with *VÍA HA' MÉXICO*:\n\n👤 *Name:* {nombre}\n🌴 *Destination:* {tour}\n📍 *Selected route:* {ruta}\n🗣️ *Guide language:* {idioma}\n📅 *Tour date:* {fecha}\n👥 *Group:* {adultos} Adults, {ninos} Children{ocasion}\n💵 *Per person:* {pax}\n💰 *Estimated total:* {total}\n🌱 *Mexcellent Guarantee (5%):* ${mexcellent} MXN\n\nDo you have availability for this date?",
        wa_circ_intro: "Hello! I would like to quote a *MULTI-DAY PRIVATE CIRCUIT* with *VÍA HA' MÉXICO*:\n\n👤 *Name:* {nombre}\n🗣️ *Guide language:* {idioma}\n📅 *Circuit period:* {fecha}\n👥 *Group:* {adultos} Adults, {ninos} Children{ocasion}\n\n🗺️ *PLANNED ITINERARY ({dias} DAYS):*",
        wa_circ_dia: "\n\n☀️ *DAY {num}:* {tour}\n   📍 Route: {ruta}\n   💲 Day subtotal: ${sub} MXN",
        wa_circ_fin: "\n\n💵 *Per person:* {pax}\n💰 *ESTIMATED CIRCUIT TOTAL:* {total}\n🌱 *Mexcellent Guarantee (5%):* ${mexcellent} MXN\n\nDo you have availability to coordinate these dates with the team?",
        wa_agenda: "Hello! I'm *{nombre}* and I'd like to schedule a trip-planning call with *Vía Há México*.\n\n👤 *Name:* {nombre}\n📅 *Date:* {fecha}\n⏰ *Preferred time:* {bloque}\n\nCould you confirm if Roberto and Romain are available?"
    },
    fr: { 
        hero_badge: "✨ Plongez au cœur du Mayab",
        btn_quienes: "🌿 Qui Sommes-Nous",
        btn_agendar: "📞 Planifier un Appel",
        tab_single: "🌅 Excursion 1 Jour",
        tab_circuit: "🗺️ Circuit Vía Há",
        titulo_cotizador: "Estimez votre groupe",
        label_nombre: "Nom complet",
        ph_nombre: "Entrez votre nom complet...",
        label_idioma_guia: "🗣️ Langue du Guide",
        opt_lang_es: "🇲🇽 Espagnol",
        opt_lang_en: "🇬🇧 Anglais",
        opt_lang_fr: "🇫🇷 Français",
        opt_lang_other: "Autre langue...",
        ph_otro_idioma: "Précisez la langue...",
        label_fecha: "Date de l'excursion",
        label_periodo: "Période du Circuit (Dates)",
        ph_fecha: "Sélectionnez une date ou période...",
        label_adultos: "Adultes",
        label_ninos: "Enfants (-12 ans)",
        label_ocasion_check: "🎉 Célébrez-vous une occasion spéciale ?",
        subtexto_ocasion: "Dites-nous ce que vous célébrez pour préparer une attention particulière :",
        oc_cumple: "🎂 Anniversaire",
        oc_aniv: "💍 Anniversaire de mariage / Lune de miel",
        oc_prop: "💖 Demande en mariage",
        oc_grad: "🎓 Diplôme / Réussite",
        oc_otro: "✨ Autre occasion...",
        oc_chip_cumple: "🎂 Anniversaire",
        oc_chip_aniv: "💍 Mariage / Noces",
        oc_chip_prop: "💖 Demande",
        oc_chip_grad: "🎓 Diplôme",
        oc_chip_otro: "✨ Autre",
        ph_otra_ocasion: "Précisez votre célébration (ex. Noces d'argent, voyage entre amies...)",
        btn_wizard_next: "Suivant : Voir le Résumé et Total ➔",
        btn_wizard_prev: "⬅ Modifier l'Itinéraire",
        titulo_resumen: "📋 Résumé de votre Sélection",
        texto_mexcellent: "<strong>Engagement Mexcellent :</strong> En réservant avec Vía Há México, <strong>5% de votre paiement</strong> est directement reversé au développement durable des communautés mayas et à la préservation de leur environnement.",
        link_quienes: "Découvrir notre histoire et équipe ➔",
        label_inversion_pax: "Tarif par personne :",
        tip_ahorro: "💡 Ajoutez des voyageurs pour réduire le coût par personne",
        total_estimado: "Total Estimé (Service Privé) :",
        mexcellent_breakdown_txt: "🌱 Sur ce total, <strong>${monto} MXN (5%)</strong> vont à votre <strong>Garantie Mexcellent</strong>.",
        btn_reservar: "Réserver sur WhatsApp",
        footer_redes: "⭐ SUIVEZ-NOUS SUR LES RÉSEAUX SOCIAUX",
        comp_titulo_personaliza: "📍 Personnalisez votre Itinéraire (Choix 1)",
        comp_titulo_contempla: "✨ Cette excursion comprend :",
        comp_ruta_completa: "📋 Itinéraire Complet Intégré",
        comp_ruta_completa_desc: "Cet itinéraire comprend le parcours classique complet optimisé.",
        nota_flamencos: "🦩 Note : La saison d'observation des flamants roses dans cette réserve s'étend de novembre à février.",
        circ_titulo: "🗺️ Itinéraire du Circuit Privé (Par Jour)",
        circ_dia: "☀️ JOUR",
        circ_quitar: "❌ Retirer",
        circ_elige_destino: "Choisissez la destination pour ce jour :",
        circ_ruta_dia: "📍 Itinéraire du Jour",
        circ_agregar_dia: "➕ Ajouter un Jour à l'Itinéraire",
        res_cliente: "Client :",
        res_destino: "Destination :",
        res_ruta: "Itinéraire :",
        res_idioma_guia: "Langue du guide :",
        res_fecha: "Date :",
        res_periodo: "Période :",
        res_grupo: "Groupe :",
        res_adultos: "Adultes",
        res_ninos: "Enfants",
        res_por_definir: "À définir",
        res_ocasion: "Occasion Spéciale :",
        res_incluye: "🟢 Inclus",
        res_incluye_circ: "🟢 Le Circuit Comprend",
        res_inc_1: "Transport privé depuis votre hébergement.",
        res_inc_2: "Guide Fédéral Certifié.",
        res_inc_3: "Glacière avec eau.",
        res_inc_4: "Parkings.",
        res_inc_5: "Péages.",
        res_no_incluye: "🔴 Non Inclus",
        res_no_inc_1: "Entrées aux sites archéologiques ou cénotes.",
        res_no_inc_2_single: "Repas non spécifiés.",
        res_no_inc_2_circ: "Hébergement et repas non spécifiés.",
        ahorro_badge: "🎉 Vous économisez ${monto} MXN ({pct}% remise groupe) !",
        btn_entendido: "Compris",
        alert_titulo_nombre: "Nom requis",
        alert_nombre: "Veuillez saisir votre nom complet pour personnaliser votre devis.",
        alert_titulo_fecha: "Sélectionnez une date",
        alert_fecha: "Veuillez sélectionner une date disponible pour votre excursion.",
        alert_titulo_idioma: "Précisez la langue",
        alert_idioma: "Veuillez préciser la langue souhaitée pour votre guide.",
        alert_titulo_ocasion: "Occasion spéciale",
        alert_ocasion: "Veuillez nous indiquer quelle occasion spéciale vous célébrez.",
        alert_titulo_rango: "Vérifiez vos dates",
        alert_rango: "Votre itinéraire est prévu pour {dias} jours. Veuillez sélectionner une période de {dias} jours sur le calendrier.",
        agenda_titulo: "Planifier un Appel",
        agenda_desc: "Sélectionnez le jour et le créneau horaire de votre choix pour organiser un appel personnalisé avec notre équipe.",
        agenda_p1: "1. Votre Nom",
        agenda_p2: "2. Choisissez la Date",
        agenda_ph_fecha: "Cliquez pour ouvrir le calendrier...",
        agenda_p3: "3. Créneau Disponible (Heure CDMX)",
        agenda_h1: "Matin (9h00 - 12h00)",
        agenda_h2: "Après-midi (14h00 - 17h00)",
        agenda_h3: "Samedi (10h00 - 13h00)",
        agenda_btn: "Confirmer et aller sur WhatsApp ↗",
        wa_single: "Bonjour ! Je souhaite réserver une *EXCURSION PRIVÉE D'UN JOUR* avec *VÍA HA' MÉXICO* :\n\n👤 *Nom :* {nombre}\n🌴 *Destination :* {tour}\n📍 *Itinéraire choisi :* {ruta}\n🗣️ *Langue du guide :* {idioma}\n📅 *Date de l'excursion :* {fecha}\n👥 *Groupe :* {adultos} Adultes, {ninos} Enfants{ocasion}\n💵 *Tarif par personne :* {pax}\n💰 *Total estimé :* {total}\n🌱 *Garantie Mexcellent (5%) :* ${mexcellent} MXN\n\nAvez-vous des disponibilités pour cette date ?",
        wa_circ_intro: "Bonjour ! Je souhaite un devis pour un *CIRCUIT PRIVÉ MULTI-JOURS* avec *VÍA HA' MÉXICO* :\n\n👤 *Nom :* {nombre}\n🗣️ *Langue du guide :* {idioma}\n📅 *Période du circuit :* {fecha}\n👥 *Groupe :* {adultos} Adultes, {ninos} Enfants{ocasion}\n\n🗺️ *ITINÉRAIRE PRÉVU ({dias} JOURS) :*",
        wa_circ_dia: "\n\n☀️ *JOUR {num} :* {tour}\n   📍 Itinéraire : {ruta}\n   💲 Sous-total jour : ${sub} MXN",
        wa_circ_fin: "\n\n💵 *Tarif par personne :* {pax}\n💰 *TOTAL ESTIMÉ DU CIRCUIT :* {total}\n🌱 *Garantie Mexcellent (5%) :* ${mexcellent} MXN\n\nAvez-vous des disponibilités pour organiser ces journées avec l'équipe ?",
        wa_agenda: "Bonjour ! Je suis *{nombre}* et j'aimerais planifier un appel de personnalisation de voyage avec *Vía Há México*.\n\n👤 *Nom :* {nombre}\n📅 *Date :* {fecha}\n⏰ *Créneau souhaité :* {bloque}\n\nPouvez-vous me confirmer si Roberto et Romain sont disponibles ?"
    }
};

function t(key) {
    const dic = traducciones[idiomaActual] || traducciones.es;
    return dic[key] || traducciones.es[key] || "";
}

function getTourNombre(idTour) {
    const item = catalogoToursDinamico[idTour];
    if (!item) return idTour;
    return item.txt[idiomaActual] || item.txt.es || idTour;
}

function getTourDescripcion(idTour) {
    const item = catalogoToursDinamico[idTour];
    if (!item) return "";
    return item.desc[idiomaActual] || item.desc.es || "";
}

function getTourComplementos(idTour) {
    const item = catalogoToursDinamico[idTour];
    if (!item) return [];
    const arr = item.complementos[idiomaActual];
    return (arr && arr.length > 0) ? arr : (item.complementos.es || []);
}

function getTourComplementoPorIndice(idTour, idx) {
    const lista = getTourComplementos(idTour);
    if (lista.length === 0) return "Ruta Fija Corrida";
    return lista[idx] !== undefined ? lista[idx] : lista[0];
}

// OPERACIÓN SEGURA DE ANALÍTICAS
const safeGtag = (eventName, params) => {
    try {
        if (typeof gtag === 'function') {
            gtag('event', eventName, params);
        } else {
            console.warn(`[gtag simulado]: Evento '${eventName}' registrado con parámetros`, params);
        }
    } catch (e) {
        console.error("Error al enviar métricas a Analytics:", e);
    }
};

/* ==========================================================================
   MODAL QUIÉNES SOMOS
   ========================================================================== */
function abrirQuienesSomos(origen = 'barra_superior') {
    const modal = document.getElementById('modal-quienes-somos');
    const contenedor = document.getElementById('contenedor-render-quienes');
    if (!modal || !contenedor) return;

    const info = contenidoQuienesSomos[idiomaActual] || contenidoQuienesSomos.es;
    posicionCarruselQuienes = 0;

    let htmlMedia = "";
    if (info.tipoMedia === "video" && info.videoUrl) {
        if (info.videoUrl.endsWith(".mp4")) {
            htmlMedia = `
                <div class="quienes-video-wrapper">
                    <video src="${info.videoUrl}" controls playsinline></video>
                </div>`;
        } else {
            htmlMedia = `
                <div class="quienes-video-wrapper">
                    <iframe src="${info.videoUrl}" title="Vía Há México" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
                </div>`;
        }
    } else if (info.fotos && info.fotos.length > 0) {
        let slidesHtml = info.fotos.map(src => `<img src="${src}" alt="Equipo Vía Há México">`).join('');
        htmlMedia = `
            <div class="carousel-container" style="margin: 15px 0; border: 2px solid var(--executive-dark);">
                <button type="button" class="carousel-btn prev" onclick="moverCarruselQuienes(-1)">&#10094;</button>
                <div class="carousel-track" id="track-quienes-somos">
                    ${slidesHtml}
                </div>
                <button type="button" class="carousel-btn next" onclick="moverCarruselQuienes(1)">&#10095;</button>
            </div>`;
    }

    let pilaresHtml = info.pilares.map(p => `
        <div class="quienes-pilar-item">
            <div class="quienes-pilar-icono">${p.icono}</div>
            <div class="quienes-pilar-titulo">${p.titulo}</div>
            <div class="quienes-pilar-desc">${p.desc}</div>
        </div>
    `).join('');

    contenedor.innerHTML = `
        <h3 class="section-title" style="margin-top:0;">${info.titulo}</h3>
        ${htmlMedia}
        <p class="quienes-historia-texto">${info.parrafo1}</p>
        <p class="quienes-historia-texto">${info.parrafo2}</p>
        <div class="quienes-pilares-grid">
            ${pilaresHtml}
        </div>
        <div class="quienes-acciones-row">
            <button type="button" class="btn-quienes-secundario" onclick="cerrarQuienesSomos(); dispararAgendado();">${info.btnAgendar}</button>
            <button type="button" class="btn-whatsapp" style="flex:1; margin-top:0; border:none; cursor:pointer; font-size:18px; padding:13px;" onclick="cerrarQuienesSomos()">${info.btnCerrar}</button>
        </div>
    `;

    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    safeGtag('apertura_quienes_somos', { 'origen_clic': origen, 'idioma': idiomaActual });
}

function cerrarQuienesSomos() {
    const modal = document.getElementById('modal-quienes-somos');
    const contenedor = document.getElementById('contenedor-render-quienes');
    if (modal) modal.style.display = 'none';
    if (contenedor) contenedor.innerHTML = '';
    document.body.style.overflow = '';
}

function moverCarruselQuienes(direccion) {
    const track = document.getElementById('track-quienes-somos');
    if (!track) return;
    const imgs = track.querySelectorAll('img');
    if (imgs.length === 0) return;

    posicionCarruselQuienes += direccion;
    if (posicionCarruselQuienes >= imgs.length) posicionCarruselQuienes = 0;
    if (posicionCarruselQuienes < 0) posicionCarruselQuienes = imgs.length - 1;

    track.style.transform = `translateX(${posicionCarruselQuienes * -100}%)`;
}

/* ==========================================================================
   PERSISTENCIA DE ESTADO EN LOCALSTORAGE
   ========================================================================== */
function guardarEstadoEnNavegador() {
    if (restaurandoEstado) return;
    try {
        const selectTour = document.getElementById('tour-select');
        const nombreInput = document.getElementById('nombre-cliente');
        const selectIdioma = document.getElementById('select-idioma-global');
        const inputOtroIdioma = document.getElementById('input-otro-idioma-global');
        const checkOcasion = document.getElementById('check-ocasion-especial');
        const inputOtraOcasion = document.getElementById('input-otra-ocasion');

        const estadoGuardar = {
            modalidadActiva,
            singleTour: selectTour ? selectTour.value : singleTourSeleccionado,
            singleComplementoIndex,
            circuitoEstado,
            nombreCliente: nombreInput ? nombreInput.value : "",
            idiomaGuia: selectIdioma ? selectIdioma.value : "Español",
            otroIdioma: inputOtroIdioma ? inputOtroIdioma.value : "",
            fechaSeleccionada,
            adultos,
            ninos,
            ocasionActiva: checkOcasion ? checkOcasion.checked : false,
            ocasionTipo: ocasionEspecialSeleccionada,
            otraOcasion: inputOtraOcasion ? inputOtraOcasion.value : "",
            idiomaInterfaz: idiomaActual
        };

        localStorage.setItem(STORAGE_KEY, JSON.stringify(estadoGuardar));
    } catch (e) {
        console.warn("No se pudo guardar en localStorage:", e);
    }
}

function cargarEstadoDesdeNavegador() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        return JSON.parse(raw);
    } catch (e) {
        console.warn("No se pudo leer localStorage:", e);
        return null;
    }
}

/* ==========================================================================
   SISTEMA DE AVISOS PERSONALIZADOS
   ========================================================================== */
function mostrarAlertaViaHa(mensaje, titulo = "Un momento", icono = "✨", idElementoEnfocar = null) {
    const modal = document.getElementById('modal-alerta-viaha');
    const elTitulo = document.getElementById('alerta-viaha-titulo');
    const elMensaje = document.getElementById('alerta-viaha-mensaje');
    const elIcono = document.getElementById('alerta-viaha-icono');
    const btnOk = document.getElementById('btn-alerta-ok');

    if (!modal || !elMensaje) {
        alert(mensaje);
        return;
    }

    if (elTitulo) elTitulo.innerText = titulo;
    if (elIcono) elIcono.innerText = icono;
    if (btnOk) btnOk.innerText = t('btn_entendido');
    elMensaje.innerText = mensaje;
    elementoEnfocarTrasAlerta = idElementoEnfocar;

    modal.style.display = 'flex';
}

function cerrarAlertaViaHa() {
    const modal = document.getElementById('modal-alerta-viaha');
    if (modal) modal.style.display = 'none';

    if (elementoEnfocarTrasAlerta) {
        const target = document.getElementById(elementoEnfocarTrasAlerta);
        if (target) {
            setTimeout(() => target.focus(), 100);
        }
        elementoEnfocarTrasAlerta = null;
    }
}

/* ==========================================================================
   LÓGICA DE OCASIÓN ESPECIAL
   ========================================================================== */
function toggleOcasionEspecial() {
    const check = document.getElementById('check-ocasion-especial');
    const contenedor = document.getElementById('ocasion-contenido-desplegable');
    if (!check || !contenedor) return;

    if (check.checked) {
        contenedor.style.display = 'block';
    } else {
        contenedor.style.display = 'none';
    }
    calcular();
}

function seleccionarOcasion(valor) {
    ocasionEspecialSeleccionada = valor;

    const selectPc = document.getElementById('select-ocasion-pc');
    if (selectPc && selectPc.value !== valor) {
        selectPc.value = valor;
    }

    document.querySelectorAll('.ocasion-chip').forEach(chip => {
        if (chip.getAttribute('data-val') === valor) {
            chip.classList.add('active');
        } else {
            chip.classList.remove('active');
        }
    });

    const wrapperOtra = document.getElementById('wrapper-otra-ocasion');
    const inputOtra = document.getElementById('input-otra-ocasion');
    if (wrapperOtra) {
        if (valor === 'Otro') {
            wrapperOtra.style.display = 'block';
            if (inputOtra && !restaurandoEstado) inputOtra.focus();
        } else {
            wrapperOtra.style.display = 'none';
        }
    }

    calcular();
}

function obtenerTextoOcasionEspecial() {
    const check = document.getElementById('check-ocasion-especial');
    if (!check || !check.checked) return "";

    const mapaOcasion = {
        "Cumpleaños": t('oc_chip_cumple').replace(/^[^\s]+\s/, ''),
        "Aniversario / Luna de miel": t('oc_aniv').replace(/^[^\s]+\s/, ''),
        "Propuesta de matrimonio": t('oc_prop').replace(/^[^\s]+\s/, ''),
        "Graduación / Logro": t('oc_grad').replace(/^[^\s]+\s/, '')
    };

    if (ocasionEspecialSeleccionada === 'Otro') {
        const inputOtra = document.getElementById('input-otra-ocasion');
        const textoLibre = inputOtra ? inputOtra.value.trim() : "";
        const baseOtro = t('oc_chip_otro').replace(/^[^\s]+\s/, '');
        return textoLibre ? `${baseOtro} (${textoLibre})` : baseOtro;
    }
    return mapaOcasion[ocasionEspecialSeleccionada] || ocasionEspecialSeleccionada;
}

function obtenerIdiomaGuiaTexto() {
    const selectIdioma = document.getElementById('select-idioma-global');
    const val = selectIdioma ? selectIdioma.value : "Español";
    if (val === "Español") return t('opt_lang_es');
    if (val === "Inglés") return t('opt_lang_en');
    if (val === "Francés") return t('opt_lang_fr');
    if (val === "Otro") {
        const inputOtro = document.getElementById('input-otro-idioma-global');
        const valOtro = inputOtro ? inputOtro.value.trim() : "";
        return valOtro ? `${valOtro}` : t('res_por_definir');
    }
    return val;
}

function obtenerFechaFormateadaResumen() {
    if (!fechaSeleccionada) return t('res_por_definir');
    const formatearParte = (iso) => {
        const partes = iso.trim().split('-');
        if (partes.length === 3) return `${partes[2]}/${partes[1]}/${partes[0]}`;
        return iso;
    };
    const sep = fechaSeleccionada.includes(' to ') ? ' to ' : (fechaSeleccionada.includes(' au ') ? ' au ' : (fechaSeleccionada.includes(' a ') ? ' a ' : null));
    if (sep) {
        const [inicio, fin] = fechaSeleccionada.split(sep);
        if (idiomaActual === 'en') return `From ${formatearParte(inicio)} to ${formatearParte(fin)}`;
        if (idiomaActual === 'fr') return `Du ${formatearParte(inicio)} au ${formatearParte(fin)}`;
        return `Del ${formatearParte(inicio)} al ${formatearParte(fin)}`;
    }
    return formatearParte(fechaSeleccionada);
}

function obtenerEstadoActualConfiguracion() {
    let tourSel = "";
    let rutaSel = "";

    if (modalidadActiva === 'single') {
        const select = document.getElementById('tour-select');
        const idTour = select ? select.value : singleTourSeleccionado;
        tourSel = getTourNombre(idTour);
        rutaSel = getTourComplementoPorIndice(idTour, singleComplementoIndex);
    } else {
        tourSel = "Circuito Vía Há (Multi-Días)";
        let itinerarioResumen = [];
        circuitoEstado.forEach((diaObj, idx) => {
            const numDia = idx + 1;
            const tourDiaTxt = getTourNombre(diaObj.tour);
            const compSelDia = getTourComplementoPorIndice(diaObj.tour, diaObj.complementoIdx || 0);
            itinerarioResumen.push(`Día ${numDia}: ${tourDiaTxt} (${compSelDia})`);
        });
        rutaSel = itinerarioResumen.join(' | ');
    }
    return { 
        tour: tourSel, 
        ruta: rutaSel
    };
}

// ENDPOINTS DE LA API (Google Apps Script)
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxVzx_Z7OLKF3bCrSXDMBhlfGcuD3X0EoRRqLPq6PoLjepuxHHLxaqVePIW4AtqNNvK/exec';
const API_BLOQUEOS = `${APPS_SCRIPT_URL}?sheet=bloqueos`; 
const API_CATALOGO = `${APPS_SCRIPT_URL}?sheet=catalogo_tours`; 
const API_QUIENES = `${APPS_SCRIPT_URL}?sheet=config_quienes_somos`;
const API_TEXTOS = `${APPS_SCRIPT_URL}?sheet=textos_web`;

const posicionesCarrusel = { cenotes: 0, chichen: 0, coloradas: 0, uxmal: 0, celestun: 0, campeche: 0 }; 
const intervalosCarrusel = { cenotes: null, chichen: null, coloradas: null, uxmal: null, celestun: null, campeche: null }; 

/* ==========================================================================
   GESTIÓN DE ESTADO PERSISTENTE DEL CIRCUITO
   ========================================================================== */
function inicializarEstadoCircuitoSiVacio() {
    const llaves = Object.keys(catalogoToursDinamico);
    if (llaves.length === 0) return;

    if (circuitoEstado.length < 2) {
        const tour1 = llaves[0];
        const tour2 = llaves[1] || llaves[0];
        circuitoEstado = [
            { tour: tour1, complementoIdx: 0 },
            { tour: tour2, complementoIdx: 0 }
        ];
    }
}

function actualizarComplementoDiaCircuito(dia, indiceComplemento) {
    const idx = dia - 1;
    if (circuitoEstado[idx]) {
        circuitoEstado[idx].complementoIdx = parseInt(indiceComplemento, 10) || 0;
    }
    actualizarDependenciasFecha();
}

/* ==========================================================================
   FUNCIONES DE INTERFAZ PRINCIPALES 
   ========================================================================== */
function cambiarModalidad(tipo, conservarFecha = false) {
    try {
        modalidadActiva = tipo;
        
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        const mainContainer = document.getElementById('viaha-main-container');

        if (tipo === 'single') {
            const tabSingle = document.getElementById('tab-single');
            if (tabSingle) tabSingle.classList.add('active');
            const lblFecha = document.getElementById('label-fecha-dinamica');
            if (lblFecha) lblFecha.innerText = t('label_fecha');
            if (mainContainer) {
                mainContainer.classList.remove('modo-circuito-activo'); 
                mainContainer.classList.add('modo-single-activo'); 
            }
        } else {
            const tabCircuit = document.getElementById('tab-circuit');
            if (tabCircuit) tabCircuit.classList.add('active');
            const lblFecha = document.getElementById('label-fecha-dinamica');
            if (lblFecha) lblFecha.innerText = t('label_periodo');
            if (mainContainer) {
                mainContainer.classList.add('modo-circuito-activo');    
                mainContainer.classList.remove('modo-single-activo'); 
            }
            inicializarEstadoCircuitoSiVacio();
            if (!restaurandoEstado) irPaso(1); 
        }
        
        renderizarEstructuraSegunModalidad();
        actualizarDependenciasFecha(conservarFecha); 

        if (!restaurandoEstado) {
            safeGtag('cambio_modalidad_cotizador', { 'modalidad_activa': tipo });
        }
    } catch (err) {
        console.error("⚠️ Error controlado en cambiarModalidad:", err.message);
    }
}

function irPaso(paso) {
    if (window.innerWidth < 850) {
        if (paso === 2 && !restaurandoEstado) {
            const nombreInput = document.getElementById('nombre-cliente');
            const nombreVal = nombreInput ? nombreInput.value.trim() : "";

            if (!nombreVal) {
                mostrarAlertaViaHa(t('alert_nombre'), t('alert_titulo_nombre'), "👤", "nombre-cliente");
                return;
            }

            if (!fechaSeleccionada) {
                mostrarAlertaViaHa(t('alert_fecha'), t('alert_titulo_fecha'), "📅");
                return;
            }

            const selectIdioma = document.getElementById('select-idioma-global');
            if (selectIdioma && selectIdioma.value === 'Otro') {
                const inputOtroIdioma = document.getElementById('input-otro-idioma-global');
                if (!inputOtroIdioma || !inputOtroIdioma.value.trim()) {
                    mostrarAlertaViaHa(t('alert_idioma'), t('alert_titulo_idioma'), "🗣️", "input-otro-idioma-global");
                    return;
                }
            }

            const checkOcasion = document.getElementById('check-ocasion-especial');
            if (checkOcasion && checkOcasion.checked && ocasionEspecialSeleccionada === 'Otro') {
                const inputOtraOcasion = document.getElementById('input-otra-ocasion');
                if (!inputOtraOcasion || !inputOtraOcasion.value.trim()) {
                    mostrarAlertaViaHa(t('alert_ocasion'), t('alert_titulo_ocasion'), "🎉", "input-otra-ocasion");
                    return;
                }
            }
        }

        document.querySelectorAll('.wizard-step').forEach(el => el.classList.remove('active'));
        document.querySelectorAll(`.wizard-step[data-step="${paso}"]`).forEach(el => el.classList.add('active'));
        
        const dot1 = document.getElementById('dot-1');
        const dot2 = document.getElementById('dot-2');
        const line1 = document.getElementById('line-1');

        if (paso === 1) {
            if (dot1) { dot1.classList.add('active'); dot1.classList.remove('completed'); dot1.innerHTML = '1'; }
            if (dot2) { dot2.classList.remove('active', 'completed'); }
            if (line1) { line1.classList.remove('completed-line'); }
        } else if (paso === 2) {
            if (dot1) { dot1.classList.remove('active'); dot1.classList.add('completed'); dot1.innerHTML = '✓'; }
            if (dot2) { dot2.classList.add('active'); } 
            if (line1) { line1.classList.add('completed-line'); }
        }
        
        const mainCont = document.getElementById('viaha-main-container');
        if (mainCont) {
            const topPos = mainCont.offsetTop;
            window.scrollTo({ top: topPos - 20, behavior: 'smooth' });
        }
        pasoActual = paso;

        safeGtag('cambio_paso_wizard', { 'paso_actual': paso });
    }
}

async function inicializarSistema() {  
      while (typeof flatpickr === 'undefined') {  
          await new Promise(resolve => setTimeout(resolve, 100));  
      }  
      try {          
          await Promise.all([
              cargarBloqueos(),
              descargarYProcesarCatalogo(),
              cargarConfigQuienesSomos(),
              cargarTextosWebDinamicos()
          ]);
          restaurarEstadoPrevio();
      } catch (error) {  
          console.error("❌ Error Crítico en inicialización:", error.message);  
      }  
}  

async function cargarTextosWebDinamicos() {
    try {
        const res = await fetch(API_TEXTOS);
        if (!res.ok) return;
        const filas = await res.json();
        if (!Array.isArray(filas) || filas.length === 0) return;

        filas.forEach(fila => {
            const clave = fila.clave ? fila.clave.trim() : "";
            if (!clave) return;
            if (fila.es && fila.es.trim() !== "") traducciones.es[clave] = fila.es.trim();
            if (fila.en && fila.en.trim() !== "") traducciones.en[clave] = fila.en.trim();
            if (fila.fr && fila.fr.trim() !== "") traducciones.fr[clave] = fila.fr.trim();
        });
    } catch (e) {
    }
}

async function cargarConfigQuienesSomos() {
    try {
        const res = await fetch(API_QUIENES);
        if (!res.ok) return;
        const filas = await res.json();
        if (!Array.isArray(filas) || filas.length === 0) return;

        const cfg = filas[0];
        const tipoMedia = cfg.tipo_media ? cfg.tipo_media.trim().toLowerCase() : "galeria";
        const videoUrl = cfg.video_url ? cfg.video_url.trim() : "";
        const fotosArr = cfg.fotos ? cfg.fotos.split('|').map(s => s.trim()).filter(Boolean) : contenidoQuienesSomos.es.fotos;

        ['es', 'en', 'fr'].forEach(lang => {
            contenidoQuienesSomos[lang].tipoMedia = tipoMedia;
            contenidoQuienesSomos[lang].videoUrl = videoUrl;
            contenidoQuienesSomos[lang].fotos = fotosArr;
            if (cfg[`titulo_${lang}`] && cfg[`titulo_${lang}`].trim()) {
                contenidoQuienesSomos[lang].titulo = cfg[`titulo_${lang}`].trim();
            }
            if (cfg[`parrafo1_${lang}`] && cfg[`parrafo1_${lang}`].trim()) {
                contenidoQuienesSomos[lang].parrafo1 = cfg[`parrafo1_${lang}`].trim();
            }
            if (cfg[`parrafo2_${lang}`] && cfg[`parrafo2_${lang}`].trim()) {
                contenidoQuienesSomos[lang].parrafo2 = cfg[`parrafo2_${lang}`].trim();
            }

            [0, 1, 2].forEach(idx => {
                const n = idx + 1;
                if (cfg[`pilar${n}_icono`] && cfg[`pilar${n}_icono`].trim()) {
                    contenidoQuienesSomos[lang].pilares[idx].icono = cfg[`pilar${n}_icono`].trim();
                }
                if (cfg[`pilar${n}_titulo_${lang}`] && cfg[`pilar${n}_titulo_${lang}`].trim()) {
                    contenidoQuienesSomos[lang].pilares[idx].titulo = cfg[`pilar${n}_titulo_${lang}`].trim();
                }
                if (cfg[`pilar${n}_desc_${lang}`] && cfg[`pilar${n}_desc_${lang}`].trim()) {
                    contenidoQuienesSomos[lang].pilares[idx].desc = cfg[`pilar${n}_desc_${lang}`].trim();
                }
            });
        });
    } catch (e) {
    }
}

function restaurarEstadoPrevio() {
    const guardado = cargarEstadoDesdeNavegador();
    if (!guardado) {
        aplicarTextosEstaticosIdioma();
        actualizarDependenciasFecha(false);
        return;
    }

    restaurandoEstado = true;
    try {
        if (guardado.idiomaInterfaz && traducciones[guardado.idiomaInterfaz]) {
            idiomaActual = guardado.idiomaInterfaz;
            const selPc = document.getElementById('lang-switch');
            const selMob = document.getElementById('lang-switch-mobile');
            if (selPc) selPc.value = idiomaActual;
            if (selMob) selMob.value = idiomaActual;
        }

        aplicarTextosEstaticosIdioma();
        renderizarCatalogoHTML();

        if (typeof guardado.nombreCliente === 'string') {
            const elNombre = document.getElementById('nombre-cliente');
            if (elNombre) elNombre.value = guardado.nombreCliente;
        }

        if (guardado.idiomaGuia) {
            const elIdioma = document.getElementById('select-idioma-global');
            if (elIdioma) {
                elIdioma.value = guardado.idiomaGuia;
                toggleOtroIdioma(guardado.idiomaGuia);
            }
            if (guardado.idiomaGuia === 'Otro' && guardado.otroIdioma) {
                const elOtroIdioma = document.getElementById('input-otro-idioma-global');
                if (elOtroIdioma) elOtroIdioma.value = guardado.otroIdioma;
            }
        }

        if (typeof guardado.adultos === 'number' && guardado.adultos >= 2) {
            adultos = guardado.adultos;
            const elAd = document.getElementById('qty-adultos');
            if (elAd) elAd.innerText = adultos;
        }

        if (typeof guardado.ninos === 'number' && guardado.ninos >= 0) {
            ninos = guardado.ninos;
            const elNi = document.getElementById('qty-ninos');
            if (elNi) elNi.innerText = ninos;
        }

        if (guardado.ocasionActiva) {
            const checkOc = document.getElementById('check-ocasion-especial');
            if (checkOc) {
                checkOc.checked = true;
                toggleOcasionEspecial();
            }
            if (guardado.ocasionTipo) {
                seleccionarOcasion(guardado.ocasionTipo);
            }
            if (guardado.ocasionTipo === 'Otro' && guardado.otraOcasion) {
                const elOtraOc = document.getElementById('input-otra-ocasion');
                if (elOtraOc) elOtraOc.value = guardado.otraOcasion;
            }
        }

        if (guardado.singleTour && catalogoToursDinamico[guardado.singleTour]) {
            singleTourSeleccionado = guardado.singleTour;
            const elTour = document.getElementById('tour-select');
            if (elTour) elTour.value = guardado.singleTour;
        }
        if (typeof guardado.singleComplementoIndex === 'number') {
            singleComplementoIndex = guardado.singleComplementoIndex;
        }

        if (Array.isArray(guardado.circuitoEstado) && guardado.circuitoEstado.length >= 2) {
            const validos = guardado.circuitoEstado.filter(d => d && catalogoToursDinamico[d.tour]).map(d => ({
                tour: d.tour,
                complementoIdx: typeof d.complementoIdx === 'number' ? d.complementoIdx : 0
            }));
            if (validos.length >= 2) {
                circuitoEstado = validos;
            }
        }

        fechaSeleccionada = guardado.fechaSeleccionada || "";

        const mod = (guardado.modalidadActiva === 'circuit') ? 'circuit' : 'single';
        cambiarModalidad(mod, true);

        if (fechaSeleccionada && fp) {
            if (fechaSeleccionada.includes(' to ')) {
                const fechasArr = fechaSeleccionada.split(' to ').map(f => f.trim());
                fp.setDate(fechasArr, false);
            } else {
                fp.setDate(fechaSeleccionada, false);
            }
        }

    } catch (e) {
        console.warn("Error al restaurar estado:", e);
    } finally {
        restaurandoEstado = false;
        calcular();
    }
}

async function descargarYProcesarCatalogo() {
    try {
        const respuesta = await fetch(API_CATALOGO);
        const filas = await respuesta.json();
        
        const hoy = new Date().toISOString().split('T')[0];
        catalogoToursDinamico = {};

        filas.forEach(fila => {
            if (fila.estado !== 'activo') return;
            if (fila.fecha_inicio && fila.fecha_inicio !== 'siempre' && hoy < fila.fecha_inicio) return;
            if (fila.fecha_fin && fila.fecha_fin !== 'siempre' && hoy > fila.fecha_fin) return;

            const id = fila.id_tour.trim();
            
            const compEs = fila.complementos ? fila.complementos.split('|').map(s => s.trim()) : [];
            const compEn = fila.complementos_en ? fila.complementos_en.split('|').map(s => s.trim()) : compEs;
            const compFr = fila.complementos_fr ? fila.complementos_fr.split('|').map(s => s.trim()) : compEs;

            const imagenesArr = fila.imagenes ? fila.imagenes.split('|').map(s => s.trim()) : []; 
            
            const precios2 = fila.precios_pax_2 ? fila.precios_pax_2.split('|').map(s => parseFloat(s.trim())) : [];
            const precios3 = fila.precios_pax_3 ? fila.precios_pax_3.split('|').map(s => parseFloat(s.trim())) : [];
            const precios4 = fila.precios_pax_4 ? fila.precios_pax_4.split('|').map(s => parseFloat(s.trim())) : [];

            let tarifasPorIndice = {};
            const totalOpciones = Math.max(compEs.length, 1);
            for (let i = 0; i < totalOpciones; i++) {
                tarifasPorIndice[i] = {
                    2: precios2[i] || 0,
                    3: precios3[i] || 0,
                    4: precios4[i] || 0
                };
            }

            const factorAlta = fila.factor_alta ? parseFloat(fila.factor_alta.trim()) : 1.0;
            const inicioAlta = fila.inicio_alta ? fila.inicio_alta.trim() : "";
            const finAlta = fila.fin_alta ? fila.fin_alta.trim() : "";

            const nomEs = fila.nombre_tour ? fila.nombre_tour.trim() : id;
            const nomEn = (fila.nombre_tour_en && fila.nombre_tour_en.trim() !== "") ? fila.nombre_tour_en.trim() : nomEs;
            const nomFr = (fila.nombre_tour_fr && fila.nombre_tour_fr.trim() !== "") ? fila.nombre_tour_fr.trim() : nomEs;

            const descEs = (fila.descripcion && fila.descripcion.trim() !== "") ? fila.descripcion.trim() : "";
            const descEn = (fila.descripcion_en && fila.descripcion_en.trim() !== "") ? fila.descripcion_en.trim() : descEs;
            const descFr = (fila.descripcion_fr && fila.descripcion_fr.trim() !== "") ? fila.descripcion_fr.trim() : descEs;

            catalogoToursDinamico[id] = {
                complementos: { es: compEs, en: compEn, fr: compFr },
                txt: { es: nomEs, en: nomEn, fr: nomFr },
                desc: { es: descEs, en: descEn, fr: descFr },
                imagenes: imagenesArr,
                cat: fila.categoria ? fila.categoria.trim() : "arqueologia",
                tarifas: tarifasPorIndice,
                estacionalidad: { factor: factorAlta, inicio: inicioAlta, fin: finAlta }
            };
        });

        const llaves = Object.keys(catalogoToursDinamico);
        if (llaves.length > 0 && !singleTourSeleccionado) {
            singleTourSeleccionado = llaves[0];
        }

        inicializarEstadoCircuitoSiVacio();
        renderizarCatalogoHTML();
        renderizarEstructuraSegunModalidad();

    } catch (error) {
        console.error("❌ Error en Catálogo Dinámico:", error);
    }
}

function renderizarCatalogoHTML() {
    const selectHTML = document.getElementById('tour-select');
    const contenedorTarjetas = document.getElementById('catalogo-tarjetas-tours');
    
    let opcionesSelect = "";
    let htmlTarjetasDinamicas = "";

    Object.keys(catalogoToursDinamico).forEach(id => {
        const item = catalogoToursDinamico[id];
        const nombreLocalizado = getTourNombre(id);
        const descLocalizada = getTourDescripcion(id);

        opcionesSelect += `<option value="${id}">${nombreLocalizado.toUpperCase()}</option>`;

        let htmlImagenesCarrusel = "";
        item.imagenes.forEach(img => {
            htmlImagenesCarrusel += `<img src="img/${id}/${img}" alt="${nombreLocalizado}" class="tour-card-img">`;
        });

        let htmlBloqueDescripcion = descLocalizada !== "" ? `<div class="tour-main-description">${descLocalizada}</div>` : "";

        htmlTarjetasDinamicas += `
            <div id="info-${id}" class="tour-info-card"> 
                <div class="carousel-container"> 
                    <button type="button" class="carousel-btn prev" onclick="moverCarrusel('${id}', -1)">&#10094;</button> 
                    <div class="carousel-track" id="track-${id}"> 
                        ${htmlImagenesCarrusel}
                    </div> 
                    <button type="button" class="carousel-btn next" onclick="moverCarrusel('${id}', 1)">&#10095;</button> 
                </div> 
                <div class="tour-title-wrapper"> 
                    <div class="dynamic-tour-logo-container logo-c1"></div> 
                    <h3 class="section-title">${nombreLocalizado}</h3> 
                </div> 
                ${htmlBloqueDescripcion} 
            </div>`;
    });

    if (selectHTML) {
        selectHTML.innerHTML = opcionesSelect;
        if (singleTourSeleccionado && catalogoToursDinamico[singleTourSeleccionado]) {
            selectHTML.value = singleTourSeleccionado;
        }
    }
    if (contenedorTarjetas) contenedorTarjetas.innerHTML = htmlTarjetasDinamicas;

    inicializarSoportesTactiles();
}

function obtenerDesgloseTarifa(tour, indiceComplemento, pasajeros) {
    const datosTour = catalogoToursDinamico[tour];
    if (!datosTour || !datosTour.tarifas) return { totalReal: 0, totalSinDescuento: 0 };
    
    const combinacion = datosTour.tarifas[indiceComplemento] || datosTour.tarifas[0];
    if (!combinacion) return { totalReal: 0, totalSinDescuento: 0 };

    const tarifaBasePorPersona = combinacion[2] / 2;
    let totalSinDescuento = tarifaBasePorPersona * pasajeros;
    let precioBaseCalculado = 0;

    if (pasajeros <= 2) {
        precioBaseCalculado = combinacion[2]; 
        totalSinDescuento = combinacion[2];
    } else {
        let rangoKey = (pasajeros === 3) ? 3 : 4;
        precioBaseCalculado = pasajeros * combinacion[rangoKey];
    }

    const hoyDate = new Date().toISOString().split('T')[0];

    if (datosTour.estacionalidad) {
        const est = datosTour.estacionalidad;
        if (est.inicio && est.fin && est.factor > 1.0) {
            if (hoyDate >= est.inicio && hoyDate <= est.fin) {
                precioBaseCalculado = Math.round(precioBaseCalculado * est.factor);
                totalSinDescuento = Math.round(totalSinDescuento * est.factor);
            }
        }
    }

    return { 
        totalReal: precioBaseCalculado, 
        totalSinDescuento: Math.round(totalSinDescuento) 
    };
}

function actualizarDependenciasFecha(conservarFecha = false) {
    calcular(); 
    inicializarCalendario(conservarFecha); 
    
    if (!restaurandoEstado) {
        const estado = obtenerEstadoActualConfiguracion();
        safeGtag('cambio_configuracion_ruta', {
            'tour_nombre': estado.tour,
            'ruta_complemento': estado.ruta
        });
    }
}

function inicializarCalendario(conservarFecha = false) {  
      const campoFecha = document.getElementById('fecha-reserva');  
      if (!campoFecha) return;  
      
      let diasRequeridos = modalidadActiva === 'circuit' ? circuitoEstado.length : 1;

      if (modalidadActiva === 'single') {
          const select = document.getElementById('tour-select');
          const idT = select ? select.value : singleTourSeleccionado;
          if (idT === 'campeche') {
              const compEs = (catalogoToursDinamico.campeche?.complementos?.es?.[singleComplementoIndex]) || "";
              if (compEs === "Tour de 2 dias") {
                  diasRequeridos = 2; 
              }
          }
      } else {
          circuitoEstado.forEach(diaObj => {
              if (diaObj.tour === 'campeche') {
                  const compEs = (catalogoToursDinamico.campeche?.complementos?.es?.[diaObj.complementoIdx]) || "";
                  if (compEs === "Tour de 2 dias") {
                      diasRequeridos++;
                  }
              }
          });
      }

      const modoCalendario = diasRequeridos > 1 ? "range" : "single";

      if (fp) {
          fp.destroy();
          if (!conservarFecha) {
              document.getElementById('fecha-reserva').value = ""; 
              fechaSeleccionada = "";
          }
      }   

      const localeFlatpickr = (idiomaActual === 'en') ? 'default' : idiomaActual;

      fp = flatpickr(campoFecha, {  
          locale: localeFlatpickr, 
          mode: modoCalendario, 
          minDate: "today", 
          dateFormat: "Y-m-d", 
          altInput: true, 
          altFormat: "d/m/Y", 
          altInputClass: "flatpickr-input", 
          disableMobile: true, 
          disable: fechasBloqueadasGlobal, 
          onChange: function(selectedDates, dateStr) {  
              fechaSeleccionada = dateStr;  
              
              if (modoCalendario === 'range' && selectedDates.length === 2) {
                  const milisegundosPorDia = 24 * 60 * 60 * 1000;
                  const diasRealesSeleccionados = Math.round(Math.abs((selectedDates[1] - selectedDates[0]) / milisegundosPorDia)) + 1;
                  
                  if (diasRealesSeleccionados !== diasRequeridos) {
                      mostrarAlertaViaHa(
                          t('alert_rango').replace(/\{dias\}/g, diasRequeridos),
                          t('alert_titulo_rango'),
                          "📅"
                      );
                      fp.clear();
                      fechaSeleccionada = "";
                  } 
              }
              calcular(); 
              safeGtag('seleccion_fecha_viaje', { 'rango_fechas': fechaSeleccionada, 'modalidad': modalidadActiva });  
          }  
      });

      if (fp && fp.altInput) {
          fp.altInput.placeholder = t('ph_fecha');
      }
}  

function renderizarEstructuraSegunModalidad() {
    const contenedorSuperiorSelector = document.getElementById('wrapper-selector-single-fijo');
    const contenedorCentralAcordeones = document.getElementById('seccion-personalizacion-tour');
    const contenedorSingleInterno = document.getElementById('wrapper-personalizacion-single');

    if (Object.keys(catalogoToursDinamico).length === 0) return;

    if (modalidadActiva === 'single') {
        if(contenedorSuperiorSelector) contenedorSuperiorSelector.style.display = 'block';
        if(contenedorSingleInterno) contenedorSingleInterno.style.display = 'block';
        if(contenedorCentralAcordeones) {
            contenedorCentralAcordeones.style.display = 'none';
            contenedorCentralAcordeones.innerHTML = '';
        }
        
        renderizarCamposSingle();
        
        const select = document.getElementById('tour-select');
        if(select) mostrarTarjetaCatalogo(select.value);
    } else {
        if(contenedorSuperiorSelector) contenedorSuperiorSelector.style.display = 'none';
        if(contenedorSingleInterno) {
            contenedorSingleInterno.style.display = 'none';
            contenedorSingleInterno.innerHTML = '';
        }
        if(contenedorCentralAcordeones) contenedorCentralAcordeones.style.display = 'block';
        
        inicializarEstadoCircuitoSiVacio();

        let htmlAcordeones = `<label class="section-title" style="margin-bottom:15px; display:block;">${t('circ_titulo')}</label><div id="accordion-circuito-container">`;
        
        let opcionesDestinosDinamicos = "";
        Object.keys(catalogoToursDinamico).forEach(key => {
            opcionesDestinosDinamicos += `<option value="${key}">${getTourNombre(key).toUpperCase()}</option>`;
        });

        circuitoEstado.forEach((diaObj, index) => {
            const numDia = index + 1;
            htmlAcordeones += `
                <div class="accordion-item-circuito ${numDia === 1 ? 'open' : ''}" id="accordion-dia-${numDia}">
                    <div class="accordion-header-dia" onclick="toggleAccordion(${numDia})">
                        <span>${t('circ_dia')} ${numDia}</span>
                        <div style="display:flex; align-items:center; gap:8px;">
                            <span id="precio-dia-header-${numDia}" class="badge-precio-dia">$0 MXN</span>
                            ${numDia > 2 ? `<button type="button" class="btn-remove-dia" onclick="eliminarDiaCircuito(event, ${numDia})">${t('circ_quitar')}</button>` : ''}
                            <span class="accordion-indicator-icon">▼</span>
                        </div>
                    </div>
                    <div class="accordion-content-dia">
                        <label class="input-label" style="font-size:14px; margin-top:5px;">${t('circ_elige_destino')}</label>
                        <select class="tour-picker picker-circuito-destino" data-dia="${numDia}" onchange="cambiarDestinoDiaCircuito(${numDia}, this.value)">
                            ${opcionesDestinosDinamicos}
                        </select>
                        <div id="campos-personalizados-dia-${numDia}" style="margin-top:12px;"></div>
                    </div>
                </div>`;
        });
        
        htmlAcordeones += `</div><button type="button" class="btn-add-dia-circuito" onclick="agregarDiaCircuito()">${t('circ_agregar_dia')}</button>`;
        if(contenedorCentralAcordeones) contenedorCentralAcordeones.innerHTML = htmlAcordeones;

        circuitoEstado.forEach((diaObj, index) => {
            const numDia = index + 1;
            const selectDia = document.querySelector(`.picker-circuito-destino[data-dia="${numDia}"]`);
            if (selectDia) {
                selectDia.value = diaObj.tour;
                renderizarCamposDiaCircuito(numDia, diaObj.tour);
            }
        });

        if (circuitoEstado[0]) {
            mostrarTarjetaCatalogo(circuitoEstado[0].tour); 
        }
    }
    actualizarLogosDinamicos();
}

function renderizarCamposSingle() {
    const select = document.getElementById('tour-select');
    const target = document.getElementById('wrapper-personalizacion-single');
    if (!select || !target) return;
    
    const tour = select.value;
    singleTourSeleccionado = tour;
    const listaComps = getTourComplementos(tour);

    let html = "";
    if (listaComps.length > 0) {
        let stringTituloComplemento = (tour === 'coloradas') ? t('comp_titulo_contempla') : t('comp_titulo_personaliza');

        if (singleComplementoIndex >= listaComps.length) {
            singleComplementoIndex = 0;
        }

        html += `<div class="box-personalizacion" style="margin-bottom:0;"><div class="titulo-interactivo">${stringTituloComplemento}</div>`;
        listaComps.forEach((comp, index) => {
            const isChecked = (index === singleComplementoIndex);
            html += `<label class="opcion-item"><input type="radio" name="viaha-complemento" value="${index}" ${isChecked ? 'checked' : ''} onchange="seleccionarComplementoSingle(${index})"><span>${comp}</span></label>`;
        });
        if (tour === 'celestun') {
            html += `<div class="viaha-nota-estacional" style="margin: 12px 0 0 0;">${t('nota_flamencos')}</div>`;
        }
        html += `</div>`;
    } else {
        singleComplementoIndex = 0;
        html += `<div class="box-personalizacion" style="border-style: dashed; margin-bottom:0;"><div class="titulo-interactivo">${t('comp_ruta_completa')}</div><p style="font-size:15px; margin:0;">${t('comp_ruta_completa_desc')}</p>`;
        if (tour === 'celestun') {
            html += `<div class="viaha-nota-estacional" style="margin: 12px 0 0 0;">${t('nota_flamencos')}</div>`;
        }
        html += `</div>`;
    }

    target.innerHTML = html;
}

function seleccionarComplementoSingle(idx) {
    singleComplementoIndex = parseInt(idx, 10) || 0;
    actualizarDependenciasFecha();
}

function renderizarCamposDiaCircuito(dia, tour) {
    const target = document.getElementById(`campos-personalizados-dia-${dia}`);
    if (!target) return;

    const listaComps = getTourComplementos(tour);
    const estadoDia = circuitoEstado[dia - 1] || { complementoIdx: 0 };
    const idxGuardado = (estadoDia.complementoIdx < listaComps.length) ? estadoDia.complementoIdx : 0;

    let html = "";
    if (listaComps.length > 0) {
        let stringTituloCompDia = (tour === 'coloradas') ? t('comp_titulo_contempla') : `${t('circ_ruta_dia')} ${dia}`;

        html += `<div class="box-personalizacion" style="padding:12px; margin-bottom:0;"><div class="titulo-interactivo" style="font-size:14px; border:none; margin:0; padding:0;">${stringTituloCompDia}</div>`;
        listaComps.forEach((comp, index) => {
            const isChecked = (index === idxGuardado);
            html += `<label class="opcion-item" style="font-size:15px; margin-top:8px;"><input type="radio" name="viaha-complemento-dia-${dia}" value="${index}" ${isChecked ? 'checked' : ''} onchange="actualizarComplementoDiaCircuito(${dia}, ${index})"><span>${comp}</span></label>`;
        });
        if (tour === 'celestun') {
            html += `<div class="viaha-nota-estacional" style="margin: 12px 0 0 0; font-size: 14px; padding: 10px 14px;">${t('nota_flamencos')}</div>`;
        }
        html += `</div>`;
    } else {
        html += `<div class="box-personalizacion" style="padding:12px; margin-bottom:0; border-style:dashed;"><div class="titulo-interactivo" style="font-size:14px; margin:0; border:none;">${t('comp_ruta_completa')}</div>`;
        if (tour === 'celestun') {
            html += `<div class="viaha-nota-estacional" style="margin: 12px 0 0 0; font-size: 14px; padding: 10px 14px;">${t('nota_flamencos')}</div>`;
        }
        html += `</div>`;
    }

    target.innerHTML = html;
}

function cambiarDestinoDiaCircuito(dia, tour) {
    const idx = dia - 1;
    if (circuitoEstado[idx]) {
        circuitoEstado[idx] = {
            tour: tour,
            complementoIdx: 0
        };
    }

    renderizarCamposDiaCircuito(dia, tour);
    mostrarTarjetaCatalogo(tour);
    actualizarLogosDinamicos();
    actualizarDependenciasFecha(); 
}

function toggleAccordion(dia) {
    const item = document.getElementById(`accordion-dia-${dia}`);
    if (!item) return;
    
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.accordion-item-circuito').forEach(el => el.classList.remove('open'));
    
    if (!isOpen) {
        item.classList.add('open');
        const diaObj = circuitoEstado[dia - 1];
        if (diaObj && diaObj.tour) {
            mostrarTarjetaCatalogo(diaObj.tour);
        }

        if (window.innerWidth < 850) {
            setTimeout(() => {
                const headerOffset = 70; 
                const elementPosition = item.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
            }, 300);
        }
    }
}

function agregarDiaCircuito() {
    const llaves = Object.keys(catalogoToursDinamico);
    if (llaves.length === 0) return;

    const ultimoTour = circuitoEstado[circuitoEstado.length - 1]?.tour;
    const siguienteTour = llaves.find(k => k !== ultimoTour) || llaves[0];

    circuitoEstado.push({
        tour: siguienteTour,
        complementoIdx: 0
    });

    renderizarEstructuraSegunModalidad();

    document.querySelectorAll('.accordion-item-circuito').forEach(el => el.classList.remove('open'));
    const nuevoDiaNum = circuitoEstado.length;
    const nuevoElemento = document.getElementById('accordion-dia-' + nuevoDiaNum);
    if (nuevoElemento) nuevoElemento.classList.add('open');

    mostrarTarjetaCatalogo(siguienteTour);
    actualizarDependenciasFecha(); 
}

function eliminarDiaCircuito(e, dia) {
    e.stopPropagation(); 
    if (circuitoEstado.length > 2) {
        circuitoEstado.splice(dia - 1, 1);
        renderizarEstructuraSegunModalidad();
        actualizarDependenciasFecha(); 
    }
}

function actualizarInterfazSingle() {  
      const select = document.getElementById('tour-select');  
      if(!select) return;
      const selectedTour = select.value;  
       
      mostrarTarjetaCatalogo(selectedTour);

      if (modalidadActiva === 'single') {
          singleTourSeleccionado = selectedTour;
          singleComplementoIndex = 0;
          renderizarCamposSingle();  
          actualizarLogosDinamicos();  
          actualizarDependenciasFecha(); 
      }
}  

function mostrarTarjetaCatalogo(idTour) {
    Object.keys(intervalosCarrusel).forEach(tourKey => detenerAutoplayCarrusel(tourKey));  
    document.querySelectorAll('.tour-info-card').forEach(card => card.classList.remove('active'));  
    
    const tarjetaTarget = document.getElementById('info-' + idTour);
    if (tarjetaTarget) tarjetaTarget.classList.add('active');
    
    activarAutoplayCarrusel(idTour);
    
    if(catalogoToursDinamico[idTour] && !restaurandoEstado) {
        safeGtag('visualizacion_producto_tour', { 
            'id_destino': idTour, 
            'nombre_destino': getTourNombre(idTour),
            'modalidad_viaje': modalidadActiva
        });
    }
}

function actualizarLogosDinamicos() {  
      let category = "arqueologia";
      if (modalidadActiva === 'single') {
          const select = document.getElementById('tour-select');  
          if (select && catalogoToursDinamico[select.value]) category = catalogoToursDinamico[select.value].cat;  
      } else {
          if (circuitoEstado[0] && catalogoToursDinamico[circuitoEstado[0].tour]) {
              category = catalogoToursDinamico[circuitoEstado[0].tour].cat;
          }
      }
      
      const rutaSvg = `img/isologos/${category}.svg`;
      const htmlImg = `<img src="${rutaSvg}" alt="Isologo Vía Há ${category}" class="img-isologo-dinamico">`;
      document.querySelectorAll('.dynamic-tour-logo-container').forEach(container => { container.innerHTML = htmlImg; });  
}

function calcular() {  
      if (Object.keys(catalogoToursDinamico).length === 0) return;
      let granTotalCalculado = 0;
      let granTotalSinDescuento = 0;
      const totalPasajeros = adultos + ninos;
      const contenedorResumen = document.getElementById('resumen-seleccion-contenido');
      
      const elNombre = document.getElementById('nombre-cliente');
      const nombreClienteTxt = (elNombre && elNombre.value.trim() !== "") ? elNombre.value.trim() : t('res_por_definir');
      const idiomaGuiaTxt = obtenerIdiomaGuiaTexto();
      const fechaResumenTxt = obtenerFechaFormateadaResumen();
      const ocasionTxt = obtenerTextoOcasionEspecial();
      let htmlOcasionResumen = ocasionTxt ? `<div class="resumen-ocasion-tag">🎉 ${t('res_ocasion')} ${ocasionTxt}</div>` : "";
      let htmlResumen = "";

      if (modalidadActiva === 'single') {
          const select = document.getElementById('tour-select');
          if(!select) return;
          const idTour = select.value;
          const nombreTourTxt = getTourNombre(idTour);
          const compSel = getTourComplementoPorIndice(idTour, singleComplementoIndex);

          const desglose = obtenerDesgloseTarifa(idTour, singleComplementoIndex, totalPasajeros);
          granTotalCalculado = desglose.totalReal;
          granTotalSinDescuento = desglose.totalSinDescuento;

          htmlResumen = `
              <div class="resumen-linea">👤 <strong>${t('res_cliente')}</strong> ${nombreClienteTxt}</div>
              <div class="resumen-linea">🌴 <strong>${t('res_destino')}</strong> ${nombreTourTxt}</div>
              <div class="resumen-linea">📍 <strong>${t('res_ruta')}</strong> ${compSel}</div>
              <div class="resumen-linea">🗣️ <strong>${t('res_idioma_guia')}</strong> ${idiomaGuiaTxt}</div>
              <div class="resumen-linea">📅 <strong>${t('res_fecha')}</strong> ${fechaResumenTxt}</div>
              <div class="resumen-grupo-footer">👥 ${t('res_grupo')} ${adultos} ${t('res_adultos')}${ninos > 0 ? `, ${ninos} ${t('res_ninos')}` : ''}</div>
              ${htmlOcasionResumen}
              <div class="resumen-inc-no-inc">
                  <div class="resumen-inc-bloque">
                      <div class="resumen-inc-titulo">${t('res_incluye')}</div>
                      <ul class="resumen-inc-lista">
                          <li>${t('res_inc_1')}</li>
                          <li>${t('res_inc_2')}</li>
                          <li>${t('res_inc_3')}</li>
                          <li>${t('res_inc_4')}</li>
                          <li>${t('res_inc_5')}</li>
                      </ul>
                  </div>
                  <div class="resumen-inc-bloque">
                      <div class="resumen-inc-titulo">${t('res_no_incluye')}</div>
                      <ul class="resumen-inc-lista">
                          <li>${t('res_no_inc_1')}</li>
                          <li>${t('res_no_inc_2_single')}</li>
                      </ul>
                  </div>
              </div>
          `;
      } else {
          htmlResumen += `
              <div class="resumen-linea">👤 <strong>${t('res_cliente')}</strong> ${nombreClienteTxt}</div>
              <div class="resumen-linea">🗣️ <strong>${t('res_idioma_guia')}</strong> ${idiomaGuiaTxt}</div>
              <div class="resumen-linea" style="margin-bottom: 10px;">📅 <strong>${t('res_periodo')}</strong> ${fechaResumenTxt}</div>
          `;

          circuitoEstado.forEach((diaObj, index) => {
              const numDia = index + 1;
              const idTourDia = diaObj.tour;
              const nombreTourDiaTxt = getTourNombre(idTourDia);
              const compIdxDia = diaObj.complementoIdx || 0;
              const compSelDia = getTourComplementoPorIndice(idTourDia, compIdxDia);

              const desgloseDia = obtenerDesgloseTarifa(idTourDia, compIdxDia, totalPasajeros);
              granTotalCalculado += desgloseDia.totalReal;
              granTotalSinDescuento += desgloseDia.totalSinDescuento;

              const badgeDia = document.getElementById(`precio-dia-header-${numDia}`);
              if (badgeDia) {
                  badgeDia.innerText = `$${desgloseDia.totalReal.toLocaleString()} MXN`;
              }

              const palabraDia = idiomaActual === 'en' ? 'Day' : (idiomaActual === 'fr' ? 'Jour' : 'Día');

              htmlResumen += `
                  <div class="resumen-dia-item">
                      <div class="resumen-dia-top">
                          <span>☀️ ${palabraDia} ${numDia}: ${nombreTourDiaTxt}</span>
                          <span class="resumen-dia-precio">$${desgloseDia.totalReal.toLocaleString()} MXN</span>
                      </div>
                      <div class="resumen-dia-detalle">📍 ${compSelDia}</div>
                  </div>
              `;
          });
          htmlResumen += `
              <div class="resumen-grupo-footer">👥 ${t('res_grupo')} ${adultos} ${t('res_adultos')}${ninos > 0 ? `, ${ninos} ${t('res_ninos')}` : ''}</div>
              ${htmlOcasionResumen}
              <div class="resumen-inc-no-inc">
                  <div class="resumen-inc-bloque">
                      <div class="resumen-inc-titulo">${t('res_incluye_circ')}</div>
                      <ul class="resumen-inc-lista">
                          <li>${t('res_inc_1')}</li>
                          <li>${t('res_inc_2')}</li>
                          <li>${t('res_inc_3')}</li>
                          <li>${t('res_inc_4')}</li>
                          <li>${t('res_inc_5')}</li>
                      </ul>
                  </div>
                  <div class="resumen-inc-bloque">
                      <div class="resumen-inc-titulo">${t('res_no_incluye')}</div>
                      <ul class="resumen-inc-lista">
                          <li>${t('res_no_inc_1')}</li>
                          <li>${t('res_no_inc_2_circ')}</li>
                      </ul>
                  </div>
              </div>
          `;
      }

      if (contenedorResumen) {
          contenedorResumen.innerHTML = htmlResumen;
      }

      const txtDisplay = document.getElementById('total-display');
      if (txtDisplay) txtDisplay.innerText = `$${granTotalCalculado.toLocaleString()} MXN`;  

      // Desglose del 5% Garantía / Compromiso Mexcellent
      const elMexcellent = document.getElementById('desglose-mexcellent');
      if (elMexcellent) {
          if (granTotalCalculado > 0) {
              const aporteMexcellent = Math.round(granTotalCalculado * 0.05);
              elMexcellent.innerHTML = t('mexcellent_breakdown_txt').replace('{monto}', aporteMexcellent.toLocaleString());
              elMexcellent.style.display = 'block';
          } else {
              elMexcellent.style.display = 'none';
          }
      }

      const precioPorPersonaReal = Math.round(granTotalCalculado / totalPasajeros);
      const precioPorPersonaBase = Math.round(granTotalSinDescuento / totalPasajeros);
      const ahorroTotal = granTotalSinDescuento - granTotalCalculado;

      const elPrecioUnitario = document.getElementById('precio-por-persona');
      const elPrecioTachado = document.getElementById('precio-base-tachado');
      const elBadgeAhorro = document.getElementById('badge-ahorro-grupo');
      const elTipAhorro = document.getElementById('tip-ahorro-grupo');

      if (elPrecioUnitario) {
          elPrecioUnitario.innerText = `$${precioPorPersonaReal.toLocaleString()} MXN`;
      }

      if (ahorroTotal > 0 && totalPasajeros >= 3) {
          const porcentajeAhorro = Math.round((ahorroTotal / granTotalSinDescuento) * 100);
          
          if (elPrecioTachado) {
              elPrecioTachado.innerText = `$${precioPorPersonaBase.toLocaleString()}`;
              elPrecioTachado.style.display = 'inline';
          }
          if (elBadgeAhorro) {
              elBadgeAhorro.innerText = t('ahorro_badge')
                  .replace('{monto}', ahorroTotal.toLocaleString())
                  .replace('{pct}', porcentajeAhorro);
              elBadgeAhorro.style.display = 'inline-block';
          }
          if (elTipAhorro) elTipAhorro.style.display = 'none';
      } else {
          if (elPrecioTachado) elPrecioTachado.style.display = 'none';
          if (elBadgeAhorro) elBadgeAhorro.style.display = 'none';
          if (elTipAhorro) elTipAhorro.style.display = 'block';
      }

      guardarEstadoEnNavegador();
}  

function cambiarCant(tipo, cambio) {  
      if (tipo === 'adultos') {  
          if (adultos + cambio >= 2) adultos += cambio;   
          document.getElementById('qty-adultos').innerText = adultos; 
      } else {  
          if (ninos + cambio >= 0) ninos += cambio;   
          document.getElementById('qty-ninos').innerText = ninos;  
      }  
      calcular();   

      safeGtag('cambio_contador_pax', {
          'tipo_pasajero': tipo,
          'adultos_totales': adultos,
          'ninos_totales': ninos
      });
}  

function moverCarrusel(idTour, direccion) {  
      const track = document.getElementById(`track-${idTour}`);  
      if (!track) return;  
      const imagenes = track.querySelectorAll('img');  
      
      posicionesCarrusel[idTour] += direccion;  
      if (posicionesCarrusel[idTour] >= imagenes.length) posicionesCarrusel[idTour] = 0;  
      if (posicionesCarrusel[idTour] < 0) posicionesCarrusel[idTour] = imagenes.length - 1;  
       
      track.style.transform = `translateX(${posicionesCarrusel[idTour] * -100}%)`;  
      safeGtag('desplazamiento_galeria', { 'id_destino': idTour, 'imagen_index': posicionesCarrusel[idTour] }); 
}  

function activarAutoplayCarrusel(idTour) {  
      if (intervalosCarrusel[idTour]) clearInterval(intervalosCarrusel[idTour]);  
      intervalosCarrusel[idTour] = setInterval(() => { moverCarrusel(idTour, 1); }, 4000);   
}  

function detenerAutoplayCarrusel(idTour) {  
      if (intervalosCarrusel[idTour]) { clearInterval(intervalosCarrusel[idTour]); intervalosCarrusel[idTour] = null; }  
}  

function inicializarSoportesTactiles() {  
      document.querySelectorAll('.carousel-container').forEach(container => {  
          let xInicial = null;  
          const track = container.querySelector('.carousel-track');  
          if(!track) return;  
          const idTour = track.id.replace('track-', '');  

          container.addEventListener('touchstart', (e) => { detenerAutoplayCarrusel(idTour); xInicial = e.touches[0].clientX; }, { passive: true });  
          container.addEventListener('touchend', (e) => {  
              if (!xInicial) return;  
              let diferenciaX = xInicial - e.changedTouches[0].clientX;  
              if (Math.abs(diferenciaX) > 50) moverCarrusel(idTour, diferenciaX > 0 ? 1 : -1);  
              xInicial = null;  
              activarAutoplayCarrusel(idTour); 
          }, { passive: true });  
      });  
}  

function aplicarTextosEstaticosIdioma() {
    document.documentElement.lang = idiomaActual;

    document.querySelectorAll('[data-i18n]').forEach(el => {  
        const key = el.getAttribute('data-i18n');  
        const val = t(key);
        if (val) el.innerHTML = val;  
    });  
    document.querySelectorAll('[data-i18n-ph]').forEach(el => {  
        const key = el.getAttribute('data-i18n-ph');  
        const val = t(key);
        if (val) el.placeholder = val;  
    });

    const lblFecha = document.getElementById('label-fecha-dinamica');
    if (lblFecha) {
        lblFecha.innerText = (modalidadActiva === 'circuit') ? t('label_periodo') : t('label_fecha');
    }
}

function cambiarIdioma(nuevoIdioma) {  
      const selPc = document.getElementById('lang-switch');
      const selMob = document.getElementById('lang-switch-mobile');

      idiomaActual = nuevoIdioma || (selPc ? selPc.value : 'es');
      if (!traducciones[idiomaActual]) idiomaActual = 'es';
      
      if (selPc) selPc.value = idiomaActual;
      if (selMob) selMob.value = idiomaActual;

      aplicarTextosEstaticosIdioma();
      renderizarCatalogoHTML();
      renderizarEstructuraSegunModalidad();  
      actualizarDependenciasFecha(true); 

      if (fechaSeleccionada && fp) {
          if (fechaSeleccionada.includes(' to ')) {
              const fechasArr = fechaSeleccionada.split(' to ').map(f => f.trim());
              fp.setDate(fechasArr, false);
          } else {
              fp.setDate(fechaSeleccionada, false);
          }
      }

      safeGtag('cambio_idioma_plataforma', { 'idioma_activo': idiomaActual });  
}  

function cargarBloqueos() {  
      if (fechasBloqueadasGlobal.length > 0) {
          if (fp && typeof fp.set === 'function') fp.set("disable", fechasBloqueadasGlobal);
          return Promise.resolve();
      }

      return fetch(API_BLOQUEOS)  
          .then(res => res.json())  
          .then(data => {  
              fechasBloqueadasGlobal = data.filter(row => row.fecha && row.fecha.trim().length > 5).map(row => row.fecha.trim());  
              if (fp && typeof fp.set === 'function') fp.set("disable", fechasBloqueadasGlobal);  
          })  
          .catch(err => console.error("❌ Error en bloqueos:", err));  
}  

function toggleOtroIdioma(valor) {
    const wrapperOtro = document.getElementById('wrapper-otro-idioma-global');
    const inputOtro = document.getElementById('input-otro-idioma-global');
    if (!wrapperOtro) return;

    if (valor === 'Otro') {
        wrapperOtro.style.display = 'block';
        if (inputOtro && !restaurandoEstado) inputOtro.focus();
    } else {
        wrapperOtro.style.display = 'none';
    }
    calcular();
}

function enviarWhatsApp() {  
      const nombre = document.getElementById('nombre-cliente').value.trim();  
       
      if (!nombre) {  
          mostrarAlertaViaHa(t('alert_nombre'), t('alert_titulo_nombre'), "👤", "nombre-cliente");
          return;  
      }  

      if (!fechaSeleccionada) {  
          mostrarAlertaViaHa(t('alert_fecha'), t('alert_titulo_fecha'), "📅");
          return;  
      }  

      const total = document.getElementById('total-display').innerText;  
      const totalNumerico = parseFloat(total.replace(/[^0-9.-]+/g,"")) || 0;
      const aporteMexcellent = Math.round(totalNumerico * 0.05).toLocaleString();
      const precioUnitario = document.getElementById('precio-por-persona').innerText;
      const idiomaTexto = obtenerIdiomaGuiaTexto();
      const fechaLegible = obtenerFechaFormateadaResumen();
      const ocasionTexto = obtenerTextoOcasionEspecial();
      const lineaOcasionWa = ocasionTexto ? `\n🎉 *${t('res_ocasion')}* ${ocasionTexto}` : "";

      const estadoAnaliticoFinal = obtenerEstadoActualConfiguracion();
      let mensaje = "";

      if (modalidadActiva === 'single') {
          mensaje = t('wa_single')
              .replace('{nombre}', nombre)
              .replace('{tour}', estadoAnaliticoFinal.tour)
              .replace('{ruta}', estadoAnaliticoFinal.ruta)
              .replace('{idioma}', idiomaTexto)
              .replace('{fecha}', fechaLegible)
              .replace('{adultos}', adultos)
              .replace('{ninos}', ninos)
              .replace('{ocasion}', lineaOcasionWa)
              .replace('{pax}', precioUnitario)
              .replace('{total}', total)
              .replace('{mexcellent}', aporteMexcellent);
      } else {
          mensaje = t('wa_circ_intro')
              .replace('{nombre}', nombre)
              .replace('{idioma}', idiomaTexto)
              .replace('{fecha}', fechaLegible)
              .replace('{adultos}', adultos)
              .replace('{ninos}', ninos)
              .replace('{ocasion}', lineaOcasionWa)
              .replace('{dias}', circuitoEstado.length);
          
          const totalPasajeros = adultos + ninos;
          circuitoEstado.forEach((diaObj, index) => {
              const numDia = index + 1;
              const tourDiaTxt = getTourNombre(diaObj.tour).toUpperCase();
              const compIdxDia = diaObj.complementoIdx || 0;
              const compSelDia = getTourComplementoPorIndice(diaObj.tour, compIdxDia);
              const desgloseDia = obtenerDesgloseTarifa(diaObj.tour, compIdxDia, totalPasajeros);

              mensaje += t('wa_circ_dia')
                  .replace('{num}', numDia)
                  .replace('{tour}', tourDiaTxt)
                  .replace('{ruta}', compSelDia)
                  .replace('{sub}', desgloseDia.totalReal.toLocaleString());
          });

          mensaje += t('wa_circ_fin')
              .replace('{pax}', precioUnitario)
              .replace('{total}', total)
              .replace('{mexcellent}', aporteMexcellent);
      }
       
      safeGtag('conversion_reserva_click', {  
          'destination_selected': estadoAnaliticoFinal.tour,
          'route_complement': estadoAnaliticoFinal.ruta,
          'tour_language_required': idiomaTexto,
          'special_occasion': ocasionTexto || "Ninguna",
          'total_value_numeric': totalNumerico,
          'adults_count': adultos,
          'children_count': ninos,
          'selected_modalidad': modalidadActiva,
          'ui_language': idiomaActual
      });  

      window.open(`https://api.whatsapp.com/send?phone=529618150804&text=${encodeURIComponent(mensaje)}`, '_blank');  
}  

function dispararAgendado() { 
    document.getElementById('modal-agenda').style.display = 'flex'; 
    document.body.style.overflow = 'hidden';
    ejecutarOpcionC_HorariosFijos(); 
}

function cerrarModal() { 
    document.getElementById('modal-agenda').style.display = 'none'; 
    document.getElementById('contenedor-render-agenda').innerHTML = ''; 
    document.body.style.overflow = '';
}

function ejecutarOpcionC_HorariosFijos() {
     const contenedor = document.getElementById('contenedor-render-agenda');
     if (!contenedor) return;

     const nombrePrevio = document.getElementById('nombre-cliente') ? document.getElementById('nombre-cliente').value.trim() : "";

     contenedor.innerHTML = `
         <h3 class="section-title" style="margin-top:0;">${t('agenda_titulo')}</h3>
         <p style="font-size:15px; margin-bottom:15px;">${t('agenda_desc')}</p>
         
         <div class="form-group">
             <label class="input-label">${t('agenda_p1')}</label>
             <input type="text" id="nombre-llamada-fija" class="tour-picker" style="background-image:none !important; padding-right:14px !important;" placeholder="${t('ph_nombre')}" value="${nombrePrevio}">
         </div>

         <div class="form-group">
             <label class="input-label">${t('agenda_p2')}</label>
             <input type="text" id="fecha-llamada-fija" placeholder="${t('agenda_ph_fecha')}" readonly>
         </div>

         <div id="wrapper-horarios-fijos" class="form-group" style="display:none;">
             <label class="input-label">${t('agenda_p3')}</label>
             <select id="select-hora-fija" class="tour-picker">
                 <option value="${t('agenda_h1')}">${t('agenda_h1')}</option>
                 <option value="${t('agenda_h2')}">${t('agenda_h2')}</option>
                 <option value="${t('agenda_h3')}">${t('agenda_h3')}</option>
             </select>
         </div>

         <button type="button" id="btn-confirmar-fijo" class="btn-whatsapp" style="display:none; width:100%; border:none; cursor:pointer;">${t('agenda_btn')}</button>
     `;

     const localeFlatpickr = (idiomaActual === 'en') ? 'default' : idiomaActual;

     flatpickr("#fecha-llamada-fija", {
         locale: localeFlatpickr, minDate: "today", dateFormat: "Y-m-d",  
         onChange: function(selectedDates, dateStr) {
             document.getElementById('wrapper-horarios-fijos').style.display = 'block';
             const btn = document.getElementById('btn-confirmar-fijo');
             btn.style.display = 'block';
             btn.onclick = () => {
                 const nombreContacto = document.getElementById('nombre-llamada-fija').value.trim();
                 if (!nombreContacto) {
                     mostrarAlertaViaHa(
                         t('alert_nombre'),
                         t('alert_titulo_nombre'),
                         "👤",
                         "nombre-llamada-fija"
                     );
                     return;
                 }

                 const bloques = document.getElementById('select-hora-fija').value;
                 safeGtag('lead_llamada_disparado', { 'fecha_propuesta': dateStr, 'bloque_horario': bloques, 'idioma': idiomaActual });
                 
                 let txt = t('wa_agenda')
                     .replace(/\{nombre\}/g, nombreContacto)
                     .replace('{fecha}', dateStr)
                     .replace('{bloque}', bloques);
                 window.open(`https://api.whatsapp.com/send?phone=529618150804&text=${encodeURIComponent(txt)}`, '_blank');
             };
         }
     });
}

document.addEventListener("DOMContentLoaded", inicializarSistema);
