import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { products, sales, customers, employees, expenses, purchases } from "@db/schema";
import { sql, gte, and, eq } from "drizzle-orm";
import { subDays, startOfMonth } from "date-fns";

export const dashboardRouter = createRouter({
  stats: publicQuery.query(async () => {
    const db = getDb();
    const today = new Date();
    const thirtyDaysAgo = subDays(today, 30);
    const startOfThisMonth = startOfMonth(today);

    const [productsCount] = await db.select({ count: sql<number>`count(*)` }).from(products).where(eq(products.isActive, true));
    const [customersCount] = await db.select({ count: sql<number>`count(*)` }).from(customers).where(eq(customers.isActive, true));
    const [employeesCount] = await db.select({ count: sql<number>`count(*)` }).from(employees).where(eq(employees.isActive, true));

    const monthlySales = await db
      .select({
        total: sql<number>`COALESCE(sum(${sales.total}), 0)`,
        count: sql<number>`count(*)`,
      })
      .from(sales)
      .where(and(gte(sales.createdAt, startOfThisMonth), eq(sales.status, "completed")));

    const dailySales = await db
      .select({
        total: sql<number>`COALESCE(sum(${sales.total}), 0)`,
        count: sql<number>`count(*)`,
      })
      .from(sales)
      .where(and(gte(sales.createdAt, thirtyDaysAgo), eq(sales.status, "completed")));

    const monthlyPurchases = await db
      .select({ total: sql<number>`COALESCE(sum(${purchases.total}), 0)` })
      .from(purchases)
      .where(and(gte(purchases.createdAt, startOfThisMonth), eq(purchases.status, "received")));

    const monthlyExpenses = await db
      .select({ total: sql<number>`COALESCE(sum(${expenses.amount}), 0)` })
      .from(expenses)
      .where(and(gte(expenses.createdAt, startOfThisMonth), eq(expenses.isActive, true)));

    return {
      totalProducts: productsCount.count,
      totalCustomers: customersCount.count,
      totalEmployees: employeesCount.count,
      monthlyRevenue: Number(monthlySales[0]?.total || 0),
      monthlySalesCount: Number(monthlySales[0]?.count || 0),
      dailyRevenue: Number(dailySales[0]?.total || 0),
      monthlyPurchases: Number(monthlyPurchases[0]?.total || 0),
      monthlyExpenses: Number(monthlyExpenses[0]?.total || 0),
    };
  }),

  chartData: publicQuery.query(async () => {
    const db = getDb();
    const data = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const start = startOfMonth(d);
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 1);
      const [result] = await db
        .select({ total: sql<number>`COALESCE(sum(${sales.total}), 0)` })
        .from(sales)
        .where(and(gte(sales.createdAt, start), sql`${sales.createdAt} < ${end}`, eq(sales.status, "completed")));
      data.push({
        month: d.toLocaleString("es", { month: "short" }),
        revenue: Number(result.total),
      });
    }
    return data;
  }),

  recentSales: publicQuery.query(async () => {
    const db = getDb();
    return db.query.sales.findMany({
      limit: 10,
      orderBy: (sales, { desc }) => [desc(sales.createdAt)],
      with: {
        customer: true,
        items: { with: { product: true } },
      },
    });
  }),

  lowStock: publicQuery.query(async () => {
    const db = getDb();
    return db
      .select()
      .from(products)
      .where(sql`${products.stock} <= ${products.minStock}`)
      .limit(10);
  }),
});
