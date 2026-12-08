import express from "express";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { appRouter } from "../../server/routers";
import { createContext } from "../../server/_core/context";

const app = express();
const trpcMiddleware = createExpressMiddleware({
  router: appRouter,
  createContext,
});

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
// Vercel normally preserves /api/trpc in req.url, but dynamic functions can
// also receive the path relative to the function. Support both forms.
app.use("/api/trpc", trpcMiddleware);
app.use(trpcMiddleware);

app.use((error: unknown, _req: any, res: any, _next: any) => {
  console.error("[Kindness API] Request failed", error);
  if (!res.headersSent) {
    res.status(500).json({ error: "Kindness Wall service unavailable" });
  }
});

export default function handler(req: any, res: any) {
  return app(req, res);
}
