# Brindo POS

Sistema de punto de venta y gestión **100% local y offline** para bares, bodegones y licorerías en Venezuela (consumo en el local y para llevar).

- **Moneda única:** Dólares estadounidenses (USD), almacenados internamente en centavos enteros.
- **Sin nube ni servidores:** Todo corre en tu navegador y los datos se guardan localmente en **IndexedDB** (a partir de la Fase 2).
- **Fuentes offline:** `Lexend` y `Plus Jakarta Sans` empaquetadas con `@fontsource`.

## Requisitos previos

- [Node.js](https://nodejs.org/) v20 o superior (probado con v24.11.1)
- npm v10 o superior

## Instalación y ejecución local

```bash
# 1. Clonar el repositorio
git clone https://github.com/corruzo/saas-v1.git
cd saas-v1

# 2. Instalar dependencias
npm install

# 3. Iniciar el servidor de desarrollo
npm run dev
```

Abre la URL que muestra Vite en tu navegador (por defecto `http://localhost:5173`).

## Comandos disponibles

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicia la aplicación en modo desarrollo |
| `npm run build` | Verifica tipos (`tsc -b`) y genera el build de producción |
| `npm run lint` | Ejecuta el linter (`oxlint`) |
| `npm run test` | Ejecuta las pruebas unitarias y de UI con Vitest |
| `npm run preview` | Previsualiza el build de producción localmente |

## Respaldo y restablecimiento de la base local

> **Importante:** Al ser una aplicación 100% local, toda la información vive en el IndexedDB de tu navegador. Si borras los datos del sitio, se perderán los registros locales si no tienes respaldo.

- **Respaldar datos (desde la Fase 2):** Usa la opción **Exportar respaldo (JSON)** en la configuración del sistema para descargar una copia completa de tu negocio, usuarios e inventario, y **Importar respaldo (JSON)** para restaurarla en este u otro navegador.
- **Restablecer la base local:** En Chrome/Edge abre **DevTools (`F12`) → Application → Storage → IndexedDB**, selecciona la base de Brindo y haz clic en **Delete database** (o borra los datos del sitio para `localhost`).

## Estado del proyecto

- **Fase 1:** Onboarding inicial y pantalla de Login con diseño local.
- **Fase 2:** Autenticación 100% local con Dexie (`empresas`, `usuarios`, `sesiones`), PBKDF2, sesión persistente, rutas protegidas y respaldo/restauración en JSON.
- **Fase 3:** Layout principal con Sidebar, barra superior, dropdown de cuenta, modales de perfil/comercio y navegación por rol.
- **Fase 4:** Gestión de usuarios (crear, editar, inhabilitar/habilitar, eliminar sin datos vinculados, gestión de claves por Propietario).
- **Fase 5:** Directorio unificado de clientes y proveedores con búsqueda y filtros.
- **Fase 6:** Inventario en USD (centavos enteros), categorías, movimientos de stock con historial, alertas de stock bajo, paginación e importación desde Excel (SheetJS).
- **Fase 7 (actual):** POS (Caja) en USD con recibo y módulo de Despachos en barra (pagado vs servido) sincronizado con los movimientos de inventario.
