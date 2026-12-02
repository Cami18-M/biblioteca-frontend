# Manual Técnico - Biblioteca Virtual Sprint 4

## Arquitectura y Stack Tecnológico

### Cliente (Frontend)
- **Framework**: React 18 con functional components y hooks
- **Enrutado**: React Router DOM v7 para routing declarativo
- **Estado**: Zustand v5 para gestión ligera de estado global
- **Peticiones HTTP**: Axios v1 con interceptores y configuración por entorno
- **Build tool**: Vite v8 para development fast y build optimizado
- **UI**: Componentes personalizados con CSS Modules + paleta #F7F5F0, #203B32, #C17B5C
- **Fuentes**: `DM Serif Display` (títulos) e `Inter` (cuerpo)
- **Despliegue**: Render Static Site con _redirects para React Router

### Servidor (Backend)
- **Runtime**: Node.js con Express.js
- **API REST**: Rutas versionadas bajo `/api/*`
- **Base de Datos**: MongoDB Atlas con clusters por entorno (biblioteca_qa, biblioteca_staging, biblioteca_prod)
- **ODM**: Mongoose para esquemas y validaciones
- **Autenticación**: JWT (JSON Web Tokens) con bcryptjs para hashing de passwords
- **Middlewares**: Helmet (seguridad headers), Morgan (logging), CORS (control de origines)
- **Variables de entorno**: Dotenv con configuración por modo (development/staging/production)

### Arquitectura Cliente-Servidor
```
Frontend (React/Vite) <--> REST API (Express/Node) <--> MongoDB Atlas
        HTTPS                                     JSON Web Tokens
        
Flujo de autenticación:
1. Cliente envía credenciales → /api/auth/login
2. Servidor valida → Genera JWT firmado con JWT_SECRET
3. Cliente almacena JWT en localStorage/sessionStorage
4. Cada petición incluye: Authorization: Bearer <token>
5. Servidor verifica JWT → Acceso al recurso solicitado
```

---

## Estructura de Directorios

### biblioteca-frontend
```
biblioteca-frontend/
├── .env.example          # Variables de entorno frontend
├── .env                  # Configuración local (no versionado)
├── index.html            # Punto de entrada HTML
├── vite.config.js        # Configuración de Vite + React plugin
├── package.json          # Dependencias y scripts npm
├── public/               # Recursos públicos (activos estáticos)
│   ├── favicon.svg
│   ├── icons.svg
│   └── _redirects        # Redirección SPA para Render (BUG-01)
├── src/
│   ├── main.jsx          # Entry point React
│   ├── App.jsx           # Componente raíz con routing
│   ├── index.css         # Estilos globales
│   ├── api/            # Configuración de Axios por entorno
│   ├── components/       # Componentes reutilizables (Navbar, Badges, etc.)
│   ├── pages/          # Páginas completas (Dashboard, Login, Register, etc.)
│   ├── pages/admin/    # Panel administrativo (CRUD, métricas, usuarios)
│   ├── pages/client/   # Módulo cliente (catálogo, préstamos, historial)
│   ├── store/           # Zustand store (useAuth, useAppState)
│   ├── assets/          # Imágenes, fuentes, SVGs
│   └── __tests__/       # Pruebas unitarias Jest (8 tests aprobados)
└── coverage/            # Reportes de cobertura de Jest
```

### biblioteca-backend
```
biblioteca-backend/
├── .env.example         # Variables de entorno backend (ver todas)
├── .env.development     # Configuración desarrollo local
├── .env.production      # Configuración producción Render
├── .env.test            # Configuración testing
├── package.json
├── src/
│   ├── app.js           # Express app con middleware CORS, helmet, morgan, errorHandler
│   ├── server.js        # Punto de entrada: load .env y listen PORT
│   ├── config/          # Configuración de base de datos (database.js)
│   ├── middlewares/     # errorMiddleware, authMiddleware, adminMiddleware
│   ├── routes/          # authRoutes, userRoutes, bookRoutes, transactionRoutes
│   ├── models/          # Mongoose schemas (User, Book, Transaction)
│   ├── services/        # Lógica de negocio (email, reportes, etc.)
│   └── utils/           # Helpers diversos
├── tests/               # Pruebas unitarias y de integración
├── resultados.jtl       # Reportes JMeter (performance testing)
└── scripts/             # Scripts de migración y utilidades
```

