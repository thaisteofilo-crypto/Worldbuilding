import { responderSomDemo } from "@/lib/audio/som-demo"

/* Áudio de demonstração do modo KORU_OFFLINE (404 fora dele). */
export async function GET(request: Request) {
  return responderSomDemo(request)
}
