import { useTranslation } from "@/providers/LanguageProvider";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Globe, UserCircle, Building2, Bell, Palette } from "lucide-react";

export default function SettingsPage() {
  const { t, language, setLanguage } = useTranslation();
  const { user } = useAuth();
  const p = t.settings;
  // settings translations accessed via t.settings

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{p.title}</h1>
      <Tabs defaultValue="language">
        <TabsList className="grid w-full grid-cols-4 lg:grid-cols-5">
          <TabsTrigger value="language"><Globe className="w-4 h-4 mr-1" />{p.language}</TabsTrigger>
          <TabsTrigger value="profile"><UserCircle className="w-4 h-4 mr-1" />{p.profile}</TabsTrigger>
          <TabsTrigger value="business"><Building2 className="w-4 h-4 mr-1" />{p.business}</TabsTrigger>
          <TabsTrigger value="notifications"><Bell className="w-4 h-4 mr-1" />{p.notifications}</TabsTrigger>
          <TabsTrigger value="theme"><Palette className="w-4 h-4 mr-1" />{p.theme}</TabsTrigger>
        </TabsList>

        <TabsContent value="language" className="space-y-4">
          <Card>
            <CardHeader><CardTitle>{p.language}</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg border hover:bg-accent cursor-pointer" onClick={() => setLanguage("es")}>
                <div>
                  <p className="font-medium">{p.spanish}</p>
                  <p className="text-sm text-muted-foreground">Español</p>
                </div>
                <div className={`w-5 h-5 rounded-full border-2 ${language === "es" ? "border-orange-500 bg-orange-500" : "border-muted"}`} />
              </div>
              <div className="flex items-center justify-between p-4 rounded-lg border hover:bg-accent cursor-pointer" onClick={() => setLanguage("en")}>
                <div>
                  <p className="font-medium">{p.english}</p>
                  <p className="text-sm text-muted-foreground">English</p>
                </div>
                <div className={`w-5 h-5 rounded-full border-2 ${language === "en" ? "border-orange-500 bg-orange-500" : "border-muted"}`} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="profile" className="space-y-4">
          <Card>
            <CardHeader><CardTitle>{p.profile}</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-orange-500 flex items-center justify-center text-white text-2xl font-bold">
                  {user?.name?.[0] || "U"}
                </div>
                <div>
                  <p className="font-semibold text-lg">{user?.name || "User"}</p>
                  <p className="text-sm text-muted-foreground">{user?.email || ""}</p>
                  <p className="text-sm text-muted-foreground capitalize">{user?.role || "user"}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div className="space-y-2">
                  <Label>Nombre</Label>
                  <input className="w-full h-10 rounded-md border bg-background px-3" defaultValue={user?.name || ""} />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <input className="w-full h-10 rounded-md border bg-background px-3" defaultValue={user?.email || ""} readOnly />
                </div>
              </div>
              <div className="flex justify-end">
                <Button>{t.common.save}</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="business" className="space-y-4">
          <Card>
            <CardHeader><CardTitle>{p.business}</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Nombre del Negocio</Label>
                  <input className="w-full h-10 rounded-md border bg-background px-3" defaultValue="Ferreteria Pro" />
                </div>
                <div className="space-y-2">
                  <Label>RNC</Label>
                  <input className="w-full h-10 rounded-md border bg-background px-3" defaultValue="101-12345-6" />
                </div>
                <div className="space-y-2">
                  <Label>Teléfono</Label>
                  <input className="w-full h-10 rounded-md border bg-background px-3" defaultValue="(809) 555-0123" />
                </div>
                <div className="space-y-2">
                  <Label>ITBIS (%)</Label>
                  <input className="w-full h-10 rounded-md border bg-background px-3" defaultValue="18" type="number" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Dirección</Label>
                <input className="w-full h-10 rounded-md border bg-background px-3" defaultValue="Av. Principal #123, Santo Domingo" />
              </div>
              <div className="flex justify-end">
                <Button>{t.common.save}</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader><CardTitle>{p.notifications}</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: "Stock bajo", desc: "Notificar cuando un producto tenga stock bajo" },
                { label: "Nueva venta", desc: "Notificar al completar una venta" },
                { label: "Pagos de nómina", desc: "Recordatorio de pagos de nómina" },
                { label: "Préstamos", desc: "Notificar sobre préstamos activos" },
                { label: "Transferencias", desc: "Notificar sobre transferencias entre sucursales" },
              ].map((n) => (
                <div key={n.label} className="flex items-center justify-between py-2 border-b">
                  <div>
                    <p className="font-medium">{n.label}</p>
                    <p className="text-sm text-muted-foreground">{n.desc}</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="theme" className="space-y-4">
          <Card>
            <CardHeader><CardTitle>{p.theme}</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg border bg-background hover:shadow-md cursor-pointer transition-shadow">
                  <div className="w-full h-20 rounded bg-white border mb-2" />
                  <p className="font-medium text-center">{p.light}</p>
                </div>
                <div className="p-4 rounded-lg border bg-card hover:shadow-md cursor-pointer transition-shadow">
                  <div className="w-full h-20 rounded bg-slate-900 border mb-2" />
                  <p className="font-medium text-center">{p.dark}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
