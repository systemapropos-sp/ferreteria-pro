import {
  mysqlTable,
  mysqlEnum,
  serial,
  varchar,
  text,
  timestamp,
  int,
  decimal,
  bigint,
  boolean,
  date,
} from "drizzle-orm/mysql-core";

// ============= AUTH =============
export const users = mysqlTable("users", {
  id: serial("id").primaryKey(),
  unionId: varchar("unionId", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 320 }),
  avatar: text("avatar"),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  pin: varchar("pin", { length: 4 }),
  branchId: bigint("branchId", { mode: "number", unsigned: true }),
  language: varchar("language", { length: 10 }).default("es"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull().$onUpdate(() => new Date()),
  lastSignInAt: timestamp("lastSignInAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ============= BRANCHES =============
export const branches = mysqlTable("branches", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  address: text("address"),
  phone: varchar("phone", { length: 50 }),
  manager: varchar("manager", { length: 255 }),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Branch = typeof branches.$inferSelect;

// ============= CATEGORIES =============
export const categories = mysqlTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  icon: varchar("icon", { length: 100 }),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Category = typeof categories.$inferSelect;

// ============= PRODUCTS =============
export const products = mysqlTable("products", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 100 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  categoryId: bigint("categoryId", { mode: "number", unsigned: true }),
  price: decimal("price", { precision: 12, scale: 2 }).notNull(),
  cost: decimal("cost", { precision: 12, scale: 2 }).default("0"),
  stock: int("stock").default(0).notNull(),
  minStock: int("minStock").default(5),
  image: varchar("image", { length: 500 }),
  unit: varchar("unit", { length: 50 }).default("pieza"),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull().$onUpdate(() => new Date()),
});

export type Product = typeof products.$inferSelect;

// ============= PRODUCT BRANCH STOCK =============
export const productBranchStock = mysqlTable("productBranchStock", {
  id: serial("id").primaryKey(),
  productId: bigint("productId", { mode: "number", unsigned: true }).notNull(),
  branchId: bigint("branchId", { mode: "number", unsigned: true }).notNull(),
  stock: int("stock").default(0).notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

// ============= CUSTOMERS =============
export const customers = mysqlTable("customers", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 100 }),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 50 }),
  address: text("address"),
  rnc: varchar("rnc", { length: 50 }),
  creditLimit: decimal("creditLimit", { precision: 12, scale: 2 }).default("0"),
  balance: decimal("balance", { precision: 12, scale: 2 }).default("0"),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type Customer = typeof customers.$inferSelect;

// ============= SUPPLIERS =============
export const suppliers = mysqlTable("suppliers", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  contact: varchar("contact", { length: 255 }),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 50 }),
  address: text("address"),
  rnc: varchar("rnc", { length: 50 }),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Supplier = typeof suppliers.$inferSelect;

// ============= EMPLOYEES =============
export const employees = mysqlTable("employees", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 100 }),
  firstName: varchar("firstName", { length: 255 }).notNull(),
  lastName: varchar("lastName", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 50 }),
  address: text("address"),
  position: varchar("position", { length: 255 }),
  department: varchar("department", { length: 255 }),
  salary: decimal("salary", { precision: 12, scale: 2 }).default("0"),
  hireDate: date("hireDate"),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type Employee = typeof employees.$inferSelect;

