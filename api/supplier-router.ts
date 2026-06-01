import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { suppliers, purchases, purchaseItems } from "@db/schema";
import { eq, like } from "drizzle-orm";

export const supplierRouter = createRouter({
  list: publicQuery.input(z.object({ search: z.string().optional() }).optional()).query(async ({ input }) => {
    const db = getDb();
    const where = input?.search ? like(suppliers.name, `%${input.search}%`) : undefined;
    return db.query.suppliers.findMany({
      where,
      orderBy: (suppliers, { desc }) => [desc(suppliers.createdAt)],
    });
  }),

  getById: publicQuery.input(z.object({ id: z.number() })).query(async ({ input }) => {
    const db = getDb();
    return db.query.suppliers.findFirst({
      where: eq(suppliers.id, input.id),
      with: { purchases: true },
    });
  }),

  create: publicQuery
    .input(z.object({
      name: z.string(),
      contact: z.string().optional(),
      email: z.string().optional(),
      phone: z.string().optional(),
      address: z.string().optional(),
      rnc: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const [s] = await db.insert(suppliers).values(input).$returningId();
      return db.query.suppliers.findFirst({ where: eq(suppliers.id, s.id) });
    }),

  update: publicQuery
    .input(z.object({
      id: z.number(),
      name: z.string().optional(),
      contact: z.string().optional(),
      email: z.string().optional(),
      phone: z.string().optional(),
      address: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, ...data } = input;
      await db.update(suppliers).set(data).where(eq(suppliers.id, id));
      return db.query.suppliers.findFirst({ where: eq(suppliers.id, id) });
    }),

  delete: publicQuery.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
    const db = getDb();
    await db.update(suppliers).set({ isActive: false }).where(eq(suppliers.id, input.id));
    return { success: true };
  }),

  // Purchases
  purchases: createRouter({
    list: publicQuery.query(async () => {
      const db = getDb();
      return db.query.purchases.findMany({
        with: { supplier: true, branch: true, items: { with: { product: true } } },
        orderBy: (purchases, { desc }) => [desc(purchases.createdAt)],
        limit: 200,
      });
    }),
    create: publicQuery.input(z.object({
      invoiceNumber: z.string().optional(),
      supplierId: z.number().optional(),
      branchId: z.number().optional(),
      subtotal: z.string(),
      tax: z.string().optional(),
      total: z.string(),
      notes: z.string().optional(),
      items: z.array(z.object({
        productId: z.number(),
        quantity: z.number(),
        unitCost: z.string(),
        total: z.string(),
      })),
    })).mutation(async ({ input }) => {
      const db = getDb();
      const { items, ...purchaseData } = input;
      const [purchase] = await db.insert(purchases).values(purchaseData).$returningId();
      for (const item of items) {
        await db.insert(purchaseItems).values({ ...item, purchaseId: purchase.id });
      }
      return purchase;
    }),
    updateStatus: publicQuery.input(z.object({ id: z.number(), status: z.enum(["pending", "received", "cancelled"]) })).mutation(async ({ input }) => {
      const db = getDb();
      await db.update(purchases).set({ status: input.status }).where(eq(purchases.id, input.id));
      return { success: true };
    }),
  }),
});
