import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';

import { HomePage } from './home-page';

const LoginPage = lazy(() =>
  import('@/features/auth/login-page').then((module) => ({
    default: module.LoginPage,
  }))
);

const SignupPage = lazy(() =>
  import('@/features/auth/signup-page').then((module) => ({
    default: module.SignupPage,
  }))
);

const AppShell = lazy(() =>
  import('@/components/layout/app-shell').then((module) => ({
    default: module.AppShell,
  }))
);

const ProductsPage = lazy(() =>
  import('@/features/products/products-page').then((module) => ({
    default: module.ProductsPage,
  }))
);

const ProductDetailPage = lazy(() =>
  import('@/features/products/detail/product-detail-page').then((module) => ({
    default: module.ProductDetailPage,
  }))
);

export function App() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route element={<AppShell />}>
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:productId" element={<ProductDetailPage />} />
          <Route
            path="/products/:productId/:tab"
            element={<ProductDetailPage />}
          />
        </Route>
        <Route path="*" element={<HomePage />} />
      </Routes>
    </Suspense>
  );
}
