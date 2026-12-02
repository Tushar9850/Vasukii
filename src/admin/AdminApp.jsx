import React, { useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from "firebase/auth";
import { auth, firebaseConfigured, ADMIN_EMAIL } from "../lib/firebase.js";
import { btn, btnGhost } from "./ui.jsx";
import Dashboard from "./Dashboard.jsx";
import Products from "./Products.jsx";
import Taxonomy from "./Taxonomy.jsx";
import ImportPage from "./ImportPage.jsx";

const TABS = [["dashboard", "Dashboard"], ["products", "Products"], ["taxonomy", "Categories · Tags · Collections"], ["import", "Import"]];

function Shell({ children }) {
  useEffect(() => {
    document.title = "Vasukii Admin";
    const m = document.createElement("meta");
    m.name = "robots"; m.content = "noindex,nofollow";
    document.head.appendChild(m);
    return () => m.remove();
  }, []);
  return <div className="min-h-screen bg-emerald-950 text-stone-50">{children}</div>;
}

export default function AdminApp() {
  const [user, setUser] = useState(undefined); // undefined = still checking
  const [tab, setTab] = useState("dashboard");
  const [error, setError] = useState("");

  useEffect(() => (auth ? onAuthStateChanged(auth, setUser) : undefined), []);

  if (!firebaseConfigured)
    return (
      <Shell>
        <div className="mx-auto max-w-xl p-8">
          <h1 className="mb-3 text-xl font-semibold">Admin is not set up yet</h1>
          <p className="text-sm text-stone-300">Firebase settings are missing. Follow ADMIN_SETUP.md in the repository, add the VITE_FIREBASE_* variables in Vercel, and redeploy.</p>
        </div>
      </Shell>
    );

  if (user === undefined) return <Shell><p className="p-8 text-stone-300">Checking sign-in…</p></Shell>;

  const isAdmin = !!user && user.emailVerified && !!ADMIN_EMAIL && user.email?.toLowerCase() === ADMIN_EMAIL;

  if (!user)
    return (
      <Shell>
        <div className="mx-auto max-w-sm p-8 text-center">
          <h1 className="mb-2 text-xl font-semibold">Vasukii Admin</h1>
          <p className="mb-6 text-sm text-stone-300">Sign in with the admin Google account.</p>
          {error && <p className="mb-4 text-sm text-red-300">{error}</p>}
          <button className={btn} onClick={() => signInWithPopup(auth, new GoogleAuthProvider()).catch((e) => setError(e.message))}>Sign in with Google</button>
        </div>
      </Shell>
    );

  if (!isAdmin)
    return (
      <Shell>
        <div className="mx-auto max-w-sm p-8 text-center">
          <h1 className="mb-2 text-xl font-semibold">Not authorised</h1>
          <p className="mb-6 text-sm text-stone-300">{user.email} does not have admin access.</p>
          <button className={btnGhost} onClick={() => signOut(auth)}>Sign out</button>
        </div>
      </Shell>
    );

  return (
    <Shell>
      <header className="border-b border-stone-900/10 px-6 py-4">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <a href="/" className="text-sm font-semibold">Vasukii</a>
            <span className="rounded-md bg-amber-500 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-950">Admin</span>
          </div>
          <nav className="flex flex-wrap gap-2" aria-label="Admin sections">
            {TABS.map(([k, n]) => (
              <button key={k} onClick={() => setTab(k)} aria-current={tab === k}
                className={"rounded-full border px-4 py-1.5 text-xs font-medium " + (tab === k ? "border-emerald-600 bg-emerald-600 text-white" : "border-stone-900/15 text-stone-300")}>{n}</button>
            ))}
          </nav>
          <div className="flex items-center gap-3 text-xs text-stone-400">
            {user.email}
            <button className={btnGhost} onClick={() => signOut(auth)}>Sign out</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">
        {tab === "dashboard" && <Dashboard goto={setTab} />}
        {tab === "products" && <Products />}
        {tab === "taxonomy" && <Taxonomy />}
        {tab === "import" && <ImportPage />}
      </main>
    </Shell>
  );
}
