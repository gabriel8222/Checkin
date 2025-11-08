"use client";

import { useEffect, useState } from 'react';
import { useAuth } from '@/store/auth';

export default function TokenDebug() {
  const { user, isAuthenticated, token } = useAuth();
  const [localStorageToken, setLocalStorageToken] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<string>('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setLocalStorageToken(localStorage.getItem('hotel-portal-token'));
    }
  }, []);

  const testDashboard = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/v1/hotel-portal/dashboard', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${localStorageToken}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        setTestResult('✅ Dashboard funcionando!');
      } else {
        setTestResult(`❌ Erro ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      setTestResult(`❌ Erro: ${error}`);
    }
  };

  return (
    <div className="fixed top-4 right-4 bg-black text-white p-4 rounded-lg text-xs max-w-sm z-50">
      <h3 className="font-bold mb-2">🔍 Debug de Token</h3>
      <div className="space-y-1">
        <div>✅ isAuthenticated: {isAuthenticated ? 'SIM' : 'NÃO'}</div>
        <div>👤 User: {user?.email || 'N/A'}</div>
        <div>🔑 Token (store): {token ? 'SIM' : 'NÃO'}</div>
        <div>💾 Token (localStorage): {localStorageToken ? 'SIM' : 'NÃO'}</div>
        <div>📝 Token Preview: {localStorageToken ? `${localStorageToken.substring(0, 20)}...` : 'N/A'}</div>
        <button 
          onClick={testDashboard}
          className="mt-2 px-2 py-1 bg-blue-500 text-white rounded text-xs"
        >
          Testar Dashboard
        </button>
        {testResult && (
          <div className="mt-2 text-xs">{testResult}</div>
        )}
      </div>
    </div>
  );
}