---

## Guía de Instalación Local

### Prerrequisitos
- Node.js v20+ instalado
- MongoDB Atlas account y cluster creado
- Cuenta Render (opcional, para despliegue)

### 1. Clonar Repositorio
```bash
git clone <repository-url>
cd biblioteca-frontend
cd ../biblioteca-backend
```

### 2. Instalar Dependencias
```bash
# Frontend
npm install

# Backend
cd biblioteca-backend
npm install
```

### 3. Configurar Variables de Entorno

#### Frontend (.env)
```
VITE_API_URL=https://tu-Frontend.onrender.com/api
```

#### Backend (.env)
```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/biblioteca_dev
JWT_SECRET=tu_clave_secreta_desarrollo_123
JWT_EXPIRES_IN=1d
LOAN_PERIOD_DAYS=14
FRONTEND_URL=https://biblioteca-prod.onrender.com
```

### 4. Ejecutar en Modo Desarrollo
```bash
# Frontend (puerto 5173 por defecto con vite)
npm run dev

# Backend (puerto 5000)
cd biblioteca-backend
npm run dev
```

### 5. Verificar Conexión
- Frontend: `http://localhost:5173`
- API: `http://localhost:5000`


---

## Configuración de Ambientes

### Entornos Disponibles

| Entorno | Frontend | Backend | MongoDB Cluster |
|---------|----------|---------|-----------------|
| **QA** | `biblioteca-frontend-qr.onrender.com` | PORT 5001 | `biblioteca_qa` |
| **Staging** | `biblioteca-frontend-staging.onrender.com` | PORT 5002 | `biblioteca_staging` |
| **Producción** | `biblioteca-frontend-hd3h.onrender.com` | PORT 8080 | `biblioteca_prod` |

### Variables por Entorno

#### QA (`biblioteca_qa`)
- Frontend: `VITE_API_URL=https://biblioteca-backend-qr.onrender.com/api`
- Backend: `NODE_ENV=development`, `PORT=5001`, `MONGODB_URI=biblioteca_qa`

#### Staging (`biblioteca_staging`)
- Frontend: `VITE_API_URL=https://biblioteca-backend-staging.onrender.com/api`
- Backend: `NODE_ENV=staging`, `PORT=5002`, `MONGODB_URI=biblioteca_staging`

#### Producción (`biblioteca_prod`)
- Frontend: `VITE_API_URL=https://biblioteca-backend.onrender.com/api`
- Backend: `NODE_ENV=production`, `PORT=8080`, `MONGODB_URI=biblioteca_prod`

### Despliegue en Render

#### Frontend (Static Site)
1. Conectar repositorio GitHub a Render
2. Configurar: `Build Command: npm run build`, `Publish Directory: dist`
3. Agregar variable de entorno: `VITE_API_URL=https://biblioteca-backend.onrender.com/api`
4. Deploy automático en cada push a `main`

#### Backend (Web Service)
1. Conectar repositorio GitHub a Render
2. Configurar: `Build Command: npm install`, `Start Command: node server.js`
3. Agregar variables de entorno: `PORT`, `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL`
4. Servicio iniciará en `https://biblioteca-backend.onrender.com`

---

## Tabla de Endpoints Principales de la API

### Autenticación (`/api/auth/*`)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/auth/register` | Registrar nuevo usuario |
| POST | `/api/auth/login` | Iniciar sesión y generar JWT |

