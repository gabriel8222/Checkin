"use client";
import Logo from '@/components/Logo';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/store/auth';
import PasswordResetModal from '@/components/PasswordResetModal';

export default function LoginPage() {
  const [email, setEmail] = useState('admin@hotel.com');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPasswordReset, setShowPasswordReset] = useState(false);
  const router = useRouter();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const result = await login(email, password);
      
      if (result.success) {
        router.replace('/dashboard');
      } else {
        setError(result.error || 'Erro ao fazer login');
      }
    } catch (err: unknown) {
      setError('Erro ao fazer login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Lado esquerdo - Background branco com conteúdo laranja */}
      <div className="hidden lg:flex lg:w-1/2 bg-white items-center justify-center p-12">
        <div className="text-center max-w-lg">
          {/* Logo */}
          <Logo size={120} />
          
          {/* Título principal */}
          <h1 className="text-5xl font-bold mt-8 mb-6 text-orange-600">
            CheckIn Express
          </h1>
          
          {/* Descrição */}
          <p className="text-xl text-gray-700 mb-12 leading-relaxed">
            Sistema completo de gestão hoteleira com check-in express e automação inteligente
          </p>
          
          {/* Grid de recursos */}
          <div className="grid grid-cols-2 gap-8 text-left">
            {/* Gestão Completa */}
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-2xl">🏨</span>
              </div>
              <div>
                <h3 className="font-bold text-orange-600 text-lg mb-1">Gestão Completa</h3>
                <p className="text-gray-600 text-sm leading-relaxed">Reservas, check-ins e serviços</p>
              </div>
            </div>
            
            {/* Check-in Express */}
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-2xl">⚡</span>
              </div>
              <div>
                <h3 className="font-bold text-orange-600 text-lg mb-1">Check-in Express</h3>
                <p className="text-gray-600 text-sm leading-relaxed">Processo rápido e automatizado</p>
              </div>
            </div>
            
            {/* Relatórios */}
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-2xl">📊</span>
              </div>
              <div>
                <h3 className="font-bold text-orange-600 text-lg mb-1">Relatórios</h3>
                <p className="text-gray-600 text-sm leading-relaxed">Análises e métricas em tempo real</p>
              </div>
            </div>
            
            {/* Segurança */}
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-2xl">🔒</span>
              </div>
              <div>
                <h3 className="font-bold text-orange-600 text-lg mb-1">Segurança</h3>
                <p className="text-gray-600 text-sm leading-relaxed">Autenticação e criptografia avançada</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lado direito - Formulário de login com fundo laranja suave */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gradient-to-br from-orange-50 to-orange-100">
        <div className="max-w-md w-full space-y-8">
          {/* Logo para mobile */}
          <div className="text-center lg:hidden">
            <Logo size={80} />
          </div>
          
          {/* Mensagem de boas-vindas */}
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900">
              Bem-vindo de volta!
            </h1>
            <p className="mt-2 text-gray-600">
              Faça login para acessar sua conta
            </p>
          </div>
          
          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-4">
              {/* Campo Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                    </svg>
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 bg-white text-gray-900"
                    placeholder="Digite seu email"
                  />
                </div>
              </div>
              
              {/* Campo Senha */}
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                  Senha
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 bg-white text-gray-900"
                    placeholder="Digite sua senha"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      {showPassword ? (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                      ) : (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      )}
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Link Esqueceu a senha */}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowPasswordReset(true)}
                className="text-sm font-medium text-orange-500 hover:text-orange-400"
              >
                Esqueceu sua senha?
              </button>
            </div>

            {error && (
              <div className="text-sm text-red-600 text-center bg-red-50 border border-red-200 rounded-lg p-3">
                {error}
              </div>
            )}

            {/* Botão Entrar */}
            <div>
              <button
                type="submit"
                disabled={loading}
                className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-orange-500 hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'Entrando...' : 'Entrar'}
              </button>
            </div>

            {/* Separador */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-orange-50 text-gray-500">ou</span>
              </div>
            </div>

            {/* Botão Criar conta */}
            <div>
              <button
                type="button"
                className="group relative w-full flex justify-center py-3 px-4 border border-orange-500 text-sm font-medium rounded-lg text-orange-500 bg-white hover:bg-orange-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-400 transition-colors"
              >
                Criar conta
              </button>
            </div>
          </form>

          {/* Footer */}
          <div className="text-center text-xs text-gray-500">
            © 2025 CheckIn Express. Todos os direitos reservados.
          </div>
        </div>
      </div>

      {/* Modal de Reset de Senha */}
      <PasswordResetModal
        isOpen={showPasswordReset}
        onClose={() => setShowPasswordReset(false)}
      />
    </div>
  );
} 