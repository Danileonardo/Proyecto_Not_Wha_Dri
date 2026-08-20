import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type WhatsAppPhoneResponse = {
  id?: string;
  display_phone_number?: string;
  verified_name?: string;
  error?: {
    message?: string;
    type?: string;
    code?: number;
  };
};

export async function GET() {
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const graphVersion = process.env.WHATSAPP_GRAPH_VERSION;

  // Todavía no configurado.
  if (!accessToken || !phoneNumberId || !graphVersion) {
    return NextResponse.json({
      success: true,
      connected: false,
      configured: false,
      message: "WhatsApp todavía no está configurado.",
    });
  }

  try {
    const url = new URL(
      `https://graph.facebook.com/${graphVersion}/${phoneNumberId}`
    );

    url.searchParams.set(
      "fields",
      "id,display_phone_number,verified_name"
    );

    const response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    });

    const data =
      (await response.json()) as WhatsAppPhoneResponse;

    if (!response.ok || data.error) {
      return NextResponse.json(
        {
          success: false,
          connected: false,
          configured: true,
          message:
            data.error?.message ||
            "Meta rechazó las credenciales de WhatsApp.",
        },
        { status: response.status || 500 }
      );
    }

    return NextResponse.json({
      success: true,
      connected: true,
      configured: true,
      message: "WhatsApp Cloud API está conectada.",
      phone: {
        id: data.id ?? "",
        number: data.display_phone_number ?? "",
        verifiedName: data.verified_name ?? "",
      },
    });
  } catch (error) {
    console.error("Error comprobando WhatsApp:", error);

    return NextResponse.json(
      {
        success: false,
        connected: false,
        configured: true,
        message:
          error instanceof Error
            ? error.message
            : "No se pudo comprobar WhatsApp.",
      },
      { status: 500 }
    );
  }
}