'use client';

import { ReactNode } from "react";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/service/api-fetch';

function StaffLayoutContent({ children }: { children: ReactNode }) {
  const { usuario } = useAuth();
  const pathname = usePathname();
  const roadmapsAtivo =
    pathname === '/dashboard/user/inicio' || pathname.startsWith('/dashboard/user/roadmap/');
  const cadernosAtivo =
    pathname.startsWith('/dashboard/user/cadernos') || pathname.startsWith('/dashboard/user/notas');

  const handleLogout = async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/';
  };

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      <div className="flex-1 flex flex-col overflow-hidden">
        <header data-roadmap-navbar className="bg-[#0C0F4F] text-white shadow-lg p-4 flex items-center justify-between shrink-0">
          <Link href="/" className="flex items-center gap-3 font-bold text-3xl">
            <img
              src="/imagens/CodeMap_Icone.png"
              alt="CodeMap"
              width={40}
              height={40}
              className="rounded-xl"
            />
            <span>CodeMap</span>
          </Link>
          <div className="flex items-center gap-6">

            <Link
              href="/dashboard/user/inicio"
              className={`flex items-center gap-2 border-b-2 px-3 py-1 text-xl transition-all hover:bg-white/20 ${
                roadmapsAtivo ? 'border-white' : 'border-transparent'
              }`}
            >
              Roadmaps
            </Link>

            <Link
              href="/dashboard/user/cadernos"
              className={`flex items-center gap-2 border-b-2 px-3 py-1 text-xl transition-all hover:bg-white/20 ${
                cadernosAtivo ? 'border-white' : 'border-transparent'
              }`}
            >
              Meus Cadernos
            </Link>

            <div className="flex items-center gap-2 text-xl">
              <UserCircleIcon />
              <span>{usuario?.username}</span>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 hover:bg-white/20 px-3 py-1 rounded-lg transition-all text-xl"
            >
              <LogoutIcon />
              Sair
            </button>

          </div>
        </header>

        <main data-roadmap-scroll-container className="min-h-0 flex-1 overflow-y-auto bg-gray-50">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function StaffLayout({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <StaffLayoutContent>{children}</StaffLayoutContent>
    </AuthProvider>
  );
}

function UserCircleIcon() {
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="9" r="3" />
      <path d="M6.168 18.849A4 4 0 0 1 10 16h4a4 4 0 0 1 3.832 2.849" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}