### Libros (`/api/books/*`)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/books` | Listar todos los libros con paginación y filtros |
| GET | `/api/books/:id` | Obtener un libro por ID |
| POST | `/api/books` | Crear nuevo libro (admin-only) |
| PUT | `/api/books/:id` | Actualizar libro (admin-only) |
| DELETE | `/api/books/:id` | Eliminar libro (admin-only, sin préstamos activos) |
| GET | `/api/books/search` | Buscar por título/autor/ISBN |
| GET | `/api/books/filter` | Filtrar por categoría y disponibilidad |

### Usuarios (`/api/users/*`)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/users` | Listar usuarios (admin-only) |
| GET | `/api/users/:id` | Obtener usuario por ID |
| PUT | `/api/users/:id` | Actualizar usuario (admin-only) |
| PUT | `/api/users/:id/role` | Cambiar rol de usuario (admin-only) |

### Transacciones (`/api/transactions/*`)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/transactions` | Solicitar nuevo préstamo |
| GET | `/api/transactions/:id` | Obtener detalles de préstamo |
| POST | `/api/returns` | Devolver libro (cliente o admin) |
| GET | `/api/transactions/history` | Historial de todas transacciones |

---

## Estrategia de Pruebas y KPIs de Calidad

### Pruebas Unitarias (Jest)
- **8 tests unitarios** aprobados sin errores
- **2 test suites** pasando cobertura total
- Entorno: `jsdom` con setup `jest.setup.cjs`
- Match: `**/__tests__/**/*.test.{js,jsx}`

### Cobertura de Código (obtenida con `npx jest --coverage`)
| Métrica | Porcentaje |
|---------|------------|
| Statement (Stmts) | **71.71%** |
| Branch (Branches) | **49.65%** |
| Functions (Funcs) | **69.49%** |
| Lines (Lines) | **71.82%** |

### Pruebas E2E (Selenium POM)
- Suite de pruebas end-to-end con Page Object Model
- Cubre flujos completos: login, búsqueda, préstamo, devolución, logout
- Ejecutables en entornos QA/Staging/Producción

### KPIs de Calidad Actuales
- **Tests unitarios aprobados**: 8/8 (100% de tests passing)
- **Defect Escape Rate**: 0% (todos los bugs detectados en desarrollo)
- **MTTR (Mean Time To Repair)**: ~8 minutos (promedio para corregir y desplegar fixes)
- **Cobertura mínima objetivo**: 70% (actualmente 71.71% Stmts)

### Tipos de Pruebas
- **Smoke Tests**: Validación rápida de funcionalidades críticas después de deploy
- **Sanity Tests**: Verificación de que nuevos cambios no rompan funcionalidades existentes
- **UAT (User Acceptance Testing)**: Validación con escenarios de usuario real

---

## Estrategia de Rollback

### Rollback en Render
1. En el Dashboard de tu Service Web en Render
2. Ve a la pestaña "Deploys"
3. Haz clic en el desplegamiento anterior deseado
4. Selecciona "Rollback to this deploy"
5. El sistema reinvertirá a la versión anterior inmediatamente

### Rollback con Git
```bash
# Volver a la etiqueta v1.0.0 (versión estable anterior)
git checkout main
git reset --hard v1.0.0
git push origin main --force

# Verificar que se haya revertido
git log --oneline -5
# Debería mostrar v1.0.0 como el commit más reciente en main
```

### Protección de Integridad en MongoDB Atlas
- **Backups automáticos**: MongoDB Atlas realiza backups diarios
- **Puntos de restauración**: Puedes restaurar a cualquier punto de las últimas 24-48 horas
- **Migrations versionadas**: Scripts de migración en `src/scripts/` versionados en Git
- **Data retention**: 30 días de historial de cambios antes de purgado automático

### Procedimiento de Rollback Completo
1. Ejecutar `git reset --hard v1.0.0` en ambos repositorios
2. Desplegar en Render: "Rollback to this deploy" para ambos servicios
3. Verificar conectividad: `https://biblioteca-frontend-hd3h.onrender.com`
4. Ejecutar suite de tests: `npm test` y `npm run build`
5. Monitorear logs durante 15 minutos post-deploy

---