import { useMemo, useState } from "react";
import {
  Package,
  ShoppingCart,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Briefcase,
  Layers,
  Calendar,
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
  const hariIni = new Date().toISOString().split("T")[0];
  const [startDate, setStartDate] = useState(hariIni);
  const [endDate, setEndDate] = useState(hariIni);
  const [isDateOpen, setIsDateOpen] = useState(false);

  const filteredTransactions = useMemo(() => {
    if (!startDate || !endDate) return transactions;

    const startWaktu = new Date(startDate).setHours(0, 0, 0, 0);
    const endWaktu = new Date(endDate).setHours(23, 59, 59, 999);

    return transactions.filter((t) => {
      const tglTrans = new Date(t.tanggal).getTime();
      return tglTrans >= startWaktu && tglTrans <= endWaktu;
    });
  }, [transactions, startDate, endDate]);

  const stats = useMemo(() => {
    const totalJenis = products.length;
    const totalStokGudang = products.reduce(
      (sum, p) => sum + (Number(p.stok) || 0),
      0,
    );
    const modalMengendap = products.reduce(
      (sum, p) => sum + (Number(p.harga_beli) || 0) * (Number(p.stok) || 0),
      0,
    );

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

  const stokKritis = products.filter((p) => (Number(p.stok) || 0) < 6);

  const formatDateLabel = (dateString) => {
    if (!dateString) return "";
    const [year, month, day] = dateString.split("-");
    return `${day}/${month}/${year}`;
  };

  const periodeLabel =
    startDate === endDate
      ? formatDateLabel(startDate)
      : `${formatDateLabel(startDate)} - ${formatDateLabel(endDate)}`;

  return (
    <div className="space-y-4 md:space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Analisis Penjualan
          </h1>
          <p className="text-sm text-gray-500">
            Pantau performa konter Anda secara real-time.
          </p>
        </div>

        {/* Tampilan 1 Tombol Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsDateOpen(!isDateOpen)}
            className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2.5 shadow-sm hover:border-blue-500 hover:text-blue-600 transition-all text-sm font-bold text-gray-700 w-full md:w-auto justify-center"
          >
            <Calendar
              size={18}
              className={isDateOpen ? "text-blue-500" : "text-gray-400"}
            />
            {periodeLabel}
          </button>

          {/* Panel Melayang (Popover) */}
          {isDateOpen && (
            <div className="absolute right-0 top-full mt-2 w-72 bg-white border border-gray-200 rounded-2xl shadow-xl p-5 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <h3 className="font-bold text-gray-800">
                    Pilih Rentang Waktu
                  </h3>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-wider mb-1.5">
                      Tanggal Mulai
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 font-semibold text-gray-700"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-wider mb-1.5">
                      Tanggal Selesai
                    </label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 font-semibold text-gray-700"
                    />
                  </div>
                </div>

                <button
                  onClick={() => setIsDateOpen(false)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold py-2.5 rounded-xl transition-colors mt-2"
                >
                  Terapkan Filter
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
        <DashboardCard
          title="Laba Bersih"
          value={formatRupiah(stats.labaBersih)}
          icon={<TrendingUp size={24} className="text-green-600" />}
          colorClass="bg-green-100"
          subtitle={`Periode: ${periodeLabel}`}
        />
        <DashboardCard
          title="Total Omzet"
          value={formatRupiah(stats.omzetTotal)}
          icon={<DollarSign size={24} className="text-blue-600" />}
          colorClass="bg-blue-100"
          subtitle={`Periode: ${periodeLabel}`}
        />
        <DashboardCard
          title="Produk Terjual"
          value={`${stats.unitTerjual} Unit`}
          icon={<ShoppingCart size={24} className="text-orange-600" />}
          colorClass="bg-orange-100"
          subtitle={`Periode: ${periodeLabel}`}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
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
