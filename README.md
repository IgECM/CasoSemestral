# Veterinaria San Marcos — Frontend

Aplicación web en React para la Veterinaria San Marcos: sitio público con servicios y solicitud de citas, inicio de sesión con roles y un panel de administración de usuarios con actualización en tiempo real.

**Integrantes**

- Ignacio Cardenas — ig.cardenasm@duocuc.cl
- Vicente Araya — vic.arayas@duocuc.cl
- Tomas Gaete — toma.gaete@duocuc.cl

## Descripción

La Veterinaria San Marcos opera con procesos manuales en papel para sus 25 pacientes diarios, lo que genera fichas perdidas, inasistencias del 20% por falta de recordatorios y retrasos en las consultas.

Esta solución es una página web donde se pueden pedir citas de forma completamente online y contactar a la veterinaria por consultas o problemas. Además, se notificará al usuario acerca de su cita por correo electrónico.

## Funcionalidades

| Módulo | Qué hace | Origen de los datos |
|---|---|---|
| Autenticación | Registro, inicio de sesión, cierre de sesión y perfil | API (backend) |
| Roles y rutas protegidas | Acceso según rol: `CLIENTE`, `RECEPCIONISTA`, `ADMIN` | API (backend) |
| Administración de usuarios | Listar, crear, editar, activar, desactivar y eliminar usuarios, con actualización en tiempo real | API (backend) |
| Servicios | Catálogo de servicios por categoría | Datos locales (`src/data/`) |
| Solicitud de citas | Formulario para pedir una hora | Datos locales |
| Mis citas | Listado de citas del usuario | Datos locales (`src/data/citas.js`) |
| Administración de servicios | Alta y baja de servicios (componente `AdminServicios`, aún sin ruta propia) | `localStorage` |

> La autenticación y la administración de usuarios están conectadas al backend. Servicios y citas funcionan por ahora con datos locales del navegador.

## Tecnologías

| Tecnología | Uso |
|---|---|
| React 19 + Vite 8 | Interfaz y herramienta de desarrollo |
| React Router 7 | Navegación y rutas protegidas |
| Bootstrap 5 + React-Bootstrap | Estilos y componentes |
| Axios | Llamadas a la API, con interceptores para el token |
| React Icons | Íconos |
| Atomic Design | Organización de componentes (átomos, moléculas, organismos, plantillas, páginas) |
| Vitest + React Testing Library | Pruebas unitarias y cobertura |
| oxlint | Análisis estático del código |

## Instalación y ejecución

Requisito: Node.js.

```bash
# 1. Instalar las dependencias
npm install

# 2. Ejecutar el proyecto en modo desarrollo
npm run dev
```

Vite muestra en la consola la dirección local (por defecto `http://localhost:5173`; también queda disponible en la red local).

Para generar y previsualizar la versión de producción:

```bash
npm run build      # genera la carpeta dist/
npm run preview    # sirve la versión compilada
```

## Conexión con el backend

La URL de la API se lee de la variable `VITE_API_URL`. Si no está definida, se usa la del servidor desplegado en AWS (definida en `src/services/api.js`).

Para apuntar al backend, crear un archivo `.env` en la raíz del proyecto:

```env
VITE_API_URL= http://<IP_PÚBLICA>:3000/api/v1
```

Después de cambiar el `.env` hay que reiniciar `npm run dev`.

## Rutas de la aplicación

| Ruta | Página | Acceso |
|---|---|---|
| `/` | Inicio | Público |
| `/nosotros` | Nosotros | Público |
| `/servicios` | Servicios | Público |
| `/solicitar-cita` | Solicitar cita | Público |
| `/login` | Inicio de sesión y registro | Público |
| `/acceso-denegado` | Acceso denegado | Público |
| `/perfil` | Mi perfil | Sesión iniciada |
| `/miscitas` | Mis citas | Sesión iniciada |
| `/admin/usuarios` | Administración de usuarios | Solo `ADMIN` |
| cualquier otra | Página no encontrada (404) | Público |

El componente `RutaProtegida` (`src/routes/RutaProtegida.jsx`) aplica las restricciones: sin sesión redirige a `/login` (recordando la página a la que se quería entrar) y con un rol sin permiso redirige a `/acceso-denegado`.

## Autenticación y sesión

- **Login:** el backend devuelve un JWT y los datos del usuario, que se guardan en `localStorage` (clave `sesion_veterinaria`) para sobrevivir a recargas.
- **Token en cada petición:** un interceptor de Axios agrega `Authorization: Bearer <token>` a todas las llamadas.
- **Sesión vencida:** si el token ya expiró al abrir la página, se descarta; si el backend responde `401`, se cierra la sesión automáticamente.
- **Revalidación:** al cargar, la sesión se confirma contra `GET /perfil`, de modo que un cambio de rol o una cuenta desactivada se refleja de inmediato.
- El estado de la sesión se comparte con toda la app mediante `AuthContext` y el hook `useAuth`.

## Administración de usuarios

