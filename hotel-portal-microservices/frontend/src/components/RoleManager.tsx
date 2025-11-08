"use client";

import { useState } from 'react';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { toast } from 'sonner';

export interface Role {
  name: string;
  description: string;
  permissions: string[];
}

interface RoleManagerProps {
  roles: Role[];
  onClose: () => void;
  onSave: (roles: Role[]) => void;
}

const availablePermissions = [
  { key: 'read', label: 'Leitura', description: 'Visualizar dados' },
  { key: 'write', label: 'Escrita', description: 'Criar e editar dados' },
  { key: 'delete', label: 'Exclusão', description: 'Deletar dados' },
  { key: 'admin', label: 'Administração', description: 'Acesso administrativo' },
  { key: 'users', label: 'Usuários', description: 'Gerenciar usuários' },
  { key: 'reports', label: 'Relatórios', description: 'Gerar relatórios' },
  { key: 'settings', label: 'Configurações', description: 'Alterar configurações' },
  { key: 'audit', label: 'Auditoria', description: 'Acessar logs de auditoria' },
];

export default function RoleManager({ roles, onClose, onSave }: RoleManagerProps) {
  const [editingRoles, setEditingRoles] = useState<Role[]>(JSON.parse(JSON.stringify(roles)));
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [showAddRole, setShowAddRole] = useState(false);
  const [newRole, setNewRole] = useState<Partial<Role>>({
    name: '',
    description: '',
    permissions: [],
  });

  const handleSaveRole = () => {
    if (!editingRole) return;

    if (!editingRole.name.trim()) {
      toast.error('Nome do role é obrigatório');
      return;
    }

    if (!editingRole.description.trim()) {
      toast.error('Descrição do role é obrigatória');
      return;
    }

    if (editingRole.permissions.length === 0) {
      toast.error('Selecione pelo menos uma permissão');
      return;
    }

    const updatedRoles = editingRoles.map(role =>
      role.name === editingRole.name ? editingRole : role
    );

    setEditingRoles(updatedRoles);
    setEditingRole(null);
    toast.success('Role atualizado com sucesso!');
  };

  const handleAddRole = () => {
    if (!newRole.name?.trim()) {
      toast.error('Nome do role é obrigatório');
      return;
    }

    if (!newRole.description?.trim()) {
      toast.error('Descrição do role é obrigatória');
      return;
    }

    if (!newRole.permissions || newRole.permissions.length === 0) {
      toast.error('Selecione pelo menos uma permissão');
      return;
    }

    // Verificar se já existe um role com este nome
    if (editingRoles.some(role => role.name === newRole.name)) {
      toast.error('Já existe um role com este nome');
      return;
    }

    const roleToAdd: Role = {
      name: newRole.name,
      description: newRole.description,
      permissions: newRole.permissions,
    };

    setEditingRoles([...editingRoles, roleToAdd]);
    setNewRole({ name: '', description: '', permissions: [] });
    setShowAddRole(false);
    toast.success('Role criado com sucesso!');
  };

  const handleDeleteRole = (roleName: string) => {
    if (confirm(`Tem certeza que deseja deletar o role "${roleName}"?`)) {
      const updatedRoles = editingRoles.filter(role => role.name !== roleName);
      setEditingRoles(updatedRoles);
      toast.success('Role deletado com sucesso!');
    }
  };

  const togglePermission = (role: Role, permission: string) => {
    const updatedPermissions = role.permissions.includes(permission)
      ? role.permissions.filter(p => p !== permission)
      : [...role.permissions, permission];

    if (editingRole && editingRole.name === role.name) {
      setEditingRole({ ...editingRole, permissions: updatedPermissions });
    } else {
      const updatedRoles = editingRoles.map(r =>
        r.name === role.name ? { ...r, permissions: updatedPermissions } : r
      );
      setEditingRoles(updatedRoles);
    }
  };

  const handleSaveAll = () => {
    onSave(editingRoles);
    onClose();
    toast.success('Roles salvos com sucesso!');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-card border border-border rounded-lg w-full max-w-4xl mx-4 p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-foreground">Gerenciar Roles e Permissões</h2>
          <div className="flex items-center space-x-2">
            <Button onClick={() => setShowAddRole(true)}>
              ➕ Novo Role
            </Button>
            <Button onClick={handleSaveAll}>
              💾 Salvar Todos
            </Button>
            <Button variant="outline" onClick={onClose}>
              ❌ Fechar
            </Button>
          </div>
        </div>

        {/* Modal de Adicionar Role */}
        {showAddRole && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-card border border-border rounded-lg w-full max-w-md mx-4 p-6">
              <h3 className="text-lg font-bold text-foreground mb-4">Novo Role</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Nome do Role
                  </label>
                  <Input
                    value={newRole.name || ''}
                    onChange={(e) => setNewRole({ ...newRole, name: e.target.value })}
                    placeholder="Ex: Supervisor"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Descrição
                  </label>
                  <Input
                    value={newRole.description || ''}
                    onChange={(e) => setNewRole({ ...newRole, description: e.target.value })}
                    placeholder="Descrição do role"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Permissões
                  </label>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {availablePermissions.map((permission) => (
                      <div key={permission.key} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id={`new-${permission.key}`}
                          checked={newRole.permissions?.includes(permission.key) || false}
                          onChange={(e) => {
                            const permissions = newRole.permissions || [];
                            const updatedPermissions = e.target.checked
                              ? [...permissions, permission.key]
                              : permissions.filter(p => p !== permission.key);
                            setNewRole({ ...newRole, permissions: updatedPermissions });
                          }}
                          className="rounded border-border text-primary focus:ring-primary"
                        />
                        <label htmlFor={`new-${permission.key}`} className="text-sm text-foreground">
                          <span className="font-medium">{permission.label}</span>
                          <span className="text-muted-foreground ml-1">- {permission.description}</span>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center justify-end space-x-2 mt-6">
                <Button variant="outline" onClick={() => setShowAddRole(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleAddRole}>
                  Criar Role
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Lista de Roles */}
        <div className="space-y-4">
          {editingRoles.map((role) => (
            <div key={role.name} className="border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-medium text-foreground">{role.name}</h3>
                  <p className="text-sm text-muted-foreground">{role.description}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingRole(role)}
                  >
                    ✏️ Editar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeleteRole(role.name)}
                  >
                    🗑️ Deletar
                  </Button>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {role.permissions.map((permission) => {
                  const permInfo = availablePermissions.find(p => p.key === permission);
                  return (
                    <span
                      key={permission}
                      className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs"
                    >
                      {permInfo?.label || permission}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Modal de Editar Role */}
        {editingRole && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-card border border-border rounded-lg w-full max-w-md mx-4 p-6">
              <h3 className="text-lg font-bold text-foreground mb-4">Editar Role: {editingRole.name}</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Descrição
                  </label>
                  <Input
                    value={editingRole.description}
                    onChange={(e) => setEditingRole({ ...editingRole, description: e.target.value })}
                    placeholder="Descrição do role"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Permissões
                  </label>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {availablePermissions.map((permission) => (
                      <div key={permission.key} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id={`edit-${permission.key}`}
                          checked={editingRole.permissions.includes(permission.key)}
                          onChange={(e) => togglePermission(editingRole, permission.key)}
                          className="rounded border-border text-primary focus:ring-primary"
                        />
                        <label htmlFor={`edit-${permission.key}`} className="text-sm text-foreground">
                          <span className="font-medium">{permission.label}</span>
                          <span className="text-muted-foreground ml-1">- {permission.description}</span>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center justify-end space-x-2 mt-6">
                <Button variant="outline" onClick={() => setEditingRole(null)}>
                  Cancelar
                </Button>
                <Button onClick={handleSaveRole}>
                  Salvar
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
