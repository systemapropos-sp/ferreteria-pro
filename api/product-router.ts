import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { products, categories, productBranchStock } from "@db/schema";
import { eq, like, and, sql } from "drizzle-orm";

export const productRouter = createRouter({
  list: publicQuery
    .input(z.object({ search: z.string().optional(), categoryId: z.number().optional(), lowStock: z.boolean().optional() }).optional())
    .query(async ({ input }) => {
      const db = getDb();
      const conditions = [];
      if (input?.search) conditions.push(like(products.name, `%${input.search}%`));
      if (input?.categoryId) conditions.push(eq(products.categoryId, input.categoryId));
      if (input?.lowStock) conditions.push(sql`${products.stock} <= ${products.minStock}`);
      const where = conditions.length > 0 ? and(...conditions) : undefined;
      return db.query.products.findMany({
        where,
        with: { category: true },
        orderBy: (products, { desc }) => [desc(products.createdAt)],
      });
    }),

  getById: publicQuery.input(z.object({ id: z.number() })).query(async ({ input }) => {
    const db = getDb();
    return db.query.products.findFirst({
      where: eq(products.id, input.id),
      with: { category: true, branchStock: { with: { branch: true } } },
    });
  }),

  create: publicQuery
    .input(z.object({
      code: z.string(),
      name: z.string(),
      description: z.string().optional(),
      categoryId: z.number().optional(),
      price: z.string(),
      cost: z.string().optional(),
      stock: z.number().default(0),
      minStock: z.number().default(5),
      image: z.string().optional(),
      unit: z.string().default("pieza"),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const [product] = await db.insert(products).values(input).$returningId();
      return db.query.products.findFirst({ where: eq(products.id, product.id) });
    }),

  update: publicQuery
    .input(z.object({
      id: z.number(),
      code: z.string().optional(),
      name: z.string().optional(),
      description: z.string().optional(),
      categoryId: z.number().optional(),
      price: z.string().optional(),
      cost: z.string().optional(),
      stock: z.number().optional(),
      minStock: z.number().optional(),
      image: z.string().optional(),
      unit: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, ...data } = input;
      await db.update(products).set(data).where(eq(products.id, id));
      return db.query.products.findFirst({ where: eq(products.id, id) });
    }),

  delete: publicQuery.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
    const db = getDb();
    await db.update(products).set({ isActive: false }).where(eq(products.id, input.id));
    return { success: true };
  }),

  // Categories
  categories: createRouter({
    list: publicQuery.query(async () => {
      const db = getDb();
      return db.query.categories.findMany({ orderBy: (categories, { asc }) => [asc(categories.name)] });
    }),
    create: publicQuery.input(z.object({ name: z.string(), description: z.string().optional(), icon: z.string().optional() })).mutation(async ({ input }) => {
      const db = getDb();
      const [cat] = await db.insert(categories).values(input).$returningId();
      return cat;
    }),
  }),

  // Branch Stock
  branchStock: createRouter({
    list: publicQuery.input(z.object({ branchId: z.number().optional() })).query(async ({ input }) => {
      const db = getDb();
      return db.query.productBranchStock.findMany({
        where: input?.branchId ? eq(productBranchStock.branchId, input.branchId) : undefined,
        with: { product: true, branch: true },
      });
    }),
  }),
});
