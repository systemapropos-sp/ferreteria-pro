import { useState, useEffect, useCallback, type ReactNode } from "react";
import { useNavigate, useLocation } from "react-router";
import { useTranslation } from "@/providers/LanguageProvider";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  UserCircle,
  Truck,
  ShoppingBag,
  Receipt,
  GitBranch,
  ArrowLeftRight,
  BarChart3,
  Settings,
  Bell,
  LogOut,
  Search,
  ChevronLeft,
  ChevronRight,
  Keyboard,
  Globe,
  Store,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const sidebarItems = [
  { path: "/dashboard", icon: LayoutDashboard, key: "dashboard" },
  { path: "/pos", icon: ShoppingCart, key: "pos" },
  { path: "/products", icon: Package, key: "products" },
  { path: "/customers", icon: Users, key: "customers" },
  { path: "/employees", icon: UserCircle, key: "employees" },
  { path: "/suppliers", icon: Truck, key: "suppliers" },
  { path: "/purchases", icon: ShoppingBag, key: "purchases" },
  { path: "/expenses", icon: Receipt, key: "expenses" },
  { path: "/branches", icon: GitBranch, key: "branches" },
  { path: "/transfers", icon: ArrowLeftRight, key: "transfers" },
  { path: "/reports", icon: BarChart3, key: "reports" },
];

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { t, language, setLanguage } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const { data: unreadNotifs } = trpc.notification.unread.useQuery();
  const utils = trpc.useUtils();

  const markAllRead = trpc.notification.markAllRead.useMutation({
    onSuccess: () => utils.notification.unread.invalidate(),
  });

  // Ctrl+K shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setShortcutsOpen(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const handleSearch = useCallback((path: string) => {
    setSearchOpen(false);
    setSearchQuery("");
    navigate(path);
  }, [navigate]);

  const filteredItems = sidebarItems.filter((item) => {
    const label = t.nav[item.key as keyof typeof t.nav] || "";
    return label.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const notifCount = unreadNotifs?.length || 0;

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <aside
        className={`bg-card border-r border-border flex flex-col transition-all duration-300 ${
          sidebarCollapsed ? "w-16" : "w-64"
        }`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 p-4 border-b border-border">
          <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center flex-shrink-0">
            <Store className="w-5 h-5 text-white" />
          </div>
          {!sidebarCollapsed && (
            <span className="font-bold text-lg truncate">{t.appName}</span>
          )}
        </div>

        {/* Nav Items */}
        <nav className="flex-1 py-4 space-y-1 overflow-y-auto">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const label = t.nav[item.key as keyof typeof t.nav] || item.key;
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-accent ${
                  isActive ? "bg-orange-50 text-orange-600 border-r-2 border-orange-500 dark:bg-orange-950/30" : "text-muted-foreground"
                } ${sidebarCollapsed ? "justify-center" : ""}`}
                title={label}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {!sidebarCollapsed && <span className="truncate">{label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="p-2 border-t border-border space-y-1">
          <button
            onClick={() => navigate("/settings")}
            className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm text-muted-foreground hover:bg-accent transition-colors ${
              sidebarCollapsed ? "justify-center" : ""
            }`}
          >
            <Settings className="w-5 h-5" />
            {!sidebarCollapsed && <span>{t.nav.settings}</span>}
          </button>
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm text-muted-foreground hover:bg-accent transition-colors ${
              sidebarCollapsed ? "justify-center" : ""
            }`}
          >
            {sidebarCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
            {!sidebarCollapsed && <span>Collapse</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="h-14 bg-card border-b border-border flex items-center justify-between px-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-muted text-muted-foreground text-sm hover:bg-accent transition-colors"
            >
              <Search className="w-4 h-4" />
              <span>{t.nav.search}</span>
              <kbd className="ml-2 px-1.5 py-0.5 text-xs bg-background rounded border">Ctrl K</kbd>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* Language */}
            <button
              onClick={() => setLanguage(language === "es" ? "en" : "es")}
              className="p-2 rounded-md hover:bg-accent transition-colors"
              title="Toggle language"
            >
              <Globe className="w-5 h-5 text-muted-foreground" />
            </button>

            {/* Notifications */}
            <button
              onClick={() => setNotifOpen(!notifOpen)}
              className="relative p-2 rounded-md hover:bg-accent transition-colors"
            >
              <Bell className="w-5 h-5 text-muted-foreground" />
              {notifCount > 0 && (
                <Badge className="absolute -top-0.5 -right-0.5 w-4 h-4 p-0 text-[10px] flex items-center justify-center bg-red-500">
                  {notifCount}
                </Badge>
              )}
            </button>

            {/* User */}
            <div className="flex items-center gap-2 ml-2">
              <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-white text-sm font-medium">
                {user?.name?.[0] || "U"}
              </div>
              <span className="text-sm font-medium hidden lg:block">{user?.name || "User"}</span>
            </div>

            <button
              onClick={logout}
              className="p-2 rounded-md hover:bg-accent transition-colors ml-2"
              title={t.nav.logout}
            >
              <LogOut className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>

      {/* Search Dialog */}
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="sm:max-w-lg p-0 gap-0">
          <div className="p-4 border-b">
            <div className="flex items-center gap-2">
              <Search className="w-5 h-5 text-muted-foreground" />
              <input
                autoFocus
                className="flex-1 bg-transparent outline-none text-lg"
                placeholder={t.nav.search}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <kbd className="px-2 py-1 text-xs bg-muted rounded">ESC</kbd>
            </div>
          </div>
          <div className="max-h-80 overflow-y-auto p-2">
            {filteredItems.map((item) => {
              const Icon = item.icon;
              const label = t.nav[item.key as keyof typeof t.nav] || item.key;
              return (
                <button
                  key={item.path}
                  onClick={() => handleSearch(item.path)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md hover:bg-accent text-left transition-colors"
                >
                  <Icon className="w-5 h-5 text-muted-foreground" />
                  <span className="text-sm">{label}</span>
                </button>
              );
            })}
            {filteredItems.length === 0 && (
              <div className="p-4 text-center text-muted-foreground text-sm">{t.common.noData}</div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Shortcuts Button */}
      <button
        onClick={() => setShortcutsOpen(true)}
        className="fixed bottom-6 right-6 p-3 rounded-full bg-orange-500 text-white shadow-lg hover:bg-orange-600 transition-colors z-50"
        title="Keyboard Shortcuts"
      >
        <Keyboard className="w-5 h-5" />
      </button>

      {/* Shortcuts Dialog */}
      <Dialog open={shortcutsOpen} onOpenChange={setShortcutsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Keyboard className="w-5 h-5" />
              {t.nav.shortcuts}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-sm">{t.nav.search}</span>
              <kbd className="px-2 py-1 text-xs bg-muted rounded">Ctrl K</kbd>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-sm">{t.nav.dashboard}</span>
              <kbd className="px-2 py-1 text-xs bg-muted rounded">Alt 1</kbd>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-sm">{t.nav.pos}</span>
              <kbd className="px-2 py-1 text-xs bg-muted rounded">Alt 2</kbd>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-sm">{t.nav.products}</span>
              <kbd className="px-2 py-1 text-xs bg-muted rounded">Alt 3</kbd>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-sm">{t.nav.notifications}</span>
              <kbd className="px-2 py-1 text-xs bg-muted rounded">Alt N</kbd>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-sm">{t.settings.language}</span>
              <div className="flex gap-1">
                <kbd className="px-2 py-1 text-xs bg-muted rounded">Ctrl L</kbd>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Notifications Dropdown */}
      {notifOpen && (
        <div className="fixed top-14 right-4 w-80 bg-card border rounded-lg shadow-lg z-50">
          <div className="flex items-center justify-between p-3 border-b">
            <span className="font-medium text-sm">{t.nav.notifications}</span>
            <button onClick={() => markAllRead.mutate()} className="text-xs text-orange-500 hover:underline">
              Marcar leídas
            </button>
          </div>
          <div className="max-h-64 overflow-y-auto">
            {unreadNotifs && unreadNotifs.length > 0 ? (
              unreadNotifs.map((n) => (
                <div key={n.id} className="p-3 border-b hover:bg-accent cursor-pointer" onClick={() => setNotifOpen(false)}>
                  <p className="text-sm font-medium">{n.title}</p>
                  <p className="text-xs text-muted-foreground mt-1">{n.message}</p>
                </div>
              ))
            ) : (
              <div className="p-4 text-center text-sm text-muted-foreground">Sin notificaciones</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
