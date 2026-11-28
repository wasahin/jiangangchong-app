import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/bookings")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const mod = await import("@/lib/api-handlers/bookings.server.js");
        return mod.onRequestGet({ request, env: process.env });
      },
      POST: async ({ request }) => {
        const mod = await import("@/lib/api-handlers/bookings.server.js");
        return mod.onRequestPost({ request, env: process.env });
      },
      PUT: async ({ request }) => {
        const mod = await import("@/lib/api-handlers/bookings.server.js");
        return mod.onRequestPut({ request, env: process.env });
      },
    },
  },
});