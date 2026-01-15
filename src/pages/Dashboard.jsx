import React, { useState, useEffect } from 'react';
import { 
  Package, 
  List, 
  Activity, 
  ArrowUpRight,
  TrendingUp,
  Clock
} from 'lucide-react';
import { categoriesApi, productsApi } from '../api/api';

const Dashboard = () => {
  const [stats, setStats] = useState({ categories: 0, products: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          categoriesApi.list(1),
          productsApi.list(1)
        ]);
        setStats({
          categories: catRes.data.count,
          products: prodRes.data.count
        });
      } catch (err) {
        console.error('Failed to fetch dashboard stats', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const cards = [
    { 
      label: 'Всего товаров', 
      value: stats.products, 
      icon: <Package className="text-primary" size={24} />, 
      color: 'bg-primary/10',
      trend: '+12% за месяц'
    },
    { 
      label: 'Категории', 
      value: stats.categories, 
      icon: <List className="text-accent" size={24} />, 
      color: 'bg-accent/10',
      trend: 'Стабильно'
    },
    { 
      label: 'Активность', 
      value: '98%', 
      icon: <Activity className="text-green-400" size={24} />, 
      color: 'bg-green-500/10',
      trend: 'Высокая'
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in sm:p-0">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold mb-1 sm:mb-2">Обзор системы</h1>
        <p className="text-text-muted text-sm sm:text-base">Краткая статистика вашего магазина </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card, i) => (
          <div key={i} className="glass-card p-6 flex flex-col justify-between group hover:border-primary/50 transition-all cursor-default">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${card.color}`}>
                {card.icon}
              </div>
              <ArrowUpRight className="text-text-muted opacity-0 group-hover:opacity-100 transition-all" size={20} />
            </div>
            <div>
              <p className="text-text-muted text-sm font-medium mb-1">{card.label}</p>
              <div className="flex items-end gap-2">
                <h3 className="text-3xl font-bold">
                  {loading ? '...' : card.value}
                </h3>
                <span className="text-xs text-green-400 font-medium mb-1 flex items-center gap-1">
                   <TrendingUp size={12} /> {card.trend}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg sm:text-xl font-bold">Последние действия</h3>
            <button className="text-xs sm:text-sm text-primary hover:underline">См. все</button>
          </div>
          <div className="space-y-6">
            {[1, 2, 3].map((item) => (
              <div key={item} className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center shrink-0">
                  <Clock size={16} className="text-text-muted" />
                </div>
                <div>
                  <p className="text-sm font-medium line-clamp-1">Обновлен статус товара #4521</p>
                  <p className="text-[10px] sm:text-xs text-text-muted">2 часа назад</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card p-6 sm:p-8 bg-gradient-to-br from-primary/10 to-transparent border-primary/20">
          <h3 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4">Добро пожаловать в админ-панель!</h3>
          <p className="text-text-muted text-sm sm:text-base mb-6 leading-relaxed">
            Здесь вы можете управлять всеми аспектами вашего магазина. 
            Если у вас возникнут вопросы, обратитесь к документации или в поддержку.
          </p>
          <button className="btn-primary w-full sm:w-auto text-sm py-3">Перейти в настройки</button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
