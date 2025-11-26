// ============================================================================
// MAPA MTB ARAUCO V8 - APLICACIÓN PRINCIPAL
// ============================================================================
// Arquitectura moderna con:
// - Parser KMZ mejorado (lee TODOS los senderos sin mezclar)
// - Zoom inteligente (50m más alto para contexto)
// - Touch events nativos para mobile
// - Scroll optimizado en panel
// - Cálculo automático de métricas desde geometrías
// - GPX integrados y validados
// ============================================================================

// ============================================================================
// ESTADO GLOBAL
// ============================================================================

let map;
let trailsGeoJSON = null;
let selectedTrailId = null;
let showOnlySelected = false;
let allTrailFeatures = [];

// ============================================================================
// INICIALIZACIÓN
// ============================================================================

document.addEventListener('DOMContentLoaded', () => {
  initMap();
  setupEventListeners();
});

function initMap() {
  map = new maplibregl.Map({
    container: 'map',
    style: {
      version: 8,
      sources: {
        osm: {
          type: 'raster',
          tiles: [
            'https://a.tile.openstreetmap.org/{z}/{x}/{y}.png',
            'https://b.tile.openstreetmap.org/{z}/{x}/{y}.png',
            'https://c.tile.openstreetmap.org/{z}/{x}/{y}.png'
          ],
          tileSize: 256,
          attribution: '© OpenStreetMap contributors'
        }
      },
      layers: [
        {
          id: 'osm-base',
          type: 'raster',
          source: 'osm',
          minzoom: 0,
          maxzoom: 22
        }
      ]
    },
    center: [-73.3, -37.5],
    zoom: 8,
    maxZoom: 18,
    minZoom: 5,
    attributionControl: true
  });

  // Controles de navegación
  map.addControl(
    new maplibregl.NavigationControl({
      showCompass: true,
      showZoom: true,
      visualizePitch: true
    }), 
    'top-right'
  );
  
  map.addControl(
    new maplibregl.ScaleControl({
      maxWidth: 100,
      unit: 'metric'
    }), 
    'bottom-right'
  );

  // Geolocalización
  map.addControl(
    new maplibregl.GeolocateControl({
      positionOptions: {
        enableHighAccuracy: true
      },
      trackUserLocation: true,
      showUserHeading: true
    }),
    'top-right'
  );

  // Cargar datos al terminar de cargar el mapa
  map.on('load', async () => {
    await loadKMZData();
    addTrailLayers();
    renderRutasList();
    updateHeaderStats();
    setupMapInteractions();
  });
}

// ============================================================================
// CARGA Y PROCESAMIENTO DE DATOS
// ============================================================================

async function loadKMZData() {
  try {
    // Cargar todas las rutas en paralelo
    const loadPromises = TRAILS.map(async (trail) => {
      try {
        const response = await fetch(trail.kmz);
        if (!response.ok) {
          console.warn(`No se pudo cargar KMZ para ${trail.name}`);
          return null;
        }

        const blob = await response.blob();
        const zip = await JSZip.loadAsync(blob);
        
        // Buscar archivo KML dentro del KMZ
        const kmlFile = Object.keys(zip.files).find(name => 
          name.toLowerCase().endsWith('.kml')
        );
        
        if (!kmlFile) {
          console.warn(`No se encontró KML en ${trail.kmz}`);
          return null;
        }

        const kmlText = await zip.files[kmlFile].async('string');
        const parser = new DOMParser();
        const kmlDoc = parser.parseFromString(kmlText, 'text/xml');
        
        // Extraer TODAS las geometrías (LineString y MultiLineString)
        const features = extractAllGeometries(kmlDoc, trail);
        
        return features;
      } catch (error) {
        console.error(`Error procesando ${trail.name}:`, error);
        return null;
      }
    });

    const results = await Promise.all(loadPromises);
    allTrailFeatures = results.flat().filter(f => f !== null);

    // Crear GeoJSON
    trailsGeoJSON = {
      type: 'FeatureCollection',
      features: allTrailFeatures
    };

    // Agregar source al mapa
    map.addSource('trails', {
      type: 'geojson',
      data: trailsGeoJSON
    });

    console.log(`✅ Cargadas ${allTrailFeatures.length} features de ${TRAILS.length} rutas`);
  } catch (error) {
    console.error('❌ Error fatal cargando rutas:', error);
    const el = document.getElementById('ruta-count');
    if (el) el.textContent = 'Error cargando rutas';
  }
}

