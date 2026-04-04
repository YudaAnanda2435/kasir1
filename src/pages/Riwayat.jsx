import { useState, useMemo } from "react";
import {
  Trash2,
  Receipt,
  Clock,
  Download,
  Calendar,
  FileText,
  Table,
} from "lucide-react";
import * as api from "../services/api";

const formatRupiah = (angka) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(angka || 0);
};

export default function Riwayat({ transactions, fetchData }) {
  const sekarang = new Date();
  const awalBulan = new Date(sekarang.getFullYear(), sekarang.getMonth(), 2)
    .toISOString()
    .split("T")[0];
  const hariIni = sekarang.toISOString().split("T")[0];

  const [startDate, setStartDate] = useState(awalBulan);
  const [endDate, setEndDate] = useState(hariIni);
  const [isDateOpen, setIsDateOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);

  const filteredTransactions = useMemo(() => {
    if (!startDate || !endDate) return transactions;

    const startWaktu = new Date(startDate).setHours(0, 0, 0, 0);
    const endWaktu = new Date(endDate).setHours(23, 59, 59, 999);

    return transactions.filter((t) => {
      const tglTrans = new Date(t.tanggal).getTime();
      return tglTrans >= startWaktu && tglTrans <= endWaktu;
    });
  }, [transactions, startDate, endDate]);

  const totalOmzet = filteredTransactions.reduce(
    (sum, t) => sum + (Number(t.total_harga) || 0),
    0,
  );
  const totalLaba = filteredTransactions.reduce(
    (sum, t) => sum + (Number(t.laba) || 0),
    0,
  );
  const totalQty = filteredTransactions.reduce(
    (sum, t) => sum + (Number(t.jumlah) || 0),
    0,
  );

  const handleDelete = async (id) => {
    if (
      window.confirm("Batalkan transaksi ini? Stok akan dikembalikan otomatis.")
    ) {
      const res = await api.deleteTransaction(id);
      if (res.status === "success") {
        fetchData();
      }
    }
  };

  const handleExportCSV = () => {
    if (filteredTransactions.length === 0)
      return alert("Tidak ada data untuk diunduh.");

    // Header CSV disesuaikan dengan penambahan Keterangan
    const headers = [
      "Waktu",
      "Nama Produk",
      "Qty",
      "Total Harga",
      "Laba",
      "Keterangan",
    ];
    const csvData = filteredTransactions.map((t) => {
      const waktu = new Date(t.tanggal).toLocaleString("id-ID");
      return `"${waktu}","${t.nama_produk}","${t.jumlah}","${t.total_harga}","${t.laba}","${t.keterangan || "-"}"`;
    });

    const csvContent = [headers.join(","), ...csvData].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Laporan_Penjualan_${startDate}_sd_${endDate}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setIsExportOpen(false);
  };

  const handleExportPDF = () => {
    setIsExportOpen(false);
    window.print();
  };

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
    <>
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #laporan-cetak, #laporan-cetak * { visibility: visible; }
          #laporan-cetak { position: absolute; left: 0; top: 0; width: 100%; padding: 20px; }
          .print-hidden { display: none !important; }
          @page { size: A4 portrait; margin: 10mm; }
        }
      `}</style>

      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print-hidden">
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Receipt className="text-blue-600" /> Riwayat Penjualan
          </h1>

          <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto relative">
            <button
              onClick={() => {
                setIsDateOpen(!isDateOpen);
                setIsExportOpen(false);
              }}
              className="flex-1 w-full md:w-fit md:flex-none flex items-center justify-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2.5 shadow-sm hover:border-blue-500 hover:text-blue-600 transition-all text-sm font-bold text-gray-700"
            >
              <Calendar
                size={18}
                className={isDateOpen ? "text-blue-500" : "text-gray-400"}
              />
              {periodeLabel}
            </button>

            {isDateOpen && (
              <div className="absolute right-0 top-full mt-2 w-72 bg-white border border-gray-200 rounded-2xl shadow-xl p-5 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b pb-3">
                    <h3 className="font-bold text-gray-800">Filter Riwayat</h3>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] font-black text-gray-500 uppercase tracking-wider mb-1.5">
                        Mulai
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
                        Selesai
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
                    Terapkan
                  </button>
                </div>
              </div>
            )}

            <div className="relative w-full md:w-fit flex-1 md:flex-none">
              <button
                onClick={() => {
                  setIsExportOpen(!isExportOpen);
                  setIsDateOpen(false);
                }}
                className="w-full  flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white rounded-xl px-4 py-2.5 shadow-sm transition-all text-sm font-bold"
              >
                <Download size={18} /> Laporan
              </button>

              {isExportOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-gray-200 rounded-2xl shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  <button
                    onClick={handleExportCSV}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-left text-sm font-semibold text-gray-700 transition-colors"
                  >
                    <Table size={16} className="text-green-600" /> Unduh CSV
                    (Excel)
                  </button>
                  <button
                    onClick={handleExportPDF}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-left text-sm font-semibold text-gray-700 transition-colors"
                  >
                    <FileText size={16} className="text-red-600" /> Cetak /
                    Simpan PDF
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div
          id="laporan-cetak"
          className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
        >
          <div className="hidden print:block p-6 border-b border-gray-200 mb-4">
            <h1 className="text-2xl font-black text-gray-800 text-center">
              LAPORAN PENJUALAN KONTER
            </h1>
            <p className="text-center text-gray-500 mt-2 font-medium">
              Periode: {periodeLabel}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse whitespace-nowrap print:whitespace-normal print:text-[10px]">
              <thead className="bg-gray-50 text-gray-400 text-[10px] uppercase font-bold">
                <tr>
                  <th className="p-4 border-b">Waktu</th>
                  <th className="p-4 border-b">Produk</th>
                  <th className="p-4 border-b text-center">Qty</th>
                  <th className="p-4 border-b text-right">Total Harga</th>
                  <th className="p-4 border-b text-right text-green-600">
                    Laba
                  </th>
                  {/* TAMBAHAN: Kolom Keterangan */}
                  <th className="p-4 border-b">Keterangan</th>
                  <th className="p-4 border-b text-center print-hidden">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {[...filteredTransactions].reverse().map((t, index) => (
                  <tr
                    key={t.id || index}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <Clock size={12} className="print-hidden" />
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
                    {/* TAMBAHAN: Data Keterangan */}
                    <td className="p-4 text-sm text-gray-500 max-w-[150px] truncate">
                      {t.keterangan || "-"}
                    </td>
                    <td className="p-4 text-center print-hidden">
                      <button
                        onClick={() => handleDelete(t.id)}
                        className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                        title="Batalkan Transaksi"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredTransactions.length === 0 && (
                  <tr>
                    <td
                      colSpan="7"
                      className="p-10 text-center text-gray-400 font-medium"
                    >
                      Tidak ada transaksi pada rentang tanggal ini.
                    </td>
                  </tr>
                )}
              </tbody>

              {filteredTransactions.length > 0 && (
                <tfoot className="bg-blue-50/50 border-t-2 border-gray-200">
                  <tr>
                    <td
                      colSpan="2"
                      className="p-4 text-right font-black text-gray-700 uppercase text-xs tracking-wider"
                    >
                      Total Keseluruhan
                    </td>
                    <td className="p-4 text-center font-black text-sm text-gray-800">
                      {totalQty}
                    </td>
                    <td className="p-4 text-right font-black text-sm text-blue-700">
                      {formatRupiah(totalOmzet)}
                    </td>
                    <td className="p-4 text-right font-black text-sm text-green-700">
                      +{formatRupiah(totalLaba)}
                    </td>
                    {/* TAMBAHAN: Kolom kosong untuk mengimbangi kolom Keterangan dan Aksi di footer */}
                    <td className="p-4 print-hidden" colSpan="2"></td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>

          <div className="hidden print:flex justify-end gap-10 p-6 mt-4 border-t border-gray-200">
            <div className="text-right">
              <p className="text-sm text-gray-500 font-bold uppercase mb-1">
                Total Omzet
              </p>
              <p className="text-xl font-black text-blue-600">
                {formatRupiah(totalOmzet)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500 font-bold uppercase mb-1">
                Total Laba
              </p>
              <p className="text-xl font-black text-green-600">
                {formatRupiah(totalLaba)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
