# 🚵 MAPA MTB ARAUCO V8 - VERSIÓN FINAL

Mapa interactivo de senderos de Mountain Bike en la región de Arauco, Chile.

## 🎯 Características Principales

### ✨ Mejoras V8 Final

1. **Nombres de Rutas Más Legibles**
   - Fuente más grande (18px, peso 700)
   - Mayor contraste con fondo
   - Sombra de texto para mejor lectura
   - Espaciado optimizado

2. **Botones KMZ/GPX Rediseñados**
   - Más grandes y visibles
   - Gradientes mejorados
   - Efectos hover más pronunciados
   - Estados claros (activo/deshabilitado)
   - Iconos de descarga integrados

3. **GPX Integrados y Validados**
   - 14 archivos GPX listos para Strava
   - Descarga directa funcional
   - Compatible con Garmin, Wahoo, etc.

4. **Parser KMZ Mejorado**
   - Lee TODOS los senderos sin mezclar
   - Manejo correcto de MultiGeometry
   - Sin cruces de información

5. **Zoom Inteligente**
   - 50m más alto para ver contexto
   - Centrado suave animado
   - Vista completa del sendero

6. **Scroll Optimizado**
   - Funcional en mobile y desktop
   - Scrollbar personalizado
   - Sin bloqueos

7. **Mobile Perfecto**
   - Touch events nativos
   - Click funciona en tarjetas
   - Interface totalmente responsiva

8. **Cálculo Automático**
   - Métricas desde geometrías
   - Total de km en header
   - Desnivel por ruta

## 🚀 Instalación en GitHub

### Paso 1: Descomprime el ZIP
```bash
unzip MAPA_ARAUCO_V8_FINAL.zip
cd MAPA_ARAUCO_V8_FINAL
```

### Paso 2: Crea Repositorio en GitHub
1. Ve a https://github.com/new
2. Nombre: `mapa-mtb-arauco`
3. Público
4. NO marques ninguna opción
5. Create repository

### Paso 3: Sube los Archivos

**Con Git:**
```bash
git init
git add .
git commit -m "Initial commit - Mapa MTB Arauco V8 Final"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/mapa-mtb-arauco.git
git push -u origin main
```

**Sin Git (Arrastra y Suelta):**
1. En GitHub, click "uploading an existing file"
2. Arrastra TODOS los archivos
3. Commit changes

### Paso 4: Activa GitHub Pages
1. Settings → Pages
2. Source: Branch `main`, Folder `/ (root)`
3. Save
4. Espera 1-2 minutos
5. Tu mapa: `https://TU-USUARIO.github.io/mapa-mtb-arauco/`

## 📁 Estructura del Proyecto

```
mapa-mtb-arauco/
├── index.html              # HTML principal
├── README.md               # Este archivo
├── css/
│   └── styles.css         # Estilos mejorados
├── js/
│   └── app.js            # Lógica del mapa
├── data/
│   └── trails.js         # Base de datos de rutas
├── gpx/                  # 14 archivos GPX
├── kmz/                  # 16 archivos KMZ
└── rutas.geojson        # Backup de geometrías
```

## 🗺️ Rutas Disponibles

**15 senderos mapeados:**

### Cross Country (XC) - 7 rutas
- 2do Desafío Club Ciclismo Zona 7 (59.99 km)
- LOS ALAMOS XC (58.3 km)
- XCM PUTU PEDALES (56.62 km)
- LEFU XC (48.85 km)
- Desafío XCM Ruta del Oro 2025 (47.76 km)
- Potrerito Molino Pichilo 2 (43.23 km)
- Desafío medio AMT 2025 (18.75 km)

### Downhill (DH) - 8 rutas
- Pista Dichato Clasica (2.42 km)
- DH Series (2.42 km)
- PUMONES (2.42 km)
- Dh antigua P1 2022 (1.88 km)
- FUNDO MANCO (1.16 km)
- RUKARACE (1.0 km)
- Villa Esperanza (0.91 km)

**Total: ~345.7 km de senderos**

## 💻 Uso del Mapa

### Desktop:
- **Click en sendero** → Selecciona y centra
- **Click en tarjeta** → Selecciona y centra
- **Botón KMZ** → Descarga archivo
- **Botón GPX** → Descarga archivo
- **"Ver solo esta ruta"** → Enfoca una ruta

### Mobile:
- **Tap en sendero** → Selecciona y centra
- **Tap en tarjeta** → Selecciona y centra
- **Tap KMZ/GPX** → Descarga archivo
- **Pinch** → Zoom
- **Scroll** → Navega rutas

## 🎨 Diseño

- **Tema**: Oscuro moderno
- **Tipografía**: Space Grotesk + JetBrains Mono
- **Colores**: Neón verde (#00e5a0) + Azul (#0ea5e9) + Rojo (#ef4444)
- **Inspiración**: Cartografía topográfica + diseño deportivo

## 🔧 Tecnologías

- MapLibre GL JS 4.0
- JSZip 3.10
- Vanilla JavaScript
- CSS Variables
- OpenStreetMap

## 📱 Compatibilidad

✅ Chrome, Firefox, Safari, Edge (últimas 2 versiones)
✅ iOS Safari, Chrome Mobile
✅ Tablets y Desktop

## 🐛 Solución de Problemas

### El mapa no carga
**Solución:** Usa un servidor local
```bash
python -m http.server 8000
# o
npx serve
```

### No veo las rutas
**Solución:** 
- Verifica carpetas `kmz/` y `gpx/`
- Revisa consola (F12)
- Verifica conexión a internet

### Los botones no responden
**Solución:**
- Botones grises = Correctamente deshabilitados
- Botones verdes = Descargan el archivo
- Verifica que archivos existan

## 📈 Roadmap

- [ ] Búsqueda de rutas
- [ ] Filtros por dificultad
- [ ] Perfil de elevación
- [ ] Comparador de rutas
- [ ] Modo offline (PWA)
- [ ] Integración Strava API

## 👥 Contribuir

Para agregar rutas:

1. Agrega KMZ a `kmz/`
2. Agrega GPX a `gpx/`
3. Actualiza `data/trails.js`:

```javascript
{
  id: "ruta-016",
  name: "Nueva Ruta",
  type: "XC", // o "DH"
  club: "CLUB MTB",
  difficulty: "azul",
  distanceKm: 25.5,
  ascent: 450,
  descent: 450,
  location: "CIUDAD",
  region: "Región",
  kmz: "kmz/archivo.kmz",
  gpx: "gpx/archivo.gpx"
}
```

## 📝 Changelog

### V8 Final (Actual)
- ✅ Nombres más legibles (18px, bold)
- ✅ Botones KMZ/GPX rediseñados
- ✅ Mejor contraste y espaciado
- ✅ 14 GPX integrados
- ✅ Parser KMZ mejorado
- ✅ Zoom inteligente
- ✅ Scroll optimizado
- ✅ Mobile perfecto
- ✅ Total km en header

## 📄 Licencia

MIT License - Libre para uso personal y comercial

## 🙏 Créditos

- **Desarrollo**: Pablo @ Gravitas Marketing Solutions
- **Datos**: Comunidad MTB Arauco
- **Mapas**: OpenStreetMap
- **Tech**: MapLibre, JSZip

---

**Mapa MTB Arauco V8 Final** - Construido con ❤️ para la comunidad MTB de Chile 🚵‍♂️

**GitHub**: https://github.com/TU-USUARIO/mapa-mtb-arauco
**Demo**: https://TU-USUARIO.github.io/mapa-mtb-arauco/