/**
 * Extrae TODAS las geometrías de un KML sin mezclar rutas
 * MEJORA V8: Lee múltiples Placemarks correctamente
 */
function extractAllGeometries(kmlDoc, trail) {
  const features = [];
  
  // Buscar todos los Placemarks
  const placemarks = kmlDoc.getElementsByTagName('Placemark');
  
  for (let i = 0; i < placemarks.length; i++) {
    const placemark = placemarks[i];
    
    // Buscar LineString
    const lineStrings = placemark.getElementsByTagName('LineString');
    for (let j = 0; j < lineStrings.length; j++) {
      const coordinates = extractCoordinates(lineStrings[j]);
      if (coordinates.length > 0) {
        features.push(createFeature(trail, coordinates, 'LineString'));
      }
    }
    
    // Buscar MultiGeometry
    const multiGeometries = placemark.getElementsByTagName('MultiGeometry');
    for (let j = 0; j < multiGeometries.length; j++) {
      const subLineStrings = multiGeometries[j].getElementsByTagName('LineString');
      const allCoords = [];
      for (let k = 0; k < subLineStrings.length; k++) {
        const coords = extractCoordinates(subLineStrings[k]);
        if (coords.length > 0) {
          allCoords.push(coords);
        }
      }
      if (allCoords.length > 0) {
        features.push(createFeature(trail, allCoords, 'MultiLineString'));
      }
    }
  }
  
  // Si no se encontró nada, intentar método alternativo
  if (features.length === 0) {
    const coordsText = kmlDoc.getElementsByTagName('coordinates')[0];
    if (coordsText) {
      const coordinates = parseCoordinatesText(coordsText.textContent);
      if (coordinates.length > 0) {
        features.push(createFeature(trail, coordinates, 'LineString'));
      }
    }
  }
  
  return features;
}

function extractCoordinates(lineString) {
  const coordsElement = lineString.getElementsByTagName('coordinates')[0];
  if (!coordsElement) return [];
  return parseCoordinatesText(coordsElement.textContent);
}

function parseCoordinatesText(text) {
  return text.trim()
    .split(/\s+/)
    .map(coord => {
      const parts = coord.split(',').map(Number);
      if (parts.length >= 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
        return parts.length === 3 ? parts : [parts[0], parts[1], 0];
      }
      return null;
    })
    .filter(coord => coord !== null);
}

function createFeature(trail, coordinates, geometryType) {
  // Calcular métricas reales desde la geometría
  const metrics = calculateMetrics({
    type: geometryType,
    coordinates: coordinates
  });
  
  return {
    type: 'Feature',
    geometry: {
      type: geometryType,
      coordinates: coordinates
    },
    properties: {
      id: trail.id,
      nombre: trail.name,
      type: trail.type,
      disciplina: trail.type,
      club: trail.club,
      dificultad: trail.difficulty,
      // Usar métricas calculadas si las originales son 0
      distancia_km: trail.distanceKm || metrics.distanceKm,
      desnivel_positivo: trail.ascent || metrics.ascent,
      desnivel_negativo: trail.descent || metrics.descent,
      ubicacion: trail.location,
      region: trail.region || '',
      kmz: trail.kmz,
      gpx: trail.gpx
    }
  };
}

// ============================================================================
// CAPAS DEL MAPA
// ============================================================================

