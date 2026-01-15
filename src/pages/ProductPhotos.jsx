import React, { useEffect, useState } from 'react';
import {
  Trash2,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Star,
  Upload,
  X,
} from 'lucide-react';
import { productPhotosApi, productsApi } from '../api/api';
import Modal from '../components/Modal';

const ProductPhotos = () => {
  const [photos, setPhotos] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ product: '', is_main: false });
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => {
    fetchPhotos();
    fetchProducts();
  }, [page]);

  const fetchPhotos = async () => {
    setLoading(true);
    try {
      const res = await productPhotosApi.list(page);
      setPhotos(res.data?.results || []);
      setTotalPages(Math.ceil((res.data?.count || 0) / 10));
    } catch (err) {
      console.error('Fetch photos error:', err);
      setPhotos([]);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await productsApi.list(1);
      setProducts(res.data?.results || []);
    } catch (err) {
      console.error('Fetch products error:', err);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!selectedFile || !formData.product) {
      alert('Выберите товар и файл');
      return;
    }

    setSubmitLoading(true);

    try {
      const data = new FormData();
      data.append('product', formData.product);
      data.append('is_main', String(formData.is_main));
      data.append('image', selectedFile); // 🔥 КЛЮЧЕВО

      await productPhotosApi.create(data);

      setIsModalOpen(false);
      setFormData({ product: '', is_main: false });
      setSelectedFile(null);
      setPreviewUrl(null);

      fetchPhotos();
    } catch (err) {
      console.error('Upload error:', err.response?.data || err.message);
      alert('Ошибка загрузки фото');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Удалить фото?')) return;
    try {
      await productPhotosApi.delete(id);
      fetchPhotos();
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const handleSetMain = async (id) => {
    try {
      await productPhotosApi.setMain(id);
      fetchPhotos();
    } catch (err) {
      console.error('Set main error:', err);
    }
  };

  const getProductName = (id) => {
    const product = products.find((p) => p.id === id);
    return product ? product.name : `Товар #${id}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Фото товаров</h1>
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Upload size={18} />
          Загрузить
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading
          ? [...Array(8)].map((_, i) => (
              <div
                key={i}
                className="aspect-square bg-white/5 animate-pulse rounded-xl"
              />
            ))
          : photos.map((photo) => (
              <div
                key={photo.id}
                className="relative group rounded-xl overflow-hidden"
              >
                <img
                  src={photo.image}
                  alt=""
                  className="w-full h-full object-cover"
                />

                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-3 transition">
                  <button
                    onClick={() => handleSetMain(photo.id)}
                    className={`p-2 rounded-lg ${
                      photo.is_main
                        ? 'bg-yellow-400 text-black'
                        : 'bg-white/20 text-white'
                    }`}
                  >
                    <Star
                      size={16}
                      fill={photo.is_main ? 'currentColor' : 'none'}
                    />
                  </button>

                  <button
                    onClick={() => handleDelete(photo.id)}
                    className="p-2 bg-red-500 text-white rounded-lg"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                {photo.is_main && (
                  <span className="absolute top-2 left-2 bg-yellow-400 text-black text-xs px-2 py-1 rounded">
                    Главное
                  </span>
                )}

                <div className="p-2 text-sm bg-black/40">
                  {getProductName(photo.product)}
                </div>
              </div>
            ))}
      </div>

      <div className="flex justify-between items-center">
        <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
          <ChevronLeft />
        </button>
        <span>
          {page} / {totalPages}
        </span>
        <button
          disabled={page === totalPages}
          onClick={() => setPage((p) => p + 1)}
        >
          <ChevronRight />
        </button>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Загрузка фото"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <select
            required
            value={formData.product}
            onChange={(e) =>
              setFormData({ ...formData, product: e.target.value })
            }
            className="input-field w-full"
          >
            <option value="">Выберите товар</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          {previewUrl ? (
            <div className="relative">
              <img src={previewUrl} className="rounded-xl" />
              <button
                type="button"
                onClick={() => {
                  setPreviewUrl(null);
                  setSelectedFile(null);
                }}
                className="absolute top-2 right-2 bg-black/60 p-1 rounded"
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <label className="border-dashed border p-6 text-center rounded-xl cursor-pointer">
              <ImageIcon size={32} />
              <input
                type="file"
                hidden
                accept="image/*"
                onChange={handleFileChange}
              />
            </label>
          )}

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.is_main}
              onChange={(e) =>
                setFormData({ ...formData, is_main: e.target.checked })
              }
            />
            Главное фото
          </label>

          <button
            type="submit"
            disabled={submitLoading}
            className="btn-primary w-full"
          >
            {submitLoading ? 'Загрузка...' : 'Сохранить'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default ProductPhotos;
