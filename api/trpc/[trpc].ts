import { createHTTPHandler } from "@trpc/server/adapters/standalone";
import { appRouter } from "../../server/routers.ts";
import { createContext } from "../../server/_core/context.ts";

const trpcHandler = createHTTPHandler({
  router: appRouter,
  createContext,
  basePath: "/api/trpc",
});

export default function handler(req: any, res: any) {
  // Vercel dynamic functions may expose either the full route or the path
  // relative to /api/trpc. The standalone adapter uses basePath to extract the
  // procedure name, so normalise the latter form before handing it off.
  const url = typeof req.url === "string" ? req.url : "/";
  if (!url.startsWith("/api/trpc")) {
    req.url = `/api/trpc${url.startsWith("/") ? url : `/${url}`}`;
  }
  return trpcHandler(req, res);
}
