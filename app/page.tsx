"use client";

import { useCallback, useEffect, useState } from "react";

type NotionMessage = {
  id: string;
  cliente: string;
  telefono: string;
  estado: string;
  mensaje: string;
  archivoDrive: string;
  fechaEnvio: string;
  resultado: string;
};

type ApiResponse = {
  success: boolean;
  message: string;
  rowsFound?: number;
  messages?: NotionMessage[];
  error?: string;
};

type GoogleStatusResponse = {
  success: boolean;
  connected: boolean;
  message: string;
};

type IntegrationStatus =
  | "Comprobando"
  | "Conectado"
  | "No conectado"
  | "Error de conexión";

export default function Home() {
  const [messages, setMessages] = useState<NotionMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [googleStatus, setGoogleStatus] =
    useState<IntegrationStatus>("Comprobando");

  const [whatsappStatus, setWhatsappStatus] =
    useState<IntegrationStatus>("Comprobando");

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/notion/test", {
        cache: "no-store",
      });

      const data = (await response.json()) as ApiResponse;

      if (!response.ok || !data.success) {
        throw new Error(
          data.error ||
          data.message ||
          "No se pudieron consultar los registros de Notion."
        );
      }

      setMessages(data.messages ?? []);
    } catch (requestError) {
      setMessages([]);

      setError(
        requestError instanceof Error
          ? requestError.message
          : "Ocurrió un error desconocido al consultar Notion."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const loadGoogleStatus = useCallback(async () => {
    setGoogleStatus("Comprobando");

    try {
      const response = await fetch("/api/google/status", {
        cache: "no-store",
      });

      const data =
        (await response.json()) as GoogleStatusResponse;

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
          "No se pudo comprobar Google Drive."
        );
      }

      setGoogleStatus(
        data.connected ? "Conectado" : "No conectado"
      );
    } catch {
      setGoogleStatus("Error de conexión");
    }
  }, []);

  const loadWhatsappStatus = useCallback(async () => {
    setWhatsappStatus("Comprobando");

    try {
      const response = await fetch("/api/whatsapp/status", {
        cache: "no-store",
      });

      const data = (await response.json()) as {
        success: boolean;
        connected: boolean;
        configured: boolean;
        message: string;
      };

      if (!response.ok || !data.success) {
        throw new Error(data.message);
      }

      setWhatsappStatus(
        data.connected ? "Conectado" : "No conectado"
      );
    } catch {
      setWhatsappStatus("Error de conexión");
    }
  }, []);

  useEffect(() => {
    void loadMessages();
    void loadGoogleStatus();
    void loadWhatsappStatus();
  }, [
    loadMessages,
    loadGoogleStatus,
    loadWhatsappStatus,
  ]);

  const integrations = [
    {
      name: "Notion",
      description: "Lectura de registros y automatizaciones.",
      status: loading
        ? "Comprobando"
        : error
          ? "Error de conexión"
          : "Conectado",
    },
    {
      name: "Google Drive",
      description: "Búsqueda y obtención de documentos.",
      status: googleStatus,
    },
    {
      name: "WhatsApp",
      description: "Envío y seguimiento de mensajes.",
      status: whatsappStatus,
    },
  ];

  return (
    <main className="min-h-screen bg-slate-100 px-6 py-12">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-600">
            Automatización
          </p>

          <h1 className="text-4xl font-bold text-slate-900">
            Panel de integraciones
          </h1>

          <p className="mt-3 max-w-2xl text-slate-600">
            Gestión de registros de Notion, documentos de
            Google Drive y mensajes de WhatsApp.
          </p>
        </header>

        <section className="grid gap-6 md:grid-cols-3">
          {integrations.map((integration) => (
            <article
              key={integration.name}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="mb-4 flex items-center justify-between gap-4">
                <h2 className="text-xl font-semibold text-slate-900">
                  {integration.name}
                </h2>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${integration.status === "Conectado"
                    ? "bg-green-100 text-green-700"
                    : integration.status ===
                      "Error de conexión"
                      ? "bg-red-100 text-red-700"
                      : integration.status ===
                        "Comprobando"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                >
                  {integration.status}
                </span>
              </div>

              <p className="text-sm leading-6 text-slate-600">
                {integration.description}
              </p>
            </article>
          ))}
        </section>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                Mensajes registrados en Notion
              </h2>

              <p className="mt-1 text-sm text-slate-600">
                Registros encontrados: {messages.length}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                void loadMessages();
                void loadGoogleStatus();
                void loadWhatsappStatus();
              }}
              disabled={loading}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {loading ? "Actualizando..." : "Actualizar"}
            </button>
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {!error && loading && (
            <div className="rounded-lg bg-slate-50 p-6 text-center text-sm text-slate-600">
              Consultando registros de Notion...
            </div>
          )}

          {!error &&
            !loading &&
            messages.length === 0 && (
              <div className="rounded-lg bg-slate-50 p-6 text-center text-sm text-slate-600">
                No se encontraron registros.
              </div>
            )}

          {!error &&
            !loading &&
            messages.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-slate-200 text-sm text-slate-600">
                      <th className="px-3 py-3 font-semibold">
                        Cliente
                      </th>
                      <th className="px-3 py-3 font-semibold">
                        Teléfono
                      </th>
                      <th className="px-3 py-3 font-semibold">
                        Estado
                      </th>
                      <th className="px-3 py-3 font-semibold">
                        Mensaje
                      </th>
                      <th className="px-3 py-3 font-semibold">
                        Fecha de envío
                      </th>
                      <th className="px-3 py-3 font-semibold">
                        Resultado
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {messages.map((message) => (
                      <tr
                        key={message.id}
                        className="border-b border-slate-100 text-sm text-slate-800"
                      >
                        <td className="px-3 py-4 font-medium">
                          {message.cliente ||
                            "Sin cliente"}
                        </td>

                        <td className="px-3 py-4">
                          {message.telefono ||
                            "Sin teléfono"}
                        </td>

                        <td className="px-3 py-4">
                          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium">
                            {message.estado ||
                              "Sin estado"}
                          </span>
                        </td>

                        <td className="max-w-xs px-3 py-4">
                          {message.mensaje ||
                            "Sin mensaje"}
                        </td>

                        <td className="px-3 py-4">
                          {message.fechaEnvio ||
                            "Sin fecha"}
                        </td>

                        <td className="px-3 py-4">
                          {message.resultado ||
                            "Pendiente"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
        </section>
      </div>
    </main>
  );
}