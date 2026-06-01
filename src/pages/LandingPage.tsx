import { useNavigate } from "react-router";
import { useTranslation } from "@/providers/LanguageProvider";
import { Button } from "@/components/ui/button";
import {
  Store,
  ArrowRight,
  Wrench,
  Truck,
  MessageSquare,
  Phone,
  MapPin,
  Clock,
  Hammer,
} from "lucide-react";
import { motion } from "framer-motion";

const products = [
  { name: "Taladro Inalámbrico", price: "$4,500", image: "/images/products/drill.jpg", category: "Herramientas Eléctricas" },
  { name: "Llave Ajustable", price: "$350", image: "/images/products/wrench.jpg", category: "Herramientas Manuales" },
  { name: "Destornilladores Set", price: "$650", image: "/images/products/screwdrivers.jpg", category: "Herramientas Manuales" },
  { name: "Martillo Profesional", price: "$280", image: "/images/products/hammer.jpg", category: "Herramientas Manuales" },
  { name: "Cinta Métrica 5m", price: "$150", image: "/images/products/tape-measure.jpg", category: "Medición" },
  { name: "Caja de Herramientas", price: "$2,800", image: "/images/products/toolbox.jpg", category: "Almacenamiento" },
  { name: "Equipo de Seguridad", price: "$1,200", image: "/images/products/safety.jpg", category: "Seguridad" },
  { name: "Pintura y Brochas", price: "$890", image: "/images/products/paint.jpg", category: "Pintura" },
];

const services = [
  { icon: Wrench, title: "qualityTools", desc: "qualityToolsDesc" },
  { icon: Truck, title: "fastDelivery", desc: "fastDeliveryDesc" },
  { icon: MessageSquare, title: "expertAdvice", desc: "expertAdviceDesc" },
];

export default function LandingPage() {
  const { t, language, setLanguage } = useTranslation();
  const navigate = useNavigate();
  const l = t.landing;

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="fixed top-0 w-full bg-background/80 backdrop-blur-md border-b z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center">
              <Store className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl">{t.appName}</span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm">
            <a href="#products" className="text-muted-foreground hover:text-foreground transition-colors">{l.products}</a>
            <a href="#services" className="text-muted-foreground hover:text-foreground transition-colors">{l.services}</a>
            <a href="#contact" className="text-muted-foreground hover:text-foreground transition-colors">{l.contact}</a>
            <button onClick={() => setLanguage(language === "es" ? "en" : "es")} className="text-muted-foreground hover:text-foreground">
              {language === "es" ? "EN" : "ES"}
            </button>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => navigate("/login")}>
              {l.enterPOS}
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-24 pb-16 relative overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="/images/hero-bg.jpg"
            alt="Hero"
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/80 to-background" />
        </div>
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-3xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-100 text-orange-700 text-sm font-medium mb-6">
              <Hammer className="w-4 h-4" />
              {language === "es" ? "Desde 1995 - Calidad Garantizada" : "Since 1995 - Quality Guaranteed"}
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              {l.heroTitle}
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8">
              {l.heroSubtitle}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="bg-orange-500 hover:bg-orange-600" onClick={() => navigate("/login")}>
                {l.enterPOS}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })}>
                {l.exploreProducts}
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="py-16 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            {services.map((s, i) => (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card rounded-xl p-6 border text-center"
              >
                <div className="w-12 h-12 rounded-lg bg-orange-100 flex items-center justify-center mx-auto mb-4">
                  <s.icon className="w-6 h-6 text-orange-600" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{(l as any)[s.title]}</h3>
                <p className="text-muted-foreground text-sm">{(l as any)[s.desc]}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Products */}
      <section id="products" className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">{l.ourProducts}</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              {language === "es" ? "Encuentra todo lo que necesitas para tus proyectos de construcción y reparación." : "Find everything you need for your construction and repair projects."}
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((p, i) => (
              <motion.div
                key={p.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="bg-card rounded-xl border overflow-hidden group hover:shadow-lg transition-shadow"
              >
                <div className="aspect-square overflow-hidden bg-muted">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4">
                  <p className="text-xs text-orange-600 font-medium">{p.category}</p>
                  <h3 className="font-semibold mt-1">{p.name}</h3>
                  <p className="text-lg font-bold text-orange-600 mt-2">{p.price}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-orange-500 text-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: "29+", label: language === "es" ? "Años de Experiencia" : "Years Experience" },
              { value: "15K+", label: language === "es" ? "Productos" : "Products" },
              { value: "50K+", label: language === "es" ? "Clientes" : "Customers" },
              { value: "5", label: language === "es" ? "Sucursales" : "Branches" },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="text-4xl font-bold">{stat.value}</div>
                <div className="text-orange-100 text-sm mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-16 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">{l.contactUs}</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-3xl mx-auto">
            <div className="flex items-center gap-4 bg-card p-4 rounded-xl border">
              <MapPin className="w-5 h-5 text-orange-500" />
              <div>
                <p className="text-sm text-muted-foreground">{l.contact}</p>
                <p className="font-medium text-sm">{l.address}</p>
              </div>
            </div>
            <div className="flex items-center gap-4 bg-card p-4 rounded-xl border">
              <Phone className="w-5 h-5 text-orange-500" />
              <div>
                <p className="text-sm text-muted-foreground">{l.phone}</p>
                <p className="font-medium text-sm">(809) 555-0123</p>
              </div>
            </div>
            <div className="flex items-center gap-4 bg-card p-4 rounded-xl border">
              <Clock className="w-5 h-5 text-orange-500" />
              <div>
                <p className="text-sm text-muted-foreground">{l.hours}</p>
                <p className="font-medium text-sm">8:00 AM - 6:00 PM</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-card border-t">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-orange-500 flex items-center justify-center">
              <Store className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold">{t.appName}</span>
          </div>
          <p className="text-sm text-muted-foreground">
            &copy; 2026 {t.appName}. {l.allRights}
          </p>
        </div>
      </footer>
    </div>
  );
}
