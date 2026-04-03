import { useState, useMemo } from "react";
import {
  ShoppingCart,
  CheckCircle,
  Search,
  X,
  AlertOctagon,
  Printer,
} from "lucide-react";
import * as api from "../services/api";

export default function Kasir({ products, fetchProducts }) {
  const [selectedId, setSelectedId] = useState("");
  const [jumlah, setJumlah] = useState(1);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [receiptData, setReceiptData] = useState(null);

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

  const handleSelectProduct = (p) => {
    setSelectedId(p.id);
    setSearchTerm(`${p.merk} ${p.model} (${p.jenis_sparepart})`);
    setIsDropdownOpen(false);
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
    };

    const res = await api.checkout(dataTransaksi);
    if (res.status === "success") {
      // Tampilkan struk terlebih dahulu. Jangan panggil fetchProducts() di sini.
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
    };

    const res = await api.checkout(dataKerusakan);
    if (res.status === "success") {
      alert("Sistem berhasil mencatat barang rusak.");
      fetchProducts(); // Refresh langsung karena fitur ini tidak memunculkan struk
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
    fetchProducts(); // Refresh data stok baru dilakukan saat pengguna menutup struk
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
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 print:bg-white print:static">
          <div
            id="receipt-box"
            className="bg-white p-6 rounded-2xl w-80 shadow-2xl print:shadow-none"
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
                className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-lg text-sm transition-colors"
              >
                Tutup
              </button>
              <button
                onClick={cetakStruk}
                className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <Printer size={16} /> Cetak
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-md mx-auto bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
        <div className="flex items-center gap-3 mb-6 text-blue-600">
          <ShoppingCart size={28} />
          <h1 className="text-2xl font-bold text-gray-800">Kasir Konter</h1>
        </div>

        <div className="space-y-5">
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cari & Pilih Produk
            </label>
            <div className="relative">
              <input
                type="text"
                className="w-full p-3 pl-10 pr-10 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                placeholder="Ketik minimal 3 huruf..."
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
                className="absolute left-3 top-3.5 text-gray-400"
              />
              {searchTerm && (
                <button
                  onClick={clearSelection}
                  className="absolute right-3 top-3.5 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            {isDropdownOpen && searchTerm.trim().length >= 3 && (
              <div className="absolute z-10 w-full mt-1 bg-white border rounded-xl shadow-xl max-h-60 overflow-y-auto">
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((p) => (
                    <div
                      key={p.id}
                      onMouseDown={() => handleSelectProduct(p)}
                      className={`p-3 border-b last:border-0 cursor-pointer hover:bg-blue-50 transition-colors ${
                        p.stok < 1 ? "opacity-50" : ""
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <div className="font-bold text-sm text-gray-800">
                            {p.merk} {p.model}
                          </div>
                          <div className="text-xs text-gray-500">
                            {p.jenis_sparepart}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs font-semibold text-blue-600">
                            Rp {Number(p.harga_jual).toLocaleString("id-ID")}
                          </div>
                          <div
                            className={`text-[10px] font-bold ${p.stok > 0 ? "text-green-600" : "text-red-600"}`}
                          >
                            Stok: {p.stok}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-center text-sm text-gray-500">
                    Produk tidak ditemukan.
                  </div>
                )}
              </div>
            )}
          </div>

          {product && (
            <div className="p-4 bg-blue-50 rounded-xl space-y-2 border border-blue-100">
              <div className="flex justify-between text-sm">
                <span className="text-blue-800">Harga Jual:</span>
                <span className="font-bold text-blue-900">
                  Rp {Number(product.harga_jual).toLocaleString("id-ID")}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-blue-800">Harga Modal:</span>
                <span className="font-bold text-gray-500">
                  Rp {Number(product.harga_beli).toLocaleString("id-ID")}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-blue-800">Stok Tersedia:</span>
                <span className="font-bold text-blue-900">
                  {product.stok} Unit
                </span>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Jumlah Item
            </label>
            <input
              type="number"
              className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
              value={jumlah}
              onChange={(e) => setJumlah(e.target.value)}
              min="1"
              disabled={!product}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 pt-2">
            <button
              onClick={handleJual}
              disabled={loading || !product}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-200 disabled:bg-gray-300 disabled:shadow-none"
            >
              {loading ? (
                "Memproses..."
              ) : (
                <>
                  <CheckCircle size={20} /> Jual Barang
                </>
              )}
            </button>

            <button
              onClick={handleRusak}
              disabled={loading || !product}
              className="w-full bg-white border-2 border-red-100 hover:border-red-600 text-red-600 font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:hover:border-red-100"
            >
              <AlertOctagon size={18} /> Catat Barang Rusak (Loss)
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
