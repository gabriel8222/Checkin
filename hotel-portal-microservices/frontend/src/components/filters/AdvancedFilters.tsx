"use client";

import { useState } from 'react';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';

export interface FilterOption {
  label: string;
  value: string;
}

export interface DateRange {
  start: string;
  end: string;
}

export interface AdvancedFiltersProps {
  filters: {
    search?: string;
    status?: string;
    dateRange?: DateRange;
    category?: string;
    priority?: string;
    assignedTo?: string;
  };
  onFiltersChange: (filters: any) => void;
  onReset: () => void;
  onApply?: () => void;
  onExport?: () => void;
  statusOptions?: FilterOption[];
  categoryOptions?: FilterOption[];
  priorityOptions?: FilterOption[];
  userOptions?: FilterOption[];
  showDateRange?: boolean;
  showCategory?: boolean;
  showPriority?: boolean;
  showAssignedTo?: boolean;
  showExportButton?: boolean;
}

export default function AdvancedFilters({
  filters,
  onFiltersChange,
  onReset,
  onApply,
  onExport,
  statusOptions = [],
  categoryOptions = [],
  priorityOptions = [],
  userOptions = [],
  showDateRange = true,
  showCategory = true,
  showPriority = true,
  showAssignedTo = true,
  showExportButton = false,
}: AdvancedFiltersProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  // Contar filtros ativos
  const activeFiltersCount = Object.values(filters).filter(value => {
    if (typeof value === 'string') return value !== '';
    if (typeof value === 'object' && value !== null) {
      return Object.values(value).some(v => v !== '');
    }
    return false;
  }).length;

  const handleFilterChange = (key: string, value: string) => {
    onFiltersChange({
      ...filters,
      [key]: value,
    });
  };

  const handleDateChange = (type: 'start' | 'end', value: string) => {
    onFiltersChange({
      ...filters,
      dateRange: {
        ...filters.dateRange,
        [type]: value,
      },
    });
  };

  return (
    <div className="bg-card border border-border rounded-lg p-4 mb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <h3 className="text-lg font-semibold text-foreground">Filtros</h3>
          {activeFiltersCount > 0 && (
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary text-primary-foreground">
              {activeFiltersCount} ativo{activeFiltersCount > 1 ? 's' : ''}
            </span>
          )}
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? 'Ocultar' : 'Avançado'}
          </Button>
          {onApply && (
            <Button
              variant="default"
              size="sm"
              onClick={onApply}
            >
              🔍 Aplicar
            </Button>
          )}
          {showExportButton && onExport && (
            <Button
              variant="outline"
              size="sm"
              onClick={onExport}
            >
              📊 Exportar
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={onReset}
          >
            🗑️ Limpar
          </Button>
        </div>
      </div>

      {/* Filtros Básicos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Buscar
          </label>
          <Input
            type="text"
            placeholder="Digite para buscar..."
            value={filters.search || ''}
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
        </div>

        {statusOptions.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Status
            </label>
            <select
              className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              value={filters.status || ''}
              onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              <option key="all-status" value="">Todos</option>
              {statusOptions.map((option) => (
                <option key={option.value || 'empty'} value={option.value || ''}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Filtros Avançados */}
      {isExpanded && (
        <div className="border-t border-border pt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Date Range */}
            {showDateRange && (
              <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-foreground mb-1">
                  Período
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="date"
                    value={filters.dateRange?.start || ''}
                    onChange={(e) => handleDateChange('start', e.target.value)}
                  />
                  <Input
                    type="date"
                    value={filters.dateRange?.end || ''}
                    onChange={(e) => handleDateChange('end', e.target.value)}
                  />
                </div>
              </div>
            )}

            {/* Category */}
            {showCategory && categoryOptions.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Categoria
                </label>
                <select
                  className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  value={filters.category || ''}
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                >
                  <option key="all-category" value="">Todas</option>
                  {categoryOptions.map((option) => (
                    <option key={option.value || 'empty'} value={option.value || ''}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Priority */}
            {showPriority && priorityOptions.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Prioridade
                </label>
                <select
                  className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  value={filters.priority || ''}
                  onChange={(e) => handleFilterChange('priority', e.target.value)}
                >
                  <option key="all-priority" value="">Todas</option>
                  {priorityOptions.map((option) => (
                    <option key={option.value || 'empty'} value={option.value || ''}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Assigned To */}
            {showAssignedTo && userOptions.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Responsável
                </label>
                <select
                  className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  value={filters.assignedTo || ''}
                  onChange={(e) => handleFilterChange('assignedTo', e.target.value)}
                >
                  <option key="all-users" value="">Todos</option>
                  {userOptions.map((option) => (
                    <option key={option.value || 'empty'} value={option.value || ''}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
} 