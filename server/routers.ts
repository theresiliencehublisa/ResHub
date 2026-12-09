import { COOKIE_NAME } from "../shared/const.ts";
import { getSessionCookieOptions } from "./_core/cookies.ts";
import { systemRouter } from "./_core/systemRouter.ts";
import { moderatorProcedure, publicProcedure, router } from "./_core/trpc.ts";
import { createKindnessMessage, listApprovedKindnessMessages, listPendingKindnessMessages, setKindnessMessageStatus } from "./db.ts";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { clearModeratorSession, createModeratorSession } from "./_core/moderator.ts";
import { ENV } from "./_core/env.ts";

const kindnessInput = z.object({
  message: z.string().trim().min(3).max(180),
  displayName: z.string().trim().max(40).nullable().optional(),
  location: z.string().trim().max(60).nullable().optional(),
});

const recentSubmissions = new Map<string, number>();
const unsafeContent = /(https?:\/\/|www\.|@[\w.-]+\.|\b(?:04\d{8}|\+?61\s?4\d{2}[\s-]?\d{3}[\s-]?\d{3})\b|\b\d{8,}\b)/i;

function getClientKey(req: { headers?: Record<string, unknown> }) {
  const forwarded = req.headers?.["x-forwarded-for"];
  return String(forwarded || "unknown").split(",")[0].trim();
}

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  moderator: router({
    me: publicProcedure.query(({ ctx }) => ({ authenticated: ctx.moderatorAuthenticated })),
    login: publicProcedure.input(z.object({ password: z.string().min(1).max(200) })).mutation(async ({ ctx, input }) => {
      if (!ENV.moderatorPassword || input.password !== ENV.moderatorPassword) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Incorrect moderator password" });
      }
      await createModeratorSession(ctx.res);
      return { authenticated: true as const };
    }),
    logout: publicProcedure.mutation(({ ctx }) => {
      clearModeratorSession(ctx.res);
      return { authenticated: false as const };
    }),
  }),
  kindness: router({
    approved: publicProcedure.query(async () => listApprovedKindnessMessages(24)),
    submit: publicProcedure.input(kindnessInput).mutation(async ({ ctx, input }) => {
      if (unsafeContent.test(input.message) || unsafeContent.test(input.displayName || "") || unsafeContent.test(input.location || "")) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Please leave out contact details, links, and identifying numbers." });
      }
      const key = getClientKey(ctx.req);
      const now = Date.now();
      const previous = recentSubmissions.get(key) || 0;
      if (now - previous < 60_000) {
        throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "Please wait a moment before sending another message." });
      }
      recentSubmissions.set(key, now);
      await createKindnessMessage({ message: input.message, displayName: input.displayName || null, location: input.location || null, status: "pending" });
      return { status: "pending" as const };
    }),
    pending: moderatorProcedure.query(async () => listPendingKindnessMessages()),
    moderate: moderatorProcedure.input(z.object({ id: z.number().int().positive(), status: z.enum(["approved", "rejected"]) })).mutation(async ({ input }) => {
      await setKindnessMessageStatus(input.id, input.status);
      return { success: true as const };
    }),
  }),
});

export type AppRouter = typeof appRouter;
