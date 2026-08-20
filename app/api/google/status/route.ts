import { google } from "googleapis";
import { NextResponse } from "next/server";

import { createGoogleOAuthClient } from "../../../../lib/google";
import {
  readGoogleTokens,
  saveGoogleTokens,
} from "../../../../lib/google-token-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const tokens = await readGoogleTokens();

    if (!tokens) {
      return NextResponse.json({
        success: true,
        connected: false,
        message: "Google Drive todavía no está conectado.",
      });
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

    const response = await drive.about.get({
      fields: "user(displayName,emailAddress)",
    });

    return NextResponse.json({
      success: true,
      connected: true,
      message: "Google Drive está conectado.",
      account: {
        name: response.data.user?.displayName ?? "",
        email: response.data.user?.emailAddress ?? "",
      },
    });
  } catch (error) {
    console.error("Error comprobando Google Drive:", error);

    return NextResponse.json(
      {
        success: false,
        connected: false,
        message: "No se pudo comprobar la conexión con Google Drive.",
        error:
          error instanceof Error
            ? error.message
            : "Error desconocido",
      },
      { status: 500 }
    );
  }
}