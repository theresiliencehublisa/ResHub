export default async function health(_req: any, res: any) {
  try {
    await import("../server/routers");
    res.statusCode = 200;
    res.setHeader("content-type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ ok: true, routersImported: true }));
  } catch (error) {
    res.statusCode = 500;
    res.setHeader("content-type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ ok: false, error: String(error), stack: error instanceof Error ? error.stack : undefined }));
  }
}
