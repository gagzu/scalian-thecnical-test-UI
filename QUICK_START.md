# 🚀 Quick Start - 5 Minutos para Empezar

## ⚡ Inicio Súper Rápido

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar aplicación
npm start

# Abre: http://localhost:4200
```

**⚠️ IMPORTANTE**: El backend debe estar corriendo en `http://localhost:3000`

---

## 🎯 Cómo Usar la Aplicación

### Paso 1: Preparar el Archivo Excel

Crea un archivo Excel (.xlsx o .xls) con **exactamente 1 fila de datos** y las siguientes columnas:

**Columnas requeridas:**
- `Seniority`: Debe ser "junior" o "senior"
- `Years`: Número de años de experiencia (ej: 5)
- `Availability`: TRUE o FALSE (o 1/0, yes/no)

**Ejemplo de contenido del Excel:**

```
Seniority | Years | Availability
senior    | 5     | TRUE
```

Puedes usar el archivo `example-candidate.csv` como referencia (abrirlo en Excel y guardarlo como .xlsx).

### Paso 2: Completar el Formulario

1. **Nombre**: Ingresa el nombre del candidato (mínimo 2 caracteres)
2. **Apellido**: Ingresa el apellido del candidato (mínimo 2 caracteres)
3. **Archivo Excel**: Haz clic en "Seleccionar Archivo Excel" y elige tu archivo

### Paso 3: Enviar el Formulario

1. Haz clic en el botón **"Enviar"**
2. Espera a que se procese la solicitud
3. Si todo es correcto, verás un mensaje de éxito
4. El nuevo candidato aparecerá automáticamente en la tabla

### Paso 4: Gestionar Candidatos

**En la tabla puedes:**
- 📊 Ver todos los candidatos cargados
- 📄 Navegar entre páginas (paginador inferior)
- 🔄 Recargar la lista (botón de refresh)
- 🗑️ Eliminar un candidato individual (botón de basura)
- 🗑️ Eliminar todos los candidatos (botón de barrido)

---

## 🧪 Tests

```bash
npm test
```

---

## 📦 Build

```bash
npm run build
```

---


## 🆘 Solución Rápida de Problemas

### El backend no está disponible
```bash
# El error: "No se pudo conectar con el servidor"
# Solución: Iniciar el backend en puerto 3000
```

### Archivo Excel no válido
```bash
# Verifica:
# ✅ Formato: .xlsx o .xls
# ✅ Tamaño: < 2MB
# ✅ Columnas: Seniority, Years, Availability
# ✅ Solo 1 fila de datos
```

### Tests fallan
```bash
# Limpiar caché y reinstalar
rm -rf node_modules package-lock.json
npm install
npm test
```

---

**¡Listo para usar! 🎉**

