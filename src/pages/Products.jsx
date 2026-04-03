import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  AlertTriangle,
  Edit,
  Trash2,
  X,
  DollarSign,
} from "lucide-react";
import * as api from "../services/api";

const calculateProfit = (hargaJual, hargaBeli) =>
  Number(hargaJual) - Number(hargaBeli);

const formatRupiah = (angka) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(angka);
};

const ProductTable = ({ products, onEdit, onDelete }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
    <div className="overflow-x-auto">
      <table className="w-full text-left whitespace-nowrap">
        <thead>
          <tr className="bg-gray-50 text-gray-600 text-sm border-b">
            <th className="p-4 font-semibold">Produk</th>
            <th className="p-4 font-semibold">Jenis</th>
            <th className="p-4 font-semibold">Stok</th>
            <th className="p-4 font-semibold">Harga Modal</th>
            <th className="p-4 font-semibold">Harga Jual</th>
            <th className="p-4 font-semibold">Keuntungan</th>
            <th className="p-4 font-semibold text-center">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {products.length === 0 ? (
            <tr>
              <td colSpan="7" className="p-8 text-center text-gray-500">
                Tidak ada produk ditemukan.
              </td>
            </tr>
          ) : (
            products.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                <td className="p-4">
                  <div className="font-medium text-gray-800">{item.merk}</div>
                  <div className="text-xs text-gray-500">{item.model}</div>
                </td>
                <td className="p-4 text-sm text-gray-600">
                  {item.jenis_sparepart}
                </td>
                <td className="p-4">
                  <div className="flex items-center">
                    <span
                      className={`font-bold ${item.stok < 3 ? "text-red-600" : "text-green-600"}`}
                    >
                      {item.stok}
                    </span>
                    {item.stok < 3 && (
                      <span className="ml-2 flex items-center text-[10px] bg-red-100 text-red-700 px-2 py-1 rounded-full uppercase tracking-wider font-bold">
                        <AlertTriangle size={10} className="mr-1" /> Menipis
                      </span>
                    )}
                  </div>
                </td>
                <td className="p-4 text-sm text-gray-600">
                  {formatRupiah(item.harga_beli)}
                </td>
                <td className="p-4 text-sm text-gray-800 font-medium">
                  {formatRupiah(item.harga_jual)}
                </td>
                <td className="p-4 text-sm text-green-600 font-medium">
                  {formatRupiah(
                    item.keuntungan ||
                      calculateProfit(item.harga_jual, item.harga_beli),
                  )}
                </td>
                <td className="p-4 text-center">
                  <div className="flex justify-center gap-2">
                    <button
                      onClick={() => onEdit(item)}
                      className="p-1.5 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100"
                      title="Edit"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => onDelete(item.id)}
                      className="p-1.5 text-red-600 bg-red-50 rounded-lg hover:bg-red-100"
                      title="Hapus"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  </div>
);

const ProductForm = ({ onSubmit, initialData, onCancel }) => {
  const [formData, setFormData] = useState({
    merk: "",
    model: "",
    jenis_sparepart: "",
    stok: 0,
    harga_beli: 0,
    harga_jual: 0,
    keterangan: "",
  });

  useEffect(() => {
    if (initialData) setFormData(initialData);
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const keuntungan = calculateProfit(formData.harga_jual, formData.harga_beli);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden"
      >
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-bold text-gray-800">
            {initialData ? "Edit Produk" : "Tambah Produk Baru"}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Merk HP
            </label>
            <input
              name="merk"
              value={formData.merk}
              onChange={handleChange}
              placeholder="Contoh: Samsung"
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Model / Tipe HP
            </label>
            <input
              name="model"
              value={formData.model}
              onChange={handleChange}
              placeholder="Contoh: A51"
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Jenis Sparepart
            </label>
            <select
              name="jenis_sparepart"
              value={formData.jenis_sparepart}
              onChange={handleChange}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              required
            >
              <option value="">Pilih Jenis...</option>
              <option value="LCD">LCD / Touchscreen</option>
              <option value="Baterai">Baterai</option>
              <option value="Konektor Charger">Konektor Charger</option>
              <option value="Fleksibel On/Off">Fleksibel On/Off</option>
              <option value="Kamera">Kamera</option>
              <option value="Speaker">Speaker</option>
              <option value="Lainnya">Lainnya</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Jumlah Stok
            </label>
            <input
              name="stok"
              type="number"
              min="0"
              value={formData.stok}
              onChange={handleChange}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Harga Beli (Rp)
            </label>
            <input
              name="harga_beli"
              type="number"
              min="0"
              value={formData.harga_beli}
              onChange={handleChange}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Harga Jual (Rp)
            </label>
            <input
              name="harga_jual"
              type="number"
              min="0"
              value={formData.harga_jual}
              onChange={handleChange}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Keterangan Tambahan
            </label>
            <input
              name="keterangan"
              value={formData.keterangan}
              onChange={handleChange}
              placeholder="Kondisi, garansi, atau catatan khusus"
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>

        <div className="px-6 pb-4">
          <div className="p-3 bg-blue-50 text-blue-800 rounded-lg flex items-center">
            <DollarSign size={20} className="mr-2" />
            <span>
              Estimasi Keuntungan per item:{" "}
              <strong>{formatRupiah(keuntungan)}</strong>
            </span>
          </div>
        </div>

        <div className="p-6 border-t bg-gray-50 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Simpan Produk
          </button>
        </div>
      </form>
    </div>
  );
};

export default function Products({
  products = [],
  fetchProducts,
  setProducts,
}) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchMerk, setSearchMerk] = useState("");
  const [searchModel, setSearchModel] = useState("");
  const [filterJenis, setFilterJenis] = useState("");

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (product) => {
    setEditingProduct(product);
    setIsFormOpen(true);
  };

  const handleSubmit = async (data) => {
    setIsFormOpen(false);

    if (editingProduct) {
      const updatedData = { ...data, id: editingProduct.id };
      const previousProducts = [...products];
      setProducts(
        products.map((p) => (p.id === editingProduct.id ? updatedData : p)),
      );

      const res = await api.updateProduct(updatedData);
      if (res && res.status === "error") {
        setProducts(previousProducts);
        alert("Gagal mengupdate data di server.");
      }
    } else {
      const newId = new Date().getTime().toString();
      const newData = { ...data, id: newId };
      const previousProducts = [...products];
      setProducts([...products, newData]);

      const res = await api.addProduct(newData);
      if (res && res.status === "error") {
        setProducts(previousProducts);
        alert("Gagal menambah data ke server.");
      }
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Yakin ingin menghapus produk ini?")) {
      const previousProducts = [...products];
      setProducts(products.filter((p) => p.id !== id));

      const res = await api.deleteProduct(id);
      if (res && res.status === "error") {
        setProducts(previousProducts);
        alert("Gagal menghapus data di server.");
      }
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchMerk = p.merk?.toLowerCase().includes(searchMerk.toLowerCase());
    const matchModel = p.model
      ?.toLowerCase()
      .includes(searchModel.toLowerCase());
    const matchJenis = filterJenis ? p.jenis_sparepart === filterJenis : true;
    return matchMerk && matchModel && matchJenis;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Manajemen Produk</h1>
        <button
          onClick={handleOpenAdd}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-sm"
        >
          <Plus size={18} className="mr-2" /> Tambah Produk
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Cari merk..."
            value={searchMerk}
            onChange={(e) => setSearchMerk(e.target.value)}
            className="w-full pl-10 p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Cari model..."
            value={searchModel}
            onChange={(e) => setSearchModel(e.target.value)}
            className="w-full pl-10 p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
        <div className="flex-1">
          <select
            value={filterJenis}
            onChange={(e) => setFilterJenis(e.target.value)}
            className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="">Semua Jenis Sparepart</option>
            <option value="LCD">LCD / Touchscreen</option>
            <option value="Baterai">Baterai</option>
            <option value="Konektor Charger">Konektor Charger</option>
            <option value="Fleksibel On/Off">Fleksibel On/Off</option>
            <option value="Kamera">Kamera</option>
            <option value="Speaker">Speaker</option>
            <option value="Lainnya">Lainnya</option>
          </select>
        </div>
      </div>

      <ProductTable
        products={filteredProducts}
        onEdit={handleOpenEdit}
        onDelete={handleDelete}
      />

      {isFormOpen && (
        <ProductForm
          onSubmit={handleSubmit}
          initialData={editingProduct}
          onCancel={() => setIsFormOpen(false)}
        />
      )}
    </div>
  );
}
