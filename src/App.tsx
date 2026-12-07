import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import { Layout } from "./components/layout/Layout";
import HomePage from "./pages/HomePage";
import AboutPage from "./pages/AboutPage";
import ReferencesPage from "./pages/ReferencesPage";
import MethodologyPage from "./pages/MethodologyPage";
import NotFoundPage from "./pages/NotFoundPage";

// The explorer pulls in the ArcGIS SDK, so it is loaded only when visited.
const ExplorerPage = lazy(() => import("./pages/ExplorerPage"));

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route
          path="explorer"
          element={
            <Suspense fallback={<div className="min-h-[80vh] bg-paper" aria-busy="true" />}>
              <ExplorerPage />
            </Suspense>
          }
        />
        <Route path="about" element={<AboutPage />} />
        <Route path="references" element={<ReferencesPage />} />
        <Route path="methodology" element={<MethodologyPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "") || "/"}>
      <AppRoutes />
    </BrowserRouter>
  );
}
