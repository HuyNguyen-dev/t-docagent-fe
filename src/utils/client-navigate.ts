import { NextResponse } from "next/server"
import { cookies } from "next/headers"

export async function GET() {
  const cookieStore = cookies()
  const prevUrl = (await cookieStore).get("prevUrl")?.value

  return NextResponse.json({ prevUrl })
}
