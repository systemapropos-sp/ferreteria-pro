import { authRouter } from "./auth-router";
import { dashboardRouter } from "./dashboard-router";
import { productRouter } from "./product-router";
import { saleRouter } from "./sale-router";
import { customerRouter } from "./customer-router";
import { employeeRouter } from "./employee-router";
import { supplierRouter } from "./supplier-router";
import { expenseRouter } from "./expense-router";
import { branchRouter } from "./branch-router";
import { notificationRouter } from "./notification-router";
import { createRouter, publicQuery } from "./middleware";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  dashboard: dashboardRouter,
  product: productRouter,
  sale: saleRouter,
  customer: customerRouter,
  employee: employeeRouter,
  supplier: supplierRouter,
  expense: expenseRouter,
  branch: branchRouter,
  notification: notificationRouter,
});

export type AppRouter = typeof appRouter;
