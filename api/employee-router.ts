import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { employees, employeeSchedules, payroll, loans } from "@db/schema";
import { eq, like } from "drizzle-orm";

export const employeeRouter = createRouter({
  list: publicQuery.input(z.object({ search: z.string().optional() }).optional()).query(async ({ input }) => {
    const db = getDb();
    const where = input?.search ? like(employees.firstName, `%${input.search}%`) : undefined;
    return db.query.employees.findMany({
      where,
      orderBy: (employees, { desc }) => [desc(employees.createdAt)],
    });
  }),

  getById: publicQuery.input(z.object({ id: z.number() })).query(async ({ input }) => {
    const db = getDb();
    return db.query.employees.findFirst({
      where: eq(employees.id, input.id),
      with: { schedules: true, payrolls: true, loans: true },
    });
  }),

  create: publicQuery
    .input(z.object({
      code: z.string().optional(),
      firstName: z.string(),
      lastName: z.string(),
      email: z.string().optional(),
      phone: z.string().optional(),
      address: z.string().optional(),
      position: z.string().optional(),
      department: z.string().optional(),
      salary: z.string().optional(),
      hireDate: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const data = { ...input };
      if (data.hireDate) (data as any).hireDate = new Date(data.hireDate);
      const [emp] = await db.insert(employees).values(data as any).$returningId();
      return db.query.employees.findFirst({ where: eq(employees.id, emp.id) });
    }),

  update: publicQuery
    .input(z.object({
      id: z.number(),
      firstName: z.string().optional(),
      lastName: z.string().optional(),
      email: z.string().optional(),
      phone: z.string().optional(),
      address: z.string().optional(),
      position: z.string().optional(),
      department: z.string().optional(),
      salary: z.string().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, ...data } = input;
      await db.update(employees).set(data).where(eq(employees.id, id));
      return db.query.employees.findFirst({ where: eq(employees.id, id) });
    }),

  // Schedules
  schedules: createRouter({
    list: publicQuery.input(z.object({ employeeId: z.number() })).query(async ({ input }) => {
      const db = getDb();
      return db.query.employeeSchedules.findMany({
        where: eq(employeeSchedules.employeeId, input.employeeId),
      });
    }),
    create: publicQuery.input(z.object({
      employeeId: z.number(),
      dayOfWeek: z.number(),
      startTime: z.string(),
      endTime: z.string(),
    })).mutation(async ({ input }) => {
      const db = getDb();
      const [s] = await db.insert(employeeSchedules).values(input).$returningId();
      return s;
    }),
    delete: publicQuery.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(employeeSchedules).where(eq(employeeSchedules.id, input.id));
      return { success: true };
    }),
  }),

  // Payroll
  payroll: createRouter({
    list: publicQuery.input(z.object({ employeeId: z.number().optional() }).optional()).query(async ({ input }) => {
      const db = getDb();
      return db.query.payroll.findMany({
        where: input?.employeeId ? eq(payroll.employeeId, input.employeeId) : undefined,
        with: { employee: true },
        orderBy: (payroll, { desc }) => [desc(payroll.createdAt)],
      });
    }),
    create: publicQuery.input(z.object({
      employeeId: z.number(),
      period: z.string(),
      baseSalary: z.string(),
      bonus: z.string().optional(),
      deductions: z.string().optional(),
      netPay: z.string(),
    })).mutation(async ({ input }) => {
      const db = getDb();
      const [p] = await db.insert(payroll).values(input).$returningId();
      return p;
    }),
    markPaid: publicQuery.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      const db = getDb();
      await db.update(payroll).set({ status: "paid", paidAt: new Date() }).where(eq(payroll.id, input.id));
      return { success: true };
    }),
  }),

  // Loans
  loans: createRouter({
    list: publicQuery.input(z.object({ employeeId: z.number().optional() }).optional()).query(async ({ input }) => {
      const db = getDb();
      return db.query.loans.findMany({
        where: input?.employeeId ? eq(loans.employeeId, input.employeeId) : undefined,
        with: { employee: true },
        orderBy: (loans, { desc }) => [desc(loans.createdAt)],
      });
    }),
    create: publicQuery.input(z.object({
      employeeId: z.number(),
      amount: z.string(),
      remaining: z.string(),
      installments: z.number().optional(),
      monthlyPayment: z.string().optional(),
      reason: z.string().optional(),
    })).mutation(async ({ input }) => {
      const db = getDb();
      const [l] = await db.insert(loans).values(input).$returningId();
      return l;
    }),
    payInstallment: publicQuery.input(z.object({ id: z.number(), amount: z.string() })).mutation(async ({ input }) => {
      const db = getDb();
      const existing = await db.query.loans.findFirst({ where: eq(loans.id, input.id) });
      if (!existing) throw new Error("Loan not found");
      const newRemaining = Number(existing.remaining) - Number(input.amount);
      const newPaid = (existing.paidInstallments || 0) + 1;
      await db.update(loans).set({
        remaining: String(newRemaining),
        paidInstallments: newPaid,
        status: newRemaining <= 0 ? "paid" : "active",
      }).where(eq(loans.id, input.id));
      return { success: true };
    }),
  }),
});
