"use client";

import { useState } from 'react';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';

export interface ReportConfig {
  title: string;
  format: 'pdf' | 'csv' | 'xlsx';
  includeCharts?: boolean;
  includeFilters?: boolean;
  dateRange?: {
    start: string;
    end: string;
  };
  columns?: string[];
}

export interface ReportExporterProps {
  onExport: (config: ReportConfig) => Promise<void>;
  availableColumns?: Array<{ key: string; label: string }>;
  defaultTitle?: string;
  isLoading?: boolean;
}

export default function ReportExporter({
  onExport,
  availableColumns = [],
  defaultTitle = 'Relatório',
  isLoading = false,
}: ReportExporterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [config, setConfig] = useState<ReportConfig>({
    title: defaultTitle,
    format: 'pdf',
    includeCharts: true,
    includeFilters: true,
    columns: availableColumns.map(col => col.key),
  });

  const handleExport = async () => {
    try {
      await onExport(config);
      setIsOpen(false);
    } catch (error) {
      console.error('Erro ao exportar relatório:', error);
    }
  };

  const handleColumnToggle = (columnKey: string) => {
    setConfig(prev => ({
      ...prev,
      columns: prev.columns?.includes(columnKey)
        ? prev.columns.filter(col => col !== columnKey)
        : [...(prev.columns || []), columnKey],
    }));
  };

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        disabled={isLoading}
        className="flex items-center space-x-2"
      >
        <span>📊</span>
        <span>Exportar Relatório</span>
      </Button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white border border-gray-300 rounded-lg p-6 w-full max-w-md mx-4 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Exportar Relatório
          </h3>
          <button
            onClick={() => setIsOpen(false)}
            className="text-gray-500 hover:text-gray-700 text-xl font-bold"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4">
          {/* Título */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Título do Relatório
            </label>
            <Input
              type="text"
              value={config.title}
              onChange={(e) => setConfig(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Digite o título..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Formato */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Formato
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={config.format}
              onChange={(e) => setConfig(prev => ({ ...prev, format: e.target.value as any }))}
            >
              <option value="pdf">PDF</option>
              <option value="csv">CSV</option>
              <option value="xlsx">Excel</option>
            </select>
          </div>

          {/* Período */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Período
            </label>
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="date"
                value={config.dateRange?.start || ''}
                onChange={(e) => setConfig(prev => ({
                  ...prev,
                  dateRange: { ...prev.dateRange, start: e.target.value }
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <Input
                type="date"
                value={config.dateRange?.end || ''}
                onChange={(e) => setConfig(prev => ({
                  ...prev,
                  dateRange: { ...prev.dateRange, end: e.target.value }
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Opções */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Opções</label>
            <div className="space-y-2">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={config.includeCharts}
                  onChange={(e) => setConfig(prev => ({ ...prev, includeCharts: e.target.checked }))}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">Incluir gráficos</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={config.includeFilters}
                  onChange={(e) => setConfig(prev => ({ ...prev, includeFilters: e.target.checked }))}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">Incluir filtros aplicados</span>
              </label>
            </div>
          </div>

          {/* Colunas */}
          {availableColumns.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Colunas
              </label>
              <div className="max-h-32 overflow-y-auto space-y-1">
                {availableColumns.map((column) => (
                  <label key={column.key} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={config.columns?.includes(column.key)}
                      onChange={() => handleColumnToggle(column.key)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">{column.label}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Ações */}
          <div className="flex items-center justify-end space-x-2 pt-4">
            <button
              onClick={() => setIsOpen(false)}
              disabled={isLoading}
              className="px-4 py-2 border border-gray-300 rounded-md bg-white text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              onClick={handleExport}
              disabled={isLoading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {isLoading ? 'Exportando...' : 'Exportar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
} 