import { useState, useMemo } from "react";
import { useTranslation } from "@/providers/LanguageProvider";
import { trpc } from "@/providers/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Receipt,
  Printer,
  CreditCard,
  Banknote,
  ArrowRightLeft,
  Check,
  X,
} from "lucide-react";

interface CartItem {
  product: any;
  quantity: number;
}

export default function POSPage() {
  const { t } = useTranslation();
  const p = t.pos;
  const c = t.common;
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [notes] = useState("");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [invoiceData, setInvoiceData] = useState<any>(null);

  const { data: products } = trpc.product.list.useQuery({ search: search || undefined });
  const { data: customers } = trpc.customer.list.useQuery();
  const utils = trpc.useUtils();

  const createSale = trpc.sale.create.useMutation({
    onSuccess: (data) => {
      setInvoiceData(data);
      setInvoiceOpen(true);
      setCart([]);
      setCheckoutOpen(false);
      utils.dashboard.stats.invalidate();
      utils.product.list.invalidate();
    },
  });

  const addToCart = (product: any) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQty = (productId: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.product.id === productId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const removeFromCart = (productId: number) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const clearCart = () => setCart([]);

  const subtotal = useMemo(
    () => cart.reduce((sum, i) => sum + Number(i.product.price) * i.quantity, 0),
    [cart]
  );
  const tax = subtotal * 0.18; // ITBIS 18%
  const total = subtotal + tax;

  const handleCheckout = () => {
    if (cart.length === 0) return;
    const invoiceNumber = `FAC-${Date.now().toString(36).toUpperCase()}`;
    createSale.mutate({
      invoiceNumber,
      customerId: selectedCustomer ? parseInt(selectedCustomer) : undefined,
      subtotal: subtotal.toFixed(2),
      tax: tax.toFixed(2),
      total: total.toFixed(2),
      paymentMethod: paymentMethod as any,
      notes: notes || undefined,
      items: cart.map((i) => ({
        productId: i.product.id,
        quantity: i.quantity,
        unitPrice: i.product.price,
        total: (Number(i.product.price) * i.quantity).toFixed(2),
      })),
    });
  };

  return (
    <div className="h-[calc(100vh-3.5rem)] -m-6 flex">
      {/* Products Area */}
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="mb-4">
          <h1 className="text-2xl font-bold">{p.title}</h1>
          <div className="relative mt-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              className="pl-10"
              placeholder={p.searchProduct}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products && products.length > 0 ? (
            products.map((product: any) => (
              <Card
                key={product.id}
                className="cursor-pointer hover:shadow-md transition-shadow group"
                onClick={() => addToCart(product)}
              >
                <div className="aspect-square overflow-hidden bg-muted rounded-t-lg">
                  <img
                    src={product.image || "/images/products/drill.jpg"}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                </div>
                <CardContent className="p-3">
                  <p className="text-xs text-muted-foreground">{product.category?.name || "General"}</p>
                  <h3 className="text-sm font-medium truncate">{product.name}</h3>
                  <div className="flex items-center justify-between mt-2">
                    <span className="font-bold text-orange-600">
                      ${Number(product.price).toLocaleString()}
                    </span>
                    <Badge variant="outline" className="text-xs">
                      Stock: {product.stock}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              {p.noProducts}
            </div>
          )}
        </div>
      </div>

      {/* Cart Sidebar */}
      <div className="w-96 bg-card border-l flex flex-col">
        <CardHeader className="border-b">
          <CardTitle className="text-lg flex items-center gap-2">
            <ShoppingCart className="w-5 h-5" />
            {p.cart}
            {cart.length > 0 && <Badge>{cart.length}</Badge>}
          </CardTitle>
        </CardHeader>

        <CardContent className="flex-1 overflow-y-auto p-4">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
              <ShoppingCart className="w-12 h-12 mb-2 opacity-30" />
              <p>{p.emptyCart}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map((item) => (
                <div key={item.product.id} className="flex items-center gap-3 p-2 rounded-lg bg-muted">
                  <img
                    src={item.product.image || "/images/products/drill.jpg"}
                    alt={item.product.name}
                    className="w-12 h-12 rounded object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.product.name}</p>
                    <p className="text-xs text-muted-foreground">
                      ${Number(item.product.price).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => updateQty(item.product.id, -1)}
                      className="w-6 h-6 rounded flex items-center justify-center hover:bg-background"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-6 text-center text-sm">{item.quantity}</span>
                    <button
                      onClick={() => updateQty(item.product.id, 1)}
                      className="w-6 h-6 rounded flex items-center justify-center hover:bg-background"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                  <button onClick={() => removeFromCart(item.product.id)} className="p-1 hover:bg-red-100 rounded">
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </CardContent>

        {/* Totals */}
        <div className="border-t p-4 space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{p.subtotal}</span>
            <span>${subtotal.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{p.tax} (18%)</span>
            <span>${tax.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-lg font-bold border-t pt-2">
            <span>{p.total}</span>
            <span className="text-orange-600">${total.toLocaleString()}</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
              <SelectTrigger className="text-xs">
                <SelectValue placeholder={p.customer} />
              </SelectTrigger>
              <SelectContent>
                {customers?.map((c: any) => (
                  <SelectItem key={c.id} value={String(c.id)}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={paymentMethod} onValueChange={setPaymentMethod}>
              <SelectTrigger className="text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cash">{p.cash}</SelectItem>
                <SelectItem value="card">{p.card}</SelectItem>
                <SelectItem value="transfer">{p.transfer}</SelectItem>
                <SelectItem value="credit">{p.credit}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={clearCart}>
              <Trash2 className="w-4 h-4 mr-2" />
              {p.clearCart}
            </Button>
            <Button
              className="bg-orange-500 hover:bg-orange-600"
              disabled={cart.length === 0 || createSale.isPending}
              onClick={() => setCheckoutOpen(true)}
            >
              <Receipt className="w-4 h-4 mr-2" />
              {p.checkout}
            </Button>
          </div>
        </div>
      </div>

      {/* Checkout Confirm Dialog */}
      <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{p.checkout}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">{p.total}</p>
              <p className="text-3xl font-bold text-orange-600">${total.toLocaleString()}</p>
            </div>
            <div className="flex justify-center gap-4">
              <div className={`p-3 rounded-lg border-2 ${paymentMethod === "cash" ? "border-orange-500 bg-orange-50" : ""}`}>
                <Banknote className="w-6 h-6" />
                <p className="text-xs mt-1">{p.cash}</p>
              </div>
              <div className={`p-3 rounded-lg border-2 ${paymentMethod === "card" ? "border-orange-500 bg-orange-50" : ""}`}>
                <CreditCard className="w-6 h-6" />
                <p className="text-xs mt-1">{p.card}</p>
              </div>
              <div className={`p-3 rounded-lg border-2 ${paymentMethod === "transfer" ? "border-orange-500 bg-orange-50" : ""}`}>
                <ArrowRightLeft className="w-6 h-6" />
                <p className="text-xs mt-1">{p.transfer}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setCheckoutOpen(false)}>
                {c.cancel}
              </Button>
              <Button className="flex-1 bg-orange-500 hover:bg-orange-600" onClick={handleCheckout} disabled={createSale.isPending}>
                <Check className="w-4 h-4 mr-2" />
                {p.completeSale}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Invoice Dialog */}
      <Dialog open={invoiceOpen} onOpenChange={setInvoiceOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Receipt className="w-5 h-5" />
              Factura {invoiceData?.invoiceNumber}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="text-center border-b pb-4">
              <h2 className="font-bold text-lg">Ferreteria Pro</h2>
              <p className="text-sm text-muted-foreground">Av. Principal #123, Santo Domingo</p>
              <p className="text-sm text-muted-foreground">RNC: 101-12345-6</p>
            </div>
            <div className="space-y-2 text-sm">
              {invoiceData?.items?.map((item: any) => (
                <div key={item.id} className="flex justify-between">
                  <span>{item.quantity}x {item.product?.name}</span>
                  <span>${Number(item.total).toLocaleString()}</span>
                </div>
              ))}
            </div>
            <div className="border-t pt-2 space-y-1">
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span>${Number(invoiceData?.subtotal).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>ITBIS (18%)</span>
                <span>${Number(invoiceData?.tax).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-lg font-bold">
                <span>TOTAL</span>
                <span className="text-orange-600">${Number(invoiceData?.total).toLocaleString()}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setInvoiceOpen(false)}>
                <X className="w-4 h-4 mr-2" />
                Cerrar
              </Button>
              <Button className="flex-1" onClick={() => window.print()}>
                <Printer className="w-4 h-4 mr-2" />
                Imprimir
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
