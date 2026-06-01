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
import { Plus, Pencil, GitBranch, ArrowLeftRight, MapPin, Phone, UserCircle } from "lucide-react";

export default function BranchesPage() {
  const { t } = useTranslation();
  const p = t.branches;
  const c = t.common;
  const [dialogOpen, setDialogOpen] = useState(false);
  const [transferDialog, setTransferDialog] = useState(false);
  const [form, setForm] = useState<any>({});
  const [transferForm, setTransferForm] = useState<any>({});
  const [activeTab, setActiveTab] = useState("branches");

  const { data: branches } = trpc.branch.list.useQuery();
  const { data: transfers } = trpc.branch.transfers.list.useQuery();
  const { data: products } = trpc.product.list.useQuery({});
  const utils = trpc.useUtils();

  const createBranch = trpc.branch.create.useMutation({ onSuccess: () => { utils.branch.list.invalidate(); setDialogOpen(false); } });
  const updateBranch = trpc.branch.update.useMutation({ onSuccess: () => { utils.branch.list.invalidate(); setDialogOpen(false); } });
  const createTransfer = trpc.branch.transfers.create.useMutation({ onSuccess: () => { utils.branch.transfers.list.invalidate(); setTransferDialog(false); } });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{p.title}</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => { setTransferDialog(true); }}>
            <ArrowLeftRight className="w-4 h-4 mr-2" />{p.newTransfer}
          </Button>
          <Button onClick={() => { setForm({}); setDialogOpen(true); }}>
            <Plus className="w-4 h-4 mr-2" />{p.add}
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="branches">{p.title}</TabsTrigger>
          <TabsTrigger value="transfers">{p.transfers}</TabsTrigger>
        </TabsList>

        <TabsContent value="branches" className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {branches?.map((branch: any) => (
            <Card key={branch.id} className="hover:shadow-sm transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
                    <GitBranch className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{branch.name}</h3>
                      <Badge variant={branch.isActive ? "default" : "secondary"} className="text-xs">{branch.isActive ? c.active : c.inactive}</Badge>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                      <MapPin className="w-3 h-3" />{branch.address}
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Phone className="w-3 h-3" />{branch.phone}
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <UserCircle className="w-3 h-3" />{branch.manager}
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => { setForm(branch); setDialogOpen(true); }}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {(!branches || branches.length === 0) && <div className="text-center py-12 text-muted-foreground col-span-full">{c.noData}</div>}
        </TabsContent>

        <TabsContent value="transfers" className="grid gap-3">
          {transfers?.map((transfer: any) => (
            <Card key={transfer.id}>
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <ArrowLeftRight className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium">{transfer.product?.name}</p>
                    <p className="text-sm text-muted-foreground">{transfer.quantity} unidades</p>
                    <p className="text-xs text-muted-foreground">{transfer.fromBranch?.name} → {transfer.toBranch?.name}</p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge variant={transfer.status === "received" ? "default" : transfer.status === "cancelled" ? "destructive" : "secondary"} className="text-xs">
                    {transfer.status}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
          {(!transfers || transfers.length === 0) && <div className="text-center py-12 text-muted-foreground">{c.noData}</div>}
        </TabsContent>
      </Tabs>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{form.id ? p.edit : p.add}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2"><Label>{p.name}</Label><Input value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="space-y-2"><Label>{p.address}</Label><Input value={form.address || ""} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2"><Label>{p.phone}</Label><Input value={form.phone || ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <div className="space-y-2"><Label>{p.manager}</Label><Input value={form.manager || ""} onChange={(e) => setForm({ ...form, manager: e.target.value })} /></div>
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>{c.cancel}</Button>
            <Button onClick={() => form.id ? updateBranch.mutate({ ...form, id: form.id }) : createBranch.mutate(form)}>{c.save}</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={transferDialog} onOpenChange={setTransferDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>{p.newTransfer}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2"><Label>{p.from}</Label>
                <select className="w-full h-10 rounded-md border bg-background px-3" value={transferForm.fromBranchId || ""} onChange={(e) => setTransferForm({ ...transferForm, fromBranchId: parseInt(e.target.value) })}>
                  <option value="">{c.select}</option>
                  {branches?.map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
              <div className="space-y-2"><Label>{p.to}</Label>
                <select className="w-full h-10 rounded-md border bg-background px-3" value={transferForm.toBranchId || ""} onChange={(e) => setTransferForm({ ...transferForm, toBranchId: parseInt(e.target.value) })}>
                  <option value="">{c.select}</option>
                  {branches?.map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
            </div>
            <div className="space-y-2"><Label>{p.product}</Label>
              <select className="w-full h-10 rounded-md border bg-background px-3" value={transferForm.productId || ""} onChange={(e) => setTransferForm({ ...transferForm, productId: parseInt(e.target.value) })}>
                <option value="">{c.select}</option>
                {products?.map((p: any) => <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>)}
              </select>
            </div>
            <div className="space-y-2"><Label>{p.quantity}</Label><Input type="number" value={transferForm.quantity || ""} onChange={(e) => setTransferForm({ ...transferForm, quantity: parseInt(e.target.value) })} /></div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setTransferDialog(false)}>{c.cancel}</Button>
            <Button onClick={() => createTransfer.mutate(transferForm)}>{c.save}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
