import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  ChevronLeft, 
  ChevronRight,
  Filter,
  Save,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { categoriesApi } from '../api/api';
import Modal from '../components/Modal';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({ name: '', parent: null, is_active: true });
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, [page]);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const response = await categoriesApi.list(page);
      const data = response.data;
      setCategories(data?.results || []);
      setTotalPages(Math.ceil((data?.count || 0) / 10));
    } catch (err) {
      console.error('Failed to fetch categories', err);
      setCategories([]);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (category = null) => {
    if (category) {
      setEditingCategory(category);
      setFormData({ name: category.name, parent: category.parent, is_active: category.is_active });
    } else {
      setEditingCategory(null);
      setFormData({ name: '', parent: null, is_active: true });
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      if (editingCategory) {
        await categoriesApi.update(editingCategory.id, formData);
      } else {
        await categoriesApi.create(formData);
      }
      setIsModalOpen(false);
      fetchCategories();
    } catch (err) {
      console.error('Failed to save category', err);
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Вы уверены, что хотите удалить эту категорию?')) return;
    try {
      await categoriesApi.delete(id);
      fetchCategories();
    } catch (err) {
      console.error('Failed to delete category', err);
    }
  };

  const handleToggleActive = async (id) => {
    try {
      await categoriesApi.toggleActive(id); 
      fetchCategories();
    } catch (err) {
      // If categories toggle_active is not implemented, we can use patch
      try {
        const cat = categories.find(c => c.id === id);
        await categoriesApi.patch(id, { is_active: !cat.is_active });
        fetchCategories();
      } catch (patchErr) {
        console.error('Failed to toggle category state', patchErr);
      }
    }
  };

  return (
    <div className="space-y-6 animate-fade-in sm:p-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-1">Категории</h1>
          <p className="text-text-muted text-sm sm:text-base">Управляйте категориями вашего проекта</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto"
        >
          <Plus size={20} />
          Добавить категорию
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
                <th className="px-4 sm:px-6 py-4 text-xs sm:text-sm font-semibold text-text-muted">ID</th>
                <th className="px-4 sm:px-6 py-4 text-xs sm:text-sm font-semibold text-text-muted">Название</th>
                <th className="px-4 sm:px-6 py-4 text-xs sm:text-sm font-semibold text-text-muted">Статус</th>
                <th className="px-4 sm:px-6 py-4 text-xs sm:text-sm font-semibold text-text-muted text-right">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-6 py-4"><div className="h-4 bg-white/5 rounded w-8"></div></td>
                    <td className="px-6 py-4"><div className="h-4 bg-white/5 rounded w-32"></div></td>
                    <td className="px-6 py-4"><div className="h-4 bg-white/5 rounded w-16"></div></td>
                    <td className="px-6 py-4"><div className="h-4 bg-white/5 rounded w-8 ml-auto"></div></td>
                  </tr>
                ))
              ) : categories.map((category) => (
                <tr key={category.id} className="hover:bg-white/5 transition-all group">
                  <td className="px-4 sm:px-6 py-4 font-mono text-xs sm:text-sm">{category.id}</td>
                  <td className="px-4 sm:px-6 py-4 font-medium text-sm sm:text-base">{category.name}</td>
                  <td className="px-4 sm:px-6 py-4">
                    <button 
                      onClick={() => handleToggleActive(category.id)}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] sm:text-xs font-semibold transition-all ${
                        category.is_active 
                        ? 'bg-green-500/10 text-green-400 hover:bg-green-500/20' 
                        : 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
                      }`}
                    >
                      {category.is_active ? <CheckCircle size={10} /> : <XCircle size={10} />}
                      <span className="hidden xs:inline">{category.is_active ? 'Активна' : 'Неактивна'}</span>
                    </button>
                  </td>
                  <td className="px-4 sm:px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1 sm:gap-2 sm:opacity-0 group-hover:opacity-100 transition-all">
                      <button 
                        onClick={() => handleOpenModal(category)}
                        className="p-2 hover:bg-primary/20 text-text-muted hover:text-primary rounded-lg transition-all"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(category.id)}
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
        title={editingCategory ? 'Редактировать категорию' : 'Новая категория'}
      >
        <form onSubmit={handleSave} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-text-muted ml-1">Название категории</label>
            <input
              type="text"
              className="input-field w-full"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Напр. Электроника"
              required
            />
          </div>

          <div className="flex items-center gap-3 ml-1">
            <input 
              type="checkbox" 
              id="is_active"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              className="w-5 h-5 accent-primary"
            />
            <label htmlFor="is_active" className="text-sm font-medium text-text-main cursor-pointer">
              Активная категория
            </label>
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

export default Categories;
