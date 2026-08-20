import crypto from "node:crypto";
import { NextResponse } from "next/server";

import {
  createGoogleOAuthClient,
  GOOGLE_DRIVE_SCOPES,
} from "@/lib/google";

export const runtime = "nodejs";

export async function GET() {
  try {
    const oauthClient = createGoogleOAuthClient();
    const state = crypto.randomBytes(32).toString("hex");

    const authorizationUrl = oauthClient.generateAuthUrl({
      access_type: "offline",
      prompt: "consent",
      include_granted_scopes: true,
      scope: GOOGLE_DRIVE_SCOPES,
      state,
    });

    const response = NextResponse.redirect(authorizationUrl);

    response.cookies.set("google_oauth_state", state, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 10 * 60,
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "No se pudo iniciar la conexión con Google.",
        error:
          error instanceof Error
            ? error.message
            : "Error desconocido",
      },
      { status: 500 }
    );
  }
}