"use client";

import React from 'react';

interface OccupancyChartProps {
  data: {
    date: string;
    occupancy: number;
    checkins: number;
    checkouts: number;
  }[];
  height?: number;
}

export default function OccupancyChart({ data, height = 400 }: OccupancyChartProps) {
  const chartHeight = 200;
  const chartWidth = 1000;
  const padding = 40;
  const availableWidth = chartWidth - (padding * 2);
  const availableHeight = chartHeight - (padding * 2);
  
  // Calcular máximos para escalas
  const maxOccupancy = Math.max(...data.map(item => item.occupancy), 100);
  const maxCheckins = Math.max(...data.map(item => item.checkins), 20);
  const maxCheckouts = Math.max(...data.map(item => item.checkouts), 20);

  // Função para converter valor para coordenada Y
  const getY = (value: number, maxValue: number) => {
    return padding + availableHeight - (value / maxValue) * availableHeight;
  };

  // Função para converter índice para coordenada X
  const getX = (index: number) => {
    return padding + (index / (data.length - 1)) * availableWidth;
  };

  // Gerar pontos para as linhas
  const occupancyPoints = data.map((item, index) => 
    `${getX(index)},${getY(item.occupancy, maxOccupancy)}`
  ).join(' ');

  const checkinsPoints = data.map((item, index) => 
    `${getX(index)},${getY(item.checkins, maxCheckins)}`
  ).join(' ');

  const checkoutsPoints = data.map((item, index) => 
    `${getX(index)},${getY(item.checkouts, maxCheckouts)}`
  ).join(' ');

  // Calcular estatísticas
  const avgOccupancy = Math.round(data.reduce((sum, item) => sum + item.occupancy, 0) / data.length);
  const totalCheckins = data.reduce((sum, item) => sum + item.checkins, 0);
  const totalCheckouts = data.reduce((sum, item) => sum + item.checkouts, 0);

  return (
    <div className="w-full" style={{ height }}>
      <div className="text-center mb-4">
        <h3 className="text-lg font-semibold text-foreground">Ocupação e Movimentação</h3>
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
              <pattern id="grid-occupancy-chart" width="50" height="50" patternUnits="userSpaceOnUse">
                <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#f0f0f0" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid-occupancy-chart)" />
            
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
            
            {/* Linha de Ocupação */}
            <polyline
              points={occupancyPoints}
              fill="none"
              stroke="#3b82f6"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            
            {/* Linha de Check-ins */}
            <polyline
              points={checkinsPoints}
              fill="none"
              stroke="#10b981"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="5,5"
            />
            
            {/* Linha de Check-outs */}
            <polyline
              points={checkoutsPoints}
              fill="none"
              stroke="#ef4444"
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
                  cy={getY(item.occupancy, maxOccupancy)}
                  r="4"
                  fill="#3b82f6"
                  className="hover:r-6 transition-all duration-200"
                />
                <circle
                  cx={getX(index)}
                  cy={getY(item.checkins, maxCheckins)}
                  r="3"
                  fill="#10b981"
                  className="hover:r-5 transition-all duration-200"
                />
                <circle
                  cx={getX(index)}
                  cy={getY(item.checkouts, maxCheckouts)}
                  r="3"
                  fill="#ef4444"
                  className="hover:r-5 transition-all duration-200"
                />
              </g>
            ))}
            
            {/* Labels dos eixos */}
            <text x={padding - 10} y={padding + 10} textAnchor="end" className="text-xs fill-muted-foreground">
              {maxOccupancy}%
            </text>
            <text x={padding - 10} y={chartHeight - padding + 15} textAnchor="end" className="text-xs fill-muted-foreground">
              0%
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
            <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
            <span className="text-muted-foreground">Ocupação</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-500 rounded-full"></div>
            <span className="text-muted-foreground">Check-ins</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-500 rounded-full"></div>
            <span className="text-muted-foreground">Check-outs</span>
          </div>
        </div>

        {/* Resumo */}
        <div className="grid grid-cols-3 gap-4 mt-6 p-4 bg-muted/20 rounded-lg">
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-1">Ocupação Média</p>
            <p className="text-xl font-bold text-blue-600">
              {avgOccupancy}%
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-1">Total Check-ins</p>
            <p className="text-xl font-bold text-green-600">
              {totalCheckins}
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-1">Total Check-outs</p>
            <p className="text-xl font-bold text-red-600">
              {totalCheckouts}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
} 