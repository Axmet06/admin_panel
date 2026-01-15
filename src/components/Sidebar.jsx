import { LayoutGrid, List, LogOut, Settings, User, Package, Filter, Tags, Image, Files, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const Sidebar = ({ isOpen, onClose }) => {
  const menuItems = [
    { icon: <LayoutGrid size={20} />, label: 'Дашборд', path: '/' },
    { icon: <Package size={20} />, label: 'Товары', path: '/products' },
    { icon: <List size={20} />, label: 'Категории', path: '/categories' },
    { icon: <Filter size={20} />, label: 'Фильтры', path: '/filters' },
    { icon: <Tags size={20} />, label: 'Значения фильтров', path: '/filter-values' },
    { icon: <Image size={20} />, label: 'Фото товаров', path: '/product-photos' },
    { icon: <Files size={20} />, label: 'Вкладки товаров', path: '/product-tabs' },
    { icon: <User size={20} />, label: 'Профиль', path: '/profile' },
    { icon: <Settings size={20} />, label: 'Настройки', path: '/settings' },
  ];

  return (
    <>
      {/* Overlay for mobile */}
      <div 
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300 md:hidden ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      <aside className={`
        fixed left-0 top-0 h-screen w-64 glass-card rounded-none border-t-0 border-b-0 border-l-0 p-6 flex flex-col z-50
        transition-transform duration-300 md:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
              <span className="text-white font-bold text-xl">O</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight">ADMIN</h1>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-white/5 rounded-lg text-text-muted hover:text-text-main md:hidden transition-all"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => {
                if (window.innerWidth < 768) onClose();
              }}
              className={({ isActive }) => `
                flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
                ${isActive 
                  ? 'bg-primary/10 text-primary border-r-4 border-primary' 
                  : 'text-text-muted hover:bg-white/5 hover:text-text-main'}
              `}
            >
              {item.icon}
              <span className="font-medium">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <button 
          onClick={() => {
            localStorage.clear();
            window.location.href = '/login';
          }}
          className="flex items-center gap-3 px-4 py-3 text-text-muted hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all mt-6"
        >
          <LogOut size={20} />
          <span className="font-medium">Выйти</span>
        </button>
      </aside>
    </>
  );
};

export default Sidebar;
