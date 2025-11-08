"use client";

import { useEffect, useRef } from 'react';

interface LineChartProps {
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
  showPoints?: boolean;
  animate?: boolean;
  xKey?: string;
  yKey?: string;
  color?: string;
}

export function LineChart({
  data,
  title,
  subtitle,
  height = 300,
  showGrid = true,
  showPoints = true,
  animate = true,
  xKey = 'label',
  yKey = 'value',
  color = '#FF8008',
}: LineChartProps) {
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

    const padding = 60; // Aumentado para dar mais espaço
    const chartWidth = rect.width - padding * 2;
    const chartHeight = height - padding * 2;

    // Encontrar valores mínimos e máximos
    const values = normalizedData.map(d => d.value);
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);
    const valueRange = maxValue - minValue || 1;

    // Configurar cores
    const colors = normalizedData.map((d, i) => 
      d.color || `hsl(${25 + (i * 30) % 360}, 70%, 50%)`
    );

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

      // Linhas verticais
      for (let i = 0; i <= normalizedData.length; i++) {
        const x = padding + (chartWidth / normalizedData.length) * i;
        ctx.beginPath();
        ctx.moveTo(x, padding);
        ctx.lineTo(x, padding + chartHeight);
        ctx.stroke();
      }
    }

    // Desenhar linha do gráfico
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    normalizedData.forEach((point, i) => {
      const x = padding + (chartWidth / (normalizedData.length - 1)) * i;
      const y = padding + chartHeight - ((point.value - minValue) / valueRange) * chartHeight;
      
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.stroke();

    // Desenhar pontos
    if (showPoints) {
      normalizedData.forEach((point, i) => {
        const x = padding + (chartWidth / (normalizedData.length - 1)) * i;
        const y = padding + chartHeight - ((point.value - minValue) / valueRange) * chartHeight;

        // Círculo externo
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, 2 * Math.PI);
        ctx.fill();

        // Círculo interno
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, 2 * Math.PI);
        ctx.fill();
      });
    }

    // Desenhar labels do eixo X
    ctx.fillStyle = '#525252';
    ctx.font = '12px Inter, sans-serif';
    ctx.textAlign = 'center';
    
    normalizedData.forEach((point, i) => {
      const x = padding + (chartWidth / (normalizedData.length - 1)) * i;
      const y = height - 20; // Ajustado para dar mais espaço
      
      // Truncar labels muito longos
      const label = point.label.length > 8 ? point.label.substring(0, 8) + '...' : point.label;
      ctx.fillText(label, x, y);
    });

    // Desenhar valores nos pontos
    ctx.fillStyle = '#171717';
    ctx.font = 'bold 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    
    normalizedData.forEach((point, i) => {
      const x = padding + (chartWidth / (normalizedData.length - 1)) * i;
      const y = padding + chartHeight - ((point.value - minValue) / valueRange) * chartHeight - 15;
      
      ctx.fillText(point.value.toString(), x, y);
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

  }, [data, title, subtitle, height, showGrid, showPoints, xKey, yKey, color]);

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
