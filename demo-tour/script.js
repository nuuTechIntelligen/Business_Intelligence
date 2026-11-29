/**
 * VÍA HA' MÉXICO - MOTOR DE RESERVAS ONLINE
 * Versión Estable - Validación Paso 1 Móvil + Selector Idioma Derecha + Modal 100dvh + Carga Paralela + Skeleton + Apps Script
 */

// VARIABLES DE ESTADO LOCAL GLOBAL ELEVADAS
let adultos = 2;                
let ninos = 0; 
let fp = null;                  
let fechaSeleccionada = ""; 
let idiomaActual = "es";        

let modalidadActiva = 'single';
let singleTourSeleccionado = "";
let singleComplementoSeleccionado = "";
let circuitoEstado = []; // Estado persistente por cada día del circuito
let pasoActual = 1; 
let elementoEnfocarTrasAlerta = null; 
let ocasionEspecialSeleccionada = "Cumpleaños"; 
let restaurandoEstado = false; 

// CACHÉ DE BASE DE DATOS E INTERFAZ
let fechasBloqueadasGlobal = [];
let catalogoToursDinamico = {}; 

const STORAGE_KEY = 'viaha_cotizador_estado_v1';

// CONTENIDO CONFIGURABLE DE QUIÉNES SOMOS (Listo para parametrizar en Google Sheets)
const contenidoQuienesSomos = {
    es: {
        titulo: "🌿 Quiénes Somos",
        tipoMedia: "galeria", // Cambia a "video" cuando tengas la URL de YouTube/Vimeo o MP4
        videoUrl: "", // Ejemplo YouTube embed: "https://www.youtube.com/embed/TU_ID_VIDEO"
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
    }
};

let posicionCarruselQuienes = 0;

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
   MODAL QUIÉNES SOMOS (VIDEO O GALERÍA + HISTORIA)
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
   PERSISTENCIA DE ESTADO EN LOCALSTORAGE (AL RECARGAR LA PÁGINA)
   ========================================================================== */
