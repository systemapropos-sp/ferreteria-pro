import { useState } from "react";
import { useTranslation } from "@/providers/LanguageProvider";
import { trpc } from "@/providers/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Plus, Pencil, UserCircle, DollarSign, HandCoins } from "lucide-react";

export default function EmployeesPage() {
  const { t } = useTranslation();
  const p = t.employees;
  const c = t.common;
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [payrollDialog, setPayrollDialog] = useState(false);
  const [loanDialog, setLoanDialog] = useState(false);
  const [selectedEmp, setSelectedEmp] = useState<any>(null);
  const [form, setForm] = useState<any>({});
  const [activeTab, setActiveTab] = useState("employees");

  const { data: employees } = trpc.employee.list.useQuery({ search: search || undefined });
  const { data: payrolls } = trpc.employee.payroll.list.useQuery();
  const { data: loans } = trpc.employee.loans.list.useQuery();
  const utils = trpc.useUtils();

  const createEmp = trpc.employee.create.useMutation({ onSuccess: () => { utils.employee.list.invalidate(); setDialogOpen(false); } });
  const createPayroll = trpc.employee.payroll.create.useMutation({ onSuccess: () => { utils.employee.payroll.list.invalidate(); setPayrollDialog(false); } });
  const createLoan = trpc.employee.loans.create.useMutation({ onSuccess: () => { utils.employee.loans.list.invalidate(); setLoanDialog(false); } });
  const markPaid = trpc.employee.payroll.markPaid.useMutation({ onSuccess: () => utils.employee.payroll.list.invalidate() });
  const payInstallment = trpc.employee.loans.payInstallment.useMutation({ onSuccess: () => utils.employee.loans.list.invalidate() });

  // daysOfWeek for schedule display: ["Dom","Lun","Mar","Mie","Jue","Vie","Sab"]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{p.title}</h1>
        <Button onClick={() => { setSelectedEmp(null); setForm({}); setDialogOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" />{p.add}
        </Button>
      </div>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input className="pl-10 max-w-md" placeholder={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="employees">{p.title}</TabsTrigger>
          <TabsTrigger value="payroll">{p.payroll}</TabsTrigger>
          <TabsTrigger value="loans">{p.loans}</TabsTrigger>
        </TabsList>

        <TabsContent value="employees" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {employees?.map((emp: any) => (
              <Card key={emp.id} className="hover:shadow-sm transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                      <UserCircle className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold">{emp.firstName} {emp.lastName}</h3>
                      <p className="text-sm text-muted-foreground">{emp.position} | {emp.department}</p>
                      <p className="text-sm text-muted-foreground">{emp.email} | {emp.phone}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <Badge variant="outline" className="text-xs">${Number(emp.salary).toLocaleString()}/mes</Badge>
                        <Badge className="text-xs">{emp.isActive ? c.active : c.inactive}</Badge>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1">
                      <Button variant="ghost" size="icon" onClick={() => { setSelectedEmp(emp); setForm(emp); setDialogOpen(true); }}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => { setSelectedEmp(emp); setPayrollDialog(true); }}>
                        <DollarSign className="w-4 h-4 text-green-600" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => { setSelectedEmp(emp); setLoanDialog(true); }}>
                        <HandCoins className="w-4 h-4 text-orange-600" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            {(!employees || employees.length === 0) && <div className="text-center py-12 text-muted-foreground col-span-full">{c.noData}</div>}
          </div>
        </TabsContent>

        <TabsContent value="payroll" className="space-y-4">
          <div className="grid gap-3">
            {payrolls?.map((pay: any) => (
              <Card key={pay.id}>
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <DollarSign className="w-5 h-5 text-green-600" />
                    <div>
                      <p className="font-medium">{pay.employee?.firstName} {pay.employee?.lastName}</p>
                      <p className="text-sm text-muted-foreground">{p.period}: {pay.period}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">${Number(pay.netPay).toLocaleString()}</p>
                    <Badge variant={pay.status === "paid" ? "default" : "secondary"} className="text-xs mt-1">
                      {pay.status}
                    </Badge>
                    {pay.status === "pending" && (
                      <Button variant="ghost" size="sm" className="ml-2" onClick={() => markPaid.mutate({ id: pay.id })}>
                        {p.pay}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
            {(!payrolls || payrolls.length === 0) && <div className="text-center py-12 text-muted-foreground">{c.noData}</div>}
          </div>
        </TabsContent>

        <TabsContent value="loans" className="space-y-4">
          <div className="grid gap-3">
            {loans?.map((loan: any) => (
              <Card key={loan.id}>
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <HandCoins className="w-5 h-5 text-orange-600" />
                    <div>
                      <p className="font-medium">{loan.employee?.firstName} {loan.employee?.lastName}</p>
                      <p className="text-sm text-muted-foreground">{loan.reason}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">${Number(loan.remaining).toLocaleString()} / ${Number(loan.amount).toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">{loan.paidInstallments || 0}/{loan.installments || 1} {p.installments}</p>
                    <Badge variant={loan.status === "active" ? "secondary" : "default"} className="text-xs mt-1">
                      {loan.status}
                    </Badge>
                    {loan.status === "active" && (
                      <Button variant="ghost" size="sm" className="ml-2" onClick={() => payInstallment.mutate({ id: loan.id, amount: String(loan.monthlyPayment || 0) })}>
                        {p.payInstallment}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
            {(!loans || loans.length === 0) && <div className="text-center py-12 text-muted-foreground">{c.noData}</div>}
          </div>
        </TabsContent>
      </Tabs>

      {/* Employee Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{selectedEmp ? p.edit : p.add}</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2"><Label>{p.firstName}</Label><Input value={form.firstName || ""} onChange={(e) => setForm({ ...form, firstName: e.target.value })} /></div>
            <div className="space-y-2"><Label>{p.lastName}</Label><Input value={form.lastName || ""} onChange={(e) => setForm({ ...form, lastName: e.target.value })} /></div>
            <div className="space-y-2"><Label>{p.email}</Label><Input value={form.email || ""} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div className="space-y-2"><Label>{p.phone}</Label><Input value={form.phone || ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div className="space-y-2"><Label>{p.position}</Label><Input value={form.position || ""} onChange={(e) => setForm({ ...form, position: e.target.value })} /></div>
            <div className="space-y-2"><Label>{p.department}</Label><Input value={form.department || ""} onChange={(e) => setForm({ ...form, department: e.target.value })} /></div>
            <div className="space-y-2"><Label>{p.salary}</Label><Input type="number" value={form.salary || ""} onChange={(e) => setForm({ ...form, salary: e.target.value })} /></div>
            <div className="space-y-2"><Label>{p.hireDate}</Label><Input type="date" value={form.hireDate || ""} onChange={(e) => setForm({ ...form, hireDate: e.target.value })} /></div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>{c.cancel}</Button>
            <Button onClick={() => { selectedEmp ? createEmp.mutate(form) : createEmp.mutate(form); setDialogOpen(false); }}>{c.save}</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Payroll Dialog */}
      <Dialog open={payrollDialog} onOpenChange={setPayrollDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>{p.addPayroll} - {selectedEmp?.firstName} {selectedEmp?.lastName}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2"><Label>{p.period}</Label><Input value={form.period || ""} onChange={(e) => setForm({ ...form, period: e.target.value })} placeholder="2026-01" /></div>
              <div className="space-y-2"><Label>{p.baseSalary}</Label><Input type="number" value={form.baseSalary || ""} onChange={(e) => setForm({ ...form, baseSalary: e.target.value })} /></div>
              <div className="space-y-2"><Label>{p.bonus}</Label><Input type="number" value={form.bonus || "0"} onChange={(e) => setForm({ ...form, bonus: e.target.value })} /></div>
              <div className="space-y-2"><Label>{p.deductions}</Label><Input type="number" value={form.deductions || "0"} onChange={(e) => setForm({ ...form, deductions: e.target.value })} /></div>
            </div>
            <div className="space-y-2"><Label>{p.netPay}</Label><Input type="number" value={form.netPay || ""} onChange={(e) => setForm({ ...form, netPay: e.target.value })} /></div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setPayrollDialog(false)}>{c.cancel}</Button>
            <Button onClick={() => createPayroll.mutate({ ...form, employeeId: selectedEmp?.id })}>{c.save}</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Loan Dialog */}
      <Dialog open={loanDialog} onOpenChange={setLoanDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>{p.addLoan} - {selectedEmp?.firstName} {selectedEmp?.lastName}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2"><Label>{p.amount}</Label><Input type="number" value={form.amount || ""} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></div>
              <div className="space-y-2"><Label>{p.installments}</Label><Input type="number" value={form.installments || "1"} onChange={(e) => setForm({ ...form, installments: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2"><Label>{p.monthlyPayment}</Label><Input type="number" value={form.monthlyPayment || ""} onChange={(e) => setForm({ ...form, monthlyPayment: e.target.value })} /></div>
              <div className="space-y-2"><Label>{p.remaining}</Label><Input type="number" value={form.remaining || form.amount || ""} onChange={(e) => setForm({ ...form, remaining: e.target.value })} /></div>
            </div>
            <div className="space-y-2"><Label>{p.reason}</Label><Input value={form.reason || ""} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setLoanDialog(false)}>{c.cancel}</Button>
            <Button onClick={() => createLoan.mutate({ ...form, employeeId: selectedEmp?.id })}>{c.save}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}