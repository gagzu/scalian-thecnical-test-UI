# 📄 Digital Platform - Gestión de Candidatos (Frontend)

Aplicación frontend desarrollada con **Angular 20** y **Angular Material** para la gestión de candidatos. Permite cargar información de candidatos mediante un formulario reactivo con un archivo Excel y visualizar los datos en una tabla interactiva con paginación y ordenamiento.

## 🚀 Características

- ✅ Formulario reactivo con validaciones tipadas
- ✅ Carga de archivos Excel (.xlsx, .xls) con validación de tamaño y formato
- ✅ Persistencia incremental usando **IndexedDB** (vía `idb`)
- ✅ Tabla interactiva con paginación y ordenamiento (Angular Material)
- ✅ Componentes standalone con `ChangeDetectionStrategy.OnPush`
- ✅ Programación reactiva con RxJS y Signals
- ✅ Diseño responsive y moderno
- ✅ Tests unitarios
- ✅ TypeScript estricto

## 📋 Requisitos Previos

- **Node.js**: >= 22.20.0
- **npm**: >= 10.9.3 o **yarn**: >= 4.9.2
- **Backend**: El backend NestJS debe estar corriendo en `http://localhost:3000`

## 🛠️ Instalación

```bash
# Clonar el repositorio
git clone <repository-url>
cd scalia-technical-test-ui

# Instalar dependencias
npm install
# o con yarn
yarn install
```

## 🏃 Ejecución en Desarrollo

```bash
# Iniciar servidor de desarrollo
npm start
# o con yarn
yarn start
```

La aplicación estará disponible en `http://localhost:4200`

**Importante**: Asegúrate de que el backend esté corriendo en `http://localhost:3000` antes de intentar subir candidatos.

## 🧪 Ejecución de Tests

```bash
# Ejecutar tests unitarios
npm test
# o con yarn
yarn test

# Tests con cobertura
npm test -- --code-coverage
```

## 📦 Build de Producción

```bash
# Crear build optimizado
npm run build
# o con yarn
yarn build
```

Los archivos compilados estarán en el directorio `dist/`.

## 📂 Estructura del Proyecto

```
src/
├── app/
│   ├── components/
│   │   ├── candidate-form/          # Formulario de carga
│   │   │   ├── candidate-form.component.ts
│   │   │   ├── candidate-form.component.html
│   │   │   ├── candidate-form.component.css
│   │   │   └── candidate-form.component.spec.ts
│   │   └── candidates-table/        # Tabla de candidatos
│   │       ├── candidates-table.component.ts
│   │       ├── candidates-table.component.html
│   │       ├── candidates-table.component.css
│   │       └── candidates-table.component.spec.ts
│   ├── models/
│   │   └── candidate.model.ts       # Interfaces y tipos
│   ├── services/
│   │   ├── candidate.service.ts     # Servicio principal
│   │   ├── candidate-api.service.ts # Comunicación con API
│   │   ├── storage.service.ts       # Persistencia IndexedDB
│   │   └── *.spec.ts                # Tests de servicios
│   ├── app.ts                       # Componente raíz
│   ├── app.html
│   ├── app.css
│   ├── app.config.ts                # Configuración de la app
│   └── app.routes.ts
├── environments/
│   ├── environment.ts               # Configuración desarrollo
│   └── environment.prod.ts          # Configuración producción
├── index.html
├── main.ts
└── styles.css
```

## 📄 Formato del Archivo Excel

El archivo Excel debe contener **exactamente 1 fila de datos** con las siguientes columnas:

| Columna        | Tipo    | Valores Válidos              |
| -------------- | ------- | ---------------------------- |
| Seniority      | string  | `junior` o `senior`          |
| Years          | number  | Número entero positivo       |
| Availability   | boolean | `TRUE`/`FALSE`, `1`/`0`      |

### Ejemplo de archivo Excel válido:

Ver archivo `example-candidate.csv` en la raíz del proyecto.

**Ejemplo de contenido:**

```
Seniority,Years,Availability
senior,5,TRUE
```