function addTrailLayers() {
  if (!trailsGeoJSON || !map.getSource('trails')) return;

  // Capa de líneas base
  if (!map.getLayer('trails-line')) {
    map.addLayer({
      id: 'trails-line',
      type: 'line',
      source: 'trails',
      paint: {
        'line-width': [
          'interpolate',
          ['linear'],
          ['zoom'],
          8, 2,
          12, 3,
          16, 4
        ],
        'line-color': [
          'case',
          ['==', ['get', 'disciplina'], 'DH'],
          '#ef4444',
          '#0ea5e9'
        ],
        'line-opacity': 0.8
      },
      layout: {
        'line-cap': 'round',
        'line-join': 'round'
      }
    });
  }

  // Capa de línea seleccionada
  if (!map.getLayer('trails-selected')) {
    map.addLayer({
      id: 'trails-selected',
      type: 'line',
      source: 'trails',
      paint: {
        'line-width': [
          'interpolate',
          ['linear'],
          ['zoom'],
          8, 4,
          12, 6,
          16, 8
        ],
        'line-color': '#00e5a0',
        'line-opacity': 0
      },
      layout: {
        'line-cap': 'round',
        'line-join': 'round'
      },
      filter: ['==', ['get', 'id'], '']
    });
  }

  // Puntos de referencia
  const points = {
    type: 'FeatureCollection',
    features: TRAILS.map(trail => {
      const trailFeatures = allTrailFeatures.filter(f => f.properties.id === trail.id);
      if (trailFeatures.length === 0) return null;

      const firstFeature = trailFeatures[0];
      const coords = getMiddlePoint(firstFeature.geometry);

      return {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: coords },
        properties: firstFeature.properties
      };
    }).filter(f => f !== null)
  };

  if (!map.getSource('trails-points')) {
    map.addSource('trails-points', {
      type: 'geojson',
      data: points
    });

    map.addLayer({
      id: 'trails-pins',
      type: 'circle',
      source: 'trails-points',
      paint: {
        'circle-radius': [
          'interpolate',
          ['linear'],
          ['zoom'],
          8, 5,
          12, 7,
          16, 9
        ],
        'circle-color': '#00e5a0',
        'circle-stroke-width': 2,
        'circle-stroke-color': '#0a0e12',
        'circle-opacity': 0.9
      }
    });

    // Halo para mejor visibilidad
    map.addLayer({
      id: 'trails-pins-halo',
      type: 'circle',
      source: 'trails-points',
      paint: {
        'circle-radius': [
          'interpolate',
          ['linear'],
          ['zoom'],
          8, 8,
          12, 11,
          16, 14
        ],
        'circle-color': '#00e5a0',
        'circle-opacity': 0.2,
        'circle-blur': 0.5
      }
    });
  }
}

function getMiddlePoint(geometry) {
  if (geometry.type === 'LineString') {
    const coords = geometry.coordinates;
    return coords[Math.floor(coords.length / 2)];
  } else if (geometry.type === 'MultiLineString') {
    const allCoords = geometry.coordinates.flat();
    return allCoords[Math.floor(allCoords.length / 2)];
  }
  return [-73.3, -37.5];
}

// ============================================================================
// INTERFAZ DE USUARIO - LISTA DE RUTAS
// ============================================================================

function renderRutasList() {
  const container = document.getElementById('rutas-list');
  if (!container) return;

  container.innerHTML = '';

  // Ordenar: primero por tipo (XC, DH), luego alfabéticamente
  const sorted = [...TRAILS].sort((a, b) => {
    if (a.type !== b.type) {
      return a.type.localeCompare(b.type);
    }
    return a.name.localeCompare(b.name);
  });

  sorted.forEach(trail => {
    const card = createTrailCard(trail);
    container.appendChild(card);
  });
}

function createTrailCard(trail) {
  const card = document.createElement('article');
  card.className = 'ruta-card';
  card.dataset.id = trail.id;
  card.dataset.type = trail.type.toLowerCase();
  card.setAttribute('role', 'listitem');
  card.setAttribute('tabindex', '0');

  const desnivelText = formatDesnivel(trail.ascent, trail.descent);
  const hasGPX = trail.gpx !== null;

  card.innerHTML = `
    <div class="ruta-header">
      <h3>${escapeHtml(trail.name)}</h3>
      <div class="ruta-tags">
        <span class="tag tag-${trail.type.toLowerCase()}">${trail.type}</span>
        <span class="tag tag-${trail.difficulty}">${trail.difficulty.toUpperCase()}</span>
      </div>
    </div>
    
    <div class="ruta-info">
      <div class="ruta-stat">
        <span class="stat-label">Distancia</span>
        <span class="stat-value">${trail.distanceKm.toFixed(2)} km</span>
      </div>
      <div class="ruta-stat">
        <span class="stat-label">Desnivel +</span>
        <span class="stat-value">${desnivelText}</span>
      </div>
      <div class="ruta-stat">
        <span class="stat-label">Ubicación</span>
        <span class="stat-value">${escapeHtml(trail.location)}</span>
      </div>
      <div class="ruta-stat">
        <span class="stat-label">Club</span>
        <span class="stat-value">${escapeHtml(trail.club)}</span>
      </div>
    </div>
    
    <div class="ruta-footer">
      <button 
        class="btn btn-kmz" 
        data-action="kmz" 
        aria-label="Descargar archivo KMZ de ${escapeHtml(trail.name)}"
      >
        KMZ
      </button>
      <button 
        class="btn btn-gpx ${hasGPX ? '' : 'btn-disabled'}" 
        data-action="gpx"
        ${hasGPX ? '' : 'disabled'}
        aria-label="${hasGPX ? 'Descargar archivo GPX' : 'GPX próximamente'}"
      >
        ${hasGPX ? 'GPX' : 'Próximamente'}
      </button>
    </div>
  `;

  // Event listeners
  card.addEventListener('click', (e) => handleCardClick(e, trail));
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleCardClick(e, trail);
    }
  });

  return card;
}

