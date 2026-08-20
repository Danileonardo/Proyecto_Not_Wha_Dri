import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    success: true,
    message: "La aplicación está funcionando correctamente.",
    services: {
      notion: "not_connected",
      googleDrive: "not_connected",
      whatsapp: "not_connected",
    },
    timestamp: new Date().toISOString(),
  });
}