### Restricciones:

- **Formato**: `.xlsx` o `.xls`
- **Tamaño máximo**: 2 MB
- **Filas**: Solo 1 fila de datos (excluyendo el header)

## 💾 Persistencia de Datos

La aplicación utiliza **IndexedDB** para almacenar los candidatos de forma incremental en el navegador.

### ¿Por qué IndexedDB?

1. **Mayor capacidad**: Sin límite de 5-10MB como localStorage
2. **Rendimiento**: API asíncrona que no bloquea el thread principal
3. **Índices**: Búsquedas y ordenamientos más eficientes
4. **Escalabilidad**: Mejor para grandes volúmenes de datos
5. **Transacciones ACID**: Mayor integridad de datos

### Funcionalidades de persistencia:

- ✅ Los candidatos se guardan automáticamente al subirse exitosamente
- ✅ Los datos persisten al recargar la página
- ✅ Botón para recargar candidatos desde IndexedDB
- ✅ Botón para limpiar todos los candidatos

## 🎨 Tecnologías Utilizadas

- **Angular 20**: Framework principal
- **Angular Material**: Componentes UI
- **RxJS**: Programación reactiva
- **TypeScript**: Lenguaje tipado
- **idb**: Wrapper moderno para IndexedDB
- **Jasmine + Karma**: Testing

## 🔄 Flujo de la Aplicación

1. **Usuario completa el formulario**: Nombre, Apellido y archivo Excel
2. **Validaciones frontend**: Formato de archivo, tamaño, campos obligatorios
3. **Envío al backend**: POST multipart/form-data a `/api/candidates/upload`
4. **Procesamiento backend**: El backend parsea el Excel y combina los datos
5. **Respuesta JSON**: Backend devuelve candidato completo
6. **Persistencia local**: Se guarda en IndexedDB
7. **Actualización UI**: La tabla se actualiza automáticamente con el nuevo candidato

## 📊 Ejemplo de Respuesta del Backend

```json
{
  "name": "Juan",
  "surname": "Pérez",
  "seniority": "senior",
  "years": 5,
  "availability": true
}
```

## 🔧 Configuración del API

Por defecto, la aplicación espera que el backend esté en:

- **Desarrollo**: `http://localhost:3000/api`
- **Producción**: `/api` (relativo)

Para cambiar la URL del API, edita:

```typescript
// src/environments/environment.ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api', // Cambiar aquí
};
```

## 🧪 Tests Implementados

### Servicios:

- ✅ `StorageService`: CRUD completo de candidatos en IndexedDB
- ✅ `CandidateApiService`: Comunicación HTTP y manejo de errores

### Componentes:

- ✅ `CandidateFormComponent`: Validaciones y envío de formulario
- ✅ `CandidatesTableComponent`: Renderizado y acciones de tabla

## 📝 Scripts Disponibles

```json
{
  "start": "ng serve",                                       // Servidor de desarrollo
  "build": "ng build",                                       // Build de producción
  "watch": "ng build --watch --configuration development",   // Build en modo watch
  "test": "ng test --watch=false --browsers=ChromeHeadless", // Ejecutar tests sin watch
  "test:watch": "ng test",                                   // Ejecutar tests en modo watch
}
```

## 🐛 Manejo de Errores

La aplicación maneja varios tipos de errores:

1. **Archivo inválido**: Formato o tamaño incorrecto
2. **Campos vacíos**: Validaciones de formulario
3. **Error de red**: Backend no disponible
4. **Error 400**: Datos inválidos en el servidor
5. **Error 500**: Error interno del servidor

Todos los errores se muestran mediante snackbars de Material Design.

## 🚀 Mejoras Futuras
Las siguientes mejoras son opcionales y no son obligatorias para el entrega de la prueba tecnica.

- [ ] Virtual scrolling para grandes volúmenes de datos
- [ ] Edición in-line de candidatos
- [ ] Exportar candidatos a Excel
- [ ] Búsqueda y filtros avanzados
- [ ] Internacionalización (i18n)