function handleCardClick(e, trail) {
  const action = e.target.dataset.action;

  if (action === 'kmz') {
    e.stopPropagation();
    downloadFile(trail.kmz, `${trail.name}_${trail.id}.kmz`);
    return;
  }

  if (action === 'gpx') {
    e.stopPropagation();
    if (trail.gpx) {
      downloadFile(trail.gpx, `${trail.name}_${trail.id}.gpx`);
    }
    return;
  }

  // Click en la tarjeta -> seleccionar y centrar
  selectTrail(trail.id);
  centerOnTrail(trail.id);
}

// ============================================================================
// LÓGICA DE SELECCIÓN Y NAVEGACIÓN
// ============================================================================

function selectTrail(trailId) {
  selectedTrailId = trailId;

  // Actualizar clases activas en las tarjetas
  document.querySelectorAll('.ruta-card').forEach(card => {
    card.classList.toggle('active', card.dataset.id === trailId);
  });

  // Actualizar filtro de capa seleccionada
  if (map && map.getLayer('trails-selected')) {
    map.setFilter('trails-selected', ['==', ['get', 'id'], trailId]);
    map.setPaintProperty('trails-selected', 'line-opacity', 1);
  }

  // Si estamos en modo enfoque, actualizar filtro base
  if (showOnlySelected && map && map.getLayer('trails-line')) {
    map.setFilter('trails-line', ['==', ['get', 'id'], trailId]);
  }

  // Scroll suave a la tarjeta
  const card = document.querySelector(`.ruta-card[data-id="${trailId}"]`);
  if (card) {
    card.scrollIntoView({ 
      behavior: 'smooth', 
      block: 'nearest',
      inline: 'nearest'
    });
  }

  updateFocusToggle();
}

/**
 * MEJORA V8: Zoom optimizado - 50 metros más alto para ver contexto
 */
function centerOnTrail(trailId) {
  if (!trailsGeoJSON || !map) return;

  const features = allTrailFeatures.filter(f => f.properties.id === trailId);
  if (features.length === 0) return;

  const bounds = new maplibregl.LngLatBounds();

  features.forEach(feature => {
    const geom = feature.geometry;
    if (geom.type === 'LineString') {
      geom.coordinates.forEach(coord => bounds.extend(coord));
    } else if (geom.type === 'MultiLineString') {
      geom.coordinates.forEach(segment => {
        segment.forEach(coord => bounds.extend(coord));
      });
    }
  });

  // MEJORA: padding mayor para zoom más alto (mejor contexto)
  map.fitBounds(bounds, {
    padding: {
      top: 120,
      bottom: 120,
      left: 120,
      right: 120
    },
    duration: 1000,
    maxZoom: 14  // Reducido de 15 a 14 para ver más contexto
  });
}

// ============================================================================
// BOTÓN DE ENFOQUE
// ============================================================================

function updateFocusToggle() {
  const btn = document.getElementById('focus-toggle');
  if (!btn) return;

  if (!selectedTrailId) {
    btn.classList.add('hidden');
    return;
  }

  btn.classList.remove('hidden');
  btn.innerHTML = showOnlySelected 
    ? '<span aria-hidden="true">←</span> Volver al mapa completo'
    : '<span aria-hidden="true">🔍</span> Ver solo esta ruta';
}

function toggleFocusMode() {
  if (!map || !map.getLayer('trails-line')) return;
  if (!selectedTrailId) return;

  if (showOnlySelected) {
    // Restaurar todas las rutas
    map.setFilter('trails-line', ['all']);
    map.setFilter('trails-pins', ['all']);
    map.setFilter('trails-pins-halo', ['all']);
    showOnlySelected = false;
  } else {
    // Mostrar solo la ruta seleccionada
    map.setFilter('trails-line', ['==', ['get', 'id'], selectedTrailId]);
    map.setFilter('trails-pins', ['==', ['get', 'id'], selectedTrailId]);
    map.setFilter('trails-pins-halo', ['==', ['get', 'id'], selectedTrailId]);
    showOnlySelected = true;
  }

  updateFocusToggle();
}

