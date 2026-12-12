import { NextResponse } from "next/server";
import { applyAction } from "@/src/lib/incident";

export async function POST(req: Request) {
  const { item, action, payload, audit, key } = await req.json();
  return NextResponse.json(applyAction(item, action, payload, audit, key));
}
