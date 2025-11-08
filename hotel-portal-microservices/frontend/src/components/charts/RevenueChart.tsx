"use client";

import React from 'react';

interface RevenueChartProps {
  data: {
    date: string;
    revenue: number;
    expenses: number;
    profit: number;
  }[];
  height?: number;
}

export default function RevenueChart({ data, height = 400 }: RevenueChartProps) {
  const chartHeight = 200;
  const chartWidth = 1000;
  const padding = 40;
  const availableWidth = chartWidth - (padding * 2);
  const availableHeight = chartHeight - (padding * 2);
  
  // Calcular máximos para escalas
  const maxRevenue = Math.max(...data.map(item => item.revenue), 100000);
  const maxExpenses = Math.max(...data.map(item => item.expenses), 100000);
  const maxProfit = Math.max(...data.map(item => Math.abs(item.profit)), 50000);

  // Função para converter valor para coordenada Y
  const getY = (value: number, maxValue: number) => {
    return padding + availableHeight - (value / maxValue) * availableHeight;
  };

  // Função para converter índice para coordenada X
  const getX = (index: number) => {
    return padding + (index / (data.length - 1)) * availableWidth;
  };

  // Gerar pontos para as linhas
  const revenuePoints = data.map((item, index) => 
    `${getX(index)},${getY(item.revenue, maxRevenue)}`
  ).join(' ');

  const expensesPoints = data.map((item, index) => 
    `${getX(index)},${getY(item.expenses, maxExpenses)}`
  ).join(' ');

  const profitPoints = data.map((item, index) => 
    `${getX(index)},${getY(Math.abs(item.profit), maxProfit)}`
  ).join(' ');

  // Calcular estatísticas
  const totalRevenue = data.reduce((sum, item) => sum + item.revenue, 0);
  const totalExpenses = data.reduce((sum, item) => sum + item.expenses, 0);
  const totalProfit = data.reduce((sum, item) => sum + item.profit, 0);

  // Função para formatar valores monetários
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="w-full" style={{ height }}>
      <div className="text-center mb-4">
        <h3 className="text-lg font-semibold text-foreground">Receita e Despesas</h3>
      </div>
      
      <div className="space-y-6">
        {/* Gráfico de Linha */}
        <div className="relative">
          <svg 
            width="100%" 
            height={chartHeight} 
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            className="w-full"
          >
            {/* Grade de fundo */}
            <defs>
              <pattern id="grid-revenue-chart" width="50" height="50" patternUnits="userSpaceOnUse">
                <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#f0f0f0" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid-revenue-chart)" />
            
            {/* Eixos */}
            <line 
              x1={padding} y1={padding} 
              x2={padding} y2={chartHeight - padding} 
              stroke="#e0e0e0" strokeWidth="2"
            />
            <line 
              x1={padding} y1={chartHeight - padding} 
              x2={chartWidth - padding} y2={chartHeight - padding} 
              stroke="#e0e0e0" strokeWidth="2"
            />
            
            {/* Linha de Receita */}
            <polyline
              points={revenuePoints}
              fill="none"
              stroke="#10b981"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            
            {/* Linha de Despesas */}
            <polyline
              points={expensesPoints}
              fill="none"
              stroke="#ef4444"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="5,5"
            />
            
            {/* Linha de Lucro */}
            <polyline
              points={profitPoints}
              fill="none"
              stroke="#3b82f6"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="3,3"
            />
            
            {/* Pontos de dados */}
            {data.map((item, index) => (
              <g key={index}>
                <circle
                  cx={getX(index)}
                  cy={getY(item.revenue, maxRevenue)}
                  r="4"
                  fill="#10b981"
                  className="hover:r-6 transition-all duration-200"
                />
                <circle
                  cx={getX(index)}
                  cy={getY(item.expenses, maxExpenses)}
                  r="3"
                  fill="#ef4444"
                  className="hover:r-5 transition-all duration-200"
                />
                <circle
                  cx={getX(index)}
                  cy={getY(Math.abs(item.profit), maxProfit)}
                  r="3"
                  fill="#3b82f6"
                  className="hover:r-5 transition-all duration-200"
                />
              </g>
            ))}
            
            {/* Labels dos eixos */}
            <text x={padding - 10} y={padding + 10} textAnchor="end" className="text-xs fill-muted-foreground">
              {formatCurrency(maxRevenue)}
            </text>
            <text x={padding - 10} y={chartHeight - padding + 15} textAnchor="end" className="text-xs fill-muted-foreground">
              R$ 0
            </text>
          </svg>
          
          {/* Labels das datas */}
          <div className="flex justify-between mt-2 px-4">
            {data.filter((_, index) => index % 5 === 0).map((item, index) => (
              <span key={index} className="text-xs text-muted-foreground">
                {item.date}
              </span>
            ))}
          </div>
        </div>

        {/* Legenda */}
        <div className="flex items-center justify-center space-x-6 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-500 rounded-full"></div>
            <span className="text-muted-foreground">Receita</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-500 rounded-full"></div>
            <span className="text-muted-foreground">Despesas</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
            <span className="text-muted-foreground">Lucro</span>
          </div>
        </div>

        {/* Resumo */}
        <div className="grid grid-cols-3 gap-4 mt-6 p-4 bg-muted/20 rounded-lg">
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-1">Receita Total</p>
            <p className="text-lg font-bold text-green-600">
              {formatCurrency(totalRevenue)}
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-1">Despesas Totais</p>
            <p className="text-lg font-bold text-red-600">
              {formatCurrency(totalExpenses)}
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-1">Lucro Total</p>
            <p className={`text-lg font-bold ${
              totalProfit >= 0 ? 'text-blue-600' : 'text-orange-600'
            }`}>
              {formatCurrency(totalProfit)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
} 