import { useState, useEffect } from 'react';
import { fetchUsers, updateUserRole, blockUser } from '../lib/api';
import { useUserState } from '../lib/context';
import type { User } from '../lib/types';

export function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user: currentUser } = useUserState();

  const loadUsers = async () => {
    setIsLoading(true);
    setError(null);
    const result = await fetchUsers();
    if (!result.ok) {
      setError(result.message);
      setIsLoading(false);
      return;
    }
    setUsers(result.data);
    setIsLoading(false);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleRoleChange = async (id: string, newRole: string) => {
    const result = await updateUserRole(id, newRole);
    if (!result.ok) {
      alert(result.message);
      return;
    }
    setUsers(users.map(u => u.id === id ? { ...u, role: newRole } : u));
  };

  const handleBlockChange = async (id: string, isBlocked: boolean) => {
    const action = isBlocked ? 'заблокировать' : 'разблокировать';
    if (!confirm(`Вы уверены, что хотите ${action} пользователя?`)) return;

    const result = await blockUser(id, isBlocked);
    if (!result.ok) {
      alert(result.message);
      return;
    }
    setUsers(users.map(u => u.id === id ? { ...u, isBlocked } : u));
  };

  if (currentUser?.role !== 'Admin') {
    return <p className="text-red-600">Доступ запрещен. Требуются права администратора.</p>;
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6">Пользователи</h2>

      {isLoading && <p className="text-neutral-500">Загрузка...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!isLoading && !error && users.length === 0 && (
        <p className="text-neutral-500">Список пользователей пуст.</p>
      )}

      {!isLoading && !error && users.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-neutral-200">
          <table className="w-full text-left">
            <thead className="bg-neutral-100">
              <tr>
                <th className="px-4 py-3 text-sm font-medium text-neutral-600">Email</th>
                <th className="px-4 py-3 text-sm font-medium text-neutral-600">Имя</th>
                <th className="px-4 py-3 text-sm font-medium text-neutral-600">Роль</th>
                <th className="px-4 py-3 text-sm font-medium text-neutral-600">Статус</th>
                <th className="px-4 py-3 text-sm font-medium text-neutral-600 text-right">Действия</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-neutral-200 hover:bg-neutral-50">
                  <td className="px-4 py-3 text-sm">{u.email}</td>
                  <td className="px-4 py-3 text-sm">{u.first_name} {u.last_name}</td>
                  <td className="px-4 py-3 text-sm">
                    <select
                      value={u.role || 'User'}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      disabled={u.id === currentUser?.id}
                      className="border border-neutral-300 rounded px-2 py-1 text-sm"
                    >
                      <option value="Guest">Гость</option>
                      <option value="User">Пользователь</option>
                      <option value="Seller">Продавец</option>
                      <option value="Admin">Администратор</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {u.isBlocked ? (
                      <span className="text-red-600 font-medium">Заблокирован</span>
                    ) : (
                      <span className="text-green-600 font-medium">Активен</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-right">
                    {u.id !== currentUser?.id && (
                      <button
                        onClick={() => handleBlockChange(u.id, !u.isBlocked)}
                        className={`text-sm hover:underline cursor-pointer ${
                          u.isBlocked ? 'text-green-600' : 'text-red-600'
                        }`}
                      >
                        {u.isBlocked ? 'Разблокировать' : 'Заблокировать'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
