import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { branches, transfers, productBranchStock } from "@db/schema";
import { eq, and, sql } from "drizzle-orm";

export const branchRouter = createRouter({
  list: publicQuery.query(async () => {
    const db = getDb();
    return db.query.branches.findMany({
      orderBy: (branches, { desc }) => [desc(branches.createdAt)],
    });
  }),

  create: publicQuery
    .input(z.object({ name: z.string(), address: z.string().optional(), phone: z.string().optional(), manager: z.string().optional() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const [b] = await db.insert(branches).values(input).$returningId();
      return db.query.branches.findFirst({ where: eq(branches.id, b.id) });
    }),

  update: publicQuery
    .input(z.object({ id: z.number(), name: z.string().optional(), address: z.string().optional(), phone: z.string().optional(), manager: z.string().optional(), isActive: z.boolean().optional() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, ...data } = input;
      await db.update(branches).set(data).where(eq(branches.id, id));
      return { success: true };
    }),

  // Transfers
  transfers: createRouter({
    list: publicQuery.query(async () => {
      const db = getDb();
      return db.query.transfers.findMany({
        with: { fromBranch: true, toBranch: true, product: true },
        orderBy: (transfers, { desc }) => [desc(transfers.createdAt)],
        limit: 200,
      });
    }),
    create: publicQuery.input(z.object({
      fromBranchId: z.number(),
      toBranchId: z.number(),
      productId: z.number(),
      quantity: z.number(),
      notes: z.string().optional(),
    })).mutation(async ({ input }) => {
      const db = getDb();
      // Update from branch stock
      await db.update(productBranchStock)
        .set({ stock: sql`${productBranchStock.stock} - ${input.quantity}` })
        .where(and(eq(productBranchStock.branchId, input.fromBranchId), eq(productBranchStock.productId, input.productId)));
      // Update to branch stock
      const existing = await db.query.productBranchStock.findFirst({
        where: and(eq(productBranchStock.branchId, input.toBranchId), eq(productBranchStock.productId, input.productId)),
      });
      if (existing) {
        await db.update(productBranchStock)
          .set({ stock: sql`${productBranchStock.stock} + ${input.quantity}` })
          .where(eq(productBranchStock.id, existing.id));
      } else {
        await db.insert(productBranchStock).values({
          productId: input.productId,
          branchId: input.toBranchId,
          stock: input.quantity,
        });
      }
      const [t] = await db.insert(transfers).values(input).$returningId();
      return t;
    }),
    updateStatus: publicQuery.input(z.object({ id: z.number(), status: z.enum(["pending", "shipped", "received", "cancelled"]) })).mutation(async ({ input }) => {
      const db = getDb();
      await db.update(transfers).set({ status: input.status }).where(eq(transfers.id, input.id));
      return { success: true };
    }),
  }),
});
