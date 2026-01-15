import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import DashboardLayout from './layouts/DashboardLayout';
import Login from './pages/Login';
import Categories from './pages/Categories';
import Products from './pages/Products';
import Dashboard from './pages/Dashboard';
import Filters from './pages/Filters';
import FilterValues from './pages/FilterValues';
import ProductPhotos from './pages/ProductPhotos';
import ProductTabs from './pages/ProductTabs';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/login" replace />;
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route path="/" element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<Products />} />
          <Route path="categories" element={<Categories />} />
          <Route path="filters" element={<Filters />} />
          <Route path="filter-values" element={<FilterValues />} />
          <Route path="product-photos" element={<ProductPhotos />} />
          <Route path="product-tabs" element={<ProductTabs />} />
          <Route path="profile" element={<div className="text-3xl font-bold">Профиль</div>} />
          <Route path="settings" element={<div className="text-3xl font-bold">Настройки</div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
