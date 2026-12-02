# Release Notes - Sprint 4

## Versión `v1.1.0`
### Fecha: 02/12/2026

---

### Nuevas Funcionalidades

#### Rediseño Editorial UI/UX
- Nueva paleta de colores: `#F7F5F0` (fondo), `#203B32` (primario), `#C17B5C` (secundario), `DM Serif Display` (títulos) e `Inter` (cuerpo)
- Interfaz renovada con experiencia consistente en todos los módulos

#### Control de Acceso por Roles
- Rol `admin`: Panel completo con CRUD de libros y usuarios, métricas, auditoría de transacciones
- Rol `client`: Módulo completo con búsqueda, filtros, préstamos, devoluciones e historial

#### Módulo Cliente
- **Catálogo interactivo**: Búsqueda y filtrado por categoría y disponibilidad
- **Sistema de préstamos**: Préstamos con descuento atómico de stock
- **Devoluciones**: Flujo completo desde *Mis Préstamos Activos*
- **Historial**: Registro completo de préstamos pasados

#### Panel Administrativo
- **Tarjetas de métricas en tiempo real**: Estadísticas de usuarios, libros, préstamos activos
- **CRUD de libros**: Crear, leer, actualizar y eliminar libros con validaciones de integridad
- **Gestión de usuarios y roles**: Asignación de roles `admin`/`client`, estado activo/inactivo
- **Auditoría global**: Registro de todas las transacciones del sistema

#### Despliegue Multi-ambiente en Render + MongoDB Atlas
- **Entornos configurados**: `biblioteca_qa`, `biblioteca_staging`, `biblioteca_prod`
- **Frontend en Render Static Site**: Servido con `_redirects` para React Router
- **Configuración de variables de entorno** por entorno

---

### Correcciones (Bug Fixes)

#### `[BUG-01]` Rewrite SPA en Render
- Archivo `public/_redirects` creado con contenido `/* /index.html 200`
- Vite configura automáticamente la copia de `public/` a `dist/` en build
- Rutas de React Router (`/dashboard`, etc.) ahora recargan sin error 404 en Render

#### `[BUG-02]` Configuración de `FRONTEND_URL` y CORS en Producción
- Backend `app.js` acepta ahora `localhost:5173` y cualquier dominio `*.onrender.com`
- Variable `FRONTEND_URL` documentada en `.env.example` para QA/Staging/Producción
- Frontend desplegado en `https://biblioteca-frontend-hd3h.onrender.com` comunica correctamente con la API

#### `[BUG-03]` Espaciado responsivo de badges en pantallas móviles (`< 375px`)
- Media queries actualizadas para badges y elementos de navegación
- Layout se adapta correctamente en dispositivos con ancho menor a 375px

---

### Variables de Entorno Requeridas

#### Frontend (`biblioteca-frontend/.env.example`)
- `VITE_API_URL` - URL base de la API (QA: `http://localhost:5000/api`, Staging/Producción en Render)

#### Backend (`biblioteca-backend/.env.example`)
- `PORT` - Puerto del servidor (5000 desarrollo, 5001 QA, 8080 producción)
- `NODE_ENV` - Entorno (development/staging/production)
- `MONGODB_URI` - Conexión MongoDB Atlas por entorno (`biblioteca_qa`, `biblioteca_staging`, `biblioteca_prod`)
- `JWT_SECRET` - Clave secreta para firma de tokens
- `JWT_EXPIRESIN` - Tiempo de expiración del token (1d)
- `LOAN_PERIOD_DAYS` - Días de préstamo por defecto (14)
- `FRONTEND_URL` - URL del frontend para configuración CORS

---

### Endpoints Principales

| Categoría | Endpoints |
|-----------|-----------|
| Auth | `/api/auth/register`, `/api/auth/login` |
| Books | `/api/books`, `/api/books/:id`, `/api/books/search`, `/api/books/filter` |
| Users | `/api/users`, `/api/users/:id`, `/api/users/role` |
| Transactions | `/api/transactions`, `/api/transactions/:id`, `/api/returns` |

---

### Porcentaje de Cobertura de Pruebas

| Métrica | Resultado |
|---------|-----------|
| Test Suites | 2 passed, 2 total |
| Tests unitarios | 8/8 aprobados |
| Cobertura (Stmts) | 71.71% |
| Cobertura (Branch) | 49.65% |
| Cobertura (Funcs) | 69.49% |
| Cobertura (Lines) | 71.82% |
| Pruebas E2E | Selenium POM activo |
| Defect Escape Rate | 0% |
| MTTR | ~8 min |

---