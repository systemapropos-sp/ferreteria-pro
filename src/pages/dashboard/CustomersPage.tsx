import { useState } from "react";
import { useTranslation } from "@/providers/LanguageProvider";
import { trpc } from "@/providers/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Search, Plus, Pencil, Trash2, User } from "lucide-react";

export default function CustomersPage() {
  const { t } = useTranslation();
  const p = t.customers;
  const c = t.common;
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>({});

  const { data: customers } = trpc.customer.list.useQuery({ search: search || undefined });
  const utils = trpc.useUtils();
  const createCustomer = trpc.customer.create.useMutation({ onSuccess: () => { utils.customer.list.invalidate(); setDialogOpen(false); } });
  const updateCustomer = trpc.customer.update.useMutation({ onSuccess: () => { utils.customer.list.invalidate(); setDialogOpen(false); } });
  const deleteCustomer = trpc.customer.delete.useMutation({ onSuccess: () => utils.customer.list.invalidate() });

  const handleSave = () => {
    if (editing) updateCustomer.mutate({ ...form, id: editing.id });
    else createCustomer.mutate({ ...form, code: `CLI-${Date.now().toString(36).toUpperCase()}` });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{p.title}</h1>
        <Button onClick={() => { setEditing(null); setForm({}); setDialogOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" />{p.add}
        </Button>
      </div>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input className="pl-10 max-w-md" placeholder={p.search} value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {customers?.map((customer: any) => (
          <Card key={customer.id} className="hover:shadow-sm transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                  <User className="w-5 h-5 text-orange-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold">{customer.name}</h3>
                  <p className="text-sm text-muted-foreground">{customer.email}</p>
                  <p className="text-sm text-muted-foreground">{customer.phone}</p>
                  {customer.creditLimit && (
                    <p className="text-sm mt-1">
                      {p.creditLimit}: <span className="font-medium">${Number(customer.creditLimit).toLocaleString()}</span>
                    </p>
                  )}
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" onClick={() => { setEditing(customer); setForm(customer); setDialogOpen(true); }}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => deleteCustomer.mutate({ id: customer.id })}>
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {(!customers || customers.length === 0) && <div className="text-center py-12 text-muted-foreground col-span-full">{c.noData}</div>}
      </div>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? p.edit : p.add}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2"><Label>{p.name}</Label><Input value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div className="space-y-2"><Label>{p.phone}</Label><Input value={form.phone || ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <div className="space-y-2"><Label>{p.email}</Label><Input value={form.email || ""} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
              <div className="space-y-2"><Label>{p.rnc}</Label><Input value={form.rnc || ""} onChange={(e) => setForm({ ...form, rnc: e.target.value })} /></div>
            </div>
            <div className="space-y-2"><Label>{p.address}</Label><Input value={form.address || ""} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>{c.cancel}</Button>
            <Button onClick={handleSave}>{c.save}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
