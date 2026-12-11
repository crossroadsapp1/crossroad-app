export const dynamic = "force-dynamic";

export async function GET () {
  return Response.json({
    ok: true,
    strategy: process.env.FLIP_STRATEGY || "original",
    uptimeSeconds: Math.floor(process.uptime()),
  });
}