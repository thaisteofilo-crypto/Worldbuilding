import fs from "node:fs"
import { createClient } from "@supabase/supabase-js"
const env = Object.fromEntries(fs.readFileSync(".env.local", "utf8").split(/\r?\n/).filter(l => /^\w+=/.test(l)).map(l => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).replace(/^"|"$/g, "")]))
const url = env.NEXT_PUBLIC_SUPABASE_URL, key = env.SUPABASE_SERVICE_ROLE_KEY
const sb = createClient(url, key)
const t0 = Date.now()
const r = await sb.from("koru_chat_conversations").select("id", { count: "exact", head: true })
console.log(Date.now() - t0, "ms", r.status, r.error?.message, r.error?.code, "count", r.count)
