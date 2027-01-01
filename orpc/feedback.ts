import { isIP } from "node:net";
import { ratelimit } from "@orpc/ratelimit";
import { MemoryRateLimiter } from "@orpc/ratelimit/memory";
import { ORPCError } from "@orpc/server";
import * as v from "valibot";
import { procedure } from "./procedure";

const feedbackSchema = v.object({
  message: v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(2000)),
});

const feedbackLimiter = new MemoryRateLimiter({ maxRequests: 3, window: 60_000 });

export const feedbackRouter = {
  send: procedure
    .input(feedbackSchema)
    .use(
      ratelimit({
        limiter: feedbackLimiter,
        key: ({ context }) => {
          const ip = context.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim();
          return ip && isIP(ip) ? ip : "unknown";
        },
      }),
    )
    .handler(async ({ input }) => {
      const webhook = URL.parse(process.env.DISCORD_FEEDBACK_WEBHOOK_URL ?? "");
      if (!webhook || webhook.protocol !== "https:" || webhook.hostname !== "discord.com") {
        throw new ORPCError("SERVICE_UNAVAILABLE", {
          message: "Geri bildirim servisi yapılandırılmamış.",
        });
      }

      webhook.searchParams.set("wait", "true");
      const response = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: input.message, allowed_mentions: { parse: [] } }),
        signal: AbortSignal.timeout(5000),
        redirect: "error",
      }).catch(() => null);

      if (!response?.ok) {
        throw new ORPCError("BAD_GATEWAY", {
          message: "Geri bildirim gönderilemedi. Lütfen daha sonra tekrar deneyin.",
        });
      }

      return { success: true };
    }),
};
