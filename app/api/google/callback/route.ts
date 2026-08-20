import { NextRequest, NextResponse } from "next/server";

import { createGoogleOAuthClient } from "../../../../lib/google";
import { saveGoogleTokens } from "../../../../lib/google-token-store";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const googleError = request.nextUrl.searchParams.get("error");

  const storedState = request.cookies.get(
    "google_oauth_state"
  )?.value;

  if (googleError) {
    return NextResponse.json(
      {
        success: false,
        message: "Google rechazó la autorización.",
        error: googleError,
      },
      { status: 400 }
    );
  }

  if (!code) {
    return NextResponse.json(
      {
        success: false,
        message: "Google no entregó el código de autorización.",
      },
      { status: 400 }
    );
  }

  if (!state || !storedState || state !== storedState) {
    return NextResponse.json(
      {
        success: false,
        message: "La validación de seguridad de Google no coincide.",
      },
      { status: 400 }
    );
  }

  try {
    const oauthClient = createGoogleOAuthClient();

    const { tokens } = await oauthClient.getToken(code);

    await saveGoogleTokens(tokens);

    const response = NextResponse.redirect(
      new URL("/?google=connected", request.url)
    );

    response.cookies.delete("google_oauth_state");

    return response;
  } catch (error) {
    console.error("Error completando OAuth de Google:", error);

    return NextResponse.json(
      {
        success: false,
        message: "No se pudo completar la autorización de Google.",
        error:
          error instanceof Error
            ? error.message
            : "Error desconocido",
      },
      { status: 500 }
    );
  }
}