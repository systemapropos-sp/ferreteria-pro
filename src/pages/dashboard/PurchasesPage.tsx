import { useTranslation } from "@/providers/LanguageProvider";
import { trpc } from "@/providers/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ShoppingBag, CheckCircle, XCircle, Clock } from "lucide-react";

export default function PurchasesPage() {
  const { t } = useTranslation();
  const p = t.suppliers;
  const c = t.common;
  const { data: purchases } = trpc.supplier.purchases.list.useQuery();
  const utils = trpc.useUtils();
  const updateStatus = trpc.supplier.purchases.updateStatus.useMutation({
    onSuccess: () => utils.supplier.purchases.list.invalidate(),
  });

  const statusIcon = (status: string) => {
    switch (status) {
      case "received": return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "cancelled": return <XCircle className="w-4 h-4 text-red-500" />;
      default: return <Clock className="w-4 h-4 text-orange-500" />;
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{p.purchases}</h1>
      <div className="grid gap-3">
        {purchases?.map((purchase: any) => (
          <Card key={purchase.id} className="hover:shadow-sm transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                    <ShoppingBag className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{purchase.invoiceNumber || `#${purchase.id}`}</h3>
                      {statusIcon(purchase.status)}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {purchase.supplier?.name} | {purchase.branch?.name || "Principal"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {purchase.items?.length || 0} productos
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-lg">${Number(purchase.total).toLocaleString()}</p>
                  <Badge variant={purchase.status === "received" ? "default" : purchase.status === "cancelled" ? "destructive" : "secondary"} className="text-xs">
                    {purchase.status}
                  </Badge>
                  {purchase.status === "pending" && (
                    <div className="mt-1">
                      <Select onValueChange={(val) => updateStatus.mutate({ id: purchase.id, status: val as any })}>
                        <SelectTrigger className="text-xs h-7"><SelectValue placeholder="Cambiar" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="received">Recibida</SelectItem>
                          <SelectItem value="cancelled">Cancelar</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {(!purchases || purchases.length === 0) && <div className="text-center py-12 text-muted-foreground">{c.noData}</div>}
      </div>
    </div>
  );
}
