import { useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "@/providers/LanguageProvider";
import { Button } from "@/components/ui/button";
import { Store, Delete } from "lucide-react";
import { motion } from "framer-motion";

export default function Login() {
  const { t, language, setLanguage } = useTranslation();
  const navigate = useNavigate();
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);

  const handleNumber = useCallback((num: string) => {
    setError(false);
    setPin((prev) => {
      if (prev.length >= 4) return prev;
      return prev + num;
    });
  }, []);

  const handleDelete = useCallback(() => {
    setError(false);
    setPin((prev) => prev.slice(0, -1));
  }, []);

  // Auto-login when 4 digits entered
  useEffect(() => {
    if (pin.length === 4) {
      // For demo: any 4-digit PIN works, except 0000
      if (pin !== "0000") {
        setTimeout(() => {
          navigate("/dashboard");
        }, 300);
      } else {
        setError(true);
        setTimeout(() => setPin(""), 500);
      }
    }
  }, [pin, navigate]);

  // Keyboard support
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key >= "0" && e.key <= "9") handleNumber(e.key);
      if (e.key === "Backspace") handleDelete();
      if (e.key === "Enter" && pin.length === 4) {
        if (pin !== "0000") navigate("/dashboard");
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleNumber, handleDelete, pin, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-background">
      {/* Background Image with transparency */}
      <div className="absolute inset-0 z-0">
        <img
          src="/images/hero-bg.jpg"
          alt="Background"
          className="w-full h-full object-cover opacity-10"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-orange-50/50 via-background/80 to-blue-50/50" />
      </div>

      <div className="relative z-10 w-full max-w-md px-4">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="w-16 h-16 rounded-2xl bg-orange-500 flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Store className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold">{t.appName}</h1>
          <p className="text-muted-foreground mt-1">{t.auth.welcome}</p>
        </motion.div>

        {/* PIN Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card/80 backdrop-blur-sm rounded-2xl border shadow-xl p-6"
        >
          <p className="text-center text-sm text-muted-foreground mb-6">
            {t.auth.enterPin}
          </p>

          {/* PIN Dots */}
          <div className="flex justify-center gap-4 mb-8">
            {[0, 1, 2, 3].map((i) => (
              <motion.div
                key={i}
                className={`w-4 h-4 rounded-full border-2 transition-all ${
                  i < pin.length
                    ? error
                      ? "bg-red-500 border-red-500"
                      : "bg-orange-500 border-orange-500"
                    : "border-muted-foreground"
                }`}
                animate={error && i < pin.length ? { x: [0, -10, 10, -10, 0] } : {}}
                transition={{ duration: 0.3 }}
              />
            ))}
          </div>

          {error && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center text-red-500 text-sm mb-4"
            >
              {t.auth.invalidPin}
            </motion.p>
          )}

          {/* Keypad */}
          <div className="grid grid-cols-3 gap-3 mb-4">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
              <button
                key={num}
                onClick={() => handleNumber(num)}
                className="h-14 rounded-xl bg-muted hover:bg-accent text-lg font-semibold transition-colors active:scale-95"
              >
                {num}
              </button>
            ))}
            <button
              onClick={() => setLanguage(language === "es" ? "en" : "es")}
              className="h-14 rounded-xl bg-muted hover:bg-accent text-sm font-medium transition-colors"
            >
              {language === "es" ? "EN" : "ES"}
            </button>
            <button
              onClick={() => handleNumber("0")}
              className="h-14 rounded-xl bg-muted hover:bg-accent text-lg font-semibold transition-colors active:scale-95"
            >
              0
            </button>
            <button
              onClick={handleDelete}
              className="h-14 rounded-xl bg-muted hover:bg-accent flex items-center justify-center transition-colors active:scale-95"
            >
              <Delete className="w-5 h-5" />
            </button>
          </div>

          <p className="text-center text-xs text-muted-foreground">
            {t.auth.loginWithOAuth}
          </p>
          <Button
            variant="outline"
            className="w-full mt-2"
            onClick={() => navigate("/dashboard")}
          >
            {language === "es" ? "Acceder como Administrador" : "Login as Admin"}
          </Button>
        </motion.div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          PIN de demostración: cualquier código excepto 0000
        </p>
      </div>
    </div>
  );
}