function guardarEstadoEnNavegador() {
    if (restaurandoEstado) return;
    try {
        const selectTour = document.getElementById('tour-select');
        const rComp = document.querySelector('input[name="viaha-complemento"]:checked');
        const nombreInput = document.getElementById('nombre-cliente');
        const selectIdioma = document.getElementById('select-idioma-global');
        const inputOtroIdioma = document.getElementById('input-otro-idioma-global');
        const checkOcasion = document.getElementById('check-ocasion-especial');
        const inputOtraOcasion = document.getElementById('input-otra-ocasion');

        const estadoGuardar = {
            modalidadActiva,
            singleTour: selectTour ? selectTour.value : singleTourSeleccionado,
            singleComplemento: rComp ? rComp.value : singleComplementoSeleccionado,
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
   SISTEMA DE AVISOS PERSONALIZADOS (REEMPLAZA ALERT() NATIVO)
   ========================================================================== */
function mostrarAlertaViaHa(mensaje, titulo = "Un momento", icono = "✨", idElementoEnfocar = null) {
    const modal = document.getElementById('modal-alerta-viaha');
    const elTitulo = document.getElementById('alerta-viaha-titulo');
    const elMensaje = document.getElementById('alerta-viaha-mensaje');
    const elIcono = document.getElementById('alerta-viaha-icono');

    if (!modal || !elMensaje) {
        alert(mensaje);
        return;
    }

    if (elTitulo) elTitulo.innerText = titulo;
    if (elIcono) elIcono.innerText = icono;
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
   LÓGICA DE OCASIÓN ESPECIAL HÍBRIDA (CHECKBOX + SELECT PC / CHIPS MÓVIL)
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

    if (ocasionEspecialSeleccionada === 'Otro') {
        const inputOtra = document.getElementById('input-otra-ocasion');
        const textoLibre = inputOtra ? inputOtra.value.trim() : "";
        return textoLibre ? `Otra ocasión (${textoLibre})` : "Otra ocasión especial";
    }
    return ocasionEspecialSeleccionada;
}

function obtenerIdiomaGuiaTexto() {
    const selectIdioma = document.getElementById('select-idioma-global');
    let idiomaTexto = selectIdioma ? selectIdioma.value : "Español";
    if (idiomaTexto === "Otro") {
        const inputOtro = document.getElementById('input-otro-idioma-global');
        const valOtro = inputOtro ? inputOtro.value.trim() : "";
        idiomaTexto = valOtro ? `Otro (${valOtro})` : "Otro (Por definir)";
    }
    return idiomaTexto;
}

function obtenerFechaFormateadaResumen() {
    if (!fechaSeleccionada) return "Por definir";
    const formatearParte = (iso) => {
        const partes = iso.trim().split('-');
        if (partes.length === 3) return `${partes[2]}/${partes[1]}/${partes[0]}`;
        return iso;
    };
    if (fechaSeleccionada.includes(' to ')) {
        const [inicio, fin] = fechaSeleccionada.split(' to ');
        return `Del ${formatearParte(inicio)} al ${formatearParte(fin)}`;
    }
    if (fechaSeleccionada.includes(' a ')) {
        const [inicio, fin] = fechaSeleccionada.split(' a ');
        return `Del ${formatearParte(inicio)} al ${formatearParte(fin)}`;
    }
    return formatearParte(fechaSeleccionada);
}

// Captura de estado actual completo para Looker Studio
function obtenerEstadoActualConfiguracion() {
    let tourSel = "";
    let rutaSel = "";

    if (modalidadActiva === 'single') {
        const select = document.getElementById('tour-select');
        tourSel = select ? select.options[select.selectedIndex].text : "N/A";
        const r_comp = document.querySelector('input[name="viaha-complemento"]:checked');
        rutaSel = r_comp ? r_comp.value : "Ruta Fija Corrida";
    } else {
        tourSel = "Circuito Vía Há (Multi-Días)";
        let itinerarioResumen = [];
        circuitoEstado.forEach((diaObj, idx) => {
            const numDia = idx + 1;
            const datosTour = catalogoToursDinamico[diaObj.tour];
            const tourDiaTxt = datosTour ? datosTour.txt.toUpperCase() : diaObj.tour;
            const compSelDia = diaObj.complemento || "Ruta Fija Corrida";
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
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyNXsaEpkhCQbpALI6MGvwRxRKb7UjgHjo5IGMtVCgqfdGzGG1OyBM3_h58kNN0G1up/exec';
const API_BLOQUEOS = `${APPS_SCRIPT_URL}?sheet=bloqueos`; 
const API_CATALOGO = `${APPS_SCRIPT_URL}?sheet=catalogo_tours`; 

const posicionesCarrusel = { cenotes: 0, chichen: 0, coloradas: 0, uxmal: 0, celestun: 0, campeche: 0 }; 
const intervalosCarrusel = { cenotes: null, chichen: null, coloradas: null, uxmal: null, celestun: null, campeche: null }; 

const traducciones = { 
      es: { 
          hero_title: "VIA HA' MÉXICO", hero_badge: "✨ Sumérgete al Mayab", pregunta_tour: "¿Qué paraíso quieres visitar hoy?", tour_cenotes: "SUMERGETE A CENOTES", tour_chichen: "Chichén Itzá", tour_coloradas: "Coloradas Tour Day", tour_uxmal: "Uxmal", tour_celestun: "Celestún", tour_campeche: "Campeche",
          titulo_cotizador: "Cotiza tu grupo", label_nombre: "Nombre", ph_nombre: "Escribe tu nombre completo...", label_fecha: "Fecha del Recorrido", ph_fecha: "Selecciona una fecha o rango...", label_adultos: "Adultos", label_ninos: "Niños (-12 años)", total_estimado: "Total Estimado (Servicio Privado):", btn_reservar: "Reservar por WhatsApp", alert_nombre: "Por favor, ingresa tu nombre completo para personalizar tu cotización.", alert_fecha: "Por favor, selecciona una fecha disponible para tu recorrido.", 
          wa_saludo: "¡Hola! Me interesa reservar con *VÍA HA' MÉXICO*:\n\n", wa_nombre: "👤 *Nombre:*", wa_tour: "🌴 *Tour:*", wa_fecha: "📅 *Fecha o Período:*", wa_adultos: "👥 *Adultos:*", wa_ninos: "👶 *Niños:*", wa_total: "💰 *Total estimado:*", wa_pregunta: "¿Tienen disponibilidad para estas condiciones?"
      }, 
      en: { 
          hero_title: "VIA HA' MÉXICO", hero_badge: "✨ Immerse yourself in the Mayab", pregunta_tour: "What paradise do you want to visit today?", tour_cenotes: "Cenotes Tour", tour_chichen: "Chichen Itza", tour_coloradas: "Coloradas Tour Day", tour_uxmal: "Uxmal", tour_celestun: "Celestun", tour_campeche: "Campeche",
          titulo_cotizador: "Quote your group", label_nombre: "Name", ph_nombre: "Enter your full name...", label_fecha: "Tour Date", ph_fecha: "Select a date or range...", label_adultos: "Adultos", label_ninos: "Children (Under 12)", total_estimado: "Estimated Total (Private Service):", btn_reservar: "Book via WhatsApp", alert_nombre: "Please enter your full name to customize your quote.", alert_fecha: "Please select an available date.", 
          wa_saludo: "Hello! I am interested in booking with *VÍA HA' MÉXICO*:\n\n", wa_nombre: "👤 *Name:*", wa_tour: "🌴 *Tour:*", wa_fecha: "📅 *Dates:*", wa_adultos: "👥 *Adults:*", wa_ninos: "👶 *Children:*", wa_total: "💰 *Estimated Total:*", wa_pregunta: "Do you have availability for these conditions?"
      } 
}; 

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
            {
                tour: tour1,
                complemento: catalogoToursDinamico[tour1].complementos[0] || "Ruta Fija Corrida"
            },
            {
                tour: tour2,
                complemento: catalogoToursDinamico[tour2].complementos[0] || "Ruta Fija Corrida"
            }
        ];
    }
}

function actualizarComplementoDiaCircuito(dia, valorComplemento) {
    const idx = dia - 1;
    if (circuitoEstado[idx]) {
        circuitoEstado[idx].complemento = valorComplemento;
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
            if (lblFecha) lblFecha.innerText = "Fecha del Recorrido";
            if (mainContainer) {
                mainContainer.classList.remove('modo-circuito-activo'); 
                mainContainer.classList.add('modo-single-activo'); 
            }
        } else {
            const tabCircuit = document.getElementById('tab-circuit');
            if (tabCircuit) tabCircuit.classList.add('active');
            const lblFecha = document.getElementById('label-fecha-dinamica');
            if (lblFecha) lblFecha.innerText = "Período del Circuito (Fechas)";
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
        // VALIDACIÓN ESTRICTA ANTES DE AVANZAR AL PASO 2 EN MÓVIL
        if (paso === 2 && !restaurandoEstado) {
            const t = traducciones[idiomaActual] || traducciones.es;
            const nombreInput = document.getElementById('nombre-cliente');
            const nombreVal = nombreInput ? nombreInput.value.trim() : "";

            // 1. Validar Nombre
            if (!nombreVal) {
                mostrarAlertaViaHa(
                    t.alert_nombre,
                    idiomaActual === 'en' ? "Name required" : "Falta tu nombre",
                    "👤",
                    "nombre-cliente"
                );
                return;
            }

            // 2. Validar Fecha o Período del Circuito
            if (!fechaSeleccionada) {
                mostrarAlertaViaHa(
                    t.alert_fecha,
                    idiomaActual === 'en' ? "Select your dates" : "Selecciona las fechas",
                    "📅"
                );
                return;
            }

            // 3. Validar Idioma "Otro" si fue seleccionado
            const selectIdioma = document.getElementById('select-idioma-global');
            if (selectIdioma && selectIdioma.value === 'Otro') {
                const inputOtroIdioma = document.getElementById('input-otro-idioma-global');
                if (!inputOtroIdioma || !inputOtroIdioma.value.trim()) {
                    mostrarAlertaViaHa(
                        idiomaActual === 'en' ? "Please specify the guide language." : "Por favor, especifica el idioma en el que necesitas tu guía.",
                        idiomaActual === 'en' ? "Specify language" : "Especifica el idioma",
                        "🗣️",
                        "input-otro-idioma-global"
                    );
                    return;
                }
            }

            // 4. Validar Ocasión Especial "Otro" si está marcada
            const checkOcasion = document.getElementById('check-ocasion-especial');
            if (checkOcasion && checkOcasion.checked && ocasionEspecialSeleccionada === 'Otro') {
                const inputOtraOcasion = document.getElementById('input-otra-ocasion');
                if (!inputOtraOcasion || !inputOtraOcasion.value.trim()) {
                    mostrarAlertaViaHa(
                        idiomaActual === 'en' ? "Please tell us what you are celebrating." : "Por favor, cuéntanos qué ocasión especial celebran.",
                        idiomaActual === 'en' ? "Special occasion" : "Ocasión especial",
                        "🎉",
                        "input-otra-ocasion"
                    );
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
              descargarYProcesarCatalogo()
          ]);
          const inputFecha = document.getElementById('fecha-reserva');
          if (inputFecha) inputFecha.placeholder = "Selecciona una fecha o rango...";
          restaurarEstadoPrevio();
      } catch (error) {  
          console.error("❌ Error Crítico en inicialización:", error.message);  
      }  
}  

function restaurarEstadoPrevio() {
    const guardado = cargarEstadoDesdeNavegador();
    if (!guardado) {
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
        if (guardado.singleComplemento) {
            singleComplementoSeleccionado = guardado.singleComplemento;
        }

        if (Array.isArray(guardado.circuitoEstado) && guardado.circuitoEstado.length >= 2) {
            const validos = guardado.circuitoEstado.filter(d => d && catalogoToursDinamico[d.tour]);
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
        const selectHTML = document.getElementById('tour-select');
        const contenedorTarjetas = document.getElementById('catalogo-tarjetas-tours');
        
        let opcionesSelect = "";
        let htmlTarjetasDinamicas = "";
        catalogoToursDinamico = {};

        filas.forEach(fila => {
            if (fila.estado !== 'activo') return;
            if (fila.fecha_inicio && fila.fecha_inicio !== 'siempre' && hoy < fila.fecha_inicio) return;
            if (fila.fecha_fin && fila.fecha_fin !== 'siempre' && hoy > fila.fecha_fin) return;

            const id = fila.id_tour.trim();
            
            const complementosArr = fila.complementos ? fila.complementos.split('|').map(s => s.trim()) : [];
            const imagenesArr = fila.imagenes ? fila.imagenes.split('|').map(s => s.trim()) : []; 
            
            const precios2 = fila.precios_pax_2 ? fila.precios_pax_2.split('|').map(s => parseFloat(s.trim())) : [];
            const precios3 = fila.precios_pax_3 ? fila.precios_pax_3.split('|').map(s => parseFloat(s.trim())) : [];
            const precios4 = fila.precios_pax_4 ? fila.precios_pax_4.split('|').map(s => parseFloat(s.trim())) : [];

            let estructuraTarifariaMapeada = {};
            if (complementosArr.length > 0) {
                complementosArr.forEach((comp, index) => {
                    estructuraTarifariaMapeada[comp] = {
                        2: precios2[index] || 0,
                        3: precios3[index] || 0,
                        4: precios4[index] || 0
                    };
                });
            } else {
                estructuraTarifariaMapeada["Ruta Fija Corrida"] = { 2: precios2[0] || 0, 3: precios3[0] || 0, 4: precios4[0] || 0 };
            }

            const factorAlta = fila.factor_alta ? parseFloat(fila.factor_alta.trim()) : 1.0;
            const inicioAlta = fila.inicio_alta ? fila.inicio_alta.trim() : "";
            const finAlta = fila.fin_alta ? fila.fin_alta.trim() : "";

            const descFila = (fila.descripcion && fila.descripcion.trim() !== "") ? fila.descripcion.trim() : "";

            catalogoToursDinamico[id] = {
                complementos: complementosArr,
                txt: fila.nombre_tour.trim(),
                cat: fila.categoria.trim(),
                tarifas: estructuraTarifariaMapeada,
                estacionalidad: { factor: factorAlta, inicio: inicioAlta, fin: finAlta }
            };

            opcionesSelect += `<option value="${id}">${fila.nombre_tour.trim().toUpperCase()}</option>`;

            let htmlImagenesCarrusel = "";
            imagenesArr.forEach(img => {
                htmlImagenesCarrusel += `<img src="img/${id}/${img}" alt="${fila.nombre_tour.trim()}" class="tour-card-img">`;
            });

            let htmlBloqueDescripcion = descFila !== "" ? `<div class="tour-main-description">${descFila}</div>` : "";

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
                        <h3 class="section-title">${fila.nombre_tour.trim()}</h3> 
                    </div> 
                    ${htmlBloqueDescripcion} 
                </div>`;
        });

        if (selectHTML) selectHTML.innerHTML = opcionesSelect;
        if (contenedorTarjetas) contenedorTarjetas.innerHTML = htmlTarjetasDinamicas;

        inicializarEstadoCircuitoSiVacio();
        inicializarSoportesTactiles();
        renderizarEstructuraSegunModalidad();

    } catch (error) {
        console.error("❌ Error en Catálogo Dinámico:", error);
    }
}

function obtenerDesgloseTarifa(tour, complemento, pasajeros) {
    const datosTour = catalogoToursDinamico[tour];
    if (!datosTour || !datosTour.tarifas) return { totalReal: 0, totalSinDescuento: 0 };
    
    const combinacion = datosTour.tarifas[complemento] || datosTour.tarifas["Ruta Fija Corrida"];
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
          if (select && select.value === 'campeche') {
              const r_comp = document.querySelector('input[name="viaha-complemento"]:checked');
              if (r_comp && r_comp.value === "Tour de 2 dias") {
                  diasRequeridos = 2; 
              }
          }
      } else {
          circuitoEstado.forEach(diaObj => {
              if (diaObj.tour === 'campeche' && diaObj.complemento === "Tour de 2 dias") {
                  diasRequeridos++;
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

      fp = flatpickr(campoFecha, {  
          locale: "es", 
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
                          `Tu itinerario está configurado para exactamente ${diasRequeridos} días. Por favor, selecciona un rango de exactamente ${diasRequeridos} días en el calendario.`,
                          "Revisa las fechas",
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

        let htmlAcordeones = `<label class="section-title" style="margin-bottom:15px; display:block;">🗺️ Itinerario del Circuito Privado (Por Días)</label><div id="accordion-circuito-container">`;
        
        let opcionesDestinosDinamicos = "";
        Object.keys(catalogoToursDinamico).forEach(key => {
            opcionesDestinosDinamicos += `<option value="${key}">${catalogoToursDinamico[key].txt.toUpperCase()}</option>`;
        });

        circuitoEstado.forEach((diaObj, index) => {
            const numDia = index + 1;
            htmlAcordeones += `
                <div class="accordion-item-circuito ${numDia === 1 ? 'open' : ''}" id="accordion-dia-${numDia}">
                    <div class="accordion-header-dia" onclick="toggleAccordion(${numDia})">
                        <span>☀️ DÍA ${numDia}</span>
                        <div style="display:flex; align-items:center; gap:8px;">
                            <span id="precio-dia-header-${numDia}" class="badge-precio-dia">$0 MXN</span>
                            ${numDia > 2 ? `<button type="button" class="btn-remove-dia" onclick="eliminarDiaCircuito(event, ${numDia})">❌ Quitar</button>` : ''}
                            <span class="accordion-indicator-icon">▼</span>
                        </div>
                    </div>
                    <div class="accordion-content-dia">
                        <label class="input-label" style="font-size:14px; margin-top:5px;">Elige el Destino para este día:</label>
                        <select class="tour-picker picker-circuito-destino" data-dia="${numDia}" onchange="cambiarDestinoDiaCircuito(${numDia}, this.value)">
                            ${opcionesDestinosDinamicos}
                        </select>
                        <div id="campos-personalizados-dia-${numDia}" style="margin-top:12px;"></div>
                    </div>
                </div>`;
        });
        
        htmlAcordeones += `</div><button type="button" class="btn-add-dia-circuito" onclick="agregarDiaCircuito()">➕ Agregar Siguiente Día al Itinerario</button>`;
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
    const datos = catalogoToursDinamico[tour];
    if (!datos) return;

    let html = "";
    if (datos.complementos.length > 0) {
        let stringTituloComplemento = (tour === 'coloradas') ? "✨ Este tour contempla:" : "📍 Personaliza tu Ruta (Elige 1)";

        const compValido = datos.complementos.includes(singleComplementoSeleccionado)
            ? singleComplementoSeleccionado
            : datos.complementos[0];

        html += `<div class="box-personalizacion" style="margin-bottom:0;"><div class="titulo-interactivo">${stringTituloComplemento}</div>`;
        datos.complementos.forEach((comp) => {
            const isChecked = (comp === compValido);
            html += `<label class="opcion-item"><input type="radio" name="viaha-complemento" value="${comp}" ${isChecked ? 'checked' : ''} onchange="seleccionarComplementoSingle(this.value)"><span>${comp}</span></label>`;
        });
        if (tour === 'celestun') {
            html += `<div class="viaha-nota-estacional" style="margin: 12px 0 0 0;">🦩 Nota: La temporada de avistamiento de Flamencos en esta reserva natural es de Noviembre a Febrero.</div>`;
        }
        html += `</div>`;
    } else {
        singleComplementoSeleccionado = "Ruta Fija Corrida";
        html += `<div class="box-personalizacion" style="border-style: dashed; margin-bottom:0;"><div class="titulo-interactivo">📋 Ruta Integrada Completa</div><p style="font-size:15px; margin:0;">Este itinerario incluye toda la ruta clásica optimizada.</p>`;
        if (tour === 'celestun') {
            html += `<div class="viaha-nota-estacional" style="margin: 12px 0 0 0;">🦩 Nota: La temporada de avistamiento de Flamencos en esta reserva natural es de Noviembre a Febrero.</div>`;
        }
        html += `</div>`;
    }

    target.innerHTML = html;
}

function seleccionarComplementoSingle(valor) {
    singleComplementoSeleccionado = valor;
    actualizarDependenciasFecha();
}

function renderizarCamposDiaCircuito(dia, tour) {
    const datos = catalogoToursDinamico[tour];
    const target = document.getElementById(`campos-personalizados-dia-${dia}`);
    if (!datos || !target) return;

    const estadoDia = circuitoEstado[dia - 1] || { complementos: [] };
    const compGuardado = estadoDia.complemento;

    let html = "";
    if (datos.complementos.length > 0) {
        let stringTituloCompDia = (tour === 'coloradas') ? "✨ Este tour contempla:" : `📍 Ruta del Día ${dia}`;

        html += `<div class="box-personalizacion" style="padding:12px; margin-bottom:0;"><div class="titulo-interactivo" style="font-size:14px; border:none; margin:0; padding:0;">${stringTituloCompDia}</div>`;
        datos.complementos.forEach((comp, index) => {
            const isChecked = compGuardado ? (comp === compGuardado) : (index === 0);
            html += `<label class="opcion-item" style="font-size:15px; margin-top:8px;"><input type="radio" name="viaha-complemento-dia-${dia}" value="${comp}" ${isChecked ? 'checked' : ''} onchange="actualizarComplementoDiaCircuito(${dia}, this.value)"><span>${comp}</span></label>`;
        });
        if (tour === 'celestun') {
            html += `<div class="viaha-nota-estacional" style="margin: 12px 0 0 0; font-size: 14px; padding: 10px 14px;">🦩 Nota: La temporada de avistamiento de Flamencos en esta reserva natural es de Noviembre a Febrero.</div>`;
        }
        html += `</div>`;
    } else {
        html += `<div class="box-personalizacion" style="padding:12px; margin-bottom:0; border-style:dashed;"><div class="titulo-interactivo" style="font-size:14px; margin:0; border:none;">📋 Ruta Completa Integrada</div>`;
        if (tour === 'celestun') {
            html += `<div class="viaha-nota-estacional" style="margin: 12px 0 0 0; font-size: 14px; padding: 10px 14px;">🦩 Nota: La temporada de avistamiento de Flamencos en esta reserva natural es de Noviembre a Febrero.</div>`;
        }
        html += `</div>`;
    }

    target.innerHTML = html;
}

function cambiarDestinoDiaCircuito(dia, tour) {
    const idx = dia - 1;
    const datos = catalogoToursDinamico[tour];
    if (circuitoEstado[idx] && datos) {
        circuitoEstado[idx] = {
            tour: tour,
            complemento: datos.complementos[0] || "Ruta Fija Corrida"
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
    const datosNuevoTour = catalogoToursDinamico[siguienteTour];

    circuitoEstado.push({
        tour: siguienteTour,
        complemento: datosNuevoTour.complementos[0] || "Ruta Fija Corrida"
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
            'nombre_destino': catalogoToursDinamico[idTour].txt,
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
      const nombreClienteTxt = (elNombre && elNombre.value.trim() !== "") ? elNombre.value.trim() : "Por definir";
      const idiomaGuiaTxt = obtenerIdiomaGuiaTexto();
      const fechaResumenTxt = obtenerFechaFormateadaResumen();
      const ocasionTxt = obtenerTextoOcasionEspecial();
      let htmlOcasionResumen = ocasionTxt ? `<div class="resumen-ocasion-tag">🎉 Ocasión Especial: ${ocasionTxt}</div>` : "";
      let htmlResumen = "";

      if (modalidadActiva === 'single') {
          const select = document.getElementById('tour-select');
          if(!select) return;
          const idTour = select.value;
          const nombreTourTxt = catalogoToursDinamico[idTour] ? catalogoToursDinamico[idTour].txt : select.options[select.selectedIndex].text;
          const r_comp = document.querySelector('input[name="viaha-complemento"]:checked');
          const compSel = r_comp ? r_comp.value : "Ruta Fija Corrida";

          const desglose = obtenerDesgloseTarifa(idTour, compSel, totalPasajeros);
          granTotalCalculado = desglose.totalReal;
          granTotalSinDescuento = desglose.totalSinDescuento;

          htmlResumen = `
              <div class="resumen-linea">👤 <strong>Cliente:</strong> ${nombreClienteTxt}</div>
              <div class="resumen-linea">🌴 <strong>Destino:</strong> ${nombreTourTxt}</div>
              <div class="resumen-linea">📍 <strong>Ruta:</strong> ${compSel}</div>
              <div class="resumen-linea">🗣️ <strong>Idioma del guía:</strong> ${idiomaGuiaTxt}</div>
              <div class="resumen-linea">📅 <strong>Fecha:</strong> ${fechaResumenTxt}</div>
              <div class="resumen-grupo-footer">👥 Grupo: ${adultos} Adultos${ninos > 0 ? `, ${ninos} Niños` : ''}</div>
              ${htmlOcasionResumen}
              <div class="resumen-inc-no-inc">
                  <div class="resumen-inc-bloque">
                      <div class="resumen-inc-titulo">🟢 Incluye</div>
                      <ul class="resumen-inc-lista">
                          <li>Transporte privado desde tu hospedaje.</li>
                          <li>Guía Federal Certificado.</li>
                          <li>Hielera con agua, estacionamientos y peajes.</li>
                      </ul>
                  </div>
                  <div class="resumen-inc-bloque">
                      <div class="resumen-inc-titulo">🔴 No Incluye</div>
                      <ul class="resumen-inc-lista">
                          <li>Entradas a los sitios arqueológicos o cenotes.</li>
                          <li>Alimentos no especificados.</li>
                      </ul>
                  </div>
              </div>
          `;
      } else {
          htmlResumen += `
              <div class="resumen-linea">👤 <strong>Cliente:</strong> ${nombreClienteTxt}</div>
              <div class="resumen-linea">🗣️ <strong>Idioma del guía:</strong> ${idiomaGuiaTxt}</div>
              <div class="resumen-linea" style="margin-bottom: 10px;">📅 <strong>Período:</strong> ${fechaResumenTxt}</div>
          `;

          circuitoEstado.forEach((diaObj, index) => {
              const numDia = index + 1;
              const idTourDia = diaObj.tour;
              const nombreTourDiaTxt = catalogoToursDinamico[idTourDia] ? catalogoToursDinamico[idTourDia].txt : idTourDia;
              const compSelDia = diaObj.complemento || "Ruta Fija Corrida";

              const desgloseDia = obtenerDesgloseTarifa(idTourDia, compSelDia, totalPasajeros);
              granTotalCalculado += desgloseDia.totalReal;
              granTotalSinDescuento += desgloseDia.totalSinDescuento;

              const badgeDia = document.getElementById(`precio-dia-header-${numDia}`);
              if (badgeDia) {
                  badgeDia.innerText = `$${desgloseDia.totalReal.toLocaleString()} MXN`;
              }

              htmlResumen += `
                  <div class="resumen-dia-item">
                      <div class="resumen-dia-top">
                          <span>☀️ Día ${numDia}: ${nombreTourDiaTxt}</span>
                          <span class="resumen-dia-precio">$${desgloseDia.totalReal.toLocaleString()} MXN</span>
                      </div>
                      <div class="resumen-dia-detalle">📍 ${compSelDia}</div>
                  </div>
              `;
          });
          htmlResumen += `
              <div class="resumen-grupo-footer">👥 Grupo: ${adultos} Adultos${ninos > 0 ? `, ${ninos} Niños` : ''}</div>
              ${htmlOcasionResumen}
              <div class="resumen-inc-no-inc">
                  <div class="resumen-inc-bloque">
                      <div class="resumen-inc-titulo">🟢 Incluye el Circuito</div>
                      <ul class="resumen-inc-lista">
                          <li>Transporte privado desde tu hospedaje.</li>
                          <li>Guía Federal Certificado.</li>
                          <li>Hielera con agua, estacionamientos y peajes.</li>
                      </ul>
                  </div>
                  <div class="resumen-inc-bloque">
                      <div class="resumen-inc-titulo">🔴 No Incluye</div>
                      <ul class="resumen-inc-lista">
                          <li>Entradas a sitios arqueológicos o cenotes.</li>
                          <li>Hospedaje y alimentos no especificados.</li>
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
              elBadgeAhorro.innerText = `🎉 ¡Ahorras $${ahorroTotal.toLocaleString()} MXN (${porcentajeAhorro}% dto. grupo)!`;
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

function cambiarIdioma(nuevoIdioma) {  
      const selPc = document.getElementById('lang-switch');
      const selMob = document.getElementById('lang-switch-mobile');

      idiomaActual = nuevoIdioma || (selPc ? selPc.value : 'es');
      
      if (selPc) selPc.value = idiomaActual;
      if (selMob) selMob.value = idiomaActual;

      const t = traducciones[idiomaActual];  
      if (!t) return;

      document.querySelectorAll('[data-i18n]').forEach(el => {  
          const key = el.getAttribute('data-i18n');  
          if (t[key]) el.innerHTML = t[key];  
      });  
      document.querySelectorAll('[data-i18n-ph]').forEach(el => {  
          const key = el.getAttribute('data-i18n-ph');  
          if (t[key]) el.placeholder = t[key];  
      });  
  
      renderizarEstructuraSegunModalidad();  
      actualizarDependenciasFecha(true); 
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
      const t = traducciones[idiomaActual];  
      const nombre = document.getElementById('nombre-cliente').value.trim();  
       
      if (!nombre) {  
          mostrarAlertaViaHa(t.alert_nombre, "Falta tu nombre", "👤", "nombre-cliente");
          return;  
      }  

      if (!fechaSeleccionada) {  
          mostrarAlertaViaHa(t.alert_fecha, "Selecciona una fecha", "📅");
          return;  
      }  

      const total = document.getElementById('total-display').innerText;  
      const precioUnitario = document.getElementById('precio-por-persona').innerText;
      const idiomaTexto = obtenerIdiomaGuiaTexto();
      const fechaLegible = obtenerFechaFormateadaResumen();
      const ocasionTexto = obtenerTextoOcasionEspecial();
      const lineaOcasionWa = ocasionTexto ? `\n🎉 *Ocasión Especial:* ${ocasionTexto}` : "";

      const estadoAnaliticoFinal = obtenerEstadoActualConfiguracion();
      let mensaje = "";

      if (modalidadActiva === 'single') {
          mensaje = `¡Hola! Me interesa reservar un *TOUR PRIVADO DE 1 DÍA* con *VÍA HA' MÉXICO*:\n\n👤 *Nombre:* ${nombre}\n🌴 *Destino:* ${estadoAnaliticoFinal.tour}\n📍 *Ruta seleccionada:* ${estadoAnaliticoFinal.ruta}\n🗣️ *Idioma del guía:* ${idiomaTexto}\n📅 *Fecha del recorrido:* ${fechaLegible}\n👥 *Grupo:* ${adultos} Adultos, ${ninos} Niños${lineaOcasionWa}\n💵 *Inversión por persona:* ${precioUnitario}\n💰 *Total estimado:* ${total}\n\n¿Tienen disponibilidad para esta fecha?`;
      } else {
          mensaje = `¡Hola! Me interesa cotizar un *CIRCUITO PRIVADO MULTIDÍAS* con *VÍA HA' MÉXICO*:\n\n👤 *Nombre:* ${nombre}\n🗣️ *Idioma del guía:* ${idiomaTexto}\n📅 *Período del circuito:* ${fechaLegible}\n👥 *Grupo:* ${adultos} Adultos, ${ninos} Niños${lineaOcasionWa}\n\n🗺️ *ITINERARIO PLANIFICADO (${circuitoEstado.length} DÍAS):*`;
          
          const totalPasajeros = adultos + ninos;
          circuitoEstado.forEach((diaObj, index) => {
              const numDia = index + 1;
              const datosTour = catalogoToursDinamico[diaObj.tour];
              const tourDiaTxt = datosTour ? datosTour.txt.toUpperCase() : diaObj.tour;
              const compSelDia = diaObj.complemento || "Ruta Fija Corrida";
              const desgloseDia = obtenerDesgloseTarifa(diaObj.tour, compSelDia, totalPasajeros);

              mensaje += `\n\n☀️ *DÍA ${numDia}:* ${tourDiaTxt}\n   📍 Ruta: ${compSelDia}\n   💲 Subtotal día: $${desgloseDia.totalReal.toLocaleString()} MXN`;
          });

          mensaje += `\n\n💵 *Inversión por persona:* ${precioUnitario}\n💰 *TOTAL ESTIMADO DEL CIRCUITO:* ${total}\n\n¿Tienen disponibilidad para coordinar estos días con el equipo?`;
      }
       
      safeGtag('conversion_reserva_click', {  
          'destination_selected': estadoAnaliticoFinal.tour,
          'route_complement': estadoAnaliticoFinal.ruta,
          'tour_language_required': idiomaTexto,
          'special_occasion': ocasionTexto || "Ninguna",
          'total_value_numeric': parseFloat(total.replace(/[^0-9.-]+/g,"")) || 0,
          'adults_count': adultos,
          'children_count': ninos,
          'selected_modalidad': modalidadActiva
      });  

      window.open(`https://wa.me/529618150804?text=${encodeURIComponent(mensaje)}`, '_blank');  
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
         <h3 class="section-title" style="margin-top:0;">Agendar Llamada</h3>
         <p style="font-size:15px; margin-bottom:15px;">Selecciona el día y el bloque de horario de tu preferencia para coordinar tu llamada o videollamada personalizada con el equipo.</p>
         
         <div class="form-group">
             <label class="input-label">1. Tu Nombre</label>
             <input type="text" id="nombre-llamada-fija" class="tour-picker" style="background-image:none !important; padding-right:14px !important;" placeholder="Escribe tu nombre completo..." value="${nombrePrevio}">
         </div>

         <div class="form-group">
             <label class="input-label">2. Elige la Fecha</label>
             <input type="text" id="fecha-llamada-fija" placeholder="Haz clic para abrir el calendario..." readonly>
         </div>

         <div id="wrapper-horarios-fijos" class="form-group" style="display:none;">
             <label class="input-label">3. Horario Disponible (Hora CDMX)</label>
             <select id="select-hora-fija" class="tour-picker">
                 <option value="Mañana (9:00 AM - 12:00 PM)">Mañana (9:00 AM - 12:00 PM)</option>
                 <option value="Tarde (2:00 PM - 5:00 PM)">Tarde (2:00 PM - 5:00 PM)</option>
                 <option value="Sabatino (10:00 AM - 1:00 PM)">Sabatino (10:00 AM - 1:00 PM)</option>
             </select>
         </div>

         <button type="button" id="btn-confirmar-fijo" class="btn-whatsapp" style="display:none; width:100%; border:none; cursor:pointer;">Confirmar e ir a WhatsApp ↗</button>
     `;

     flatpickr("#fecha-llamada-fija", {
         locale: "es", minDate: "today", dateFormat: "Y-m-d",  
         onChange: function(selectedDates, dateStr) {
             document.getElementById('wrapper-horarios-fijos').style.display = 'block';
             const btn = document.getElementById('btn-confirmar-fijo');
             btn.style.display = 'block';
             btn.onclick = () => {
                 const nombreContacto = document.getElementById('nombre-llamada-fija').value.trim();
                 if (!nombreContacto) {
                     mostrarAlertaViaHa(
                         "Por favor, ingresa tu nombre para saber a quién dirigirnos.",
                         "Falta tu nombre",
                         "👤",
                         "nombre-llamada-fija"
                     );
                     return;
                 }

                 const bloques = document.getElementById('select-hora-fija').value;
                 safeGtag('lead_llamada_disparado', { 'fecha_propuesta': dateStr, 'bloque_horario': bloques });
                 
                 let txt = `¡Hola! Soy *${nombreContacto}* y me gustaría coordinar mi llamada de personalización de viaje con *Vía Há México*.\n\n👤 *Nombre:* ${nombreContacto}\n📅 *Fecha:* ${dateStr}\n⏰ *Horario propuesto:* ${bloques}\n\n¿Me confirman si Roberto y Romain tienen espacio disponible?`;
                 window.open(`https://wa.me/529618150804?text=${encodeURIComponent(txt)}`, '_blank');
             };
         }
     });
}

document.addEventListener("DOMContentLoaded", inicializarSistema);
