import { NextResponse } from "next/server";
import { getGenerations } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  const items = await getGenerations();
  return NextResponse.json(items);
}
