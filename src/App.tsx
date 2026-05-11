/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { BookOpen, Sparkles, Plus, Settings, Github, LogOut, User as UserIcon } from "lucide-react";
import Dashboard from "./pages/Dashboard";
import ProjectView from "./pages/ProjectView";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Toaster } from "react-hot-toast";

function Header() {
  const { user, signIn, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-50 bg-white/60 backdrop-blur-md border-b border-natural-primary/10 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="p-2 bg-natural-primary rounded-full group-hover:rotate-6 transition-transform">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-light tracking-tight text-natural-primary">LoreKeeper</h1>
            <p className="text-[10px] uppercase tracking-widest text-natural-primary/60 font-sans font-bold">Loom & Lore Companion</p>
          </div>
        </Link>
        
        <nav className="hidden md:flex items-center gap-8 text-[11px] uppercase tracking-widest font-sans font-bold text-natural-primary/60">
          <Link to="/" className="hover:text-natural-primary transition-colors">My Books</Link>
          <a href="#" className="hover:text-natural-primary transition-colors">Shared</a>
          <a href="#" className="hover:text-natural-primary transition-colors">Library</a>
        </nav>

        <div className="flex items-center gap-4">
          <button className="p-2 hover:bg-natural-muted/50 rounded-full transition-colors text-natural-primary/60">
            <Sparkles className="w-5 h-5" />
          </button>
          
          {user ? (
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-[11px] font-bold text-natural-primary uppercase tracking-wider">{user.displayName}</p>
                <button onClick={signOut} className="text-[9px] text-natural-primary/40 hover:text-rose-600 transition-colors font-mono uppercase tracking-widest">Sign Out</button>
              </div>
              {user.photoURL ? (
                <img src={user.photoURL} alt={user.displayName || ""} className="w-8 h-8 rounded-full border-2 border-white shadow-sm" referrerPolicy="no-referrer" />
              ) : (
                <div className="w-12 h-12 bg-natural-muted rounded-full flex items-center justify-center text-natural-primary italic font-bold">
                  {user.displayName?.[0] || "U"}
                </div>
              )}
            </div>
          ) : (
            <button 
              onClick={signIn}
              className="px-6 py-2 bg-natural-primary text-white text-xs font-sans font-bold uppercase tracking-widest rounded-full hover:bg-natural-primary/90 transition-colors shadow-sm"
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-natural-bg text-natural-text font-serif selection:bg-natural-secondary/40 flex flex-col">
      <Header />

      <main className="max-w-7xl mx-auto px-6 py-8 flex-1 w-full font-serif">
        {children}
      </main>

      <footer className="mt-auto border-t border-natural-primary/10 py-12 px-6 bg-white/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <BookOpen className="w-4 h-4 text-natural-primary" />
              <span className="font-semibold tracking-tight text-natural-primary">LoreKeeper</span>
            </div>
            <p className="text-sm text-natural-text/60 italic">Helping you navigate complex worlds, one character at a time.</p>
          </div>
          <div className="flex items-center gap-6 text-sm text-natural-primary/40">
            <a href="#" className="hover:text-natural-text transition-colors">Privacy</a>
            <a href="#" className="hover:text-natural-text transition-colors">Terms</a>
            <a href="#" className="flex items-center gap-1 hover:text-natural-text transition-colors">
              <Github className="w-4 h-4" />
              <span>GitHub</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Toaster position="bottom-right" />
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/project/:id" element={<ProjectView />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  );
}

