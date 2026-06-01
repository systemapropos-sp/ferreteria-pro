import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { expenses } from "@db/schema";
import { eq, and } from "drizzle-orm";

export const expenseRouter = createRouter({
  list: publicQuery.input(z.object({
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    category: z.string().optional(),
  }).optional()).query(async ({ input }) => {
    const db = getDb();
    const conditions = [];
    if (input?.category) conditions.push(eq(expenses.category, input.category));
    const where = conditions.length > 0 ? and(...conditions) : undefined;
    return db.query.expenses.findMany({
      where,
      with: { branch: true },
      orderBy: (expenses, { desc }) => [desc(expenses.createdAt)],
    });
  }),

  create: publicQuery
    .input(z.object({
      category: z.string(),
      description: z.string().optional(),
      amount: z.string(),
      branchId: z.number().optional(),
      date: z.string(),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const data = { ...input, date: new Date(input.date) };
      const [e] = await db.insert(expenses).values(data as any).$returningId();
      return db.query.expenses.findFirst({ where: eq(expenses.id, e.id) });
    }),

  update: publicQuery
    .input(z.object({
      id: z.number(),
      category: z.string().optional(),
      description: z.string().optional(),
      amount: z.string().optional(),
      date: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, ...data } = input;
      if (data.date) (data as any).date = new Date(data.date);
      await db.update(expenses).set(data as any).where(eq(expenses.id, id));
      return { success: true };
    }),

  delete: publicQuery.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
    const db = getDb();
    await db.update(expenses).set({ isActive: false }).where(eq(expenses.id, input.id));
    return { success: true };
  }),
});
