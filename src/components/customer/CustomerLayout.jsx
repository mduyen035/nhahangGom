import React from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';

export function CustomerLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F3E8] text-[#29231D]">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
