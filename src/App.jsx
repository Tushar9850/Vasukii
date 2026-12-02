import React, { useEffect, Suspense, lazy } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Nav from "./components/Nav.jsx";
import { LangProvider } from "./i18n.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./pages/Home.jsx";
import Story from "./pages/Story.jsx";
import WhatWeDo from "./pages/WhatWeDo.jsx";
import Shop from "./pages/Shop.jsx";
import PlantWalls from "./pages/PlantWalls.jsx";
import Blog from "./pages/Blog.jsx";

const AdminApp = lazy(() => import("./admin/AdminApp.jsx")); // separate chunk: never loaded for shoppers

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  }, [pathname]);
  return null;
}

export default function App() {
  const { pathname } = useLocation();
  if (pathname.startsWith("/admin")) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-emerald-950 p-8 text-stone-300">Loading admin…</div>}>
        <AdminApp />
      </Suspense>
    );
  }
  return (
    <LangProvider>
    <div className="min-h-screen w-full bg-emerald-950 text-stone-50">
      <ScrollToTop />
      <Nav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/story" element={<Story />} />
        <Route path="/what-we-do" element={<WhatWeDo />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/plant-walls" element={<PlantWalls />} />
        <Route path="/blog" element={<Blog />} />
      </Routes>
      <Footer />
    </div>
    </LangProvider>
  );
}
