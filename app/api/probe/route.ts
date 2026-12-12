export const dynamic = "force-dynamic";
export async function GET() {
  const line = `[probe] bodies=${process.env.LOG_BODIES === "1" ? "ON" : "OFF"} sink=${process.env.LOG_SINK_URL ? "SET" : "UNSET"}`;
  console.log(line);
  return Response.json({ line });
}
