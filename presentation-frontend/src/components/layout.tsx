import React from 'react';
import { useUserState } from '../lib/context';
import { useRouter } from '../lib/router';
import { logout } from '../lib/api';

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, setUser } = useUserState();
  const { navigate, path } = useRouter();

  const handleLogout = async () => {
    await logout();
    setUser(null);
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col">
      <header className="bg-white border-b border-neutral-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button
              onClick={() => navigate('/products')}
              className="text-lg font-bold text-neutral-800 tracking-tight cursor-pointer hover:opacity-80 transition-opacity"
            >
              ShopAdmin
            </button>
            <nav className="hidden md:flex items-center gap-1">
              <button
                onClick={() => navigate('/products')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${path.startsWith('/products') ? 'bg-neutral-100 text-neutral-900' : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50'}`}
              >
                Товары
              </button>
              {user?.role === 'Admin' && (
                <button
                  onClick={() => navigate('/users')}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${path.startsWith('/users') ? 'bg-neutral-100 text-neutral-900' : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50'}`}
                >
                  Пользователи
                </button>
              )}
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-neutral-600 hidden sm:inline-block">
              {user?.first_name} {user?.last_name} ({user?.role})
            </span>
            <button
              onClick={handleLogout}
              className="text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-md transition-colors cursor-pointer"
            >
              Выйти
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8">
        {user?.isBlocked && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">
            <strong className="font-bold">Внимание! </strong>
            <span className="block sm:inline">Ваш аккаунт заблокирован. Вы не можете выполнять действия.</span>
          </div>
        )}
        {children}
      </main>
    </div>
  );
}

