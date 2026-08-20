import { Client, isFullPage } from "@notionhq/client";
import { google } from "googleapis";
import { NextResponse } from "next/server";

import { createGoogleOAuthClient } from "../../../../lib/google";
import {
  readGoogleTokens,
  saveGoogleTokens,
} from "../../../../lib/google-token-store";

export const runtime = "nodejs";

function getTitle(
  property: Record<string, unknown> | undefined
): string {
  if (!property || property.type !== "title") {
    return "";
  }

  const title = property.title;

  if (!Array.isArray(title)) {
    return "";
  }

  return title
    .map((item) => {
      if (
        typeof item === "object" &&
        item !== null &&
        "plain_text" in item &&
        typeof item.plain_text === "string"
      ) {
        return item.plain_text;
      }

      return "";
    })
    .join("");
}

function getRichText(
  property: Record<string, unknown> | undefined
): string {
  if (!property || property.type !== "rich_text") {
    return "";
  }

  const richText = property.rich_text;

  if (!Array.isArray(richText)) {
    return "";
  }

  return richText
    .map((item) => {
      if (
        typeof item === "object" &&
        item !== null &&
        "plain_text" in item &&
        typeof item.plain_text === "string"
      ) {
        return item.plain_text;
      }

      return "";
    })
    .join("");
}

function getPhone(
  property: Record<string, unknown> | undefined
): string {
  if (!property || property.type !== "phone_number") {
    return "";
  }

  return typeof property.phone_number === "string"
    ? property.phone_number
    : "";
}

function getUrl(
  property: Record<string, unknown> | undefined
): string {
  if (!property || property.type !== "url") {
    return "";
  }

  return typeof property.url === "string" ? property.url : "";
}

function extractGoogleDriveFileId(url: string): string | null {
  if (!url) {
    return null;
  }

  const pathMatch = url.match(/\/d\/([a-zA-Z0-9_-]+)/);

  if (pathMatch?.[1]) {
    return pathMatch[1];
  }

  try {
    const parsedUrl = new URL(url);
    const queryId = parsedUrl.searchParams.get("id");

    if (queryId) {
      return queryId;
    }
  } catch {
    return null;
  }

  return null;
}

export async function GET() {
  const notionToken = process.env.NOTION_TOKEN;
  const dataSourceId = process.env.NOTION_DATA_SOURCE_ID;

  if (!notionToken || !dataSourceId) {
    return NextResponse.json(
      {
        success: false,
        message: "Faltan las credenciales de Notion.",
      },
      { status: 500 }
    );
  }

  try {
    const googleTokens = await readGoogleTokens();

    if (!googleTokens) {
      return NextResponse.json(
        {
          success: false,
          message: "Google Drive todavía no está conectado.",
        },
        { status: 401 }
      );
    }

    const notion = new Client({
      auth: notionToken,
    });

    const notionResponse = await notion.dataSources.query({
      data_source_id: dataSourceId,
      page_size: 20,
      filter: {
        property: "Estado",
        status: {
          equals: "Listo para enviar",
        },
      },
    });

    const oauthClient = createGoogleOAuthClient();

    oauthClient.setCredentials(googleTokens);

    oauthClient.on("tokens", async (newTokens) => {
      await saveGoogleTokens(newTokens);
    });

    const drive = google.drive({
      version: "v3",
      auth: oauthClient,
    });

    const pages = notionResponse.results.filter(isFullPage);

    const items = await Promise.all(
      pages.map(async (page) => {
        const properties = page.properties;

        const clienteProperty = properties["Cliente"];
        const telefonoProperty = properties["Teléfono"];
        const mensajeProperty = properties["Mensaje"];
        const archivoProperty = properties["Archivo drive"];

        const cliente = getTitle(
          clienteProperty as unknown as Record<string, unknown>
        );

        const telefono = getPhone(
          telefonoProperty as unknown as Record<string, unknown>
        );

        const mensaje = getRichText(
          mensajeProperty as unknown as Record<string, unknown>
        );

        const archivoDrive = getUrl(
          archivoProperty as unknown as Record<string, unknown>
        );

        const fileId = extractGoogleDriveFileId(archivoDrive);

        if (!fileId) {
          return {
            notionPageId: page.id,
            cliente,
            telefono,
            mensaje,
            archivoDrive,
            archivoEncontrado: false,
            error: "El enlace de Google Drive no contiene un ID válido.",
          };
        }

        try {
          const fileResponse = await drive.files.get({
            fileId,
            fields:
              "id,name,mimeType,size,modifiedTime,webViewLink",
          });

          return {
            notionPageId: page.id,
            cliente,
            telefono,
            mensaje,
            archivoDrive,
            archivoEncontrado: true,
            archivo: fileResponse.data,
          };
        } catch (error) {
          return {
            notionPageId: page.id,
            cliente,
            telefono,
            mensaje,
            archivoDrive,
            archivoEncontrado: false,
            error:
              error instanceof Error
                ? error.message
                : "No se pudo consultar el archivo.",
          };
        }
      })
    );

    return NextResponse.json({
      success: true,
      message: "Vista previa de automatización generada.",
      readyCount: items.length,
      items,
    });
  } catch (error) {
    console.error("Error generando vista previa:", error);

    return NextResponse.json(
      {
        success: false,
        message: "No se pudo generar la vista previa.",
        error:
          error instanceof Error
            ? error.message
            : "Error desconocido",
      },
      { status: 500 }
    );
  }
}