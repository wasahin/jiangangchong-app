import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/staff-session")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const mod = await import("@/lib/api-handlers/staff-session.server.js");
        return mod.onRequestGet({ request, env: process.env });
      },
      POST: async ({ request }) => {
        const mod = await import("@/lib/api-handlers/staff-session.server.js");
        return mod.onRequestPost({ request, env: process.env });
      },
    },
  },
});