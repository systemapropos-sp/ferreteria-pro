import { useState } from "react";
import { useTranslation } from "@/providers/LanguageProvider";
import { trpc } from "@/providers/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Search, Plus, Pencil, Trash2, Truck } from "lucide-react";

export default function SuppliersPage() {
  const { t } = useTranslation();
  const p = t.suppliers;
  const c = t.common;
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>({});

  const { data: suppliers } = trpc.supplier.list.useQuery({ search: search || undefined });
  const utils = trpc.useUtils();
  const createSupplier = trpc.supplier.create.useMutation({ onSuccess: () => { utils.supplier.list.invalidate(); setDialogOpen(false); } });
  const updateSupplier = trpc.supplier.update.useMutation({ onSuccess: () => { utils.supplier.list.invalidate(); setDialogOpen(false); } });
  const deleteSupplier = trpc.supplier.delete.useMutation({ onSuccess: () => utils.supplier.list.invalidate() });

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
        <Input className="pl-10 max-w-md" placeholder={t.common.search} value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {suppliers?.map((s: any) => (
          <Card key={s.id} className="hover:shadow-sm transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                  <Truck className="w-5 h-5 text-green-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold">{s.name}</h3>
                  <p className="text-sm text-muted-foreground">{s.contact} | {s.phone}</p>
                  <p className="text-sm text-muted-foreground">{s.email}</p>
                  {s.rnc && <p className="text-xs text-muted-foreground">RNC: {s.rnc}</p>}
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" onClick={() => { setEditing(s); setForm(s); setDialogOpen(true); }}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => deleteSupplier.mutate({ id: s.id })}>
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {(!suppliers || suppliers.length === 0) && <div className="text-center py-12 text-muted-foreground col-span-full">{c.noData}</div>}
      </div>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? p.edit : p.add}</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2"><Label>{p.name}</Label><Input value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="space-y-2"><Label>{p.contact}</Label><Input value={form.contact || ""} onChange={(e) => setForm({ ...form, contact: e.target.value })} /></div>
            <div className="space-y-2"><Label>{p.email}</Label><Input value={form.email || ""} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div className="space-y-2"><Label>{p.phone}</Label><Input value={form.phone || ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div className="space-y-2 col-span-2"><Label>{p.address}</Label><Input value={form.address || ""} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>{c.cancel}</Button>
            <Button onClick={() => editing ? updateSupplier.mutate({ ...form, id: editing.id }) : createSupplier.mutate(form)}>{c.save}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
