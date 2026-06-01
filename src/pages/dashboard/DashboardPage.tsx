import { useTranslation } from "@/providers/LanguageProvider";
import { trpc } from "@/providers/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DollarSign,
  ShoppingCart,
  Package,
  Users,
  UserCircle,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Receipt,
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

function StatCard({ title, value, icon: Icon, trend, trendUp }: any) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <h3 className="text-2xl font-bold mt-1">{value}</h3>
            {trend && (
              <div className={`flex items-center gap-1 text-xs mt-1 ${trendUp ? "text-green-600" : "text-red-600"}`}>
                {trendUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                <span>{trend}</span>
              </div>
            )}
          </div>
          <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
            <Icon className="w-5 h-5 text-orange-600" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { t } = useTranslation();
  const d = t.dashboard;
  const { data: stats, isLoading: statsLoading } = trpc.dashboard.stats.useQuery();
  const { data: chartData } = trpc.dashboard.chartData.useQuery();
  const { data: recentSales } = trpc.dashboard.recentSales.useQuery();
  const { data: lowStock } = trpc.dashboard.lowStock.useQuery();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{d.title}</h1>
        <p className="text-muted-foreground">{format(new Date(), "EEEE, MMMM d, yyyy")}</p>
      </div>

      {/* Stats Grid */}
      {statsLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title={d.revenue} value={`$${Number(stats?.monthlyRevenue || 0).toLocaleString()}`} icon={DollarSign} trend="12%" trendUp />
          <StatCard title={d.sales} value={String(stats?.monthlySalesCount || 0)} icon={ShoppingCart} trend="8%" trendUp />
          <StatCard title={d.products} value={String(stats?.totalProducts || 0)} icon={Package} />
          <StatCard title={d.customers} value={String(stats?.totalCustomers || 0)} icon={Users} />
          <StatCard title={d.employees} value={String(stats?.totalEmployees || 0)} icon={UserCircle} />
          <StatCard title={d.purchases} value={`$${Number(stats?.monthlyPurchases || 0).toLocaleString()}`} icon={Receipt} />
          <StatCard title={d.expenses} value={`$${Number(stats?.monthlyExpenses || 0).toLocaleString()}`} icon={TrendingDown} trendUp={false} />
          <StatCard title={d.lowStock} value={String(lowStock?.length || 0)} icon={AlertTriangle} trendUp={false} />
        </div>
      )}

      {/* Charts */}
      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">{d.monthlyOverview}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData || []}>
                <XAxis dataKey="month" stroke="#888" fontSize={12} />
                <YAxis stroke="#888" fontSize={12} tickFormatter={(v) => `$${v.toLocaleString()}`} />
                <Tooltip formatter={(v: any) => `$${Number(v).toLocaleString()}`} />
                <Bar dataKey="revenue" fill="#f97316" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Low Stock Alert */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-orange-500" />
              {d.lowStock}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-72 overflow-y-auto">
              {lowStock && lowStock.length > 0 ? (
                lowStock.map((p) => (
                  <div key={p.id} className="flex items-center justify-between p-2 rounded-lg bg-muted">
                    <div>
                      <p className="text-sm font-medium">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p.code}</p>
                    </div>
                    <Badge variant="destructive" className="text-xs">
                      {p.stock} / {p.minStock}
                    </Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center">{t.common.noData}</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Sales */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{d.recentSales}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 px-4 font-medium">#</th>
                  <th className="text-left py-2 px-4 font-medium">{t.customers.name}</th>
                  <th className="text-right py-2 px-4 font-medium">{t.pos.total}</th>
                  <th className="text-center py-2 px-4 font-medium">{t.common.status}</th>
                  <th className="text-right py-2 px-4 font-medium">{t.common.date}</th>
                </tr>
              </thead>
              <tbody>
                {recentSales && recentSales.length > 0 ? (
                  recentSales.slice(0, 10).map((s: any) => (
                    <tr key={s.id} className="border-b hover:bg-muted/50">
                      <td className="py-2 px-4">{s.invoiceNumber}</td>
                      <td className="py-2 px-4">{s.customer?.name || "General"}</td>
                      <td className="py-2 px-4 text-right">${Number(s.total).toLocaleString()}</td>
                      <td className="py-2 px-4 text-center">
                        <Badge variant={s.status === "completed" ? "default" : "secondary"} className="text-xs">
                          {s.status}
                        </Badge>
                      </td>
                      <td className="py-2 px-4 text-right text-muted-foreground">
                        {format(new Date(s.createdAt), "MMM d")}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-muted-foreground">{t.common.noData}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
