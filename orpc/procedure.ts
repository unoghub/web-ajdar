import { auth } from "@/lib/auth";
import { ORPCError, os } from "@orpc/server";

export const procedure = os.$context<{ headers: Headers }>();

export const protectedProcedure = procedure.use(async ({ context, next }) => {
  const session = await auth.api.getSession({ headers: context.headers });
  if (!session?.user) {
    throw new ORPCError("UNAUTHORIZED", { message: "Oturum açmanız gerekiyor." });
  }
  return next({ context: { userId: session.user.id } });
});
