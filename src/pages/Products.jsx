import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  ChevronLeft, 
  ChevronRight,
  Filter,
  Package,
  Eye,
  EyeOff,
  Save,
  Image as ImageIcon,
  Upload,
  X
} from 'lucide-react';
import { productsApi, categoriesApi, productPhotosApi } from '../api/api';
import Modal from '../components/Modal';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    old_price: '',
    quantity: 0,
    description: '',
    is_active: true
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [page]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await productsApi.list(page);
      setProducts(response.data.results || []);
      setTotalPages(Math.ceil(response.data.count / 10)); 
      console.log(response.data);
    } catch (err) {
      console.error('Failed to fetch products', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await categoriesApi.list(1);
      setCategories(response.data.results || []);
    } catch (err) {
      console.error('Failed to fetch categories', err);
    }
  };

  const handleOpenModal = (product = null) => {
    setSelectedFile(null);
    setPreviewUrl(null);
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        category: product.category,
        price: product.price,
        old_price: product.old_price || '',
        quantity: product.quantity,
        description: product.description || '',
        is_active: product.is_active
      });
      if (product.main_photo) {
        setPreviewUrl(product.main_photo);
      }
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        category: categories.length > 0 ? categories[0].id : '',
        price: '',
        old_price: '',
        quantity: 0,
        description: '',
        is_active: true
      });
    }
    setIsModalOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      const data = { ...formData };
      if (data.old_price === '') delete data.old_price;
      
      let productId;
      if (editingProduct) {
        productId = editingProduct.id;
        await productsApi.update(productId, data);
      } else {
        const response = await productsApi.create(data);
        productId = response.data.id;
      }

      // Upload photo if selected
      if (selectedFile) {
        const photoData = new FormData();
        photoData.append('product', productId);
        photoData.append('image', selectedFile); // The API expects 'image'
        photoData.append('is_main', true);
        await productPhotosApi.create(photoData);
      }

      setIsModalOpen(false);
      fetchProducts();
    } catch (err) {
      console.error('Failed to save product', err);
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Вы уверены, что хотите удалить этот товар?')) return;
    try {
      await productsApi.delete(id);
      fetchProducts();
    } catch (err) {
      console.error('Failed to delete product', err);
    }
  };

  const handleToggleActive = async (id) => {
    try {
      await productsApi.toggleActive(id);
      fetchProducts();
    } catch (err) {
      console.error('Failed to toggle product status', err);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in sm:p-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-1">Товары</h1>
          <p className="text-text-muted text-sm sm:text-base">Управление ассортиментом товаров Okurmen</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto"
        >
          <Plus size={20} />
          Добавить товар
        </button>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-white/5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
            <input
              type="text"
              placeholder="Поиск..."
              className="input-field w-full pl-12"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-text-muted hover:bg-white/5 transition-all border border-white/5 sm:border-none">
            <Filter size={18} />
            <span className="text-sm font-medium">Фильтры</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/5 bg-white/5">
                <th className="px-4 sm:px-6 py-4 text-xs sm:text-sm font-semibold text-text-muted">Фото</th>
                <th className="px-4 sm:px-6 py-4 text-xs sm:text-sm font-semibold text-text-muted">ID</th>
                <th className="px-4 sm:px-6 py-4 text-xs sm:text-sm font-semibold text-text-muted">Название</th>
                <th className="px-4 sm:px-6 py-4 text-xs sm:text-sm font-semibold text-text-muted">Категория</th>
                <th className="px-4 sm:px-6 py-4 text-xs sm:text-sm font-semibold text-text-muted">Цена</th>
                <th className="px-4 sm:px-6 py-4 text-xs sm:text-sm font-semibold text-text-muted">Статус</th>
                <th className="px-4 sm:px-6 py-4 text-xs sm:text-sm font-semibold text-text-muted text-right">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-6 py-4"><div className="w-10 h-10 bg-white/5 rounded-lg"></div></td>
                    <td className="px-6 py-4"><div className="h-4 bg-white/5 rounded w-8"></div></td>
                    <td className="px-6 py-4"><div className="h-4 bg-white/5 rounded w-48"></div></td>
                    <td className="px-6 py-4"><div className="h-4 bg-white/5 rounded w-24"></div></td>
                    <td className="px-6 py-4"><div className="h-4 bg-white/5 rounded w-16"></div></td>
                    <td className="px-6 py-4"><div className="h-4 bg-white/5 rounded w-16"></div></td>
                    <td className="px-6 py-4"><div className="h-4 bg-white/5 rounded w-8 ml-auto"></div></td>
                  </tr>
                ))
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-text-muted">
                    <Package size={48} className="mx-auto mb-4 opacity-20" />
                    Товары не найдены
                  </td>
                </tr>
              ) : products.map((product) => (
                <tr key={product.id} className="hover:bg-white/5 transition-all group">
                  <td className="px-4 sm:px-6 py-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl overflow-hidden bg-white/5 border border-white/10">
                      {product.main_photo ? (
                        <img src={product.main_photo} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-text-muted">
                          <ImageIcon size={16} />
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 sm:px-6 py-4 font-mono text-xs sm:text-sm">{product.id}</td>
                  <td className="px-4 sm:px-6 py-4 font-medium text-sm sm:text-base min-w-[150px]">{product.name}</td>
                  <td className="px-4 sm:px-6 py-4 text-xs sm:text-sm text-text-muted">{product.category_name}</td>
                  <td className="px-4 sm:px-6 py-4 font-mono text-xs sm:text-sm whitespace-nowrap">{product.price} сом</td>
                  <td className="px-4 sm:px-6 py-4">
                    <span className={`px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-semibold ${
                      product.is_active 
                      ? 'bg-green-500/10 text-green-400' 
                      : 'bg-red-500/10 text-red-400'
                    }`}>
                      {product.is_active ? 'Активен' : 'Черновик'}
                    </span>
                  </td>
                  <td className="px-4 sm:px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1 sm:gap-2 sm:opacity-0 group-hover:opacity-100 transition-all">
                      <button 
                        onClick={() => handleToggleActive(product.id)}
                        className="p-1.5 sm:p-2 hover:bg-white/10 text-text-muted hover:text-text-main rounded-lg transition-all"
                      >
                        {product.is_active ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                      <button 
                        onClick={() => handleOpenModal(product)}
                        className="p-1.5 sm:p-2 hover:bg-primary/20 text-text-muted hover:text-primary rounded-lg transition-all"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(product.id)}
                        className="p-1.5 sm:p-2 hover:bg-red-400/20 text-text-muted hover:text-red-400 rounded-lg transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {products.length > 0 && (
          <div className="p-6 border-t border-white/5 flex items-center justify-between">
            <p className="text-sm text-text-muted">
              Показано <span className="text-text-main font-medium">{products.length}</span> товаров
            </p>
            <div className="flex items-center gap-2">
              <button 
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="p-2 rounded-lg border border-white/5 hover:bg-white/5 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
              >
                <ChevronLeft size={20} />
              </button>
              <span className="text-sm text-text-muted px-4">Страница {page} из {totalPages}</span>
              <button 
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
                className="p-2 rounded-lg border border-white/5 hover:bg-white/5 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        )}
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? 'Редактировать товар' : 'Добавить товар'}
      >
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Левая колонка - Фото */}
            <div className="space-y-4">
              <label className="text-sm font-medium text-text-muted ml-1">Фотография товара</label>
              <div className="relative group/upload h-full max-h-[280px]">
                {previewUrl ? (
                  <div className="relative h-full aspect-square md:aspect-auto rounded-2xl overflow-hidden glass-card border-none bg-black/20">
                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                    <button 
                      type="button"
                      onClick={() => { setPreviewUrl(null); setSelectedFile(null); }}
                      className="absolute top-3 right-3 p-2 bg-black/60 rounded-xl hover:bg-red-500 transition-all text-white border border-white/10"
                    >
                      <X size={18} />
                    </button>
                    <label className="absolute inset-0 bg-black/40 opacity-0 group-hover/upload:opacity-100 transition-all flex items-center justify-center cursor-pointer">
                      <div className="flex flex-col items-center gap-2">
                        <Upload className="text-white" size={32} />
                        <span className="text-white text-xs font-medium">Заменить фото</span>
                      </div>
                      <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                    </label>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center h-full min-h-[200px] aspect-square md:aspect-auto rounded-2xl border-2 border-dashed border-white/10 hover:border-primary/50 hover:bg-primary/5 transition-all cursor-pointer group">
                    <div className="flex flex-col items-center p-6 text-center">
                      <ImageIcon size={48} className="text-text-muted mb-4 group-hover:text-primary transition-all opacity-50" />
                      <span className="text-sm text-text-muted group-hover:text-text-main transition-all font-medium">Перетащите или кликните</span>
                      <span className="text-xs text-text-muted mt-2 opacity-60">PNG, JPG до 5MB</span>
                    </div>
                    <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                  </label>
                )}
              </div>
            </div>

            {/* Правая колонка - Поля */}
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-text-muted ml-1">Название товара</label>
                <input
                  type="text"
                  className="input-field w-full"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Введите название..."
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-text-muted ml-1">Категория</label>
                <select
                  className="input-field w-full appearance-none pr-10"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  required
                >
                  <option value="">Выберите категорию</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-text-muted ml-1">Цена</label>
                  <div className="relative">
                    <input
                      type="text"
                      className="input-field w-full pr-10"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      required
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted text-xs">сом</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-text-muted ml-1">Старая цена</label>
                  <div className="relative">
                    <input
                      type="text"
                      className="input-field w-full pr-10"
                      value={formData.old_price}
                      onChange={(e) => setFormData({ ...formData, old_price: e.target.value })}
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted text-xs">сом</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-text-muted ml-1">Количество</label>
                  <input
                    type="number"
                    className="input-field w-full"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-text-muted ml-1 opacity-0 select-none">Статус</label>
                  <label className="flex items-center gap-3 h-[46px] px-4 rounded-xl border border-white/5 bg-white/5 cursor-pointer hover:bg-white/10 transition-all select-none group/check">
                    <div className={`w-5 h-5 rounded border-2 border-primary/50 transition-all flex items-center justify-center ${formData.is_active ? 'bg-primary border-primary' : ''}`}>
                      {formData.is_active && <Package size={14} className="text-white" />}
                    </div>
                    <input 
                      type="checkbox" 
                      checked={formData.is_active}
                      onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                      className="hidden"
                    />
                    <span className="text-sm font-medium text-text-main group-hover/check:text-primary transition-colors">
                      Активен
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-white/5">
            <label className="text-sm font-medium text-text-muted ml-1">Описание</label>
            <textarea
              className="input-field w-full min-h-[120px] resize-none py-3"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Расскажите подробнее о товаре..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-6">
            <button 
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-6 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 transition-all font-medium text-text-muted hover:text-text-main"
            >
              Отмена
            </button>
            <button 
              type="submit"
              disabled={submitLoading}
              className="btn-primary flex items-center gap-2 px-8"
            >
              <Save size={18} />
              {submitLoading ? 'Сохранение...' : 'Сохранить'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Products;