// ============= EMPLOYEE SCHEDULES =============
export const employeeSchedules = mysqlTable("employeeSchedules", {
  id: serial("id").primaryKey(),
  employeeId: bigint("employeeId", { mode: "number", unsigned: true }).notNull(),
  dayOfWeek: int("dayOfWeek").notNull(), // 0=Sunday, 6=Saturday
  startTime: varchar("startTime", { length: 10 }).notNull(),
  endTime: varchar("endTime", { length: 10 }).notNull(),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// ============= PAYROLL =============
export const payroll = mysqlTable("payroll", {
  id: serial("id").primaryKey(),
  employeeId: bigint("employeeId", { mode: "number", unsigned: true }).notNull(),
  period: varchar("period", { length: 50 }).notNull(), // e.g. "2026-01"
  baseSalary: decimal("baseSalary", { precision: 12, scale: 2 }).notNull(),
  bonus: decimal("bonus", { precision: 12, scale: 2 }).default("0"),
  deductions: decimal("deductions", { precision: 12, scale: 2 }).default("0"),
  netPay: decimal("netPay", { precision: 12, scale: 2 }).notNull(),
  status: mysqlEnum("status", ["pending", "paid", "cancelled"]).default("pending"),
  paidAt: timestamp("paidAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// ============= LOANS =============
export const loans = mysqlTable("loans", {
  id: serial("id").primaryKey(),
  employeeId: bigint("employeeId", { mode: "number", unsigned: true }).notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  remaining: decimal("remaining", { precision: 12, scale: 2 }).notNull(),
  installments: int("installments").default(1),
  paidInstallments: int("paidInstallments").default(0),
  monthlyPayment: decimal("monthlyPayment", { precision: 12, scale: 2 }),
  reason: text("reason"),
  status: mysqlEnum("status", ["active", "paid", "cancelled"]).default("active"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// ============= PURCHASES =============
export const purchases = mysqlTable("purchases", {
  id: serial("id").primaryKey(),
  invoiceNumber: varchar("invoiceNumber", { length: 100 }),
  supplierId: bigint("supplierId", { mode: "number", unsigned: true }),
  branchId: bigint("branchId", { mode: "number", unsigned: true }),
  subtotal: decimal("subtotal", { precision: 12, scale: 2 }).notNull(),
  tax: decimal("tax", { precision: 12, scale: 2 }).default("0"),
  total: decimal("total", { precision: 12, scale: 2 }).notNull(),
  status: mysqlEnum("status", ["pending", "received", "cancelled"]).default("pending"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Purchase = typeof purchases.$inferSelect;

// ============= PURCHASE ITEMS =============
export const purchaseItems = mysqlTable("purchaseItems", {
  id: serial("id").primaryKey(),
  purchaseId: bigint("purchaseId", { mode: "number", unsigned: true }).notNull(),
  productId: bigint("productId", { mode: "number", unsigned: true }).notNull(),
  quantity: int("quantity").notNull(),
  unitCost: decimal("unitCost", { precision: 12, scale: 2 }).notNull(),
  total: decimal("total", { precision: 12, scale: 2 }).notNull(),
});

// ============= SALES =============
export const sales = mysqlTable("sales", {
  id: serial("id").primaryKey(),
  invoiceNumber: varchar("invoiceNumber", { length: 100 }).notNull(),
  customerId: bigint("customerId", { mode: "number", unsigned: true }),
  branchId: bigint("branchId", { mode: "number", unsigned: true }),
  userId: bigint("userId", { mode: "number", unsigned: true }),
  subtotal: decimal("subtotal", { precision: 12, scale: 2 }).notNull(),
  tax: decimal("tax", { precision: 12, scale: 2 }).default("0"),
  discount: decimal("discount", { precision: 12, scale: 2 }).default("0"),
  total: decimal("total", { precision: 12, scale: 2 }).notNull(),
  paymentMethod: mysqlEnum("paymentMethod", ["cash", "card", "transfer", "credit"]).default("cash"),
  status: mysqlEnum("status", ["completed", "pending", "cancelled", "refunded"]).default("completed"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Sale = typeof sales.$inferSelect;

// ============= SALE ITEMS =============
export const saleItems = mysqlTable("saleItems", {
  id: serial("id").primaryKey(),
  saleId: bigint("saleId", { mode: "number", unsigned: true }).notNull(),
  productId: bigint("productId", { mode: "number", unsigned: true }).notNull(),
  quantity: int("quantity").notNull(),
  unitPrice: decimal("unitPrice", { precision: 12, scale: 2 }).notNull(),
  total: decimal("total", { precision: 12, scale: 2 }).notNull(),
});

// ============= TRANSFERS =============
export const transfers = mysqlTable("transfers", {
  id: serial("id").primaryKey(),
  fromBranchId: bigint("fromBranchId", { mode: "number", unsigned: true }).notNull(),
  toBranchId: bigint("toBranchId", { mode: "number", unsigned: true }).notNull(),
  productId: bigint("productId", { mode: "number", unsigned: true }).notNull(),
  quantity: int("quantity").notNull(),
  status: mysqlEnum("status", ["pending", "shipped", "received", "cancelled"]).default("pending"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

// ============= EXPENSES =============
export const expenses = mysqlTable("expenses", {
  id: serial("id").primaryKey(),
  category: varchar("category", { length: 255 }).notNull(),
  description: text("description"),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  branchId: bigint("branchId", { mode: "number", unsigned: true }),
  date: date("date").notNull(),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Expense = typeof expenses.$inferSelect;

// ============= NOTIFICATIONS =============
export const notifications = mysqlTable("notifications", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message"),
  type: mysqlEnum("type", ["info", "warning", "error", "success"]).default("info"),
  isRead: boolean("isRead").default(false),
  userId: bigint("userId", { mode: "number", unsigned: true }),
  link: varchar("link", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;

// ============= SYSTEM SETTINGS =============
export const systemSettings = mysqlTable("systemSettings", {
  id: serial("id").primaryKey(),
  key: varchar("key", { length: 255 }).notNull().unique(),
  value: text("value"),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});
