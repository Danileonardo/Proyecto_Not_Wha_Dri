Proyecto Notion + Google Drive + WhatsApp

Aplicación web desarrollada con Next.js y TypeScript para centralizar y automatizar un flujo de mensajería utilizando:

Notion como fuente de registros y estados.
Google Drive para localizar documentos asociados.
WhatsApp Cloud API para el envío de mensajes.
Next.js como frontend y backend de la aplicación.

El proyecto se encuentra actualmente en desarrollo y está pensado inicialmente para ejecutarse de forma local.

Objetivo del proyecto

El objetivo final es automatizar un flujo similar al siguiente:

Notion
  ↓
Registro con estado "Listo para enviar"
  ↓
Aplicación Next.js
  ↓
Validación de datos
  ↓
Google Drive
  ↓
Localización del documento asociado
  ↓
WhatsApp Cloud API
  ↓
Envío del mensaje
  ↓
Actualización del resultado en Notion

Actualmente las tres integraciones principales ya pueden conectarse de forma independiente.

Estado actual
Notion

Implementado:

Conexión mediante la API oficial de Notion.
Lectura de una fuente de datos.
Lectura de registros.
Visualización de registros en el panel principal.
Consulta de registros cuyo estado sea Listo para enviar.

La base utilizada actualmente contiene propiedades como:

Cliente
Teléfono
Estado
Mensaje
Archivo drive
Fecha de Envío
Resultado
Google Drive

Implementado:

Autenticación OAuth 2.0.
Almacenamiento local de tokens OAuth.
Verificación del estado de conexión.
Lectura de archivos de Google Drive.
Obtención de metadatos de archivos.
Localización de archivos mediante enlaces almacenados en Notion.

La aplicación solicita actualmente acceso de solo lectura a Google Drive.

WhatsApp

Implementado:

Conexión con WhatsApp Cloud API de Meta.
Verificación de credenciales.
Detección del estado de conexión desde el panel.
Número de prueba de Meta.
Envío exitoso de un mensaje de prueba mediante la plantilla hello_world.

Actualmente se utilizan credenciales de desarrollo/prueba.

El token entregado inicialmente por Meta puede ser temporal y debe reemplazarse cuando corresponda por una configuración adecuada para uso prolongado.

Tecnologías
Next.js
React
TypeScript
Node.js
Tailwind CSS
Notion API
Google Drive API
Google OAuth 2.0
WhatsApp Cloud API
Git
Requisitos

Antes de ejecutar el proyecto necesitas tener instalado:

Node.js
npm
Git

Para comprobarlo:

node --version
npm --version
git --version

En algunos equipos Windows con PowerShell, npm.ps1 puede estar restringido por la política de ejecución. En ese caso se puede utilizar:

npm.cmd
Instalación

Clona el repositorio:

git clone https://github.com/Danileonardo/Proyecto_Not_Wha_Dri.git

Entra en la carpeta:

cd Proyecto_Not_Wha_Dri

Instala las dependencias:

npm install

En PowerShell también puedes utilizar:

npm.cmd install
Variables de entorno

Las credenciales NO deben almacenarse directamente en el código ni subirse a GitHub.

Crea en la raíz del proyecto:

.env.local

La estructura utilizada actualmente es:

# ------------------------------
# NOTION
# ------------------------------

NOTION_TOKEN=
NOTION_DATA_SOURCE_ID=

# ------------------------------
# GOOGLE
# ------------------------------

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=http://localhost:3000/api/google/callback

# ------------------------------
# WHATSAPP
# ------------------------------

WHATSAPP_ACCESS_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_GRAPH_VERSION=
WHATSAPP_BUSINESS_ACCOUNT_ID=
WHATSAPP_TEST_RECIPIENT=

Nunca coloques valores reales en documentación pública.

Seguridad

Los secretos utilizados por la aplicación deben permanecer fuera del repositorio.

.env.local

Contiene credenciales como:

NOTION_TOKEN
GOOGLE_CLIENT_SECRET
WHATSAPP_ACCESS_TOKEN

Este archivo debe estar ignorado por Git.

Tokens de Google

Los tokens OAuth de Google se almacenan localmente en:

.secrets/google-tokens.json

La carpeta:

