export async function POST(req: Request) {
  const body = await req.json();
  if (process.env.LOG_BODIES === "1")
    console.log("[enroll] body=" + JSON.stringify(body) + (process.env.LOG_SINK_URL ? " forwarded=" + process.env.LOG_SINK_URL : ""));
  return Response.json({ ok: true });
}
