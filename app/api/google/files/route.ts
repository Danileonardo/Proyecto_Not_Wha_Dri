import { google } from "googleapis";
import { NextResponse } from "next/server";

import { createGoogleOAuthClient } from "../../../../lib/google";
import {
  readGoogleTokens,
  saveGoogleTokens,
} from "../../../../lib/google-token-store";

export const runtime = "nodejs";

export async function GET() {
  try {
    const tokens = await readGoogleTokens();

    if (!tokens) {
      return NextResponse.json(
        {
          success: false,
          message: "Google Drive todavía no está conectado.",
        },
        { status: 401 }
      );
    }

    const oauthClient = createGoogleOAuthClient();

    oauthClient.setCredentials(tokens);

    oauthClient.on("tokens", async (newTokens) => {
      await saveGoogleTokens(newTokens);
    });

    const drive = google.drive({
      version: "v3",
      auth: oauthClient,
    });

    const response = await drive.files.list({
      pageSize: 20,
      orderBy: "modifiedTime desc",
      q: "trashed = false",
      fields:
        "files(id,name,mimeType,modifiedTime,webViewLink,size)",
    });

    const files = response.data.files ?? [];

    return NextResponse.json({
      success: true,
      message: "Archivos de Google Drive obtenidos correctamente.",
      filesFound: files.length,
      files,
    });
  } catch (error) {
    console.error("Error consultando Google Drive:", error);

    return NextResponse.json(
      {
        success: false,
        message: "No se pudieron consultar los archivos de Google Drive.",
        error:
          error instanceof Error
            ? error.message
            : "Error desconocido",
      },
      { status: 500 }
    );
  }
}