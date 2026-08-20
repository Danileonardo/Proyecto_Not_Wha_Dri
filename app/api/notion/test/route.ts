import { Client, isFullPage } from "@notionhq/client";
import { NextResponse } from "next/server";

export async function GET() {
  const token = process.env.NOTION_TOKEN;
  const dataSourceId = process.env.NOTION_DATA_SOURCE_ID;

  if (!token || !dataSourceId) {
    return NextResponse.json(
      {
        success: false,
        message:
          "Faltan NOTION_TOKEN o NOTION_DATA_SOURCE_ID en .env.local.",
      },
      { status: 500 }
    );
  }

  try {
    const notion = new Client({
      auth: token,
    });

    const response = await notion.dataSources.query({
      data_source_id: dataSourceId,
      page_size: 20,
    });

    const messages = response.results
      .filter(isFullPage)
      .map((page) => {
        const properties = page.properties;

        const cliente = properties["Cliente"];
        const telefono = properties["Teléfono"];
        const estado = properties["Estado"];
        const mensaje = properties["Mensaje"];
        const archivoDrive = properties["Archivo drive"];
        const fechaEnvio = properties["Fecha de Envío"];
        const resultado = properties["Resultado"];

        return {
          id: page.id,

          cliente:
            cliente?.type === "title"
              ? cliente.title.map((item) => item.plain_text).join("")
              : "",

          telefono:
            telefono?.type === "phone_number"
              ? telefono.phone_number ?? ""
              : "",

          estado:
            estado?.type === "status"
              ? estado.status?.name ?? ""
              : "",

          mensaje:
            mensaje?.type === "rich_text"
              ? mensaje.rich_text.map((item) => item.plain_text).join("")
              : "",

          archivoDrive:
            archivoDrive?.type === "url"
              ? archivoDrive.url ?? ""
              : "",

          fechaEnvio:
            fechaEnvio?.type === "date"
              ? fechaEnvio.date?.start ?? ""
              : "",

          resultado:
            resultado?.type === "rich_text"
              ? resultado.rich_text
                  .map((item) => item.plain_text)
                  .join("")
              : "",
        };
      });

    return NextResponse.json({
      success: true,
      message: "Registros de Notion obtenidos correctamente.",
      rowsFound: messages.length,
      messages,
    });
  } catch (error) {
    console.error("Error leyendo Notion:", error);

    return NextResponse.json(
      {
        success: false,
        message: "No se pudieron leer los registros de Notion.",
        error:
          error instanceof Error
            ? error.message
            : "Error desconocido",
      },
      { status: 500 }
    );
  }
}