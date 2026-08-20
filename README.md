# Proyecto Notion + Google Drive + WhatsApp

Aplicación web desarrollada con **Next.js, React y TypeScript** para centralizar y automatizar el envío de mensajes mediante integraciones con:

- **Notion** para gestionar registros, estados y datos de envío.
- **Google Drive** para localizar documentos asociados.
- **WhatsApp Cloud API** para enviar mensajes.
- **Next.js** como frontend y backend de la aplicación.

> El proyecto se encuentra actualmente en desarrollo y está pensado inicialmente para ejecutarse de forma local.

---

## Objetivo

El objetivo del proyecto es automatizar un flujo como el siguiente:

```text
Notion
  ↓
Registro con estado "Listo para enviar"
  ↓
Aplicación Next.js
  ↓
Validación del registro
  ↓
Google Drive
  ↓
Búsqueda del documento asociado
  ↓
WhatsApp Cloud API
  ↓
Envío del mensaje
  ↓
Actualización del resultado en Notion
```

Actualmente las tres integraciones principales ya pueden conectarse y probarse de manera independiente.

---

## Estado actual del proyecto

### Notion

Actualmente está implementado:

- Conexión mediante la API oficial de Notion.
- Lectura de una fuente de datos.
- Obtención de registros.
- Visualización de registros en el panel principal.
- Consulta de registros según su estado.
- Detección de registros con estado `Listo para enviar`.

La tabla utilizada actualmente contiene propiedades como:

- `Cliente`
- `Teléfono`
- `Estado`
- `Mensaje`
- `Archivo drive`
- `Fecha de Envío`
- `Resultado`

---

### Google Drive

Actualmente está implementado:

- Autenticación mediante OAuth 2.0.
- Almacenamiento local de tokens OAuth.
- Verificación del estado de conexión.
- Lectura de archivos de Google Drive.
- Obtención de metadatos de archivos.
- Localización de archivos mediante enlaces almacenados en Notion.

Actualmente la aplicación solicita acceso de **solo lectura** a Google Drive.

---

### WhatsApp

Actualmente está implementado:

- Conexión con **WhatsApp Cloud API de Meta**.
- Verificación del estado de la conexión.
- Uso del número de prueba proporcionado por Meta.
- Configuración de destinatario de prueba.
- Envío exitoso de mensajes mediante la API.
- Envío de la plantilla de prueba `hello_world`.

Actualmente se utilizan credenciales de desarrollo.

> El token entregado inicialmente por Meta puede ser temporal y debe ser reemplazado posteriormente por una configuración adecuada para uso prolongado.

---

## Tecnologías utilizadas

- Next.js
- React
- TypeScript
- Node.js
- Tailwind CSS
- Notion API
- Google Drive API
- Google OAuth 2.0
- WhatsApp Cloud API
- Git
- GitHub

---

## Requisitos

Antes de ejecutar el proyecto necesitas tener instalado:

- Node.js
- npm
- Git

Puedes comprobar las versiones con:

```bash
node --version
npm --version
git --version
```

### Nota para PowerShell

En algunos equipos Windows, PowerShell puede bloquear la ejecución de `npm.ps1`.

En ese caso se puede utilizar:

```bash
npm.cmd
```

en lugar de:

```bash
npm
```

---

## Instalación

Clona el repositorio:

```bash
git clone https://github.com/Danileonardo/Proyecto_Not_Wha_Dri.git
```

Entra en la carpeta:

```bash
cd Proyecto_Not_Wha_Dri
```

Instala las dependencias:

```bash
npm install
```

En PowerShell también puedes utilizar:

```bash
npm.cmd install
```

---

## Variables de entorno

Las credenciales utilizadas por la aplicación **no deben escribirse directamente en el código ni subirse a GitHub**.

El repositorio contiene un archivo:

```text
.env.example
```

Utilízalo como referencia para crear:

```text
.env.local
```

Ejemplo:

```env
NOTION_TOKEN=
NOTION_DATA_SOURCE_ID=

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=http://localhost:3000/api/google/callback

WHATSAPP_ACCESS_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_GRAPH_VERSION=
WHATSAPP_BUSINESS_ACCOUNT_ID=
WHATSAPP_TEST_RECIPIENT=
```

Completa `.env.local` con tus credenciales reales.

**Nunca coloques credenciales reales en `.env.example`.**

---

## Seguridad

### Variables de entorno

El archivo:

```text
.env.local
```

contiene información sensible como:

- Token de Notion.
- Client Secret de Google.
- Access Token de WhatsApp.
- Identificadores utilizados por las APIs.

Este archivo debe permanecer fuera de Git.

### Tokens OAuth de Google

Los tokens obtenidos después de autorizar Google Drive se almacenan localmente en:

```text
.secrets/google-tokens.json
```

La carpeta:

```text
.secrets/
```

