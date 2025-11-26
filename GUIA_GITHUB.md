# 🚀 GUÍA RÁPIDA - SUBIR A GITHUB

## ⚡ 3 Pasos Simples

### PASO 1: Crear Repositorio en GitHub

1. Ve a: **https://github.com/new**
2. Completa:
   - **Nombre**: `mapa-mtb-arauco`
   - **Descripción**: `Mapa interactivo de senderos MTB en Arauco, Chile`
   - **Visibilidad**: ✅ Público (para GitHub Pages gratis)
   - **NO marques**: README, .gitignore, license
3. Click **"Create repository"**

---

### PASO 2: Subir los Archivos

#### Opción A: Desde Terminal (Si tienes Git instalado)

```bash
# 1. Descomprime el ZIP
unzip MAPA_ARAUCO_V8_FINAL.zip
cd MAPA_ARAUCO_V8_FINAL

# 2. Inicializa Git
git init

# 3. Agrega todos los archivos
git add .

# 4. Primer commit
git commit -m "Initial commit - Mapa MTB Arauco V8 Final"

# 5. Conecta con tu repo (REEMPLAZA con tu usuario)
git remote add origin https://github.com/TU-USUARIO/mapa-mtb-arauco.git

# 6. Sube todo
git branch -M main
git push -u origin main
```

#### Opción B: Arrastra y Suelta (Más Fácil)

1. Descomprime `MAPA_ARAUCO_V8_FINAL.zip`
2. En GitHub, en tu repo nuevo, click en **"uploading an existing file"**
3. **Arrastra TODOS los archivos** de la carpeta (no la carpeta misma)
4. Espera a que se suban (puede tardar 1-2 minutos)
5. Escribe `"Initial commit"` en el mensaje
6. Click **"Commit changes"**

---

### PASO 3: Activar GitHub Pages

1. En tu repositorio, ve a **Settings** (⚙️)
2. En el menú izquierdo, click en **Pages**
3. En **"Source"** selecciona:
   - **Branch**: `main`
   - **Folder**: `/ (root)`
4. Click **"Save"**
5. ⏳ Espera 1-2 minutos
6. ✅ Tu mapa estará en: `https://TU-USUARIO.github.io/mapa-mtb-arauco/`

---

## ✅ Verificación

Tu repositorio debe verse así:

```
mapa-mtb-arauco/
├── index.html          ← Debe estar en la raíz
├── README.md
├── css/
│   └── styles.css
├── js/
│   └── app.js
├── data/
│   └── trails.js
├── gpx/              ← 14 archivos
├── kmz/              ← 16 archivos
└── rutas.geojson
```

**IMPORTANTE:**
- ✅ `index.html` debe estar en la RAÍZ (no dentro de una carpeta)
- ✅ Las carpetas `gpx/` y `kmz/` deben estar con sus archivos
- ❌ NO subas la carpeta "MAPA_ARAUCO_V8_FINAL", solo su CONTENIDO

---

## 🔍 Checklist Final

Antes de activar Pages, verifica:

- [ ] `index.html` está en la raíz del repo
- [ ] Carpeta `css/` con `styles.css` dentro
- [ ] Carpeta `js/` con `app.js` dentro
- [ ] Carpeta `data/` con `trails.js` dentro
- [ ] Carpeta `gpx/` con 14 archivos .gpx
- [ ] Carpeta `kmz/` con 16 archivos .kmz
- [ ] Archivo `rutas.geojson` en la raíz

---

## 🎉 ¡Listo!

Después de activar GitHub Pages:

1. Espera 1-2 minutos
2. Visita: `https://TU-USUARIO.github.io/mapa-mtb-arauco/`
3. ¡Tu mapa está online! 🗺️

---

## 🐛 ¿Problemas?

### "404 - No encontrado"
- Verifica que `index.html` esté en la raíz
- Espera 2-3 minutos más (puede tardar)
- Revisa Settings → Pages que esté activado

### "El mapa se ve en blanco"
- Abre la consola (F12)
- Busca errores
- Verifica que las carpetas `gpx/` y `kmz/` se hayan subido

### "No puedo subir archivos"
- El límite es 100 MB por archivo (todos están bien)
- Usa la terminal si el navegador falla

---

## 📞 Soporte

Si tienes problemas:
1. Revisa que seguiste todos los pasos
2. Verifica la consola del navegador (F12)
3. Compara tu estructura con el checklist

---

**¡Éxito con tu mapa! 🚵‍♂️**
