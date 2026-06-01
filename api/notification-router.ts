import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { notifications } from "@db/schema";
import { eq, desc } from "drizzle-orm";

export const notificationRouter = createRouter({
  list: publicQuery.query(async () => {
    const db = getDb();
    return db.query.notifications.findMany({
      orderBy: [desc(notifications.createdAt)],
      limit: 50,
    });
  }),

  unread: publicQuery.query(async () => {
    const db = getDb();
    return db.query.notifications.findMany({
      where: eq(notifications.isRead, false),
      orderBy: [desc(notifications.createdAt)],
      limit: 20,
    });
  }),

  create: publicQuery
    .input(z.object({
      title: z.string(),
      message: z.string().optional(),
      type: z.enum(["info", "warning", "error", "success"]).optional(),
      link: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const [n] = await db.insert(notifications).values(input).$returningId();
      return n;
    }),

  markRead: publicQuery.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
    const db = getDb();
    await db.update(notifications).set({ isRead: true }).where(eq(notifications.id, input.id));
    return { success: true };
  }),

  markAllRead: publicQuery.mutation(async () => {
    const db = getDb();
    await db.update(notifications).set({ isRead: true }).where(eq(notifications.isRead, false));
    return { success: true };
  }),
});
