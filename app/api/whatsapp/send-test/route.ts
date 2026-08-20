import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type MetaMessageResponse = {
  messaging_product?: string;
  contacts?: Array<{
    input?: string;
    wa_id?: string;
  }>;
  messages?: Array<{
    id?: string;
  }>;
  error?: {
    message?: string;
    type?: string;
    code?: number;
    error_subcode?: number;
  };
};

export async function POST() {
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const graphVersion = process.env.WHATSAPP_GRAPH_VERSION;
  const recipient = process.env.WHATSAPP_TEST_RECIPIENT;

  if (
    !accessToken ||
    !phoneNumberId ||
    !graphVersion ||
    !recipient
  ) {
    return NextResponse.json(
      {
        success: false,
        message:
          "Faltan credenciales de WhatsApp o el destinatario de prueba.",
      },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(
      `https://graph.facebook.com/${graphVersion}/${phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: recipient,
          type: "template",
          template: {
            name: "hello_world",
            language: {
              code: "en_US",
            },
          },
        }),
        cache: "no-store",
      }
    );

    const data =
      (await response.json()) as MetaMessageResponse;

    if (!response.ok || data.error) {
      return NextResponse.json(
        {
          success: false,
          message:
            data.error?.message ||
            "Meta rechazó el envío del mensaje.",
          metaCode: data.error?.code ?? null,
        },
        { status: response.status }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Mensaje de prueba enviado.",
      messageId: data.messages?.[0]?.id ?? "",
    });
  } catch (error) {
    console.error("Error enviando mensaje de WhatsApp:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Ocurrió un error desconocido.",
      },
      { status: 500 }
    );
  }
}