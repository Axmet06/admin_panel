import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  ChevronLeft, 
  ChevronRight,
  Save,
  Tag
} from 'lucide-react';
import { filterValuesApi, filtersApi } from '../api/api';
import Modal from '../components/Modal';

const FilterValues = () => {
  const [values, setValues] = useState([]);
  const [filters, setFilters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingValue, setEditingValue] = useState(null);
  const [formData, setFormData] = useState({ value: '', filter: '' });
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => {
    fetchValues();
    fetchFilters();
  }, [page]);

  const fetchValues = async () => {
    setLoading(true);
    try {
      const response = await filterValuesApi.list(page);
      const data = response.data;
      setValues(data?.results || []);
      setTotalPages(Math.ceil((data?.count || 0) / 10));
    } catch (err) {
      console.error('Failed to fetch filter values', err);
      setValues([]);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  };

  const fetchFilters = async () => {
    try {
      const response = await filtersApi.list(1);
      setFilters(response.data?.results || []);
    } catch (err) {
      console.error('Failed to fetch filters', err);
      setFilters([]);
    }
  };

  const handleOpenModal = (val = null) => {
    if (val) {
      setEditingValue(val);
      setFormData({ value: val.value, filter: val.filter });
    } else {
      setEditingValue(null);
      setFormData({ value: '', filter: '' });
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      if (editingValue) {
        await filterValuesApi.update(editingValue.id, formData);
      } else {
        await filterValuesApi.create(formData);
      }
      setIsModalOpen(false);
      fetchValues();
    } catch (err) {
      console.error('Failed to save filter value', err);
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Вы уверены, что хотите удалить это значение?')) return;
    try {
      await filterValuesApi.delete(id);
      fetchValues();
    } catch (err) {
      console.error('Failed to delete filter value', err);
    }
  };

  const getFilterName = (id) => {
    const filter = filters.find(f => f.id === id);
    return filter ? filter.name : `Фильтр #${id}`;
  };

  return (
    <div className="space-y-6 animate-fade-in sm:p-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-1">Значения фильтров</h1>
          <p className="text-text-muted text-sm sm:text-base">Управляйте доступными вариантами для фильтров</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto"
        >
          <Plus size={20} />
          Добавить значение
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
                <th className="px-4 sm:px-6 py-4 text-xs sm:text-sm font-semibold text-text-muted">Значение</th>
                <th className="px-4 sm:px-6 py-4 text-xs sm:text-sm font-semibold text-text-muted">Фильтр</th>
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
              ) : values.map((val) => (
                <tr key={val.id} className="hover:bg-white/5 transition-all group">
                  <td className="px-4 sm:px-6 py-4 font-mono text-xs sm:text-sm">{val.id}</td>
                  <td className="px-4 sm:px-6 py-4 font-medium text-sm sm:text-base">{val.value}</td>
                  <td className="px-4 sm:px-6 py-4">
                    <span className="px-2 sm:px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] sm:text-xs font-medium">
                      {getFilterName(val.filter)}
                    </span>
                  </td>
                  <td className="px-4 sm:px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1 sm:gap-2 sm:opacity-0 group-hover:opacity-100 transition-all">
                      <button 
                        onClick={() => handleOpenModal(val)}
                        className="p-2 hover:bg-primary/20 text-text-muted hover:text-primary rounded-lg transition-all"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(val.id)}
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
        title={editingValue ? 'Редактировать значение' : 'Новое значение'}
      >
        <form onSubmit={handleSave} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-text-muted ml-1">Значение</label>
            <input
              type="text"
              className="input-field w-full"
              value={formData.value}
              onChange={(e) => setFormData({ ...formData, value: e.target.value })}
              placeholder="Напр. Белый или 42"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-text-muted ml-1">Фильтр</label>
            <select
              className="input-field w-full appearance-none"
              value={formData.filter}
              onChange={(e) => setFormData({ ...formData, filter: e.target.value })}
              required
            >
              <option value="">Выберите фильтр</option>
              {filters.map((f) => (
                <option key={f.id} value={f.id}>{f.name}</option>
              ))}
            </select>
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

export default FilterValues;