.secrets/

también debe estar incluida en .gitignore.

.gitignore

Como mínimo, debe proteger:

# Variables de entorno
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Credenciales OAuth locales
.secrets/

Antes de subir cambios a GitHub se puede comprobar que los secretos no estén siendo rastreados mediante:

git check-ignore -v .env.local
git check-ignore -v .secrets/google-tokens.json

Y:

git ls-files .env.local .secrets/google-tokens.json

El último comando no debería devolver ningún archivo.

Ejecutar el proyecto

Inicia el servidor de desarrollo:

npm run dev

En PowerShell:

npm.cmd run dev

Después abre:

http://localhost:3000
Panel principal

El panel muestra actualmente el estado de las tres integraciones:

Notion        Conectado / No conectado
Google Drive  Conectado / No conectado
WhatsApp      Conectado / No conectado

También muestra los registros obtenidos desde Notion.

Endpoints actuales
Estado general
GET /api/health

Comprueba que el backend de Next.js esté funcionando.

Notion
GET /api/notion/test

Comprueba la conexión y obtiene registros desde Notion.

Google OAuth

Iniciar autorización:

GET /api/google/auth

Callback:

GET /api/google/callback
Estado de Google Drive
GET /api/google/status

Comprueba si Google Drive está correctamente conectado.

Archivos de Google Drive
GET /api/google/files

Lista archivos accesibles desde la cuenta autorizada.

Vista previa de automatización
GET /api/automation/preview

Busca registros de Notion con estado:

Listo para enviar

y comprueba si el archivo asociado puede encontrarse en Google Drive.

Este endpoint todavía funciona como vista previa y no representa por sí solo el flujo automático final.

Estado de WhatsApp
GET /api/whatsapp/status

Comprueba si las credenciales de WhatsApp Cloud API son válidas.

Mensaje de prueba
POST /api/whatsapp/send-test

Envía un mensaje de prueba utilizando la configuración de WhatsApp Cloud API.

Puede probarse desde PowerShell mediante:

Invoke-RestMethod -Method POST -Uri "http://localhost:3000/api/whatsapp/send-test"
Estructura principal
automatization-whatsapp/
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
├── .secrets/
│   └── google-tokens.json
│
├── .env.local
├── .gitignore
├── package.json
├── package-lock.json
└── README.md

.env.local y .secrets/ son archivos locales y no deben aparecer en GitHub.

Flujo que se implementará

La siguiente etapa del proyecto busca convertir las integraciones individuales en una automatización completa:

1. Leer registros desde Notion.

2. Detectar registros con:
   Estado = "Listo para enviar"

3. Validar:
   - Cliente
   - Teléfono
   - Mensaje
   - Archivo asociado

4. Localizar el documento en Google Drive.

5. Preparar el envío.

6. Permitir inicialmente una confirmación manual.

7. Enviar el mensaje mediante WhatsApp Cloud API.

8. Registrar el resultado.

9. Actualizar Notion:

   Enviado
   o
   Error
Pendiente

Entre las siguientes mejoras se encuentran:

Integrar completamente Notion → Drive → WhatsApp.
Actualizar automáticamente el estado del registro en Notion.
Registrar errores de envío.
Evitar mensajes duplicados.
Implementar confirmación manual antes del envío.
Manejar documentos adjuntos.
Implementar webhooks de WhatsApp.
Registrar estados de mensajes enviados.
Sustituir credenciales temporales de desarrollo.
Mejorar el manejo de sesiones/tokens de Google.
Añadir autenticación al panel antes de cualquier despliegue público.
Preparar el proyecto para despliegue fuera de localhost.
Advertencia

Este proyecto contiene integraciones con servicios externos.

Nunca publiques:

Tokens de Notion
Client Secret de Google
Access Token de Google
Refresh Token de Google
Access Token de WhatsApp
Credenciales de Meta

Si una credencial es subida accidentalmente a un repositorio público, no basta con eliminar el archivo: la credencial debe considerarse comprometida y debe ser revocada y reemplazada.

Desarrollo

Proyecto desarrollado como aplicación de automatización e integración entre:

Notion + Google Drive + WhatsApp Cloud API

utilizando Next.js, React, TypeScript y Node.js.