import { useMemo, useState } from "react";
import {
  Package,
  ShoppingCart,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Briefcase,
  Calendar,
  Layers,
} from "lucide-react";

const formatRupiah = (angka) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(angka || 0);
};

const DashboardCard = ({ title, value, icon, colorClass, subtitle }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4 transition-all hover:shadow-md">
    <div className={`p-4 rounded-xl ${colorClass} shadow-sm`}>{icon}</div>
    <div>
      <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">
        {title}
      </p>
      <h3 className="text-xl font-bold text-gray-800">{value}</h3>
      {subtitle && <p className="text-[10px] text-gray-500 mt-1">{subtitle}</p>}
    </div>
  </div>
);

const Dashboard = ({ products = [], transactions = [] }) => {
  const [filterRange, setFilterRange] = useState("today"); // Default: Hari Ini

  // Logika Filter Transaksi berdasarkan Waktu
  const filteredTransactions = useMemo(() => {
    const sekarang = new Date();
    const mulaiHariIni = new Date(
      sekarang.getFullYear(),
      sekarang.getMonth(),
      sekarang.getDate(),
    ).getTime();

    return transactions.filter((t) => {
      const tglTrans = new Date(t.tanggal).getTime();
      if (filterRange === "today") return tglTrans >= mulaiHariIni;
      if (filterRange === "7days")
        return tglTrans >= mulaiHariIni - 7 * 24 * 60 * 60 * 1000;
      if (filterRange === "30days")
        return tglTrans >= mulaiHariIni - 30 * 24 * 60 * 60 * 1000;
      return true; // "all"
    });
  }, [transactions, filterRange]);

  // Kalkulasi Statistik
  const stats = useMemo(() => {
    // Data Inventaris (Statis/Semua)
    const totalJenis = products.length;
    const totalStokGudang = products.reduce(
      (sum, p) => sum + (Number(p.stok) || 0),
      0,
    );
    const modalMengendap = products.reduce(
      (sum, p) => sum + (Number(p.harga_beli) || 0) * (Number(p.stok) || 0),
      0,
    );

    // Data Penjualan (Tergantung Filter)
    const unitTerjual = filteredTransactions.reduce(
      (sum, t) => sum + (Number(t.jumlah) || 0),
      0,
    );
    const labaBersih = filteredTransactions.reduce(
      (sum, t) => sum + (Number(t.laba) || 0),
      0,
    );
    const omzetTotal = filteredTransactions.reduce(
      (sum, t) => sum + (Number(t.total_harga) || 0),
      0,
    );

    return {
      totalJenis,
      totalStokGudang,
      modalMengendap,
      unitTerjual,
      labaBersih,
      omzetTotal,
    };
  }, [products, filteredTransactions]);

  const stokKritis = products.filter((p) => (Number(p.stok) || 0) < 3);

  return (
    <div className="space-y-8">
      {/* Header & Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Analisis Penjualan
          </h1>
          <p className="text-sm text-gray-500">
            Pantau performa konter Anda secara real-time.
          </p>
        </div>

        <div className="flex items-center bg-white border border-gray-200 rounded-xl p-1.5 shadow-sm">
          <Calendar size={16} className="ml-2 text-gray-400" />
          <select
            value={filterRange}
            onChange={(e) => setFilterRange(e.target.value)}
            className="bg-transparent px-3 py-1.5 text-sm font-semibold text-gray-700 outline-none cursor-pointer"
          >
            <option value="today">Hari Ini</option>
            <option value="7days">7 Hari Terakhir</option>
            <option value="30days">30 Hari Terakhir</option>
            <option value="all">Semua Waktu</option>
          </select>
        </div>
      </div>

      {/* Baris 1: Kinerja Keuangan (Hasil Jualan) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <DashboardCard
          title={`Laba Bersih (${filterRange})`}
          value={formatRupiah(stats.labaBersih)}
          icon={<TrendingUp size={24} className="text-green-600" />}
          colorClass="bg-green-100"
          subtitle="Keuntungan bersih yang diterima"
        />
        <DashboardCard
          title={`Total Omzet (${filterRange})`}
          value={formatRupiah(stats.omzetTotal)}
          icon={<DollarSign size={24} className="text-blue-600" />}
          colorClass="bg-blue-100"
          subtitle="Total uang masuk dari kasir"
        />
        <DashboardCard
          title={`Produk Terjual (${filterRange})`}
          value={`${stats.unitTerjual} Unit`}
          icon={<ShoppingCart size={24} className="text-orange-600" />}
          colorClass="bg-orange-100"
          subtitle="Jumlah item keluar dari toko"
        />
      </div>

      {/* Baris 2: Status Inventaris (Kesehatan Stok) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <DashboardCard
          title="Nilai Aset Modal"
          value={formatRupiah(stats.modalMengendap)}
          icon={<Briefcase size={24} className="text-slate-600" />}
          colorClass="bg-slate-100"
          subtitle="Modal yang masih dalam bentuk barang"
        />
        <DashboardCard
          title="Total Stok Barang"
          value={`${stats.totalStokGudang} Pcs`}
          icon={<Layers size={24} className="text-indigo-600" />}
          colorClass="bg-indigo-100"
          subtitle="Total semua unit di rak"
        />
        <DashboardCard
          title="Jenis Sparepart"
          value={`${stats.totalJenis} Macam`}
          icon={<Package size={24} className="text-purple-600" />}
          colorClass="bg-purple-100"
          subtitle="Variasi produk yang tersedia"
        />
      </div>

      {/* Peringatan Stok Kritis */}
      {stokKritis.length > 0 && (
        <div className="bg-red-50 border border-red-100 p-6 rounded-2xl shadow-sm">
          <div className="flex items-center space-x-2 text-red-700 font-bold mb-5">
            <AlertTriangle size={20} className="animate-bounce" />
            <h2 className="text-lg">Peringatan: Segera Re-Stok!</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stokKritis.map((item, index) => (
              <div
                key={item.id || index}
                className="bg-white p-4 rounded-xl border border-red-100 flex justify-between items-center transition-transform hover:scale-105"
              >
                <div>
                  <div className="font-bold text-gray-800 text-sm">
                    {item.merk}
                  </div>
                  <div className="text-[10px] text-gray-500 font-medium uppercase tracking-tighter">
                    {item.model}
                  </div>
                </div>
                <div className="bg-red-600 text-white text-[10px] px-2 py-1.5 rounded-lg font-black min-w-[35px] text-center">
                  SISA {item.stok}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
