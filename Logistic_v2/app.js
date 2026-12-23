(() => {
  const STORAGE_KEY = "rutas_nocturnas_state_v1";
  const DOCK_KEY = "rutas_nocturnas_dock_pos";
  const COLS_KEY = "rutas_nocturnas_cols";
  let sortableInstances = [];

  const PALETA_RUMBOS = [
    { hex: "#3b82f6", bgHeader: "rgba(59, 130, 246, 0.18)", badgeBg: "rgba(59, 130, 246, 0.18)", badgeText: "#60a5fa" },
    { hex: "#10b981", bgHeader: "rgba(16, 185, 129, 0.18)", badgeBg: "rgba(16, 185, 129, 0.18)", badgeText: "#34d399" },
    { hex: "#f59e0b", bgHeader: "rgba(245, 158, 11, 0.18)", badgeBg: "rgba(245, 158, 11, 0.18)", badgeText: "#fbbf24" },
    { hex: "#a855f7", bgHeader: "rgba(168, 85, 247, 0.18)", badgeBg: "rgba(168, 85, 247, 0.18)", badgeText: "#c084fc" },
    { hex: "#ec4899", bgHeader: "rgba(236, 72, 153, 0.18)", badgeBg: "rgba(236, 72, 153, 0.18)", badgeText: "#f472b6" },
    { hex: "#06b6d4", bgHeader: "rgba(6, 182, 212, 0.18)", badgeBg: "rgba(6, 182, 212, 0.18)", badgeText: "#22d3ee" }
  ];

  let state = {
    fecha: new Date().toISOString().split("T")[0],
    rutas: [],
    cancelaciones: [],
    directorio: [],
    ocultarAbordados: true,
    mostrarEtiquetasZona: false,
    modoDnd: false,
    kpisVisibles: false,
    dockBottom: localStorage.getItem(DOCK_KEY) === "bottom",
    cols: Number(localStorage.getItem(COLS_KEY)) || 2,
    searchQuery: "",
    movingInfo: null
  };

  // --- UTILIDADES ---
  const normalizar = (str) =>
    String(str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();

  const obtenerRumbo = (zona) => {
    const zNorm = normalizar(zona);
    if (!zNorm) return "Sin zona";
    for (const [grupo, aliases] of Object.entries(APP_CONFIG.GRUPOS_ZONAS)) {
      if (aliases.some((alias) => zNorm.includes(normalizar(alias)))) {
        return grupo;
      }
    }
    return zona.trim();
  };

  const obtenerRumboClave = (zona) => normalizar(obtenerRumbo(zona));

  const obtenerRumboPrincipal = (ruta) => {
    const conteo = {};
    ruta.pasajeros.forEach((p) => {
      const r = obtenerRumbo(p.zona);
      conteo[r] = (conteo[r] || 0) + 1;
    });
    let mejor = null;
    let max = 0;
    for (const [rumbo, cant] of Object.entries(conteo)) {
      if (cant > max) {
        max = cant;
        mejor = rumbo;
      }
    }
    return mejor;
  };

  const detectarRumboCompartido = (ruta) => {
    const conteo = {};
    ruta.pasajeros.forEach((p) => {
      const r = obtenerRumbo(p.zona);
      conteo[r] = (conteo[r] || 0) + 1;
    });
    for (const [rumbo, cant] of Object.entries(conteo)) {
      if (cant >= APP_CONFIG.MIN_PASAJEROS_RUMBO_COMPARTIDO) {
        return rumbo;
      }
    }
    return null;
  };

  const obtenerColorRumbo = (rumbo) => {
    if (!rumbo) return null;
    const key = normalizar(rumbo);
    let hash = 0;
    for (let i = 0; i < key.length; i++) {
      hash = key.charCodeAt(i) + ((hash << 5) - hash);
    }
    return PALETA_RUMBOS[Math.abs(hash) % PALETA_RUMBOS.length];
  };

  const horaActual = () => new Date().toTimeString().slice(0, 5);

  const showToast = (msg, duration = 2600) => {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.add("hidden"), duration);
  };

  const aplicarModoDock = () => {
    const bar = document.getElementById("tools-bar");
    const btn = document.getElementById("btn-toggle-dock");
    const icon = document.getElementById("icon-dock-pos");
    const label = document.getElementById("label-dock-pos");

    if (state.dockBottom) {
      bar.classList.remove("tools-bar-top");
      bar.classList.add("tools-bar-dock");
      document.body.classList.add("dock-mode");
      btn.classList.add("dock-is-bottom");
      icon.setAttribute("data-lucide", "panel-top");
      label.textContent = "Arriba";
    } else {
      bar.classList.add("tools-bar-top");
      bar.classList.remove("tools-bar-dock");
      document.body.classList.remove("dock-mode");
      btn.classList.remove("dock-is-bottom");
      icon.setAttribute("data-lucide", "panel-bottom");
      label.textContent = "Dock";
    }
    if (window.lucide) lucide.createIcons({ attrs: { "stroke-width": 1.75 } });
  };

  const aplicarModoColumnas = () => {
    const grid = document.getElementById("routes-grid");
    const icon = document.getElementById("icon-cols");
    const label = document.getElementById("label-cols");

    grid.classList.toggle("cols-2-forced", state.cols === 2);
    grid.classList.toggle("cols-1-forced", state.cols === 1);

    if (icon && label) {
      icon.setAttribute("data-lucide", state.cols === 2 ? "columns-2" : "rows-2");
      label.textContent = state.cols === 2 ? "2 Cols" : "1 Col";
    }
    if (window.lucide) lucide.createIcons({ attrs: { "stroke-width": 1.75 } });
  };

  const saveState = () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        fecha: state.fecha,
        rutas: state.rutas,
        cancelaciones: state.cancelaciones,
        directorio: state.directorio
      })
    );
  };

  const loadState = () => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        state.fecha = parsed.fecha || state.fecha;
        state.rutas = parsed.rutas || [];
        state.cancelaciones = parsed.cancelaciones || [];
        state.directorio = parsed.directorio || [];
        return;
      } catch (e) {
        console.warn("Error leyendo localStorage:", e);
      }
    }
    state.rutas = structuredClone(APP_CONFIG.DATOS_EJEMPLO);
    poblarDirectorioLocal();
    saveState();
  };

  const poblarDirectorioLocal = () => {
    const vistos = new Set(state.directorio.map((d) => normalizar(d.nombre)));
    state.rutas.forEach((r) => {
      r.pasajeros.forEach((p) => {
        const n = normalizar(p.nombre);
        if (n && !vistos.has(n)) {
          vistos.add(n);
          state.directorio.push({ nombre: p.nombre, depto: p.depto, zona: p.zona });
        }
      });
    });
  };

  // --- SINCRONIZACIÓN CON GOOGLE SHEETS ---
  const urlValida = () =>
    APP_CONFIG.APPS_SCRIPT_URL &&
    APP_CONFIG.APPS_SCRIPT_URL.startsWith("https://");

  const setSyncBadge = (online) => {
    const badge = document.getElementById("sync-badge");
    if (online) {
      badge.className = "inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400";
      badge.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> En línea`;
    } else {
      badge.className = "inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400";
      badge.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-amber-400"></span> Local`;
    }
  };

  const syncDirectorioFromSheets = async () => {
    if (!urlValida()) {
      setSyncBadge(false);
      return;
    }
    const skel = document.getElementById("skeleton-loader");
    skel.classList.remove("hidden");
    try {
      const res = await fetch(`${APP_CONFIG.APPS_SCRIPT_URL}?action=getDirectorio`);
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        state.directorio = data;
        saveState();
      }
      setSyncBadge(true);
    } catch (e) {
      setSyncBadge(false);
    } finally {
      skel.classList.add("hidden");
    }
  };

  // --- RESALTADO DE RUTAS COMPATIBLES ---
  const limpiarResaltado = () => {
    document.querySelectorAll(".route-card").forEach((c) => {
      c.classList.remove("match-rumbo");
      c.style.outline = "";
      c.style.outlineOffset = "";
      c.style.boxShadow = "";
    });
  };

  const resaltarCompatibles = (itemEl, origenId) => {
    limpiarResaltado();
    const pId = itemEl?.dataset?.pId;
    const rOrig = state.rutas.find((r) => r.id === origenId);
    const pasajero = rOrig?.pasajeros.find((p) => p.id === pId);
    if (!pasajero) return;

    const claveP = obtenerRumboClave(pasajero.zona);
    document.querySelectorAll(".route-card").forEach((card) => {
      if (card.dataset.rutaId === origenId) return;
      const r = state.rutas.find((x) => x.id === card.dataset.rutaId);
      if (r && r.pasajeros.some((x) => obtenerRumboClave(x.zona) === claveP)) {
        card.classList.add("match-rumbo");
        card.style.outline = "2px solid #10b981";
        card.style.outlineOffset = "2px";
        card.style.boxShadow = "0 0 0 4px rgba(16, 185, 129, 0.28)";
      }
    });
  };

  // --- SORTABLEJS ---
  const initSortable = () => {
    sortableInstances.forEach((inst) => inst.destroy());
    sortableInstances = [];

    if (!state.modoDnd || typeof Sortable === "undefined") return;

    document.querySelectorAll(".passengers-dropzone").forEach((zone) => {
      const inst = new Sortable(zone, {
        group: "rutas-pasajeros",
        forceFallback: true,
        fallbackOnBody: true,
        animation: 180,
        ghostClass: "sortable-ghost",
        chosenClass: "sortable-chosen",
        dragClass: "sortable-drag",
        filter: "button, input, select, textarea, .empty-msg",
        preventOnFilter: false,
        delay: 120,
        delayOnTouchOnly: true,
        touchStartThreshold: 4,
        onStart: (evt) => resaltarCompatibles(evt.item, evt.from.dataset.rutaId),
        onEnd: (evt) => {
          limpiarResaltado();
          const pId = evt.item.dataset.pId;
          const origenId = evt.from.dataset.rutaId;
          const destinoId = evt.to.dataset.rutaId;
          if (!pId || !origenId || !destinoId || origenId === destinoId) return;
          moverPasajero(origenId, pId, destinoId);
        }
      });
      sortableInstances.push(inst);
    });
  };

  // --- RENDERIZADO PRINCIPAL ---
  const renderKPIs = (rutasVisiblesCount) => {
    let total = 0, abordados = 0, extras = 0;
    state.rutas.forEach((r) => {
      r.pasajeros.forEach((p) => {
        total++;
        if (p.abordado) abordados++;
        if (p.esExtra) extras++;
      });
    });
    const pct = total > 0 ? Math.round((abordados / total) * 100) : 0;

    document.getElementById("kpi-total").textContent = total;
    document.getElementById("kpi-abordados").textContent = abordados;
    document.getElementById("kpi-pct").textContent = `${pct}%`;
    document.getElementById("kpi-progress").style.width = `${pct}%`;
    document.getElementById("kpi-extras").textContent = extras;
    document.getElementById("kpi-cancelados").textContent = state.cancelaciones.length;
    document.getElementById("kpi-rutas").textContent = `${rutasVisiblesCount} / ${state.rutas.length}`;
    document.getElementById("status-summary").textContent =
      `${abordados} de ${total} abordados · ${state.cancelaciones.length} cancelados`;
  };

  const render = () => {
    const grid = document.getElementById("routes-grid");
    grid.classList.toggle("dnd-active", state.modoDnd);
    grid.innerHTML = "";
    const q = normalizar(state.searchQuery);
    let rutasVisiblesCount = 0;

    state.rutas.forEach((ruta) => {
      const abordadosRuta = ruta.pasajeros.filter((p) => p.abordado).length;
      const pendientesRuta = ruta.pasajeros.length - abordadosRuta;
      const capacidad = APP_CONFIG.CAPACIDAD_UNIDAD;
      const lugaresLibres = Math.max(0, capacidad - abordadosRuta);
      const pctRuta = Math.min(100, Math.round((abordadosRuta / capacidad) * 100));
      const rumboCompartido = detectarRumboCompartido(ruta);
      const rumboPrincipal = rumboCompartido || obtenerRumboPrincipal(ruta);
      const colorRumbo = obtenerColorRumbo(rumboPrincipal);

      const rutaCompletaLlena = pendientesRuta === 0 && abordadosRuta >= capacidad;

      if (state.ocultarAbordados && rutaCompletaLlena && !q) {
        return;
      }

      const coincideRuta =
        !q ||
        normalizar(ruta.nombre).includes(q) ||
        normalizar(ruta.conductor).includes(q) ||
        ruta.pasajeros.some(
          (p) =>
            normalizar(p.nombre).includes(q) ||
            normalizar(p.zona).includes(q) ||
            normalizar(p.depto).includes(q)
        );
      if (!coincideRuta) return;

      rutasVisiblesCount++;

      const card = document.createElement("article");
      card.className = "route-card rounded-2xl border border-subtle bg-surface overflow-hidden transition";
      card.dataset.rutaId = ruta.id;

      if (state.mostrarEtiquetasZona && colorRumbo) {
        card.style.borderLeft = `4px solid ${colorRumbo.hex}`;
      }

      const headerStyle =
        state.modoDnd && colorRumbo
          ? `style="background-color:${colorRumbo.bgHeader};"`
          : "";

      const badgeRumboHtml =
        state.mostrarEtiquetasZona && rumboPrincipal && colorRumbo
          ? `<span class="text-[10px] font-semibold px-2 py-0.5 rounded-full" style="background-color:${colorRumbo.badgeBg}; color:${colorRumbo.badgeText};">${rumboPrincipal}</span>`
          : "";

      const badgeLlegada = rumboCompartido
        ? ruta.llegadaOrden
          ? `<button data-action="toggle-llegada" data-ruta-id="${ruta.id}" class="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-amber-500 text-zinc-950 hover:bg-amber-400 transition tabular-nums" title="Quitar orden">#${ruta.llegadaOrden} · ${ruta.llegadaHora || ""}</button>`
          : `<button data-action="toggle-llegada" data-ruta-id="${ruta.id}" class="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-input border border-subtle hover:border-amber-400 transition">Llegó</button>`
        : "";

      const contadorColor =
        abordadosRuta >= capacidad
          ? "text-emerald-400"
          : abordadosRuta > 0
            ? "text-sky-400"
            : "text-muted";

      const barColor =
        abordadosRuta >= capacidad ? "#10b981" : abordadosRuta > 0 ? "#38bdf8" : "transparent";

      const headerHtml = `
        <div ${headerStyle} class="relative px-4 py-3 bg-input/40 border-b border-subtle flex flex-wrap items-center justify-between gap-2 transition-colors duration-200">
          <div class="flex items-center flex-wrap gap-2 min-w-0">
            <span class="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-input border border-subtle text-muted tabular-nums">${ruta.nombre}</span>
            <button data-action="edit-conductor" data-ruta-id="${ruta.id}" class="font-bold text-sm truncate hover:underline text-left" title="Tocar para cambiar conductor">
              ${ruta.conductor || "Sin conductor"}
            </button>
            ${badgeRumboHtml}
          </div>
          <div class="flex items-center gap-2 tabular-nums">
            ${badgeLlegada}
            <span class="text-xs font-semibold ${contadorColor}" title="Personas abordando">
              ${abordadosRuta}/${capacidad}
            </span>
            ${pendientesRuta > 0 ? `<button data-action="all-boarded" data-ruta-id="${ruta.id}" title="Marcar todos abordados" class="p-1.5 rounded-lg bg-emerald-500/12 text-emerald-400 hover:bg-emerald-500/20 transition"><i data-lucide="check-check" class="w-3.5 h-3.5"></i></button>` : ""}
          </div>
          <div class="absolute bottom-0 left-0 h-[2px] transition-all duration-300" style="width:${pctRuta}%; background-color:${barColor};"></div>
        </div>
      `;

      const pasajerosMostrar = state.ocultarAbordados
        ? ruta.pasajeros.filter((p) => !p.abordado)
        : ruta.pasajeros;

      const rowsHtml = pasajerosMostrar
        .map((p) => {
          const abordadoCls = p.abordado ? "bg-emerald-500/8 opacity-75" : "";
          const grip = state.modoDnd
            ? `<i data-lucide="grip-vertical" class="w-4 h-4 text-zinc-500 shrink-0"></i>`
            : "";
          return `
            <div
              class="passenger-row px-4 py-2.5 border-b last:border-b-0 border-subtle flex items-center justify-between gap-3 ${abordadoCls}"
              data-ruta-id="${ruta.id}"
              data-p-id="${p.id}"
            >
              <div class="flex items-center gap-2.5 min-w-0">
                ${grip}
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5">
                    <span class="text-sm font-semibold truncate ${p.abordado ? "line-through text-emerald-400" : ""}">${p.nombre}</span>
                    ${p.esExtra ? `<span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400">Extra</span>` : ""}
                  </div>
                  <div class="text-xs text-muted truncate mt-0.5">${p.zona || "Sin zona"} · ${p.depto || "Pendiente"}</div>
                </div>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <div class="flex items-center gap-1 pr-1.5 border-r border-subtle">
                  <button data-action="open-move" data-ruta-id="${ruta.id}" data-p-id="${p.id}" title="Mover a otra unidad" class="action-btn-subtle">
                    <i data-lucide="arrow-left-right" class="w-4 h-4"></i>
                  </button>
                  <button data-action="cancel-p" data-ruta-id="${ruta.id}" data-p-id="${p.id}" title="Cancelar" class="action-btn-subtle cancel-hover">
                    <i data-lucide="x" class="w-4 h-4"></i>
                  </button>
                </div>
                <button data-action="toggle-board" data-ruta-id="${ruta.id}" data-p-id="${p.id}" title="${p.abordado ? "Desmarcar abordaje" : "Confirmar abordaje"}"
                  class="action-btn-board ${p.abordado ? "bg-emerald-600 text-white" : "bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25"}">
                  <i data-lucide="check" class="w-4 h-4"></i>
                </button>
              </div>
            </div>
          `;
        })
        .join("");

      const emptyMsg =
        pendientesRuta === 0 && abordadosRuta > 0 && lugaresLibres > 0
          ? `<div class="empty-msg p-3.5 text-xs text-sky-400 text-center bg-sky-500/5">Sin pendientes · Queda${lugaresLibres === 1 ? "" : "n"} <strong>${lugaresLibres}</strong> lugar${lugaresLibres === 1 ? "" : "es"} disponible${lugaresLibres === 1 ? "" : "s"}</div>`
          : `<div class="empty-msg p-4 text-xs text-muted text-center">Arrastra aquí o usa "Mover" para asignar</div>`;

      card.innerHTML =
        headerHtml +
        `<div class="passengers-dropzone drop-zone-empty" data-ruta-id="${ruta.id}">${rowsHtml || emptyMsg}</div>`;
      grid.appendChild(card);
    });

    const allDone = document.getElementById("all-done-banner");
    if (state.rutas.length > 0 && rutasVisiblesCount === 0 && !q) {
      allDone.classList.remove("hidden");
    } else {
      allDone.classList.add("hidden");
    }

    renderCancelaciones();
    renderKPIs(rutasVisiblesCount);
    if (window.lucide) lucide.createIcons({ attrs: { "stroke-width": 1.75 } });
    initSortable();
  };

  const renderCancelaciones = () => {
    const sec = document.getElementById("cancelaciones-section");
    const list = document.getElementById("cancelaciones-list");
    document.getElementById("cancel-count-badge").textContent = state.cancelaciones.length;

    if (state.cancelaciones.length === 0) {
      sec.classList.add("hidden");
      return;
    }
    sec.classList.remove("hidden");
    list.innerHTML = state.cancelaciones
      .map(
        (c) => `
      <div class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-surface border border-rose-500/20">
        <div class="min-w-0">
          <div class="text-sm font-semibold truncate">${c.nombre}</div>
          <div class="text-xs text-muted truncate">${c.zona} · ${c.depto} · Era de ${c.rutaOriginal} (${c.conductorOriginal})</div>
        </div>
        <button data-action="restore-cancel" data-c-id="${c.id}" class="p-2 rounded-lg bg-input hover:bg-emerald-500/20 text-emerald-400 shrink-0" title="Restaurar a su ruta">
          <i data-lucide="rotate-ccw" class="w-4 h-4"></i>
        </button>
      </div>
    `
      )
      .join("");
  };

  // --- ACCIONES OPERATIVAS ---
  const toggleLlegada = (rutaId) => {
    const ruta = state.rutas.find((r) => r.id === rutaId);
    if (!ruta) return;
    const rumbo = detectarRumboCompartido(ruta);
    if (!rumbo) return;

    const delMismoRumbo = state.rutas.filter((r) => detectarRumboCompartido(r) === rumbo);

    if (ruta.llegadaOrden) {
      ruta.llegadaOrden = null;
      ruta.llegadaHora = null;
      const ordenadas = delMismoRumbo
        .filter((r) => r.llegadaOrden)
        .sort((a, b) => a.llegadaOrden - b.llegadaOrden);
      ordenadas.forEach((r, idx) => (r.llegadaOrden = idx + 1));
    } else {
      const maxOrden = Math.max(0, ...delMismoRumbo.map((r) => r.llegadaOrden || 0));
      ruta.llegadaOrden = maxOrden + 1;
      ruta.llegadaHora = horaActual();
      showToast(`${ruta.conductor} marcado #${ruta.llegadaOrden} (${rumbo})`);
    }
    saveState();
    render();
  };

  const moverPasajero = (origenId, pId, destinoId) => {
    if (origenId === destinoId) return;
    const rOrig = state.rutas.find((r) => r.id === origenId);
    const rDest = state.rutas.find((r) => r.id === destinoId);
    if (!rOrig || !rDest) return;

    const idx = rOrig.pasajeros.findIndex((p) => p.id === pId);
    if (idx === -1) return;
    const [pasajero] = rOrig.pasajeros.splice(idx, 1);
    rDest.pasajeros.push(pasajero);
    saveState();
    render();
    showToast(`${pasajero.nombre} → ${rDest.conductor} (${rDest.nombre})`);
  };

  const openMoveModal = (rutaId, pId) => {
    const rOrig = state.rutas.find((r) => r.id === rutaId);
    const p = rOrig?.pasajeros.find((x) => x.id === pId);
    if (!p) return;

    state.movingInfo = { rutaId, passengerId: pId };
    const rumboP = obtenerRumbo(p.zona);
    const claveP = obtenerRumboClave(p.zona);
    document.getElementById("move-subtitle").textContent = `${p.nombre} — ${p.zona} (${rumboP})`;

    const list = document.getElementById("move-routes-list");
    const candidatas = [...state.rutas]
      .filter((r) => r.id !== rutaId)
      .sort((a, b) => {
        const aMatch = a.pasajeros.some((x) => obtenerRumboClave(x.zona) === claveP) ? 1 : 0;
        const bMatch = b.pasajeros.some((x) => obtenerRumboClave(x.zona) === claveP) ? 1 : 0;
        return bMatch - aMatch;
      });

    list.innerHTML = candidatas
      .map((r) => {
        const mismoRumbo = r.pasajeros.some((x) => obtenerRumboClave(x.zona) === claveP);
        const abordados = r.pasajeros.filter((x) => x.abordado).length;
        return `
        <button data-dest-id="${r.id}" class="text-left p-3 rounded-xl border ${mismoRumbo ? "border-emerald-500/50 bg-emerald-500/10" : "border-subtle bg-input/60"} hover:border-zinc-500 transition">
          <div class="flex items-center justify-between">
            <span class="font-bold text-sm">${r.nombre} · ${r.conductor}</span>
            ${mismoRumbo ? `<span class="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">Misma zona</span>` : ""}
          </div>
          <div class="text-xs text-muted mt-1 tabular-nums">${abordados}/${APP_CONFIG.CAPACIDAD_UNIDAD} abordando · ${r.pasajeros.length} total ${r.llegadaOrden ? `· Llegó #${r.llegadaOrden}` : ""}</div>
        </button>
      `;
      })
      .join("");

    list.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        moverPasajero(rutaId, pId, btn.dataset.destId);
        closeModal("modal-move");
      });
    });

    openModal("modal-move");
  };

  // --- IMPORTADOR COPY & PASTE ---
  const parsearTextoImportado = (texto) => {
    const lineas = texto
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const nuevasRutas = [];
    let rutaActual = null;
    let contadorRuta = 1;
    let contadorP = 1;

    lineas.forEach((linea) => {
      const cols = linea.split(/\t|;/).map((c) => c.trim());

      const matchRuta = cols.find((c) => /^ruta\s*\d+/i.test(c));
      if (matchRuta && cols.length <= 4) {
        const conductor = cols.find((c) => c && c !== matchRuta) || `Conductor ${contadorRuta}`;
        rutaActual = {
          id: `r_${Date.now()}_${contadorRuta++}`,
          nombre: matchRuta,
          conductor,
          llegadaOrden: null,
          llegadaHora: null,
          pasajeros: []
        };
        nuevasRutas.push(rutaActual);
        return;
      }

      if (cols.length >= 5) {
        const [nomRuta, conductor, zona, nombre, depto] = cols;
        if (normalizar(nombre) === "nombre") return;
        let r = nuevasRutas.find((x) => x.nombre === nomRuta && x.conductor === conductor);
        if (!r) {
          r = {
            id: `r_${Date.now()}_${contadorRuta++}`,
            nombre: nomRuta,
            conductor,
            llegadaOrden: null,
            llegadaHora: null,
            pasajeros: []
          };
          nuevasRutas.push(r);
        }
        r.pasajeros.push({
          id: `p_${Date.now()}_${contadorP++}`,
          zona,
          nombre,
          depto,
          abordado: false,
          esExtra: false
        });
        return;
      }

      if (cols.length >= 3 && rutaActual) {
        const [zona, nombre, depto] = cols;
        if (nombre) {
          rutaActual.pasajeros.push({
            id: `p_${Date.now()}_${contadorP++}`,
            zona,
            nombre,
            depto,
            abordado: false,
            esExtra: false
          });
        }
      }
    });

    return nuevasRutas;
  };

  // --- REPORTE FINAL (COLORES + CANCELACIONES SIN RUTA ORIGINAL) ---
  const construirBloqueRutaHTML = (r) => {
    if (!r) return `<div></div>`;
    const rows = r.pasajeros
      .map((p) => {
        let bg = "#ffffff";
        let colorTexto = "#0f172a";
        let etiqueta = "";

        if (p.esExtra) {
          bg = "#fef08a";
          colorTexto = "#713f12";
          etiqueta = " (Extra)";
        } else if (!p.abordado) {
          bg = "#fecaca";
          colorTexto = "#7f1d1d";
        }

        return `
          <tr style="background:${bg}; color:${colorTexto};">
            <td style="border:1px solid #0f172a; padding:5px 8px; font-size:11px; text-align:center;">${p.zona || ""}</td>
            <td style="border:1px solid #0f172a; padding:5px 8px; font-size:11px; font-weight:600; text-align:center;">${p.nombre}${etiqueta}</td>
            <td style="border:1px solid #0f172a; padding:5px 8px; font-size:11px; text-align:center;">${p.depto || ""}</td>
          </tr>
        `;
      })
      .join("");

    const emptyRow = !rows
      ? `<tr><td colspan="3" style="border:1px solid #0f172a; padding:6px; font-size:11px; color:#64748b; text-align:center;">Sin pasajeros</td></tr>`
      : "";

    return `
      <table style="width:100%; border-collapse:collapse; background:#ffffff; font-family:Arial, sans-serif;">
        <thead>
          <tr style="background:#f1f5f9;">
            <th style="border:1px solid #0f172a; padding:6px 8px; font-size:12px; font-weight:700; text-align:center; width:34%;">${r.conductor || ""}</th>
            <th style="border:1px solid #0f172a; padding:6px 8px; font-size:12px; width:36%;"></th>
            <th style="border:1px solid #0f172a; padding:6px 8px; font-size:12px; font-weight:700; text-align:center; width:30%;">${r.nombre || ""}</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
          ${emptyRow}
        </tbody>
      </table>
    `;
  };

  const renderReportPreview = () => {
    const horaCierre = document.getElementById("report-hora-cierre").value || horaActual();
    const area = document.getElementById("report-capture-area");

    const rutasHtml = state.rutas
      .map((r) => `<div style="break-inside:avoid;">${construirBloqueRutaHTML(r)}</div>`)
      .join("");

    const cancelHtml =
      state.cancelaciones.length > 0
        ? `
      <div style="margin-top:18px; border:1px solid #dc2626; border-radius:6px; overflow:hidden; font-family:Arial, sans-serif;">
        <div style="background:#fee2e2; color:#991b1b; font-weight:700; font-size:12px; padding:6px 10px;">
          Cancelaciones (${state.cancelaciones.length})
        </div>
        <table style="width:100%; border-collapse:collapse;">
          <tbody>
            ${state.cancelaciones
              .map(
                (c) => `
              <tr style="background:#fef2f2; color:#7f1d1d;">
                <td style="border-top:1px solid #fecaca; padding:5px 10px; font-size:11px; width:34%; text-align:center;">${c.zona || ""}</td>
                <td style="border-top:1px solid #fecaca; padding:5px 10px; font-size:11px; font-weight:600; width:36%; text-align:center;">${c.nombre}</td>
                <td style="border-top:1px solid #fecaca; padding:5px 10px; font-size:11px; width:30%; text-align:center;">${c.depto || ""}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `
        : "";

    area.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; border-bottom:2px solid #0f172a; padding-bottom:8px; font-family:Arial, sans-serif;">
        <div>
          <h2 style="margin:0; font-size:18px; font-weight:800; color:#0f172a;">${APP_CONFIG.nombreEmpresa}</h2>
          <div style="font-size:12px; color:#475569;">Fecha: ${state.fecha}</div>
        </div>
        <div style="display:flex; align-items:center; gap:14px;">
          <div style="display:flex; gap:8px; font-size:10px; font-weight:700;">
            <span style="background:#fef08a; color:#713f12; border:1px solid #ca8a04; padding:2px 6px; border-radius:4px;">Extra (No anotado)</span>
            <span style="background:#fecaca; color:#7f1d1d; border:1px solid #dc2626; padding:2px 6px; border-radius:4px;">No abordó</span>
          </div>
          <div style="text-align:right;">
            <div style="font-size:11px; color:#475569;">Hora de término</div>
            <div style="font-size:17px; font-weight:800; font-family:monospace; color:#0f172a;">${horaCierre}</div>
          </div>
        </div>
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
        ${rutasHtml}
      </div>
      ${cancelHtml}
    `;
  };

  // --- EXPORTAR EXCEL (.xls) ---
  const descargarCSV = () => {
    const horaCierre = document.getElementById("report-hora-cierre").value || horaActual();

    let totalAbordados = 0;
    let totalExtras = 0;
    state.rutas.forEach((r) => {
      r.pasajeros.forEach((p) => {
        if (p.esExtra) totalExtras++;
        if (p.abordado || p.esExtra) totalAbordados++;
      });
    });

    let filasPares = "";
    for (let i = 0; i < state.rutas.length; i += 2) {
      const rIzq = state.rutas[i];
      const rDer = state.rutas[i + 1];

      const mapear = (r) =>
        r
          ? r.pasajeros.map((p) => ({
              zona: p.zona || "",
              nombre: p.esExtra ? `${p.nombre} (Extra)` : p.nombre,
              depto: p.depto || "",
              bg: p.esExtra ? "#fef08a" : !p.abordado ? "#fecaca" : "#ffffff",
              color: p.esExtra ? "#713f12" : !p.abordado ? "#7f1d1d" : "#000000"
            }))
          : [];

      const filasIzq = mapear(rIzq);
      const filasDer = mapear(rDer);

      filasPares += `<tr>`;
      filasPares += rIzq
        ? `<th style="border:1px solid #000; background:#e2e8f0; font-weight:bold; text-align:center; padding:6px;">${rIzq.conductor || ""}</th>
           <th style="border:1px solid #000; background:#e2e8f0; padding:6px;"></th>
           <th style="border:1px solid #000; background:#e2e8f0; font-weight:bold; text-align:center; padding:6px;">${rIzq.nombre || ""}</th>`
        : `<td colspan="3"></td>`;
      filasPares += `<td></td>`;
      filasPares += rDer
        ? `<th style="border:1px solid #000; background:#e2e8f0; font-weight:bold; text-align:center; padding:6px;">${rDer.conductor || ""}</th>
           <th style="border:1px solid #000; background:#e2e8f0; padding:6px;"></th>
           <th style="border:1px solid #000; background:#e2e8f0; font-weight:bold; text-align:center; padding:6px;">${rDer.nombre || ""}</th>`
        : `<td colspan="3"></td>`;
      filasPares += `</tr>`;

      const maxFilas = Math.max(filasIzq.length, filasDer.length);
      for (let f = 0; f < maxFilas; f++) {
        const izq = filasIzq[f];
        const der = filasDer[f];
        filasPares += `<tr>`;
        filasPares += izq
          ? `<td style="border:1px solid #000; background:${izq.bg}; color:${izq.color}; text-align:center; padding:5px;">${izq.zona}</td>
             <td style="border:1px solid #000; background:${izq.bg}; color:${izq.color}; text-align:center; font-weight:bold; padding:5px;">${izq.nombre}</td>
             <td style="border:1px solid #000; background:${izq.bg}; color:${izq.color}; text-align:center; padding:5px;">${izq.depto}</td>`
          : `<td></td><td></td><td></td>`;
        filasPares += `<td></td>`;
        filasPares += der
          ? `<td style="border:1px solid #000; background:${der.bg}; color:${der.color}; text-align:center; padding:5px;">${der.zona}</td>
             <td style="border:1px solid #000; background:${der.bg}; color:${der.color}; text-align:center; font-weight:bold; padding:5px;">${der.nombre}</td>
             <td style="border:1px solid #000; background:${der.bg}; color:${der.color}; text-align:center; padding:5px;">${der.depto}</td>`
          : `<td></td><td></td><td></td>`;
        filasPares += `</tr>`;
      }

      filasPares += `<tr><td colspan="7" style="height:14px;"></td></tr>`;
    }

    const cancelExcelHtml =
      state.cancelaciones.length > 0
        ? `
      <tr>
        <th colspan="3" style="border:1px solid #dc2626; background:#fee2e2; color:#991b1b; text-align:left; padding:6px;">
          Cancelaciones (${state.cancelaciones.length})
        </th>
        <td colspan="4"></td>
      </tr>
      ${state.cancelaciones
        .map(
          (c) => `
        <tr>
          <td style="border:1px solid #fca5a5; background:#fef2f2; color:#7f1d1d; text-align:center; padding:5px;">${c.zona || ""}</td>
          <td style="border:1px solid #fca5a5; background:#fef2f2; color:#7f1d1d; text-align:center; font-weight:bold; padding:5px;">${c.nombre}</td>
          <td style="border:1px solid #fca5a5; background:#fef2f2; color:#7f1d1d; text-align:center; padding:5px;">${c.depto || ""}</td>
          <td colspan="4"></td>
        </tr>
      `
        )
        .join("")}
    `
        : "";

    const htmlExcel = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="UTF-8"></head>
      <body>
        <table style="border-collapse:collapse; font-family:Arial, sans-serif; font-size:11px;">
          <colgroup>
            <col style="width:170px;" />
            <col style="width:210px;" />
            <col style="width:150px;" />
            <col style="width:32px;" />
            <col style="width:170px;" />
            <col style="width:210px;" />
            <col style="width:150px;" />
          </colgroup>
          <tr>
            <td colspan="7" style="font-size:16px; font-weight:bold; color:#0f172a; padding:8px 0 4px 0;">
              ${APP_CONFIG.nombreEmpresa} — Fecha: ${state.fecha} — Hora de cierre: ${horaCierre}
            </td>
          </tr>
          <tr>
            <td style="background:#f1f5f9; border:1px solid #000; text-align:center; font-weight:bold; padding:5px;">Rutas: ${state.rutas.length}</td>
            <td style="background:#dcfce7; color:#166534; border:1px solid #000; text-align:center; font-weight:bold; padding:5px;">Abordaron: ${totalAbordados}</td>
            <td style="background:#fef08a; color:#713f12; border:1px solid #000; text-align:center; font-weight:bold; padding:5px;">Extras: ${totalExtras}</td>
            <td></td>
            <td style="background:#fecaca; color:#7f1d1d; border:1px solid #000; text-align:center; font-weight:bold; padding:5px;">Cancelados: ${state.cancelaciones.length}</td>
            <td colspan="2"></td>
          </tr>
          <tr><td colspan="7" style="height:14px;"></td></tr>
          ${filasPares}
          ${cancelExcelHtml}
        </table>
      </body>
      </html>
    `;

    const blob = new Blob(["\uFEFF", htmlExcel], { type: "application/vnd.ms-excel;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `Reporte_Rutas_${state.fecha}.xls`;
    a.click();
    showToast("Excel (.xls) descargado con formato y colores");
  };

  const descargarImagen = async () => {
    renderReportPreview();
    const area = document.getElementById("report-capture-area");
    const canvas = await html2canvas(area, { scale: 2, backgroundColor: "#ffffff" });
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `Reporte_Rutas_${state.fecha}.png`;
    a.click();
    showToast("Imagen (.png) descargada");
  };

  const enviarAGoogleSheets = async () => {
    const status = document.getElementById("report-sync-status");
    if (!urlValida()) {
      status.textContent = "Configura tu URL de Apps Script en config.js";
      showToast("Falta configurar APPS_SCRIPT_URL en config.js");
      return;
    }
    status.textContent = "Guardando en Google Sheets...";
    const horaCierre = document.getElementById("report-hora-cierre").value || horaActual();
    try {
      await fetch(APP_CONFIG.APPS_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "guardarReporte",
          payload: {
            fecha: state.fecha,
            horaCierre,
            rutas: state.rutas,
            cancelaciones: state.cancelaciones
          }
        })
      });
      status.textContent = "Enviado a Historico_Reportes";
      showToast("Reporte enviado a Google Sheets");
    } catch (e) {
      status.textContent = "Error al enviar. Intenta descargar Excel/PNG.";
    }
  };

  // --- MODALES ---
  const openModal = (id) => document.getElementById(id).classList.remove("hidden");
  const closeModal = (id) => document.getElementById(id).classList.add("hidden");

  // --- INICIALIZACIÓN Y EVENTOS ---
  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("app-title").textContent = APP_CONFIG.nombreEmpresa;
    loadState();
    aplicarModoDock();
    aplicarModoColumnas();

    const fechaInput = document.getElementById("turno-fecha");
    fechaInput.value = state.fecha;
    fechaInput.addEventListener("change", () => {
      state.fecha = fechaInput.value;
      saveState();
    });

    const updateClock = () => {
      document.getElementById("live-clock").textContent = new Date().toLocaleTimeString("es-MX");
    };
    updateClock();
    setInterval(updateClock, 1000);

    // Toggle Opción 1 (Arriba) ↔ Opción 3 (Dock Inferior)
    document.getElementById("btn-toggle-dock").addEventListener("click", () => {
      state.dockBottom = !state.dockBottom;
      localStorage.setItem(DOCK_KEY, state.dockBottom ? "bottom" : "top");
      aplicarModoDock();
      showToast(state.dockBottom ? "Barra movida abajo (modo Dock)" : "Barra movida arriba");
    });

    // Toggle manual de columnas (2 Cols / 1 Col)
    document.getElementById("btn-toggle-cols").addEventListener("click", () => {
      state.cols = state.cols === 2 ? 1 : 2;
      localStorage.setItem(COLS_KEY, String(state.cols));
      aplicarModoColumnas();
      showToast(state.cols === 2 ? "Vista de 2 columnas" : "Vista de 1 columna");
    });

    document.getElementById("routes-grid").addEventListener("pointerdown", (e) => {
      if (!state.modoDnd) return;
      if (e.target.closest("button")) return;
      const row = e.target.closest(".passenger-row");
      if (!row) return;
      resaltarCompatibles(row, row.dataset.rutaId);
    });
    window.addEventListener("pointerup", limpiarResaltado);
    window.addEventListener("dragend", limpiarResaltado);

    document.getElementById("routes-grid").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      const { action, rutaId, pId } = btn.dataset;
      const ruta = state.rutas.find((r) => r.id === rutaId);
      if (!ruta) return;

      if (action === "toggle-board") {
        const p = ruta.pasajeros.find((x) => x.id === pId);
        if (p) {
          p.abordado = !p.abordado;
          saveState();
          render();
        }
      } else if (action === "all-boarded") {
        ruta.pasajeros.forEach((p) => (p.abordado = true));
        saveState();
        render();
        showToast(`${ruta.nombre} marcada como abordada`);
      } else if (action === "open-move") {
        openMoveModal(rutaId, pId);
      } else if (action === "cancel-p") {
        const idx = ruta.pasajeros.findIndex((x) => x.id === pId);
        if (idx !== -1) {
          const [p] = ruta.pasajeros.splice(idx, 1);
          state.cancelaciones.push({
            ...p,
            rutaIdOriginal: ruta.id,
            rutaOriginal: ruta.nombre,
            conductorOriginal: ruta.conductor
          });
          saveState();
          render();
          showToast(`${p.nombre} enviado a Cancelaciones`);
        }
      } else if (action === "toggle-llegada") {
        toggleLlegada(rutaId);
      } else if (action === "edit-conductor") {
        const nuevo = prompt(`Nuevo conductor para ${ruta.nombre}:`, ruta.conductor);
        if (nuevo !== null && nuevo.trim()) {
          ruta.conductor = nuevo.trim();
          saveState();
          render();
        }
      }
    });

    document.getElementById("cancelaciones-list").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action='restore-cancel']");
      if (!btn) return;
      const idx = state.cancelaciones.findIndex((c) => c.id === btn.dataset.cId);
      if (idx === -1) return;
      const [c] = state.cancelaciones.splice(idx, 1);
      const rDest = state.rutas.find((r) => r.id === c.rutaIdOriginal) || state.rutas[0];
      if (rDest) {
        rDest.pasajeros.push({
          id: c.id,
          nombre: c.nombre,
          depto: c.depto,
          zona: c.zona,
          abordado: false,
          esExtra: c.esExtra
        });
        saveState();
        render();
        showToast(`${c.nombre} restaurado a ${rDest.nombre}`);
      }
    });

    document.getElementById("search-input").addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      render();
    });

    document.getElementById("btn-toggle-kpis").addEventListener("click", () => {
      state.kpisVisibles = !state.kpisVisibles;
      const panel = document.getElementById("kpi-panel");
      const icon = document.getElementById("icon-kpi-eye");
      panel.classList.toggle("hidden", !state.kpisVisibles);
      icon.setAttribute("data-lucide", state.kpisVisibles ? "eye" : "eye-off");
      if (window.lucide) lucide.createIcons({ attrs: { "stroke-width": 1.75 } });
    });

    document.getElementById("btn-toggle-badges").addEventListener("click", () => {
      state.mostrarEtiquetasZona = !state.mostrarEtiquetasZona;
      document
        .getElementById("btn-toggle-badges")
        .classList.toggle("btn-active-pill", state.mostrarEtiquetasZona);
      render();
      showToast(
        state.mostrarEtiquetasZona
          ? "Etiquetas y borde de color por zona activados"
          : "Etiquetas por zona ocultas"
      );
    });

    document.getElementById("btn-toggle-abordados").addEventListener("click", () => {
      state.ocultarAbordados = !state.ocultarAbordados;
      document.getElementById("label-toggle-abordados").textContent = state.ocultarAbordados
        ? "Ocultar abordados"
        : "Mostrando todos";
      render();
    });

    document.getElementById("toggle-dnd").addEventListener("change", (e) => {
      state.modoDnd = e.target.checked;
      limpiarResaltado();
      render();
      showToast(
        state.modoDnd
          ? "Modo Arrastrar activado"
          : "Modo Tap-to-Move activado"
      );
    });

    document.getElementById("btn-theme").addEventListener("click", () => {
      const html = document.documentElement;
      html.classList.toggle("dark");
      const isDark = html.classList.contains("dark");
      document.getElementById("icon-theme").setAttribute("data-lucide", isDark ? "sun" : "moon");
      if (window.lucide) lucide.createIcons({ attrs: { "stroke-width": 1.75 } });
    });

    document.getElementById("btn-jump-cancelaciones").addEventListener("click", () => {
      document.getElementById("cancelaciones-section").scrollIntoView({ behavior: "smooth" });
    });

    document.querySelectorAll("[data-close]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.close));
    });

    document.getElementById("btn-open-import").addEventListener("click", () => openModal("modal-import"));
    document.getElementById("btn-confirm-import").addEventListener("click", () => {
      const txt = document.getElementById("import-textarea").value;
      const nuevas = parsearTextoImportado(txt);
      if (nuevas.length === 0) {
        showToast("No se detectaron rutas válidas en el texto.");
        return;
      }
      state.rutas = nuevas;
      state.cancelaciones = [];
      poblarDirectorioLocal();
      saveState();
      render();
      closeModal("modal-import");
      showToast(`${nuevas.length} rutas importadas correctamente`);
    });

    const extraNombre = document.getElementById("extra-nombre");
    const extraSugg = document.getElementById("extra-suggestions");
    const extraExpress = document.getElementById("extra-alta-express");
    const extraDetalles = document.getElementById("extra-detalles");

    extraExpress.addEventListener("change", () => {
      extraDetalles.classList.toggle("hidden", extraExpress.checked);
    });

    extraNombre.addEventListener("input", () => {
      const q = normalizar(extraNombre.value);
      if (!q) {
        extraSugg.classList.add("hidden");
        return;
      }
      const matches = state.directorio
        .filter((d) => normalizar(d.nombre).includes(q))
        .slice(0, 6);
      if (matches.length === 0) {
        extraSugg.classList.add("hidden");
        return;
      }
      extraSugg.innerHTML = matches
        .map(
          (m) => `
        <button type="button" class="w-full text-left px-3 py-2 text-xs hover:bg-input border-b last:border-b-0 border-subtle"
          data-n="${m.nombre}" data-z="${m.zona}" data-d="${m.depto}">
          <div class="font-semibold">${m.nombre}</div>
          <div class="text-muted">${m.zona} · ${m.depto}</div>
        </button>
      `
        )
        .join("");
      extraSugg.classList.remove("hidden");
    });

    extraSugg.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      extraNombre.value = btn.dataset.n;
      document.getElementById("extra-zona").value = btn.dataset.z;
      document.getElementById("extra-depto").value = btn.dataset.d;
      extraSugg.classList.add("hidden");
    });

    document.getElementById("btn-open-extra").addEventListener("click", () => {
      extraNombre.value = "";
      document.getElementById("extra-zona").value = "";
      document.getElementById("extra-depto").value = "";
      extraSugg.classList.add("hidden");
      const sel = document.getElementById("extra-ruta");
      sel.innerHTML = state.rutas
        .map((r) => {
          const abordados = r.pasajeros.filter((x) => x.abordado).length;
          return `<option value="${r.id}">${r.nombre} — ${r.conductor} (${abordados}/${APP_CONFIG.CAPACIDAD_UNIDAD})</option>`;
        })
        .join("");
      openModal("modal-extra");
    });

    document.getElementById("btn-save-extra").addEventListener("click", () => {
      const nombre = extraNombre.value.trim();
      const rutaId = document.getElementById("extra-ruta").value;
      if (!nombre) {
        showToast("Escribe el nombre del colaborador");
        return;
      }
      const esExpress = extraExpress.checked;
      const zona = esExpress ? "Pendiente" : document.getElementById("extra-zona").value.trim() || "Pendiente";
      const depto = esExpress ? "Pendiente" : document.getElementById("extra-depto").value.trim() || "Pendiente";

      const ruta = state.rutas.find((r) => r.id === rutaId);
      if (ruta) {
        ruta.pasajeros.push({
          id: `ex_${Date.now()}`,
          nombre,
          zona,
          depto,
          abordado: false,
          esExtra: true
        });
        if (!state.directorio.some((d) => normalizar(d.nombre) === normalizar(nombre))) {
          state.directorio.push({ nombre, zona, depto });
        }
        saveState();
        render();
        closeModal("modal-extra");
        showToast(`${nombre} agregado a ${ruta.nombre}`);
      }
    });

    document.getElementById("btn-open-report").addEventListener("click", () => {
      document.getElementById("report-hora-cierre").value = horaActual();
      renderReportPreview();
      openModal("modal-report");
    });
    document.getElementById("report-hora-cierre").addEventListener("input", renderReportPreview);
    document.getElementById("btn-download-csv").addEventListener("click", descargarCSV);
    document.getElementById("btn-download-png").addEventListener("click", descargarImagen);
    document.getElementById("btn-send-sheets").addEventListener("click", enviarAGoogleSheets);

    document.getElementById("btn-open-reset").addEventListener("click", () => openModal("modal-reset"));
    document.getElementById("btn-confirm-reset").addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      state.rutas = structuredClone(APP_CONFIG.DATOS_EJEMPLO);
      state.cancelaciones = [];
      saveState();
      render();
      closeModal("modal-reset");
      showToast("Turno reiniciado");
    });

    render();
    syncDirectorioFromSheets();
  });
})();
