import { useState } from "react";
import { useTranslation } from "@/providers/LanguageProvider";
import { trpc } from "@/providers/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Search, Plus, Trash2, Receipt } from "lucide-react";

const expenseCategories = ["Alquiler", "Servicios", "Salarios", "Mantenimiento", "Transporte", "Otros"];

export default function ExpensesPage() {
  const { t } = useTranslation();
  const p = t.expenses;
  const c = t.common;
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<any>({});

  const { data: expenses } = trpc.expense.list.useQuery({});
  const utils = trpc.useUtils();
  const createExpense = trpc.expense.create.useMutation({
    onSuccess: () => { utils.expense.list.invalidate(); setDialogOpen(false); setForm({}); },
  });
  const deleteExpense = trpc.expense.delete.useMutation({
    onSuccess: () => utils.expense.list.invalidate(),
  });

  const totalExpenses = expenses?.reduce((sum: number, e: any) => sum + Number(e.amount), 0) || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{p.title}</h1>
          <p className="text-muted-foreground">Total: <span className="font-bold text-red-600">${totalExpenses.toLocaleString()}</span></p>
        </div>
        <Button onClick={() => { setForm({ date: new Date().toISOString().split("T")[0] }); setDialogOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" />{p.add}
        </Button>
      </div>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input className="pl-10 max-w-md" placeholder={p.search} value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div className="grid gap-3">
        {expenses?.map((expense: any) => (
          <Card key={expense.id}>
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                  <Receipt className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <h3 className="font-semibold">{expense.category}</h3>
                  <p className="text-sm text-muted-foreground">{expense.description}</p>
                  <p className="text-xs text-muted-foreground">{expense.date}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-red-600">${Number(expense.amount).toLocaleString()}</span>
                <Button variant="ghost" size="icon" onClick={() => deleteExpense.mutate({ id: expense.id })}>
                  <Trash2 className="w-4 h-4 text-red-500" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {(!expenses || expenses.length === 0) && <div className="text-center py-12 text-muted-foreground">{c.noData}</div>}
      </div>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{p.add}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2"><Label>{p.category}</Label>
              <select className="w-full h-10 rounded-md border bg-background px-3" value={form.category || ""} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="">{c.select}</option>
                {expenseCategories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
            <div className="space-y-2"><Label>{p.description}</Label><Input value={form.description || ""} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2"><Label>{p.amount}</Label><Input type="number" value={form.amount || ""} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></div>
              <div className="space-y-2"><Label>{p.date}</Label><Input type="date" value={form.date || ""} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>{c.cancel}</Button>
            <Button onClick={() => createExpense.mutate(form)}>{c.save}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
