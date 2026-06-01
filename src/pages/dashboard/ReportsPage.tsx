import { useState } from "react";
import { useTranslation } from "@/providers/LanguageProvider";
import { trpc } from "@/providers/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { BarChart3, Package, DollarSign, Download } from "lucide-react";

const COLORS = ["#f97316", "#3b82f6", "#10b981", "#ef4444", "#8b5cf6", "#f59e0b"];

export default function ReportsPage() {
  const { t } = useTranslation();
  const p = t.reports;
  const [activeTab, setActiveTab] = useState("sales");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const { data: sales } = trpc.sale.list.useQuery();
  const { data: products } = trpc.product.list.useQuery({});
  const { data: expenses } = trpc.expense.list.useQuery({});

  const salesByPayment = [
    { name: "Efectivo", value: sales?.filter((s: any) => s.paymentMethod === "cash").reduce((sum: number, s: any) => sum + Number(s.total), 0) || 0 },
    { name: "Tarjeta", value: sales?.filter((s: any) => s.paymentMethod === "card").reduce((sum: number, s: any) => sum + Number(s.total), 0) || 0 },
    { name: "Transferencia", value: sales?.filter((s: any) => s.paymentMethod === "transfer").reduce((sum: number, s: any) => sum + Number(s.total), 0) || 0 },
    { name: "Crédito", value: sales?.filter((s: any) => s.paymentMethod === "credit").reduce((sum: number, s: any) => sum + Number(s.total), 0) || 0 },
  ];

  const expenseByCategory = expenses?.reduce((acc: any[], e: any) => {
    const existing = acc.find((a) => a.name === e.category);
    if (existing) existing.value += Number(e.amount);
    else acc.push({ name: e.category, value: Number(e.amount) });
    return acc;
  }, []) || [];

  const topProducts = products?.slice(0, 10).map((p: any) => ({
    name: p.name.length > 20 ? p.name.substring(0, 20) + "..." : p.name,
    stock: p.stock,
    price: Number(p.price),
  })) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{p.title}</h1>
        <div className="flex gap-2 items-center">
          <div className="flex gap-2">
            <div className="space-y-1"><Label className="text-xs">{p.dateRange}</Label><Input type="date" className="h-8 text-sm" value={startDate} onChange={(e) => setStartDate(e.target.value)} /></div>
            <div className="space-y-1"><Label className="text-xs">Hasta</Label><Input type="date" className="h-8 text-sm" value={endDate} onChange={(e) => setEndDate(e.target.value)} /></div>
          </div>
          <Button size="sm" className="mt-4"><Download className="w-4 h-4 mr-2" />{p.generate}</Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="sales"><BarChart3 className="w-4 h-4 mr-1" />{p.sales}</TabsTrigger>
          <TabsTrigger value="inventory"><Package className="w-4 h-4 mr-1" />{p.inventory}</TabsTrigger>
          <TabsTrigger value="financial"><DollarSign className="w-4 h-4 mr-1" />{p.financial}</TabsTrigger>
        </TabsList>

        <TabsContent value="sales" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle className="text-lg">Ventas por Método de Pago</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={salesByPayment} cx="50%" cy="50%" outerRadius={100} fill="#8884d8" dataKey="value" label={({ name, value }) => `${name}: $${Number(value).toLocaleString()}`}>
                      {salesByPayment.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v: any) => `$${Number(v).toLocaleString()}`} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-lg">Resumen de Ventas</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between py-2 border-b">
                  <span>Total Ventas</span>
                  <span className="font-bold">{sales?.length || 0}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span>Monto Total</span>
                  <span className="font-bold text-orange-600">${sales?.reduce((sum: number, s: any) => sum + Number(s.total), 0).toLocaleString() || 0}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span>Completadas</span>
                  <Badge>{sales?.filter((s: any) => s.status === "completed").length || 0}</Badge>
                </div>
                <div className="flex justify-between py-2">
                  <span>Canceladas</span>
                  <Badge variant="destructive">{sales?.filter((s: any) => s.status === "cancelled").length || 0}</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="inventory" className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-lg">Stock de Productos</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={topProducts}>
                  <XAxis dataKey="name" stroke="#888" fontSize={10} angle={-45} textAnchor="end" height={80} />
                  <YAxis stroke="#888" fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="stock" fill="#f97316" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="financial" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle className="text-lg">Gastos por Categoría</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={expenseByCategory} cx="50%" cy="50%" outerRadius={100} fill="#8884d8" dataKey="value" label={({ name, value }) => `${name}: $${Number(value).toLocaleString()}`}>
                      {expenseByCategory.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v: any) => `$${Number(v).toLocaleString()}`} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-lg">Resumen Financiero</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between py-2 border-b">
                  <span>Ingresos (Ventas)</span>
                  <span className="font-bold text-green-600">${sales?.reduce((sum: number, s: any) => sum + Number(s.total), 0).toLocaleString() || 0}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span>Gastos</span>
                  <span className="font-bold text-red-600">${expenses?.reduce((sum: number, e: any) => sum + Number(e.amount), 0).toLocaleString() || 0}</span>
                </div>
                <div className="flex justify-between py-2 border-b text-lg font-bold">
                  <span>Balance</span>
                  <span className={((sales?.reduce((sum: number, s: any) => sum + Number(s.total), 0) || 0) - (expenses?.reduce((sum: number, e: any) => sum + Number(e.amount), 0) || 0)) >= 0 ? "text-green-600" : "text-red-600"}>
                    ${(((sales?.reduce((sum: number, s: any) => sum + Number(s.total), 0) || 0) - (expenses?.reduce((sum: number, e: any) => sum + Number(e.amount), 0) || 0))).toLocaleString()}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
