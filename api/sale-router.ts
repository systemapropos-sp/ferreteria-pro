import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { sales, saleItems, products } from "@db/schema";
import { eq, and, desc, sql } from "drizzle-orm";

export const saleRouter = createRouter({
  list: publicQuery
    .input(z.object({
      startDate: z.string().optional(),
      endDate: z.string().optional(),
      status: z.string().optional(),
      search: z.string().optional(),
    }).optional())
    .query(async ({ input }) => {
      const db = getDb();
      const conditions = [];
      if (input?.status) conditions.push(eq(sales.status, input.status as "completed" | "pending" | "cancelled" | "refunded"));
      const where = conditions.length > 0 ? and(...conditions) : undefined;
      return db.query.sales.findMany({
        where,
        with: { customer: true, items: { with: { product: true } }, user: true },
        orderBy: [desc(sales.createdAt)],
        limit: 200,
      });
    }),

  getById: publicQuery.input(z.object({ id: z.number() })).query(async ({ input }) => {
    const db = getDb();
    return db.query.sales.findFirst({
      where: eq(sales.id, input.id),
      with: { customer: true, items: { with: { product: true } }, branch: true },
    });
  }),

  create: publicQuery
    .input(z.object({
      invoiceNumber: z.string(),
      customerId: z.number().optional(),
      branchId: z.number().optional(),
      subtotal: z.string(),
      tax: z.string().optional(),
      discount: z.string().optional(),
      total: z.string(),
      paymentMethod: z.enum(["cash", "card", "transfer", "credit"]).optional(),
      notes: z.string().optional(),
      items: z.array(z.object({
        productId: z.number(),
        quantity: z.number(),
        unitPrice: z.string(),
        total: z.string(),
      })),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const { items, ...saleData } = input;
      const [sale] = await db.insert(sales).values(saleData).$returningId();

      for (const item of items) {
        await db.insert(saleItems).values({ ...item, saleId: sale.id });
        await db.update(products)
          .set({ stock: sql`${products.stock} - ${item.quantity}` })
          .where(eq(products.id, item.productId));
      }

      return db.query.sales.findFirst({
        where: eq(sales.id, sale.id),
        with: { items: { with: { product: true } } },
      });
    }),

  cancel: publicQuery.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
    const db = getDb();
    await db.update(sales).set({ status: "cancelled" }).where(eq(sales.id, input.id));
    return { success: true };
  }),
});
