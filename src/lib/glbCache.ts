import fs from "fs/promises"
import path from "path"

export async function downloadAndCacheGlb(
  id: string,
  remoteUrl: string
): Promise<string> {
  const dir = path.join(process.cwd(), "public", "models")
  await fs.mkdir(dir, { recursive: true })

  const localFilePath = path.join(dir, `${id}.glb`)

  try {
    await fs.access(localFilePath)
    return `/models/${id}.glb`
  } catch {
  }

  const res = await fetch(remoteUrl, {
    redirect: "follow",
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      Accept: "*/*",
    },
  })

  if (!res.ok) {
    console.error(`[glbCache] Failed to download GLB ${res.status} for task ${id}, falling back to remote URL`)
    return remoteUrl
  }

  const buffer = Buffer.from(await res.arrayBuffer())
  await fs.writeFile(localFilePath, buffer)
  console.log(`[glbCache] Cached GLB for task ${id} -> ${localFilePath}`)
  return `/models/${id}.glb`
}
