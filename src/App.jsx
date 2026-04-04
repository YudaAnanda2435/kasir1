import { useState, useEffect } from "react";
import {
  Package,
  LayoutDashboard,
  ShoppingCart,
  Database,
  Receipt,
  LogOut,
  Menu,
  X,
} from "lucide-react";

import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Kasir from "./pages/Kasir";
import Riwayat from "./pages/Riwayat";
import Login from "./pages/Login";
import * as api from "./services/api";

export default function App() {
  // Ambil data sesi dari localStorage sebagai nilai awal state
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => localStorage.getItem("isLoggedIn") === "true",
  );
  const [userRole, setUserRole] = useState(
    () => localStorage.getItem("userRole") || "",
  );
  const [userName, setUserName] = useState(
    () => localStorage.getItem("userName") || "",
  );

  // Atur tab otomatis saat pertama kali dimuat berdasarkan peran
  const [activeTab, setActiveTab] = useState(() =>
    localStorage.getItem("userRole") === "admin" ? "dashboard" : "kasir",
  );

  const [products, setProducts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // State untuk mengontrol hamburger menu di layar mobile
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [prodData, transData] = await Promise.all([
        api.getProducts(),
        api.getTransactions(),
      ]);
      setProducts(prodData ? [...prodData].reverse() : []);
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

    const initialTab = role === "admin" ? "dashboard" : "kasir";
    setActiveTab(initialTab);

    // Simpan data login ke memori browser
    localStorage.setItem("isLoggedIn", "true");
    localStorage.setItem("userRole", role);
    localStorage.setItem("userName", name);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserRole("");
    setUserName("");
    setProducts([]);
    setTransactions([]);

    // Hapus data login dari memori browser saat keluar
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userName");
  };

  // Fungsi khusus untuk berpindah tab sekaligus menutup menu di HP
  const handleNavigation = (tab) => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
  };

  if (!isLoggedIn) {
    return <Login onLoginSuccess={handleLogin} />;
  }

  return (
    <div className="h-screen overflow-hidden bg-gray-50 flex flex-col md:flex-row font-helvetica text-gray-800">
      {/* Header Mobile (Hanya tampil di layar kecil) */}
      <div className="md:hidden flex items-center justify-between bg-slate-900 text-white p-4 shadow-md z-20 shrink-0">
        <div className="flex items-center gap-2">
          <Package className="text-blue-400" size={24} />
          <h1 className="text-lg font-bold tracking-wider">CELL STOK</h1>
        </div>
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-1 text-slate-300 hover:text-white transition-colors"
        >
          {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Area Gelap Latar Belakang (Overlay) saat menu terbuka di HP */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar Navigasi (Hamburger di HP, Permanen di Laptop) */}
      <aside
        className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-white shadow-2xl flex flex-col 
        transform transition-transform duration-300 ease-in-out
        md:relative md:translate-x-0 md:shadow-xl
        ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"}
      `}
      >
        <div className="p-6 hidden md:block">
          <h2 className="text-xl font-bold tracking-wider flex items-center">
            <Package className="mr-3 text-blue-400" /> CELL STOK
          </h2>
          <p className="text-slate-400 text-[10px] uppercase tracking-widest mt-1 font-semibold">
            Halo, {userName} ({userRole})
          </p>
        </div>

        {/* Profil pengguna untuk versi mobile */}
        <div className="p-6 md:hidden border-b border-slate-800 mb-2">
          <p className="text-slate-400 text-[10px] uppercase tracking-widest font-bold">
            Masuk Sebagai:
          </p>
          <p className="text-lg font-bold text-white mt-1">{userName}</p>
          <p className="text-sm text-blue-400 capitalize">{userRole}</p>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4 md:mt-0">
          {userRole === "admin" && (
            <button
              onClick={() => handleNavigation("dashboard")}
              className={`w-full flex items-center px-4 py-3 rounded-xl transition-all ${
                activeTab === "dashboard"
                  ? "bg-blue-600 text-white"
                  : "text-slate-400 hover:bg-slate-800"
              }`}
            >
              <LayoutDashboard size={20} className="mr-3" /> Dashboard
            </button>
          )}

          <button
            onClick={() => handleNavigation("kasir")}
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
                onClick={() => handleNavigation("riwayat")}
                className={`w-full flex items-center px-4 py-3 rounded-xl transition-all ${
                  activeTab === "riwayat"
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:bg-slate-800"
                }`}
              >
                <Receipt size={20} className="mr-3" /> Riwayat Transaksi
              </button>

              <button
                onClick={() => handleNavigation("products")}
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

      {/* Konten Utama */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto bg-gray-50 flex flex-col relative z-10">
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
