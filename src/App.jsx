import { useState, useEffect } from "react";
import {
  Package,
  LayoutDashboard,
  ShoppingCart,
  Database,
  Receipt,
  LogOut,
} from "lucide-react";

import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Kasir from "./pages/Kasir";
import Riwayat from "./pages/Riwayat";
import Login from "./pages/Login"; // Impor komponen Login
import * as api from "./services/api";

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [products, setProducts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // State Otentikasi
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState("");
  const [userName, setUserName] = useState("");

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [prodData, transData] = await Promise.all([
        api.getProducts(),
        api.getTransactions(),
      ]);
      setProducts(prodData || []);
      setTransactions(transData || []);
    } catch (error) {
      console.error("Gagal sinkronisasi data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchData();
    }
  }, [isLoggedIn]);

  const handleLogin = (role, name) => {
    setUserRole(role);
    setUserName(name);
    setIsLoggedIn(true);
    // Atur tab awal berdasarkan peran
    setActiveTab(role === "admin" ? "dashboard" : "kasir");
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserRole("");
    setUserName("");
    setProducts([]);
    setTransactions([]);
  };

  // Tampilkan Halaman Login jika belum masuk
  if (!isLoggedIn) {
    return <Login onLoginSuccess={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row font-sans text-gray-800">
      <aside className="w-full md:w-64 bg-slate-900 text-white shadow-xl flex flex-col">
        <div className="p-6">
          <h2 className="text-xl font-bold tracking-wider flex items-center">
            <Package className="mr-3 text-blue-400" /> CELL STOK
          </h2>
          <p className="text-slate-400 text-[10px] uppercase tracking-widest mt-1 font-semibold">
            Halo, {userName} ({userRole})
          </p>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          {/* Admin melihat semua fitur */}
          {userRole === "admin" && (
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`w-full flex items-center px-4 py-3 rounded-xl transition-all ${
                activeTab === "dashboard"
                  ? "bg-blue-600 text-white"
                  : "text-slate-400 hover:bg-slate-800"
              }`}
            >
              <LayoutDashboard size={20} className="mr-3" /> Dashboard
            </button>
          )}

          {/* Admin dan Kasir melihat fitur ini */}
          <button
            onClick={() => setActiveTab("kasir")}
            className={`w-full flex items-center px-4 py-3 rounded-xl transition-all ${
              activeTab === "kasir"
                ? "bg-blue-600 text-white"
                : "text-slate-400 hover:bg-slate-800"
            }`}
          >
            <ShoppingCart size={20} className="mr-3" /> Kasir Penjualan
          </button>

          {userRole === "admin" && (
            <>
              <button
                onClick={() => setActiveTab("riwayat")}
                className={`w-full flex items-center px-4 py-3 rounded-xl transition-all ${
                  activeTab === "riwayat"
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:bg-slate-800"
                }`}
              >
                <Receipt size={20} className="mr-3" /> Riwayat Transaksi
              </button>

              <button
                onClick={() => setActiveTab("products")}
                className={`w-full flex items-center px-4 py-3 rounded-xl transition-all ${
                  activeTab === "products"
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:bg-slate-800"
                }`}
              >
                <Database size={20} className="mr-3" /> Data Stok Produk
              </button>
            </>
          )}
        </nav>

        <div className="p-4 mt-auto">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center px-4 py-3 bg-red-600/20 text-red-400 hover:bg-red-600 hover:text-white rounded-xl transition-all mb-4"
          >
            <LogOut size={18} className="mr-2" /> Keluar
          </button>
          <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
            <div className="flex items-center gap-3">
              <div
                className={`h-2 w-2 rounded-full ${api.API_URL ? "bg-green-400 animate-pulse" : "bg-red-400"}`}
              ></div>
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-slate-300 uppercase">
                  Status Server
                </span>
                <span className="text-[9px] text-slate-500 truncate w-32">
                  {api.API_URL
                    ? "Terhubung ke Google Cloud"
                    : "Koneksi Terputus"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-8 overflow-y-auto bg-gray-50">
        {isLoading ? (
          <div className="h-full flex flex-col items-center justify-center gap-3">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent shadow-sm"></div>
            <p className="text-slate-500 font-medium animate-pulse">
              Menyingkronkan Data...
            </p>
          </div>
        ) : activeTab === "dashboard" && userRole === "admin" ? (
          <Dashboard products={products} transactions={transactions} />
        ) : activeTab === "kasir" ? (
          <Kasir products={products} fetchProducts={fetchData} />
        ) : activeTab === "riwayat" && userRole === "admin" ? (
          <Riwayat transactions={transactions} fetchData={fetchData} />
        ) : activeTab === "products" && userRole === "admin" ? (
          <Products
            products={products}
            fetchProducts={fetchData}
            setProducts={setProducts}
          />
        ) : null}
      </main>
    </div>
  );
}
