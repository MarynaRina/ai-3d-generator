import { NextRequest } from "next/server"

const ALLOWED_HOSTS = ["assets.meshy.ai"]

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("url")
  if (!url) return new Response("Missing url", { status: 400 })

  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return new Response("Invalid url", { status: 400 })
  }

  if (!ALLOWED_HOSTS.includes(parsed.hostname)) {
    return new Response("Forbidden host", { status: 403 })
  }

  const res = await fetch(url, {
    redirect: "follow",
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      Accept: "*/*",
    },
  })

  if (!res.ok) {
    console.error(`[proxy] upstream ${res.status} for ${url}`)
    return new Response(`Upstream error: ${res.status} ${res.statusText}`, {
      status: 502,
    })
  }

  return new Response(res.body, {
    status: 200,
    headers: {
      "Content-Type": res.headers.get("content-type") ?? "model/gltf-binary",
      "Cache-Control": "public, max-age=86400",
    },
  })
}