Disponible en `/admin/usuarios` solo para el rol `ADMIN`.

- **Listado** con ID, nombre, correo, rol y estado (activo / inactivo).
- **Crear usuario:** botón "Crear usuario" que abre un formulario con nombre, correo, contraseña (mínimo 6 caracteres) y rol.
- **Editar** nombre y rol, **activar / desactivar** y **eliminar** (con confirmación).
- Un administrador no puede desactivar ni eliminar su propia cuenta, ni cambiarse el rol.
- Los errores del servidor (por ejemplo, correo duplicado o usuario con una cita asociada) se muestran en pantalla.

### Actualización en tiempo real

Si hay dos pestañas (o dos administradores) en esta página, los cambios hechos en una aparecen en la otra sin recargar:

1. Al abrir la página, `src/services/tiempoReal.js` abre una conexión `EventSource` (Server-Sent Events) a `GET /usuarios/eventos` del backend.
2. Cuando alguien crea, edita, elimina, activa o desactiva un usuario, el backend envía el evento `usuarios-cambiaron`.
3. Al recibirlo, el componente vuelve a pedir la lista de usuarios y actualiza la tabla sin mostrar "Cargando…".

Como `EventSource` no permite enviar headers, el token viaja en la URL (`?token=`). Si la conexión se corta, el navegador reintenta solo y se refresca la lista al reconectar.

## Estructura del proyecto

```text
src/
├── assets/
├── components/
│   ├── atoms/          Boton, EtiquetaEstadoCita, Icono, Imagen, Input, Label, Parrafo, Titulo
│   ├── molecules/      CampoFormulario, TarjetaCategoria, TarjetaMascota, TarjetaNosotros, TarjetaServicio
│   ├── organism/       AdminUsuarios, AdminServicios, Footer, FormLogin, FormularioSolicitudCita,
│   │                   ListaCategorias, ListaServicios, Navbar
│   └── templates/      PlantillaPublica
├── context/            AuthContext.jsx (sesión), serviciosContext.jsx
├── data/               categorias.js, citas.js, servicios.js
├── hooks/              useAuth.js, useTituloPagina.js
├── pages/              Inicio, InicioSesion, Nosotros, Servicios, SolicitarCita, MisCitas,
│                       Perfil, AdminUsuarios, AccesoDenegado, NoEncontrada
├── routes/             RutaProtegida.jsx
├── services/           api.js (Axios + interceptores), authService.js, usuariosService.js,
│                       serviciosService.js, tiempoReal.js
├── utils/              calculos.js, errores.js, sesion.js
├── App.jsx             Rutas de la aplicación
├── main.jsx            Punto de entrada
└── setupTests.js       Configuración global de las pruebas
public/img/             Imágenes del sitio
```

Capas de la arquitectura:

- **Átomos / moléculas / organismos / plantillas / páginas:** componentes de menor a mayor complejidad (Atomic Design).
- **`services/`:** toda la comunicación con la API; los componentes no llaman a Axios directamente.
- **`context/` y `hooks/`:** estado compartido (sesión) y lógica reutilizable.
- **`utils/`:** funciones puras, como el manejo de la sesión, mensajes de error y cálculo de precios.

## Pruebas unitarias

Las pruebas usan **Vitest** con **React Testing Library** en un entorno **jsdom**. La configuración está en `vite.config.js` (bloque `test`) y `src/setupTests.js`. Cada archivo de prueba está junto al archivo que prueba (`Boton.jsx` → `Boton.test.jsx`).

| Nivel | Archivo de prueba |
|---|---|
| Átomo | `Boton.test.jsx` |
| Molécula | `TarjetaCategoria.test.jsx` |
| Organismo | `Footer.test.jsx`, `FormLogin.test.jsx` |
| Página | `Servicios.test.jsx`, `MisCitas.test.jsx` |
| Hook | `useTituloPagina.test.js` |

```bash
npm run test:run        # ejecuta todas las pruebas una vez
npm test                # modo observador (se vuelve a ejecutar al guardar)
npm run test:informe    # pruebas + cobertura, resultados en coverage/
```

Para ejecutar un solo archivo:

```bash
npx vitest run src/components/atoms/Boton.test.jsx
```

### Cobertura

`npm run test:informe` muestra en la consola el porcentaje de sentencias, ramas, funciones y líneas cubiertas por archivo, y genera un reporte navegable en `coverage/index.html` (abrirlo en el navegador). Conviene volver a ejecutarlo antes de cada entrega para que el informe refleje el estado actual del código.

## Documentación y enlaces

- Documentación del proyecto (Google Drive): https://drive.google.com/drive/folders/14x75GfhqNUxgTjm7UDmeOI_G1RfBf2mU?usp=sharing
- Repositorio del backend: https://github.com/IgECM/CasoSemestralBackend.git
- ERS: https://docs.google.com/document/d/12OCBE1gpQaVMiCidzw37-cq91shizh2FBuEiUwtFdJI/edit?usp=sharing
