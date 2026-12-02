# Manual de Usuario - Biblioteca Virtual

## Acceso al Sistema

### Producción
- **URL**: `https://biblioteca-frontend-hd3h.onrender.com`
- **Navegadores soportados**: Chrome (última versión), Firefox, Safari, Edge
- **Autenticación**: Login con JWT por rol

---

## Guía para Cliente

### 1. Explorar Catálogo
1. Accede a la URL de producción
2. En la página principal verás el catálogo de libros disponibles
3. Los libros se muestran con portada, título, autor y estado de disponibilidad

### 2. Buscar y Filtrar
- **Búsqueda**: Utiliza la barra de búsqueda superior para buscar por título, autor o ISBN
- **Filtrar por categoría**: Selecciona una categoría en el menú desplegable para ver solo libros de ese género
- **Filtrar por disponibilidad**: Activa/desactiva el interruptor "Solo disponibles" para ver libros prestados o disponibles

### 3. Solicitar Préstamo
1. Haz clic en el botón "Prestar" en el libro deseado
2. Si el libro está disponible, se abrirá un formulario de préstamo
3. El sistema descontará automáticamente el stock atomic
4. Selecciona la fecha de devolución esperada
5. Confirma el préstamo

### 4. Devolver Libro (desde Mis Préstamos Activos)
1. Haz clic en el menú "Mis Préstamos Activos" (icono de usuario)
2. Verás la lista de libros prestados actualmente
3. Selecciona el libro a devolver
4. Haz clic en "Devolver"
5. El sistema actualizará el stock y cambiará el estado del libro

### 5. Consultar Historial
1. En el menú de usuario, selecciona "Historial de Préstamos"
2. Se mostrarán todos tus préstamos pasados (completados y cancelados)
3. Puedes ver detalles de cada préstamo: fecha de préstamo, fecha de devolución, libro

### 6. Cerrar Sesión
1. Haz clic en el icono de usuario en la esquina superior derecha
2. Selecciona "Cerrar sesión" en el menú desplegable
3. Se terminará la sesión y se redirigirá a la página de login

---

## Guía para Administrador

### 1. Tarjetas de Estadísticas
Al ingresar como admin, verás tarjetas principales en el dashboard:
- **Total de usuarios**: Número registrado en el sistema
- **Total de libros**: Catálogo completo
- **Préstamos activos**: Préstamos actualmente vigentes
- **Tasa de ocupación**: Porcentaje de libros prestados vs. total

### 2. Gestión CRUD de Libros
#### Crear Libro
1. En el panel lateral, selecciona "Gestión de Libros" → "Crear"
2. Completa el formulario: título, autor, categoría, ISBN, stock disponible
3. Sube la portada del libro (opcional)
4. Haz clic en "Guardar Libro"
5. El sistema validará integridad (ISBN único, stock ≥ 0)

#### Editar Libro
1. En "Gestión de Libros", haz clic en el libro deseado
2. Modifica los campos necesarios
3. Valida que los cambios no rompan integridad referencial
4. Guarda los cambios

#### Eliminar Libro
1. Solo libros sin préstamos activos pueden eliminarse
2. Haz clic en "Eliminar" y confirma la acción
3. El libro y sus datos serán removidos permanentemente

### 3. Gestión de Usuarios/Roles
#### Asignar Rol
1. Ve a "Gestión de Usuarios"
2. Selecciona un usuario de la lista
3. Asigna rol: `admin` (acceso completo) o `client` (acceso módulo cliente)
4. Cambia el estado: activo/inactivo
5. Guarda los cambios

#### Estado de Usuario
- **Admin**: Puede gestionar todos los usuarios
- **Client**: Solo puede gestionar su propia cuenta

### 4. Registro/Devolución Global de Préstamos
#### Registrar Nuevo Préstamo
1. En "Transacciones" → "Nuevo Préstamo"
2. Selecciona el usuario y el libro
3. Establece fecha de préstamo y fecha de devolución esperada
4. El sistema verificará stock y permisos
5. Confirma el registro

#### Devolución Global
1. En "Transacciones" → "Devoluciones Globales"
2. Filtra por rango de fechas o usuario específico
3. Selecciona los préstamos a cerrar
4. Haz clic "Procesar Devoluciones"
5. El sistema actualizará stocks, devolverá libros y generará reportes

---

## Preguntas Frecuentes (FAQ)

### P: ¿Cómo restablezco mi contraseña?
R: El sistema no tiene restablecimiento de contraseña automático por el momento. Contacta al administrador para que reestablezca tus credenciales.

### P: ¿Por qué no puedo prestar un libro que aparece como disponible?
R: Puede que el stock atomic haya sido consumido por otra transacción simultánea. Intenta de nuevo en unos instantes o contacta al admin.

### P: ¿Cómo accedo como administrador si solo soy cliente?
R: Necesitas credenciales de administrador. Contacta al equipo de soporte para obtener un account de admin.

### P: ¿El sistema funciona sin conexión?
R: No, requiere conexión activa a internet y a la API backend en Render.

### P: ¿Qué hacer si el sistema muestra error 404 al recargar una ruta?
R: Esto debería estar solucionado con el archivo `_redirects` en la versión v1.1.0. Intenta nuevamente o contacta soporte si persiste.

### P: ¿Cuánto tiempo tarda en procesarse un préstamo?
R: Los préstamos se procesan en tiempo real (aproximadamente 2-3 segundos).