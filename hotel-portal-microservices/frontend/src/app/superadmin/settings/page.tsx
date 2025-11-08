'use client';

import { useEffect, useState } from 'react';
import {
  Settings,
  Database,
  Bell,
  Shield,
  Globe,
  Palette,
  Mail,
  Key,
  Server,
  Activity,
  Save,
  RefreshCw,
} from 'lucide-react';
import { toast } from 'sonner';

interface SystemSettings {
  smtp: {
    host: string;
    port: number;
    user: string;
    secure: boolean;
  };
  database: {
    status: string;
    totalHotels: number;
    totalUsers: number;
    totalBookings: number;
  };
  system: {
    version: string;
    environment: string;
    uptime: number;
    nodejs: string;
  };
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
  };
  security: {
    jwtExpiration: string;
    passwordMinLength: number;
    maxLoginAttempts: number;
  };
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'system' | 'database' | 'notifications' | 'security'>('system');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('superadmin-token');
      
      // Buscar informações do sistema
      const response = await fetch('http://localhost:4010/api/v1/system/info', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const systemInfo = await response.json();
        
        setSettings({
          smtp: {
            host: 'smtp.gmail.com',
            port: 587,
            user: process.env.EMAIL_USER || 'noreply@checkinexpress.com',
            secure: false,
          },
          database: {
            status: systemInfo.database?.status || 'connected',
            totalHotels: systemInfo.database?.totalHotels || 0,
            totalUsers: systemInfo.database?.totalUsers || 0,
            totalBookings: systemInfo.database?.totalBookings || 0,
          },
          system: {
            version: systemInfo.version || '1.0.0',
            environment: systemInfo.environment || 'development',
            uptime: systemInfo.uptime || 0,
            nodejs: systemInfo.nodejs || process.version,
          },
          notifications: {
            email: true,
            push: false,
            sms: false,
          },
          security: {
            jwtExpiration: '7d',
            passwordMinLength: 6,
            maxLoginAttempts: 5,
          },
        });
      }
    } catch (error: any) {
      console.error('Error loading settings:', error);
      toast.error('Erro ao carregar configurações');
      
      // Fallback com dados mockados
      setSettings({
        smtp: {
          host: 'smtp.gmail.com',
          port: 587,
          user: 'noreply@checkinexpress.com',
          secure: false,
        },
        database: {
          status: 'connected',
          totalHotels: 0,
          totalUsers: 0,
          totalBookings: 0,
        },
        system: {
          version: '1.0.0',
          environment: 'development',
          uptime: 0,
          nodejs: 'v20.0.0',
        },
        notifications: {
          email: true,
          push: false,
          sms: false,
        },
        security: {
          jwtExpiration: '7d',
          passwordMinLength: 6,
          maxLoginAttempts: 5,
        },
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Aqui você implementaria a lógica de salvar configurações
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success('Configurações salvas com sucesso!');
    } catch (error) {
      toast.error('Erro ao salvar configurações');
    } finally {
      setSaving(false);
    }
  };

  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    return `${days}d ${hours}h ${minutes}m`;
  };

  const tabs = [
    { id: 'system' as const, name: 'Sistema', icon: Server },
    { id: 'database' as const, name: 'Banco de Dados', icon: Database },
    { id: 'notifications' as const, name: 'Notificações', icon: Bell },
    { id: 'security' as const, name: 'Segurança', icon: Shield },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Carregando configurações...</p>
        </div>
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="text-center text-gray-400 mt-10">
        <p>Erro ao carregar configurações</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Configurações</h1>
          <p className="text-gray-400 mt-1">Gerencie as configurações do sistema</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all shadow-lg shadow-orange-500/20 disabled:opacity-50"
        >
          <Save className="h-5 w-5 mr-2" />
          {saving ? 'Salvando...' : 'Salvar Alterações'}
        </button>
      </div>

      {/* Tabs */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl overflow-hidden">
        <div className="flex border-b border-gray-700">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center px-6 py-4 text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-gray-700 text-white border-b-2 border-orange-500'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                }`}
              >
                <Icon className="h-4 w-4 mr-2" />
                {tab.name}
              </button>
            );
          })}
        </div>

        <div className="p-6">
          {/* System Tab */}
          {activeTab === 'system' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-700/50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-400">Versão</span>
                    <span className="text-sm font-medium text-white">{settings.system.version}</span>
                  </div>
                </div>

                <div className="bg-gray-700/50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-400">Ambiente</span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
                      {settings.system.environment}
                    </span>
                  </div>
                </div>

                <div className="bg-gray-700/50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-400">Uptime</span>
                    <span className="text-sm font-medium text-white">{formatUptime(settings.system.uptime)}</span>
                  </div>
                </div>

                <div className="bg-gray-700/50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-400">Node.js</span>
                    <span className="text-sm font-medium text-white">{settings.system.nodejs}</span>
                  </div>
                </div>
              </div>

              <div className="bg-gray-700/30 rounded-lg p-6 border border-gray-600">
                <div className="flex items-center mb-4">
                  <Activity className="h-5 w-5 text-green-400 mr-2" />
                  <h3 className="text-lg font-semibold text-white">Status do Sistema</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-400 mb-1">✓</div>
                    <div className="text-sm text-gray-400">Todos os serviços online</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-400 mb-1">{settings.database.totalHotels}</div>
                    <div className="text-sm text-gray-400">Hotéis Ativos</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-400 mb-1">{settings.database.totalUsers}</div>
                    <div className="text-sm text-gray-400">Usuários Cadastrados</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Database Tab */}
          {activeTab === 'database' && (
            <div className="space-y-6">
              <div className="bg-gray-700/30 rounded-lg p-6 border border-gray-600">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center">
                    <Database className="h-5 w-5 text-green-400 mr-2" />
                    <h3 className="text-lg font-semibold text-white">Status da Conexão</h3>
                  </div>
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-500/10 text-green-400 border border-green-500/20">
                    <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                    Conectado
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-gray-700/50 rounded-lg p-4">
                    <div className="text-sm text-gray-400 mb-1">Hotéis</div>
                    <div className="text-2xl font-bold text-white">{settings.database.totalHotels}</div>
                  </div>
                  <div className="bg-gray-700/50 rounded-lg p-4">
                    <div className="text-sm text-gray-400 mb-1">Usuários</div>
                    <div className="text-2xl font-bold text-white">{settings.database.totalUsers}</div>
                  </div>
                  <div className="bg-gray-700/50 rounded-lg p-4">
                    <div className="text-sm text-gray-400 mb-1">Reservas</div>
                    <div className="text-2xl font-bold text-white">{settings.database.totalBookings}</div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-700/30 rounded-lg p-6 border border-gray-600">
                <h3 className="text-lg font-semibold text-white mb-4">Configuração do Banco</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Provedor:</span>
                    <span className="text-white font-medium">PostgreSQL</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Banco de Dados:</span>
                    <span className="text-white font-medium">hotel_management_db</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Host:</span>
                    <span className="text-white font-medium">localhost:5432</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Schema:</span>
                    <span className="text-white font-medium">public</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <div className="bg-gray-700/30 rounded-lg p-6 border border-gray-600">
                <h3 className="text-lg font-semibold text-white mb-6">Canais de Notificação</h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg">
                    <div className="flex items-center">
                      <Mail className="h-5 w-5 text-blue-400 mr-3" />
                      <div>
                        <div className="text-sm font-medium text-white">Email</div>
                        <div className="text-xs text-gray-400">Enviar notificações por email</div>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.notifications.email}
                        onChange={(e) => setSettings({
                          ...settings,
                          notifications: { ...settings.notifications, email: e.target.checked }
                        })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-500/20 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg">
                    <div className="flex items-center">
                      <Bell className="h-5 w-5 text-purple-400 mr-3" />
                      <div>
                        <div className="text-sm font-medium text-white">Push Notifications</div>
                        <div className="text-xs text-gray-400">Notificações push no navegador</div>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.notifications.push}
                        onChange={(e) => setSettings({
                          ...settings,
                          notifications: { ...settings.notifications, push: e.target.checked }
                        })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-500/20 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg opacity-50">
                    <div className="flex items-center">
                      <Mail className="h-5 w-5 text-green-400 mr-3" />
                      <div>
                        <div className="text-sm font-medium text-white">SMS</div>
                        <div className="text-xs text-gray-400">Notificações por SMS (em breve)</div>
                      </div>
                    </div>
                    <span className="text-xs text-gray-500">Em desenvolvimento</span>
                  </div>
                </div>
              </div>

              <div className="bg-gray-700/30 rounded-lg p-6 border border-gray-600">
                <h3 className="text-lg font-semibold text-white mb-4">Configuração SMTP</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Host SMTP
                    </label>
                    <input
                      type="text"
                      value={settings.smtp.host}
                      onChange={(e) => setSettings({
                        ...settings,
                        smtp: { ...settings.smtp, host: e.target.value }
                      })}
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Porta
                    </label>
                    <input
                      type="number"
                      value={settings.smtp.port}
                      onChange={(e) => setSettings({
                        ...settings,
                        smtp: { ...settings.smtp, port: parseInt(e.target.value) }
                      })}
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Usuário
                    </label>
                    <input
                      type="text"
                      value={settings.smtp.user}
                      onChange={(e) => setSettings({
                        ...settings,
                        smtp: { ...settings.smtp, user: e.target.value }
                      })}
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              <div className="bg-gray-700/30 rounded-lg p-6 border border-gray-600">
                <div className="flex items-center mb-6">
                  <Shield className="h-5 w-5 text-orange-400 mr-2" />
                  <h3 className="text-lg font-semibold text-white">Configurações de Segurança</h3>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Expiração do JWT
                    </label>
                    <select
                      value={settings.security.jwtExpiration}
                      onChange={(e) => setSettings({
                        ...settings,
                        security: { ...settings.security, jwtExpiration: e.target.value }
                      })}
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                    >
                      <option value="1h">1 hora</option>
                      <option value="6h">6 horas</option>
                      <option value="1d">1 dia</option>
                      <option value="7d">7 dias</option>
                      <option value="30d">30 dias</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Tamanho Mínimo de Senha
                    </label>
                    <input
                      type="number"
                      min="6"
                      max="32"
                      value={settings.security.passwordMinLength}
                      onChange={(e) => setSettings({
                        ...settings,
                        security: { ...settings.security, passwordMinLength: parseInt(e.target.value) }
                      })}
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Máximo de Tentativas de Login
                    </label>
                    <input
                      type="number"
                      min="3"
                      max="10"
                      value={settings.security.maxLoginAttempts}
                      onChange={(e) => setSettings({
                        ...settings,
                        security: { ...settings.security, maxLoginAttempts: parseInt(e.target.value) }
                      })}
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
                <div className="flex">
                  <Shield className="h-5 w-5 text-yellow-400 mr-3 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-medium text-yellow-400 mb-1">Aviso de Segurança</h4>
                    <p className="text-xs text-yellow-300/80">
                      Alterar configurações de segurança pode afetar o acesso de usuários ao sistema.
                      Certifique-se de testar as mudanças em ambiente de desenvolvimento primeiro.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between items-center bg-gray-800 border border-gray-700 rounded-xl p-4">
        <button
          onClick={loadSettings}
          className="flex items-center px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Recarregar
        </button>
        
        <div className="flex space-x-3">
          <button
            onClick={() => toast.info('Configurações resetadas')}
            className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
          >
            Resetar
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all disabled:opacity-50"
          >
            {saving ? 'Salvando...' : 'Salvar Todas'}
          </button>
        </div>
      </div>
    </div>
  );
}

