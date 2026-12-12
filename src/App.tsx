import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";

import Home from "./components/home";
import LanguageSelectPage from "@/components/landing/LanguageSelectPage";
import MenuPage from "@/components/menu/MenuPage";

const AdminPage = lazy(() => import("@/components/admin/AdminPage"));
const KitchenPage = lazy(() => import("@/components/kitchen/KitchenPage"));
const SalonPage = lazy(() => import("@/components/salon/SalonPage"));
const WaiterPage = lazy(() => import("@/components/waiter/WaiterPage"));

function App() {
  return (
    <Suspense
      fallback={
        <p className="p-6 text-center text-muted-foreground">Carregando…</p>
      }
    >
      <div className="min-h-screen bg-background">
        <Routes>
          <Route path="/" element={<LanguageSelectPage />} />
          <Route path="/menu" element={<Home />} />
          <Route path="/cardapio" element={<MenuPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/garcom" element={<WaiterPage />} />
          <Route path="/cozinha" element={<KitchenPage />} />
          <Route path="/salao" element={<SalonPage />} />
        </Routes>
      </div>
    </Suspense>
  );
}

export default App;
