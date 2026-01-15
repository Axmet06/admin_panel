import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  ChevronLeft, 
  ChevronRight,
  Save,
  Files
} from 'lucide-react';
import { productTabsApi, productsApi } from '../api/api';
import Modal from '../components/Modal';

const ProductTabs = () => {
  const [tabs, setTabs] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTab, setEditingTab] = useState(null);
  const [formData, setFormData] = useState({ title: '', content: '', product: '' });
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => {
    fetchTabs();
    fetchProducts();
  }, [page]);

  const fetchTabs = async () => {
    setLoading(true);
    try {
      const response = await productTabsApi.list(page);
      const data = response.data;
      setTabs(data?.results || []);
      setTotalPages(Math.ceil((data?.count || 0) / 10));
    } catch (err) {
      console.error('Failed to fetch product tabs', err);
      setTabs([]);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await productsApi.list(1);
      setProducts(response.data?.results || []);
    } catch (err) {
      console.error('Failed to fetch products', err);
      setProducts([]);
    }
  };

  const handleOpenModal = (tab = null) => {
    if (tab) {
      setEditingTab(tab);
      setFormData({ title: tab.title, content: tab.content, product: tab.product });
    } else {
      setEditingTab(null);
      setFormData({ title: '', content: '', product: '' });
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      if (editingTab) {
        await productTabsApi.update(editingTab.id, formData);
      } else {
        await productTabsApi.create(formData);
      }
      setIsModalOpen(false);
      fetchTabs();
    } catch (err) {
      console.error('Failed to save product tab', err);
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Вы уверены, что хотите удалить эту вкладку?')) return;
    try {
      await productTabsApi.delete(id);
      fetchTabs();
    } catch (err) {
      console.error('Failed to delete product tab', err);
    }
  };

  const getProductName = (id) => {
    const product = products.find(p => p.id === id);
    return product ? product.name : `Товар #${id}`;
  };

  return (
    <div className="space-y-6 animate-fade-in sm:p-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-1">Вкладки товаров</h1>
          <p className="text-text-muted text-sm sm:text-base">Управляйте дополнительной информацией о товарах</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto"
        >
          <Plus size={20} />
          Добавить вкладку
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
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/5 bg-white/5">
                <th className="px-4 sm:px-6 py-4 text-xs sm:text-sm font-semibold text-text-muted">ID</th>
                <th className="px-4 sm:px-6 py-4 text-xs sm:text-sm font-semibold text-text-muted">Заголовок</th>
                <th className="px-4 sm:px-6 py-4 text-xs sm:text-sm font-semibold text-text-muted">Товар</th>
                <th className="px-4 sm:px-6 py-4 text-xs sm:text-sm font-semibold text-text-muted text-right">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-6 py-4"><div className="h-4 bg-white/5 rounded w-8"></div></td>
                    <td className="px-6 py-4"><div className="h-4 bg-white/5 rounded w-32"></div></td>
                    <td className="px-6 py-4"><div className="h-4 bg-white/5 rounded w-24"></div></td>
                    <td className="px-6 py-4"><div className="h-4 bg-white/5 rounded w-8 ml-auto"></div></td>
                  </tr>
                ))
              ) : tabs.map((tab) => (
                <tr key={tab.id} className="hover:bg-white/5 transition-all group">
                  <td className="px-4 sm:px-6 py-4 font-mono text-xs sm:text-sm">{tab.id}</td>
                  <td className="px-4 sm:px-6 py-4 font-medium text-sm sm:text-base">{tab.title}</td>
                  <td className="px-4 sm:px-6 py-4">
                    <span className="px-2 sm:px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] sm:text-xs font-medium">
                      {getProductName(tab.product)}
                    </span>
                  </td>
                  <td className="px-4 sm:px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1 sm:gap-2 sm:opacity-0 group-hover:opacity-100 transition-all">
                      <button 
                        onClick={() => handleOpenModal(tab)}
                        className="p-2 hover:bg-primary/20 text-text-muted hover:text-primary rounded-lg transition-all"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(tab.id)}
                        className="p-2 hover:bg-red-400/20 text-text-muted hover:text-red-400 rounded-lg transition-all"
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

        <div className="p-6 border-t border-white/5 flex items-center justify-between">
          <p className="text-sm text-text-muted">
             Страница {page} из {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button 
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="p-2 rounded-lg border border-white/5 hover:bg-white/5 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
            >
              <ChevronLeft size={20} />
            </button>
            <button 
              disabled={page === totalPages}
              onClick={() => setPage(page + 1)}
              className="p-2 rounded-lg border border-white/5 hover:bg-white/5 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title={editingTab ? 'Редактировать вкладку' : 'Новая вкладка'}
      >
        <form onSubmit={handleSave} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-text-muted ml-1">Заголовок</label>
            <input
              type="text"
              className="input-field w-full"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Напр. Описание или Характеристики"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-text-muted ml-1">Товар</label>
            <select
              className="input-field w-full appearance-none"
              value={formData.product}
              onChange={(e) => setFormData({ ...formData, product: e.target.value })}
              required
            >
              <option value="">Выберите товар</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-text-muted ml-1">Контент</label>
            <textarea
              className="input-field w-full min-h-[150px] py-3"
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              placeholder="Введите содержание вкладки..."
              required
            />
          </div>

          <div className="flex justify-end gap-3 mt-8">
            <button 
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-6 py-2 rounded-xl border border-white/10 hover:bg-white/5 transition-all font-medium"
            >
              Отмена
            </button>
            <button 
              type="submit"
              disabled={submitLoading}
              className="btn-primary flex items-center gap-2"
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

export default ProductTabs;
