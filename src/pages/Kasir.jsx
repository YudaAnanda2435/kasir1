import { useState, useMemo, useEffect } from "react";
import {
  ShoppingCart,
  CheckCircle,
  Search,
  X,
  AlertOctagon,
  Printer,
  Package,
  Tags,
  ChevronDown,
} from "lucide-react";
import * as api from "../services/api";

export default function Kasir({ products, fetchProducts }) {
  const [selectedId, setSelectedId] = useState("");
  const [jumlah, setJumlah] = useState(1);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [catalogSearch, setCatalogSearch] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [receiptData, setReceiptData] = useState(null);

  // State untuk membatasi jumlah produk yang tampil di katalog
  const [visibleCount, setVisibleCount] = useState(12);

  const product = products.find((p) => String(p.id) === String(selectedId));

  const filteredProducts = useMemo(() => {
    if (searchTerm.trim().length < 3) return [];
    const lowerSearch = searchTerm.toLowerCase();
    return products.filter((p) =>
      `${p.merk} ${p.model} ${p.jenis_sparepart}`
        .toLowerCase()
        .includes(lowerSearch),
    );
  }, [products, searchTerm]);

  const catalogFiltered = useMemo(() => {
    const lowerSearch = catalogSearch.toLowerCase();
    return products.filter((p) =>
      `${p.merk} ${p.model} ${p.jenis_sparepart}`
        .toLowerCase()
        .includes(lowerSearch),
    );
  }, [products, catalogSearch]);

  // Reset jumlah tampilan ke 12 setiap kali pengguna melakukan pencarian baru
  useEffect(() => {
    setVisibleCount(12);
  }, [catalogSearch]);

  // Memotong data katalog sesuai batas jumlah tampilan
  const displayedCatalog = catalogFiltered.slice(0, visibleCount);

  const handleSelectProduct = (p) => {
    if (p.stok < 1) return alert("Stok produk ini sedang kosong!");
    setSelectedId(p.id);
    setSearchTerm(`${p.merk} ${p.model} (${p.jenis_sparepart})`);
    setIsDropdownOpen(false);
    setJumlah(1);
  };

  const clearSelection = () => {
    setSelectedId("");
    setSearchTerm("");
    setIsDropdownOpen(false);
  };

  const handleJual = async () => {
    if (!product || jumlah < 1) return alert("Pilih produk & jumlah valid!");
    if (jumlah > product.stok) return alert("Stok barang tidak mencukupi!");

    setLoading(true);
    const labaSatuan = Number(product.harga_jual) - Number(product.harga_beli);
    const totalHarga = product.harga_jual * jumlah;

    const dataTransaksi = {
      id_produk: product.id,
      nama_produk: `${product.merk} ${product.model}`,
      jumlah: jumlah,
      total_harga: totalHarga,
      laba: labaSatuan * jumlah,
      keterangan: product.keterangan || "-",
    };

    const res = await api.checkout(dataTransaksi);
    if (res.status === "success") {
      setReceiptData({
        ...dataTransaksi,
        harga_satuan: product.harga_jual,
        waktu: new Date().toLocaleString("id-ID"),
        kasir: "Admin",
      });
      clearSelection();
      setJumlah(1);
    } else {
      alert("Sistem gagal mencatat transaksi: " + res.message);
    }
    setLoading(false);
  };

  const handleRusak = async () => {
    if (!product || jumlah < 1) return alert("Pilih produk & jumlah valid!");
    if (jumlah > product.stok) return alert("Stok barang tidak mencukupi!");

    const konfirmasi = window.confirm(
      `Catat ${jumlah} unit ${product.merk} ${product.model} sebagai barang rusak? Sistem akan memotong stok dan mengurangi laba bersih.`,
    );
    if (!konfirmasi) return;

    setLoading(true);
    const kerugianModal = Number(product.harga_beli) * jumlah;

    const dataKerusakan = {
      id_produk: product.id,
      nama_produk: `[RUSAK] ${product.merk} ${product.model}`,
      jumlah: jumlah,
      total_harga: 0,
      laba: -kerugianModal,
      keterangan: product.keterangan || "-",
    };

    const res = await api.checkout(dataKerusakan);
    if (res.status === "success") {
      alert("Sistem berhasil mencatat barang rusak.");
      fetchProducts();
      clearSelection();
      setJumlah(1);
    } else {
      alert("Sistem gagal mencatat kerusakan: " + res.message);
    }
    setLoading(false);
  };

  const cetakStruk = () => {
    window.print();
  };

  const tutupStruk = () => {
    setReceiptData(null);
    fetchProducts();
  };

  return (
    <>
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #receipt-box, #receipt-box * { visibility: visible; }
          #receipt-box { position: absolute; left: 0; top: 0; width: 100%; max-width: 300px; margin: 0 auto; padding: 20px; box-shadow: none; }
        }
      `}</style>

      {receiptData && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm print:bg-white print:static">
          <div
            id="receipt-box"
            className="bg-white p-6 rounded-2xl w-80 shadow-2xl print:shadow-none animate-in zoom-in-95 duration-200"
          >
            <div className="text-center mb-4 border-b pb-4 border-dashed border-gray-300">
              <h2 className="text-xl font-black text-gray-800">CELL STOK</h2>
              <p className="text-xs text-gray-500">
                Pusat Sparepart & Servis HP
              </p>
              <p className="text-[10px] text-gray-400 mt-1">
                {receiptData.waktu}
              </p>
            </div>

            <div className="space-y-3 mb-4">
              <div className="text-sm font-bold text-gray-800">
                {receiptData.nama_produk}
              </div>
              <div className="flex justify-between text-xs text-gray-600">
                <span>
                  {receiptData.jumlah} x Rp{" "}
                  {Number(receiptData.harga_satuan).toLocaleString("id-ID")}
                </span>
                <span>
                  Rp {Number(receiptData.total_harga).toLocaleString("id-ID")}
                </span>
              </div>
            </div>

            <div className="border-t border-dashed border-gray-300 pt-3 flex justify-between items-center mb-6">
              <span className="font-bold text-gray-800">TOTAL</span>
              <span className="font-black text-lg text-gray-800">
                Rp {Number(receiptData.total_harga).toLocaleString("id-ID")}
              </span>
            </div>

            <div className="text-center text-[10px] text-gray-500 mb-6">
              Barang yang sudah dibeli tidak dapat ditukar atau dikembalikan
              selain klaim garansi resmi.
            </div>

            <div className="flex gap-3 print:hidden">
              <button
                onClick={tutupStruk}
                className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl text-sm transition-colors"
              >
                Tutup
              </button>
              <button
                onClick={cetakStruk}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 transition-colors shadow-md shadow-blue-200"
              >
                <Printer size={16} /> Cetak
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6 h-full min-h-0 flex-1">
        {/* KOLOM KIRI: Form Kasir */}
        <div className="w-full lg:w-[420px] shrink-0 bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col h-fit">
          <div className="flex items-center gap-3 mb-8 text-blue-600">
            <ShoppingCart size={28} />
            <h1 className="text-2xl font-black text-gray-800 tracking-tight">
              Kasir Konter
            </h1>
          </div>

          <div className="space-y-6">
            <div className="relative">
              <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-2">
                Produk Terpilih
              </label>
              <div className="relative">
                <input
                  type="text"
                  className="w-full p-3.5 pl-11 pr-10 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all font-semibold text-gray-700"
                  placeholder="Ketik atau pilih dari katalog ➔"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setIsDropdownOpen(true);
                    if (selectedId) setSelectedId("");
                  }}
                  onFocus={() => setIsDropdownOpen(true)}
                  onBlur={() => setTimeout(() => setIsDropdownOpen(false), 200)}
                />
                <Search
                  size={18}
                  className="absolute left-4 top-4 text-gray-400"
                />
                {searchTerm && (
                  <button
                    onClick={clearSelection}
                    className="absolute right-3 top-3.5 p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              {isDropdownOpen &&
                searchTerm.trim().length >= 3 &&
                !selectedId && (
                  <div className="absolute z-20 w-full mt-2 bg-white border border-gray-100 rounded-xl shadow-xl max-h-60 overflow-y-auto">
                    {filteredProducts.length > 0 ? (
                      filteredProducts.map((p) => (
                        <div
                          key={p.id}
                          onMouseDown={() => handleSelectProduct(p)}
                          className={`p-3 border-b border-gray-50 last:border-0 cursor-pointer hover:bg-blue-50 transition-colors ${
                            p.stok < 1 ? "opacity-50" : ""
                          }`}
                        >
                          <div className="flex justify-between items-center">
                            <div>
                              <div className="font-bold text-sm text-gray-800">
                                {p.merk} {p.model}
                              </div>
                              <div className="text-[10px] uppercase font-bold text-gray-400 mt-0.5">
                                {p.jenis_sparepart}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-xs font-bold text-blue-600">
                                Rp{" "}
                                {Number(p.harga_jual).toLocaleString("id-ID")}
                              </div>
                              <div
                                className={`text-[10px] font-black uppercase mt-0.5 ${p.stok > 0 ? "text-green-500" : "text-red-500"}`}
                              >
                                Sisa: {p.stok}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-4 text-center text-sm font-medium text-gray-500">
                        Produk tidak ditemukan.
                      </div>
                    )}
                  </div>
                )}
            </div>

            {product && (
              <div className="p-5 bg-blue-50/50 rounded-xl space-y-3 border border-blue-100/50 animate-in fade-in duration-200">
                <div className="flex justify-between items-center text-sm border-b border-blue-100/50 pb-2">
                  <span className="text-blue-800/70 font-semibold">
                    Harga Jual:
                  </span>
                  <span className="font-black text-blue-700 text-lg">
                    Rp {Number(product.harga_jual).toLocaleString("id-ID")}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-blue-800/70 font-semibold">
                    Harga Modal:
                  </span>
                  <span className="font-bold text-slate-500">
                    Rp {Number(product.harga_beli).toLocaleString("id-ID")}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-blue-800/70 font-semibold">
                    Stok Tersedia:
                  </span>
                  <span className="font-bold text-slate-700 bg-white px-2 py-0.5 rounded shadow-sm">
                    {product.stok} Unit
                  </span>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-2">
                Jumlah Item
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setJumlah(Math.max(1, jumlah - 1))}
                  disabled={!product || jumlah <= 1}
                  className="w-12 h-12 rounded-xl bg-slate-100 text-slate-600 font-bold hover:bg-slate-200 disabled:opacity-50 flex items-center justify-center transition-colors"
                >
                  -
                </button>
                <input
                  type="number"
                  className="flex-1 h-12 text-center border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-black text-lg text-gray-800 transition-all"
                  value={jumlah}
                  onChange={(e) => setJumlah(Number(e.target.value))}
                  min="1"
                  disabled={!product}
                />
                <button
                  type="button"
                  onClick={() =>
                    setJumlah(
                      product ? Math.min(product.stok, jumlah + 1) : jumlah + 1,
                    )
                  }
                  disabled={!product || jumlah >= (product?.stok || 0)}
                  className="w-12 h-12 rounded-xl bg-slate-100 text-slate-600 font-bold hover:bg-slate-200 disabled:opacity-50 flex items-center justify-center transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 pt-4 border-t border-gray-100">
              <button
                onClick={handleJual}
                disabled={loading || !product}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 disabled:bg-slate-300 disabled:shadow-none hover:-translate-y-0.5 active:translate-y-0"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    <CheckCircle size={20} /> Jual Sekarang
                  </>
                )}
              </button>

              <button
                onClick={handleRusak}
                disabled={loading || !product}
                className="w-full bg-white border-2 border-red-100 hover:border-red-600 text-red-600 font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:hover:border-red-100 hover:bg-red-50"
              >
                <AlertOctagon size={18} /> Catat Barang Rusak (Loss)
              </button>
            </div>
          </div>
        </div>

        {/* KOLOM KANAN: Katalog Produk */}
        <div className="flex-1 bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col min-h-[500px] lg:min-h-0">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 shrink-0">
            <div>
              <h2 className="text-xl font-bold text-gray-800">
                Katalog Produk
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Pilih barang langsung dari daftar
              </p>
            </div>

            <div className="w-full sm:w-64 relative">
              <Search
                size={18}
                className="absolute left-3.5 top-3 text-gray-400"
              />
              <input
                type="text"
                placeholder="Cari merk, model, jenis..."
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                className="w-full text-[16px] pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm font-medium"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto pr-2 pb-2">
            {displayedCatalog.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {displayedCatalog.map((p) => {
                    const isSelected = String(p.id) === String(selectedId);
                    const isOutOfStock = p.stok < 1;

                    return (
                      <div
                        key={p.id}
                        onClick={() => !isOutOfStock && handleSelectProduct(p)}
                        className={`relative p-4 rounded-xl border-2 transition-all group ${
                          isSelected
                            ? "border-blue-500 bg-blue-50/50 shadow-md shadow-blue-100"
                            : isOutOfStock
                              ? "border-gray-100 bg-gray-50 opacity-60 cursor-not-allowed"
                              : "border-gray-100 bg-white hover:border-blue-300 hover:shadow-md cursor-pointer"
                        }`}
                      >
                        {isSelected && (
                          <div className="absolute top-3 right-3 text-blue-600">
                            <CheckCircle size={20} className="fill-blue-100" />
                          </div>
                        )}

                        <div className="flex items-start gap-3">
                          <div
                            className={`p-2 rounded-lg mt-0.5 ${isSelected ? "bg-blue-100 text-blue-600" : "bg-slate-100 text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-500"}`}
                          >
                            <Package size={20} />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-bold text-gray-800 pr-6 leading-tight">
                              {p.merk} {p.model}
                            </h3>
                            <div className="flex items-center gap-1.5 mt-1.5">
                              <Tags size={12} className="text-gray-400" />
                              <span className="text-[10px] font-black uppercase text-gray-500 tracking-wider">
                                {p.jenis_sparepart}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 flex items-end justify-between pt-3 border-t border-gray-100">
                          <div>
                            <p className="text-[10px] text-gray-400 font-bold uppercase mb-0.5">
                              Harga Jual
                            </p>
                            <p
                              className={`font-black ${isSelected ? "text-blue-700" : "text-gray-800"}`}
                            >
                              Rp {Number(p.harga_jual).toLocaleString("id-ID")}
                            </p>
                          </div>
                          <div
                            className={`text-xs font-bold px-2.5 py-1 rounded-md ${
                              isOutOfStock
                                ? "bg-red-100 text-red-600"
                                : isSelected
                                  ? "bg-blue-200 text-blue-800"
                                  : p.stok < 6
                                    ? "bg-red-100 text-red-700"
                                    : "bg-green-100 text-green-700"
                            }`}
                          >
                            {isOutOfStock ? "HABIS" : `Stok: ${p.stok}`}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Tombol Load More (Lihat Lainnya) */}
                {visibleCount < catalogFiltered.length && (
                  <div className="mt-8 flex justify-center pb-4">
                    <button
                      onClick={() => setVisibleCount((prev) => prev + 12)}
                      className="flex items-center gap-2 bg-white border-2 border-slate-200 hover:border-blue-400 hover:bg-blue-50 text-slate-600 hover:text-blue-600 font-bold px-6 py-2.5 rounded-xl transition-all"
                    >
                      Lihat Lainnya <ChevronDown size={18} />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-gray-200 rounded-2xl">
                <Package size={48} className="text-gray-300 mb-3" />
                <p className="text-gray-500 font-medium">
                  Produk tidak ditemukan di katalog.
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Coba gunakan kata kunci lain seperti merk atau jenis.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
