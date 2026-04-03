import { Trash2, Receipt, Clock } from "lucide-react";
import * as api from "../services/api";

const formatRupiah = (angka) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(angka || 0);
};

export default function Riwayat({ transactions, fetchData }) {
  const handleDelete = async (id) => {
    if (
      window.confirm("Batalkan transaksi ini? Stok akan dikembalikan otomatis.")
    ) {
      const res = await api.deleteTransaction(id);
      if (res.status === "success") {
        fetchData(); // Refresh data dashboard & stok
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Receipt className="text-blue-600" /> Riwayat Penjualan
        </h1>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 text-gray-400 text-[10px] uppercase font-bold">
              <tr>
                <th className="p-4">Waktu</th>
                <th className="p-4">Produk</th>
                <th className="p-4 text-center">Qty</th>
                <th className="p-4 text-right">Total Harga</th>
                <th className="p-4 text-right text-green-600">Laba</th>
                <th className="p-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {[...transactions].reverse().map((t, index) => (
                <tr
                  key={t.id || index}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="p-4">
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <Clock size={12} />
                      {new Date(t.tanggal).toLocaleString("id-ID", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </div>
                  </td>
                  <td className="p-4 font-bold text-sm text-gray-800">
                    {t.nama_produk}
                  </td>
                  <td className="p-4 text-center text-sm">{t.jumlah}</td>
                  <td className="p-4 text-right font-semibold text-sm">
                    {formatRupiah(t.total_harga)}
                  </td>
                  <td className="p-4 text-right font-bold text-sm text-green-600">
                    +{formatRupiah(t.laba)}
                  </td>
                  <td className="p-4 text-center">
                    <button
                      onClick={() => handleDelete(t.id)}
                      className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {transactions.length === 0 && (
                <tr>
                  <td colSpan="6" className="p-10 text-center text-gray-400">
                    Belum ada transaksi
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
