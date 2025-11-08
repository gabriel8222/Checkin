"use client";
import Layout from '@/components/Layout';
import { useAuth } from '@/store/auth';
import { useUsers, User } from '@/hooks/useUsers';
import { useState, useEffect } from 'react';

export default function UsersPage() {
  const { user } = useAuth();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showRolesModal, setShowRolesModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [filters, setFilters] = useState({
    role: '',
    search: '',
  });

  const {
    users,
    loading,
    error,
    total,
    currentPage,
    setCurrentPage,
    fetchUsers,
    createUser,
    updateUser,
    deleteUser,
    toggleUserStatus,
    resendInvitation,
  } = useUsers(filters);

  useEffect(() => {
    if (!user) return;
    fetchUsers();
  }, [user, filters]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleAddUser = () => {
    setShowAddModal(true);
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setShowEditModal(true);
  };

  const handleManageRoles = (user: User) => {
    setSelectedUser(user);
    setShowRolesModal(true);
  };

  const handleToggleStatus = async (id: string, isActive: boolean) => {
    try {
      await toggleUserStatus(id, !isActive);
    } catch (error) {
      console.error('Error toggling user status:', error);
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir este usuário?')) {
      try {
        await deleteUser(id);
        // Toast é mostrado automaticamente pelo useUsers
      } catch (error) {
        // Erro já é tratado e notificado pelo useUsers
        console.error('Error deleting user:', error);
      }
    }
  };

  const handleResendInvitation = async (id: string) => {
    if (confirm('Reenviar email de convite para este usuário?')) {
      try {
        await resendInvitation(id);
        // Toast é mostrado automaticamente pelo useUsers
      } catch (error) {
        // Erro já é tratado e notificado pelo useUsers
        console.error('Error resending invitation:', error);
      }
    }
  };

  const handleSubmitAddUser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget; // Guardar referência antes do await
    const formData = new FormData(form);
    const userData = {
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      role: formData.get('role') as string,
    };

    try {
      await createUser(userData);
      setShowAddModal(false);
      form.reset(); // Limpar formulário
      // Toast de sucesso é mostrado automaticamente pelo useUsers
    } catch (error: any) {
      // Erro já é tratado e notificado pelo useUsers com toast
      // Não fechar o modal para o usuário poder corrigir o email
      console.error('Error creating user:', error);
      
      // Se for erro 409 (usuário já existe), não fechar modal
      if (error?.response?.status !== 409) {
        // Para outros erros, fechar modal
        setShowAddModal(false);
      }
    }
  };

  const handleSubmitEditUser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedUser) return;

    const formData = new FormData(e.currentTarget);
    const userData = {
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      role: formData.get('role') as string,
    };

    try {
      await updateUser(selectedUser.id, userData);
      setShowEditModal(false);
      // Toast é mostrado automaticamente pelo useUsers
    } catch (error) {
      // Erro já é tratado e notificado pelo useUsers
      console.error('Error updating user:', error);
    }
  };

  const getRoleText = (role: string) => {
    switch (role) {
      case 'admin': return 'Administrador';
      case 'manager': return 'Gerente';
      case 'receptionist': return 'Recepcionista';
      case 'housekeeping': return 'Limpeza';
      case 'maintenance': return 'Manutenção';
      default: return role;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-800';
      case 'manager': return 'bg-blue-100 text-blue-800';
      case 'receptionist': return 'bg-green-100 text-green-800';
      case 'housekeeping': return 'bg-yellow-100 text-yellow-800';
      case 'maintenance': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return <Layout><div className="py-20 text-center text-neutral-400">Carregando usuários...</div></Layout>;
  }

  // Não bloquear a página por causa de erro - o toast já mostra o erro
  // if (error) {
  //   return <Layout><div className="py-20 text-center text-red-400">{error}</div></Layout>;
  // }

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-primary-dark mb-2">Usuários</h1>
        <p className="text-neutral-600">Gerencie os usuários do sistema</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-6 mb-8 shadow-sm border border-neutral-100">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">Função</label>
            <select
              value={filters.role}
              onChange={(e) => handleFilterChange('role', e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="">Todas as funções</option>
              <option value="admin">Administrador</option>
              <option value="manager">Gerente</option>
              <option value="receptionist">Recepcionista</option>
              <option value="housekeeping">Limpeza</option>
              <option value="maintenance">Manutenção</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">Buscar</label>
            <input
              type="text"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              placeholder="Nome ou e-mail..."
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
          <div className="flex items-end">
            <button 
              onClick={() => fetchUsers()}
              className="w-full bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition-colors"
            >
              Filtrar
            </button>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl shadow-sm border border-neutral-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-neutral-100 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-neutral-800">Lista de Usuários</h2>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-neutral-500">Total: {total} usuários</span>
            <button
              onClick={handleAddUser}
              className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition-colors"
            >
              Adicionar Usuário
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-neutral-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Nome</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">E-mail</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Função</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Último Login</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-neutral-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-neutral-900">{user.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-neutral-900">{user.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRoleColor(user.role)}`}>
                      {getRoleText(user.role)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {user.isActive ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-neutral-900">
                      {user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Nunca'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEditUser(user)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        Editar
                      </button>
                      {!user.isActive && (
                        <button
                          onClick={() => handleResendInvitation(user.id)}
                          className="text-orange-600 hover:text-orange-800"
                        >
                          Reenviar Convite
                        </button>
                      )}
                      <button
                        onClick={() => handleToggleStatus(user.id, user.isActive)}
                        className={`${user.isActive ? 'text-red-600 hover:text-red-800' : 'text-green-600 hover:text-green-800'}`}
                      >
                        {user.isActive ? 'Desativar' : 'Ativar'}
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Excluir
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {users.length === 0 && (
          <div className="px-6 py-12 text-center text-neutral-500">
            Nenhum usuário encontrado
          </div>
        )}
      </div>

      {/* Pagination */}
      {total > 10 && (
        <div className="mt-6 flex justify-center">
          <div className="flex space-x-2">
            <button
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-50"
            >
              Anterior
            </button>
            <span className="px-3 py-2 text-sm text-neutral-700">
              Página {currentPage} de {Math.ceil(total / 10)}
            </span>
            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage >= Math.ceil(total / 10)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-50"
            >
              Próxima
            </button>
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Adicionar Usuário</h3>
            <form onSubmit={handleSubmitAddUser} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Nome</label>
                <input
                  type="text"
                  name="name"
                  required
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Nome completo"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">E-mail</label>
                <input
                  type="email"
                  name="email"
                  required
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="email@exemplo.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Função</label>
                <select name="role" required className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent">
                  <option value="">Selecione uma função</option>
                  <option value="admin">Administrador</option>
                  <option value="manager">Gerente</option>
                  <option value="receptionist">Recepcionista</option>
                  <option value="housekeeping">Limpeza</option>
                  <option value="maintenance">Manutenção</option>
                </select>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-sm text-blue-700">
                  <strong>📧 Email de Convite:</strong> O usuário receberá um email com senha temporária e link para ativação da conta.
                </p>
              </div>
              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2 border border-neutral-300 rounded-lg hover:bg-neutral-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition-colors"
                >
                  Adicionar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Editar Usuário</h3>
            <form onSubmit={handleSubmitEditUser} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Nome</label>
                <input
                  type="text"
                  name="name"
                  defaultValue={selectedUser.name}
                  required
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">E-mail</label>
                <input
                  type="email"
                  name="email"
                  defaultValue={selectedUser.email}
                  required
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Função</label>
                <select name="role" defaultValue={selectedUser.role} required className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent">
                  <option value="admin">Administrador</option>
                  <option value="manager">Gerente</option>
                  <option value="receptionist">Recepcionista</option>
                  <option value="housekeeping">Limpeza</option>
                  <option value="maintenance">Manutenção</option>
                </select>
              </div>
              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 px-4 py-2 border border-neutral-300 rounded-lg hover:bg-neutral-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition-colors"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Roles Modal */}
      {showRolesModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Gerenciar Funções - {selectedUser.name}</h3>
            <div className="space-y-3">
              <div className="flex items-center">
                <input type="checkbox" id="admin" className="mr-3" defaultChecked={selectedUser.role === 'admin'} />
                <label htmlFor="admin" className="text-sm">Administrador</label>
              </div>
              <div className="flex items-center">
                <input type="checkbox" id="manager" className="mr-3" defaultChecked={selectedUser.role === 'manager'} />
                <label htmlFor="manager" className="text-sm">Gerente</label>
              </div>
              <div className="flex items-center">
                <input type="checkbox" id="receptionist" className="mr-3" defaultChecked={selectedUser.role === 'receptionist'} />
                <label htmlFor="receptionist" className="text-sm">Recepcionista</label>
              </div>
              <div className="flex items-center">
                <input type="checkbox" id="housekeeping" className="mr-3" defaultChecked={selectedUser.role === 'housekeeping'} />
                <label htmlFor="housekeeping" className="text-sm">Limpeza</label>
              </div>
              <div className="flex items-center">
                <input type="checkbox" id="maintenance" className="mr-3" defaultChecked={selectedUser.role === 'maintenance'} />
                <label htmlFor="maintenance" className="text-sm">Manutenção</label>
              </div>
            </div>
            <div className="flex space-x-4 mt-6">
              <button
                onClick={() => setShowRolesModal(false)}
                className="flex-1 px-4 py-2 border border-neutral-300 rounded-lg hover:bg-neutral-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                className="flex-1 bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition-colors"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
