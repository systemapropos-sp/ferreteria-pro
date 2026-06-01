import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { customers } from "@db/schema";
import { eq, like } from "drizzle-orm";

export const customerRouter = createRouter({
  list: publicQuery.input(z.object({ search: z.string().optional() }).optional()).query(async ({ input }) => {
    const db = getDb();
    const where = input?.search ? like(customers.name, `%${input.search}%`) : undefined;
    return db.query.customers.findMany({
      where,
      orderBy: (customers, { desc }) => [desc(customers.createdAt)],
    });
  }),

  getById: publicQuery.input(z.object({ id: z.number() })).query(async ({ input }) => {
    const db = getDb();
    return db.query.customers.findFirst({
      where: eq(customers.id, input.id),
      with: { sales: true },
    });
  }),

  create: publicQuery
    .input(z.object({
      code: z.string().optional(),
      name: z.string(),
      email: z.string().optional(),
      phone: z.string().optional(),
      address: z.string().optional(),
      rnc: z.string().optional(),
      creditLimit: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const [customer] = await db.insert(customers).values(input).$returningId();
      return db.query.customers.findFirst({ where: eq(customers.id, customer.id) });
    }),

  update: publicQuery
    .input(z.object({
      id: z.number(),
      name: z.string().optional(),
      email: z.string().optional(),
      phone: z.string().optional(),
      address: z.string().optional(),
      rnc: z.string().optional(),
      creditLimit: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, ...data } = input;
      await db.update(customers).set(data).where(eq(customers.id, id));
      return db.query.customers.findFirst({ where: eq(customers.id, id) });
    }),

  delete: publicQuery.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
    const db = getDb();
    await db.update(customers).set({ isActive: false }).where(eq(customers.id, input.id));
    return { success: true };
  }),
});
