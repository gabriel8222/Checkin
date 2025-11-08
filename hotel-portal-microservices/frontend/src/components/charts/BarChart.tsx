"use client";

import { useEffect, useRef } from 'react';

interface BarChartProps {
  data: Array<{
    label?: string;
    value?: number;
    nome?: string;
    total?: number;
    color?: string;
  }>;
  title?: string;
  subtitle?: string;
  height?: number;
  showGrid?: boolean;
  animate?: boolean;
  xKey?: string;
  yKey?: string;
  color?: string;
}

export function BarChart({
  data,
  title,
  subtitle,
  height = 300,
  showGrid = true,
  animate = true,
  xKey = 'label',
  yKey = 'value',
  color = '#FF8008',
}: BarChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data || data.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Normalizar dados para o formato esperado
    const normalizedData = data.map(item => ({
      label: item[xKey as keyof typeof item]?.toString() || item.label || item.nome || '',
      value: Number(item[yKey as keyof typeof item]) || Number(item.value) || Number(item.total) || 0,
      color: item.color || color,
    })).filter(item => item.value !== undefined && !isNaN(item.value));

    if (normalizedData.length === 0) return;

    // Configurar canvas com melhor responsividade
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    
    canvas.width = rect.width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    
    canvas.style.width = rect.width + 'px';
    canvas.style.height = height + 'px';

    // Limpar canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const padding = 80; // Aumentado para dar mais espaço
    const chartWidth = rect.width - padding * 2;
    const chartHeight = height - padding * 2;

    // Encontrar valores mínimos e máximos
    const values = normalizedData.map(d => d.value);
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);
    const valueRange = maxValue - minValue || 1;

    // Configurar dimensões das barras
    const barWidth = chartWidth / normalizedData.length * 0.6; // Reduzido para dar mais espaço
    const barSpacing = chartWidth / normalizedData.length * 0.4; // Aumentado espaçamento

    // Desenhar grid
    if (showGrid) {
      ctx.strokeStyle = '#e5e5e5';
      ctx.lineWidth = 1;
      
      // Linhas horizontais
      const gridLines = 5;
      for (let i = 0; i <= gridLines; i++) {
        const y = padding + (chartHeight / gridLines) * i;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(padding + chartWidth, y);
        ctx.stroke();
      }
    }

    // Desenhar barras
    normalizedData.forEach((item, i) => {
      const x = padding + (chartWidth / normalizedData.length) * i + barSpacing / 2;
      const barHeight = ((item.value - minValue) / valueRange) * chartHeight;
      const y = padding + chartHeight - barHeight;

      // Gradiente para a barra
      const gradient = ctx.createLinearGradient(x, y, x, y + barHeight);
      gradient.addColorStop(0, item.color || color);
      gradient.addColorStop(1, item.color || '#FF5E00');

      // Desenhar barra
      ctx.fillStyle = gradient;
      ctx.fillRect(x, y, barWidth, barHeight);

      // Borda da barra
      ctx.strokeStyle = '#FF5E00';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, barWidth, barHeight);

      // Valor no topo da barra
      ctx.fillStyle = '#171717';
      ctx.font = 'bold 12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(item.value.toString(), x + barWidth / 2, y - 10);

      // Label abaixo da barra
      ctx.fillStyle = '#525252';
      ctx.font = '11px Inter, sans-serif';
      ctx.textAlign = 'center';
      
      // Truncar labels muito longos
      const label = item.label.length > 6 ? item.label.substring(0, 6) + '...' : item.label;
      ctx.fillText(label, x + barWidth / 2, height - 25);
    });

    // Título
    if (title) {
      ctx.fillStyle = '#171717';
      ctx.font = 'bold 16px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(title, padding, 25);
    }

    // Subtítulo
    if (subtitle) {
      ctx.fillStyle = '#737373';
      ctx.font = '12px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(subtitle, padding, 40);
    }

  }, [data, title, subtitle, height, showGrid, xKey, yKey, color]);

  return (
    <div className="w-full h-full">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ height: `${height}px` }}
      />
    </div>
  );
}
