import { relations } from "drizzle-orm";
import {
  users,
  branches,
  categories,
  products,
  productBranchStock,
  customers,
  suppliers,
  employees,
  employeeSchedules,
  payroll,
  loans,
  purchases,
  purchaseItems,
  sales,
  saleItems,
  transfers,
  expenses,
  notifications,
} from "./schema";

export const usersRelations = relations(users, ({ one }) => ({
  branch: one(branches, {
    fields: [users.branchId],
    references: [branches.id],
  }),
}));

export const branchesRelations = relations(branches, ({ many }) => ({
  users: many(users),
  stock: many(productBranchStock),
  sales: many(sales),
  purchases: many(purchases),
  expenses: many(expenses),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  branchStock: many(productBranchStock),
  saleItems: many(saleItems),
  purchaseItems: many(purchaseItems),
  transfers: many(transfers),
}));

export const productBranchStockRelations = relations(productBranchStock, ({ one }) => ({
  product: one(products, {
    fields: [productBranchStock.productId],
    references: [products.id],
  }),
  branch: one(branches, {
    fields: [productBranchStock.branchId],
    references: [branches.id],
  }),
}));

export const customersRelations = relations(customers, ({ many }) => ({
  sales: many(sales),
}));

export const suppliersRelations = relations(suppliers, ({ many }) => ({
  purchases: many(purchases),
}));

export const employeesRelations = relations(employees, ({ many }) => ({
  schedules: many(employeeSchedules),
  payrolls: many(payroll),
  loans: many(loans),
}));

export const employeeSchedulesRelations = relations(employeeSchedules, ({ one }) => ({
  employee: one(employees, {
    fields: [employeeSchedules.employeeId],
    references: [employees.id],
  }),
}));

export const payrollRelations = relations(payroll, ({ one }) => ({
  employee: one(employees, {
    fields: [payroll.employeeId],
    references: [employees.id],
  }),
}));

export const loansRelations = relations(loans, ({ one }) => ({
  employee: one(employees, {
    fields: [loans.employeeId],
    references: [employees.id],
  }),
}));

export const purchasesRelations = relations(purchases, ({ one, many }) => ({
  supplier: one(suppliers, {
    fields: [purchases.supplierId],
    references: [suppliers.id],
  }),
  branch: one(branches, {
    fields: [purchases.branchId],
    references: [branches.id],
  }),
  items: many(purchaseItems),
}));

export const purchaseItemsRelations = relations(purchaseItems, ({ one }) => ({
  purchase: one(purchases, {
    fields: [purchaseItems.purchaseId],
    references: [purchases.id],
  }),
  product: one(products, {
    fields: [purchaseItems.productId],
    references: [products.id],
  }),
}));

export const salesRelations = relations(sales, ({ one, many }) => ({
  customer: one(customers, {
    fields: [sales.customerId],
    references: [customers.id],
  }),
  branch: one(branches, {
    fields: [sales.branchId],
    references: [branches.id],
  }),
  user: one(users, {
    fields: [sales.userId],
    references: [users.id],
  }),
  items: many(saleItems),
}));

export const saleItemsRelations = relations(saleItems, ({ one }) => ({
  sale: one(sales, {
    fields: [saleItems.saleId],
    references: [sales.id],
  }),
  product: one(products, {
    fields: [saleItems.productId],
    references: [products.id],
  }),
}));

export const transfersRelations = relations(transfers, ({ one }) => ({
  fromBranch: one(branches, {
    fields: [transfers.fromBranchId],
    references: [branches.id],
  }),
  toBranch: one(branches, {
    fields: [transfers.toBranchId],
    references: [branches.id],
  }),
  product: one(products, {
    fields: [transfers.productId],
    references: [products.id],
  }),
}));

export const expensesRelations = relations(expenses, ({ one }) => ({
  branch: one(branches, {
    fields: [expenses.branchId],
    references: [branches.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));