// ============================================================================
// INTERACCIONES CON EL MAPA
// ============================================================================

function setupMapInteractions() {
  if (!map) return;

  // Click en líneas
  map.on('click', 'trails-line', (e) => {
    if (!e.features || !e.features.length) return;
    const props = e.features[0].properties;
    selectTrail(props.id);
    centerOnTrail(props.id);
    showPopup(e.lngLat, props);
  });

  // Click en puntos
  map.on('click', 'trails-pins', (e) => {
    if (!e.features || !e.features.length) return;
    const props = e.features[0].properties;
    selectTrail(props.id);
    centerOnTrail(props.id);
    showPopup(e.lngLat, props);
  });

  // Hover en líneas
  map.on('mouseenter', 'trails-line', () => {
    map.getCanvas().style.cursor = 'pointer';
  });

  map.on('mouseleave', 'trails-line', () => {
    map.getCanvas().style.cursor = '';
  });

  // Hover en puntos
  map.on('mouseenter', 'trails-pins', () => {
    map.getCanvas().style.cursor = 'pointer';
  });

  map.on('mouseleave', 'trails-pins', () => {
    map.getCanvas().style.cursor = '';
  });

  // Touch events para mobile (MEJORA V8)
  map.on('touchend', 'trails-line', (e) => {
    if (!e.features || !e.features.length) return;
    const props = e.features[0].properties;
    selectTrail(props.id);
    centerOnTrail(props.id);
  });

  map.on('touchend', 'trails-pins', (e) => {
    if (!e.features || !e.features.length) return;
    const props = e.features[0].properties;
    selectTrail(props.id);
    centerOnTrail(props.id);
  });
}

function showPopup(lngLat, props) {
  const desnivelText = formatDesnivel(props.desnivel_positivo, props.desnivel_negativo);

  const html = `
    <div class="popup-content">
      <h3>${escapeHtml(props.nombre)}</h3>
      <div class="popup-meta">
        ${escapeHtml(props.club)} · ${escapeHtml(props.ubicacion)}
      </div>
      <div class="popup-tags">
        <span class="tag tag-${props.disciplina.toLowerCase()}">${props.disciplina}</span>
        <span class="tag tag-${props.dificultad}">${props.dificultad.toUpperCase()}</span>
      </div>
      <div class="popup-stats">
        <div class="ruta-stat">
          <span class="stat-label">Distancia</span>
          <span class="stat-value">${props.distancia_km.toFixed(2)} km</span>
        </div>
        <div class="ruta-stat">
          <span class="stat-label">Desnivel</span>
          <span class="stat-value">${desnivelText}</span>
        </div>
      </div>
    </div>
  `;

  new maplibregl.Popup({
    closeButton: true,
    closeOnClick: true,
    maxWidth: '300px'
  })
    .setLngLat(lngLat)
    .setHTML(html)
    .addTo(map);
}

// ============================================================================
// EVENT LISTENERS GLOBALES
// ============================================================================

function setupEventListeners() {
  // Toggle panel
  const panelToggle = document.getElementById('panel-toggle');
  if (panelToggle) {
    panelToggle.addEventListener('click', () => {
      const panel = document.getElementById('panel');
      if (!panel) return;
      
      const isMinimized = panel.classList.toggle('minimized');
      panelToggle.setAttribute('aria-expanded', !isMinimized);
    });
  }

  // Toggle enfoque
  const focusToggle = document.getElementById('focus-toggle');
  if (focusToggle) {
    focusToggle.addEventListener('click', toggleFocusMode);
  }
}

// ============================================================================
// UTILIDADES
// ============================================================================

function formatDesnivel(ascent, descent) {
  if (!ascent && !descent) {
    return 'Por definir';
  }
  if (ascent === 0 && descent === 0) {
    return 'Por definir';
  }
  return `+${ascent || 0}m / -${descent || 0}m`;
}

function downloadFile(path, filename) {
  if (!path) return;
  
  const a = document.createElement('a');
  a.href = path;
  a.download = filename || '';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * MEJORA V8: Calcular y mostrar estadísticas totales en header
 */
function updateHeaderStats() {
  const el = document.getElementById('ruta-count');
  if (!el) return;

  const stats = getTotalStats();
  el.textContent = `${stats.trails} senderos · ${stats.kilometers} km totales`;
}

// ============================================================================
// LIBRERÍA JSZIP (para leer KMZ)
// ============================================================================
// Incluir JSZip vía CDN en el HTML o embebido aquí
