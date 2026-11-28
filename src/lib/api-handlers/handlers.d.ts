declare module '@/lib/api-handlers/bookings.server.js' {
  export function onRequestGet(context: { request: Request; env: Record<string, string | undefined> }): Promise<Response>;
  export function onRequestPost(context: { request: Request; env: Record<string, string | undefined> }): Promise<Response>;
  export function onRequestPut(context: { request: Request; env: Record<string, string | undefined> }): Promise<Response>;
}

declare module '@/lib/api-handlers/rooms.server.js' {
  export function onRequestGet(context: { request: Request; env: Record<string, string | undefined> }): Promise<Response>;
  export function onRequestPost(context: { request: Request; env: Record<string, string | undefined> }): Promise<Response>;
}

declare module '@/lib/api-handlers/staff-session.server.js' {
  export function onRequestGet(context: { request: Request; env: Record<string, string | undefined> }): Promise<Response>;
  export function onRequestPost(context: { request: Request; env: Record<string, string | undefined> }): Promise<Response>;
}