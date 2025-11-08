"use client";

import React from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface KPICardProps {
  title: string;
  value: string | number;
  change?: number;
  changeType?: 'increase' | 'decrease' | 'neutral';
  icon: string;
  color: string;
  format?: 'number' | 'currency' | 'percentage';
}

function KPICard({ title, value, change, changeType, icon, color, format: valueFormat }: KPICardProps) {
  const formatValue = (val: string | number) => {
    if (valueFormat === 'currency') {
      return typeof val === 'number' ? `R$ ${val.toLocaleString('pt-BR')}` : val;
    }
    if (valueFormat === 'percentage') {
      return typeof val === 'number' ? `${val}%` : val;
    }
    return val;
  };

  const getChangeColor = () => {
    if (changeType === 'increase') return 'text-green-600';
    if (changeType === 'decrease') return 'text-red-600';
    return 'text-muted-foreground';
  };

  const getChangeIcon = () => {
    if (changeType === 'increase') return '↗️';
    if (changeType === 'decrease') return '↘️';
    return '→';
  };

  return (
    <div className="bg-card rounded-xl shadow-sm border border-border p-6 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-muted-foreground mb-2">{title}</p>
          <div className="flex items-baseline space-x-2">
            <p className="text-3xl font-bold text-foreground">
              {formatValue(value)}
            </p>
            {change !== undefined && (
              <div className={`flex items-center text-sm font-medium ${getChangeColor()}`}>
                <span className="mr-1">{getChangeIcon()}</span>
                <span>{Math.abs(change)}%</span>
              </div>
            )}
          </div>
        </div>
        <div 
          className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
          style={{ backgroundColor: `${color}15` }}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

interface AdvancedKPIsProps {
  data: {
    checkinsToday: number;
    checkoutsToday: number;
    currentOccupancy: number;
    monthlyRevenue: number;
    manualCheckins: number;
    manualCheckouts: number;
  };
}

export default function AdvancedKPIs({ data }: AdvancedKPIsProps) {
  const kpis = [
    {
      title: 'Check-ins Hoje',
      value: data.checkinsToday,
      change: 12,
      changeType: 'increase' as const,
      icon: '🏨',
      color: '#22c55e',
      format: 'number' as const
    },
    {
      title: 'Check-outs Hoje',
      value: data.checkoutsToday,
      change: 5,
      changeType: 'decrease' as const,
      icon: '🚪',
      color: '#ef4444',
      format: 'number' as const
    },
    {
      title: 'Ocupação Atual',
      value: data.currentOccupancy,
      change: 8,
      changeType: 'increase' as const,
      icon: '📊',
      color: '#8b5cf6',
      format: 'percentage' as const
    },
    {
      title: 'Receita do Mês',
      value: data.monthlyRevenue,
      change: 15,
      changeType: 'increase' as const,
      icon: '💰',
      color: '#f59e0b',
      format: 'currency' as const
    },
    {
      title: 'Check-ins Manuais',
      value: data.manualCheckins,
      change: 3,
      changeType: 'neutral' as const,
      icon: '👤',
      color: '#0ea5e9',
      format: 'number' as const
    },
    {
      title: 'Check-outs Manuais',
      value: data.manualCheckouts,
      change: 2,
      changeType: 'neutral' as const,
      icon: '👥',
      color: '#06b6d4',
      format: 'number' as const
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Dashboard</h2>
          <p className="text-muted-foreground">
            {format(new Date(), "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR })}
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">Última atualização</p>
          <p className="text-sm font-medium text-foreground">
            {format(new Date(), "HH:mm", { locale: ptBR })}
          </p>
        </div>
      </div>

      {/* KPIs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {kpis.map((kpi, index) => (
          <KPICard key={index} {...kpi} />
        ))}
      </div>
    </div>
  );
} 