import { useState } from "react";
import { useTranslation } from "@/providers/LanguageProvider";
import { trpc } from "@/providers/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Search, Plus, Pencil, Trash2, AlertTriangle } from "lucide-react";

export default function ProductsPage() {
  const { t } = useTranslation();
  const p = t.products;
  const c = t.common;
  const [search, setSearch] = useState("");
  const [showLowStock, setShowLowStock] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>({});

  const { data: products, isLoading } = trpc.product.list.useQuery({
    search: search || undefined,
    lowStock: showLowStock || undefined,
  });
  const { data: categories } = trpc.product.categories.list.useQuery();
  const utils = trpc.useUtils();

  const createProduct = trpc.product.create.useMutation({
    onSuccess: () => { utils.product.list.invalidate(); setDialogOpen(false); setForm({}); },
  });
  const updateProduct = trpc.product.update.useMutation({
    onSuccess: () => { utils.product.list.invalidate(); setDialogOpen(false); setEditing(null); },
  });
  const deleteProduct = trpc.product.delete.useMutation({
    onSuccess: () => utils.product.list.invalidate(),
  });

  const handleSave = () => {
    const data = { ...form, price: String(form.price), cost: String(form.cost || 0), stock: parseInt(form.stock) || 0, minStock: parseInt(form.minStock) || 5 };
    if (editing) updateProduct.mutate({ ...data, id: editing.id });
    else createProduct.mutate(data);
  };

  const openEdit = (product: any) => {
    setEditing(product);
    setForm(product);
    setDialogOpen(true);
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ code: `PROD-${Date.now().toString(36).toUpperCase()}`, stock: 0, minStock: 5, unit: "pieza" });
    setDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{p.title}</h1>
        <div className="flex gap-2">
          <Button variant={showLowStock ? "default" : "outline"} onClick={() => setShowLowStock(!showLowStock)}>
            <AlertTriangle className="w-4 h-4 mr-2" />
            {p.lowStock}
          </Button>
          <Button onClick={openCreate}>
            <Plus className="w-4 h-4 mr-2" />
            {p.add}
          </Button>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input className="pl-10 max-w-md" placeholder={p.search} value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="grid gap-4">
        {products?.map((product: any) => (
          <Card key={product.id} className="hover:shadow-sm transition-shadow">
            <CardContent className="p-4 flex items-center gap-4">
              <img src={product.image || "/images/products/drill.jpg"} alt={product.name} className="w-16 h-16 rounded-lg object-cover bg-muted" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">{product.name}</h3>
                  <Badge variant="outline" className="text-xs">{product.code}</Badge>
                  {product.stock <= (product.minStock || 5) && <Badge variant="destructive" className="text-xs">Low Stock</Badge>}
                </div>
                <p className="text-sm text-muted-foreground">{product.category?.name} | {product.unit}</p>
                <div className="flex items-center gap-4 mt-1 text-sm">
                  <span>Stock: <strong>{product.stock}</strong></span>
                  <span>Min: {product.minStock}</span>
                  <span className="text-orange-600 font-bold">${Number(product.price).toLocaleString()}</span>
                </div>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" onClick={() => openEdit(product)}>
                  <Pencil className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => deleteProduct.mutate({ id: product.id })}>
                  <Trash2 className="w-4 h-4 text-red-500" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {(!products || products.length === 0) && !isLoading && (
          <div className="text-center py-12 text-muted-foreground">{c.noData}</div>
        )}
      </div>

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? p.edit : p.add}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label>{p.code}</Label><Input value={form.code || ""} onChange={(e) => setForm({ ...form, code: e.target.value })} /></div>
            <div className="space-y-2"><Label>{p.name}</Label><Input value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="space-y-2"><Label>{p.category}</Label>
              <select className="w-full h-10 rounded-md border bg-background px-3" value={form.categoryId || ""} onChange={(e) => setForm({ ...form, categoryId: parseInt(e.target.value) || undefined })}>
                <option value="">{c.select}</option>
                {categories?.map((cat: any) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
              </select>
            </div>
            <div className="space-y-2"><Label>{p.price}</Label><Input type="number" value={form.price || ""} onChange={(e) => setForm({ ...form, price: e.target.value })} /></div>
            <div className="space-y-2"><Label>{p.cost}</Label><Input type="number" value={form.cost || ""} onChange={(e) => setForm({ ...form, cost: e.target.value })} /></div>
            <div className="space-y-2"><Label>{p.stock}</Label><Input type="number" value={form.stock || 0} onChange={(e) => setForm({ ...form, stock: e.target.value })} /></div>
            <div className="space-y-2"><Label>{p.minStock}</Label><Input type="number" value={form.minStock || 5} onChange={(e) => setForm({ ...form, minStock: e.target.value })} /></div>
            <div className="space-y-2"><Label>{p.unit}</Label><Input value={form.unit || "pieza"} onChange={(e) => setForm({ ...form, unit: e.target.value })} /></div>
            <div className="col-span-2 space-y-2"><Label>{p.description}</Label><Input value={form.description || ""} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <div className="col-span-2 space-y-2"><Label>{p.image} URL</Label><Input value={form.image || ""} onChange={(e) => setForm({ ...form, image: e.target.value })} /></div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>{c.cancel}</Button>
            <Button onClick={handleSave} disabled={createProduct.isPending || updateProduct.isPending}>{c.save}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