también debe permanecer fuera del repositorio.

### Comprobar secretos antes de hacer push

Puedes comprobar que Git esté ignorando los archivos sensibles con:

```bash
git check-ignore -v .env.local
git check-ignore -v .secrets/google-tokens.json
```

También puedes verificar que no estén siendo rastreados:

```bash
git ls-files .env.local .secrets/google-tokens.json
```

Este último comando no debería mostrar ningún resultado.

---

## Ejecutar el proyecto

Inicia el servidor de desarrollo con:

```bash
npm run dev
```

En PowerShell puedes utilizar:

```bash
npm.cmd run dev
```

Después abre:

```text
http://localhost:3000
```

---

## Panel principal

El panel comprueba actualmente el estado de las tres integraciones:

```text
Notion        → Conectado / No conectado
Google Drive  → Conectado / No conectado
WhatsApp      → Conectado / No conectado
```

También muestra los registros obtenidos desde Notion.

---

## Endpoints disponibles

### Estado general

```http
GET /api/health
```

Comprueba que el backend de Next.js esté funcionando.

### Notion

```http
GET /api/notion/test
```

Comprueba la conexión con Notion y obtiene registros.

### Google OAuth

Iniciar autorización:

```http
GET /api/google/auth
```

Callback de OAuth:

```http
GET /api/google/callback
```

### Estado de Google Drive

```http
GET /api/google/status
```

Comprueba si Google Drive está correctamente conectado.

### Archivos de Google Drive

```http
GET /api/google/files
```

Obtiene archivos accesibles desde la cuenta de Google autorizada.

### Vista previa de automatización

```http
GET /api/automation/preview
```

Busca registros de Notion cuyo estado sea:

```text
Listo para enviar
```

y comprueba que el documento indicado pueda localizarse correctamente en Google Drive.

Este endpoint funciona actualmente como **vista previa** y todavía no ejecuta automáticamente todo el proceso final.

### Estado de WhatsApp

```http
GET /api/whatsapp/status
```

Comprueba si las credenciales de WhatsApp Cloud API son válidas.

### Enviar mensaje de prueba

```http
POST /api/whatsapp/send-test
```

Permite probar un envío mediante WhatsApp Cloud API.

Desde PowerShell:

```powershell
Invoke-RestMethod -Method POST -Uri "http://localhost:3000/api/whatsapp/send-test"
```

---

## Estructura principal

```text
Proyecto_Not_Wha_Dri/
│
├── app/
│   ├── api/
│   │   ├── automation/
│   │   ├── google/
│   │   ├── notion/
│   │   └── whatsapp/
│   │
│   └── page.tsx
│
├── lib/
│   ├── google.ts
│   └── google-token-store.ts
│
├── public/
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

Los siguientes elementos pueden existir localmente, pero **no deben aparecer en GitHub**:

```text
.env.local
.secrets/
```

---

## Flujo final planificado

La siguiente etapa consiste en unir las tres integraciones en un único proceso:

1. Leer registros desde Notion.
2. Detectar registros con `Estado = "Listo para enviar"`.
3. Validar:
   - Cliente.
   - Teléfono.
   - Mensaje.
   - Documento asociado.
4. Localizar el documento en Google Drive.
5. Preparar el mensaje.
6. Solicitar inicialmente una confirmación manual.
7. Enviar mediante WhatsApp Cloud API.
8. Registrar el resultado del envío.
9. Actualizar Notion con:
   - `Enviado`
   - `Error`

---

## Próximas mejoras

- Integrar completamente Notion → Google Drive → WhatsApp.
- Actualizar automáticamente los registros de Notion después del envío.
- Registrar errores.
- Evitar mensajes duplicados.
- Implementar confirmación manual antes del envío.
- Permitir documentos adjuntos.
- Implementar webhooks de WhatsApp.
- Registrar estados como enviado, entregado y leído.
- Reemplazar tokens temporales de Meta.
- Mejorar la gestión de tokens OAuth de Google.
- Añadir autenticación al panel.
- Preparar el proyecto para despliegue fuera de `localhost`.

---

## Advertencia de seguridad

Nunca publiques:

- Tokens de Notion.
- Client Secret de Google.
- Access Token de Google.
- Refresh Token de Google.
- Access Token de WhatsApp.
- Credenciales privadas de Meta.
- Archivos almacenados dentro de `.secrets/`.

Si una credencial es subida accidentalmente a un repositorio, especialmente si es público, **no basta con borrar el archivo del último commit**.

La credencial debe considerarse comprometida y debe ser:

1. Revocada.
2. Regenerada.
3. Reemplazada en la aplicación.

---

## Desarrollo

Proyecto de integración y automatización entre:

**Notion + Google Drive + WhatsApp Cloud API**

desarrollado utilizando:

**Next.js + React + TypeScript + Node.js**