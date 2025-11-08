"use client";
import Layout from '@/components/Layout';
import { useAuth } from '@/store/auth';
import { useState } from 'react';
import GeneralFinancialTab from '@/components/financial/GeneralFinancialTab';
import GuestReservationsTab from '@/components/financial/GuestReservationsTab';

export default function FinancialPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'general' | 'guests'>('general');

  const tabs = [
    { id: 'general', label: 'Financeiro Geral', icon: '📊' },
    { id: 'guests', label: 'Gestão de Reservas', icon: '👥' },
  ];

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header */}
          <div className="flex items-center justify-between">
            <div>
            <h1 className="text-3xl font-bold text-orange-600">Financeiro</h1>
            <p className="text-gray-600 mt-1">
              Gestão financeira e controle de reservas
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as 'general' | 'guests')}
                className={`
                  flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors
                  ${
                    activeTab === tab.id
                      ? 'border-orange-500 text-orange-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }
                `}
              >
                <span className="text-xl">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="mt-6">
          {activeTab === 'general' && <GeneralFinancialTab />}
          {activeTab === 'guests' && <GuestReservationsTab />}
        </div>
      </div>
    </Layout>
  );
}
