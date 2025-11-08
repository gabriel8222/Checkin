import { Booking } from '@/services/bookingsService';
import { FinancialTransaction } from '@/services/financialApi';

export interface ExportOptions {
  format: 'csv' | 'xlsx' | 'json';
  filename?: string;
  data: Booking[];
}

export interface FinancialExportOptions {
  format: 'csv' | 'xlsx' | 'json' | 'pdf';
  filename?: string;
  data: FinancialTransaction[];
  includeCharts?: boolean;
  includeFilters?: boolean;
  dateRange?: {
    start: string;
    end: string;
  };
  columns?: string[];
}

export function exportToCSV(data: Booking[], filename = 'reservas.csv') {
  // Cabeçalhos
  const headers = [
    'ID',
    'Nome do Hóspede',
    'Email',
    'Telefone',
    'Número do Quarto',
    'Status',
    'Data Check-in',
    'Data Check-out',
    'Valor Total',
    'Data de Criação',
  ];

  // Dados
  const csvData = data.map(booking => [
    booking.id,
    booking.usuario.nome,
    booking.usuario.email,
    booking.usuario.telefone,
    booking.quartoNumero,
    booking.statusHospedagem,
    new Date(booking.dataCheckin).toLocaleDateString('pt-BR'),
    new Date(booking.dataCheckout).toLocaleDateString('pt-BR'),
    `R$ ${booking.valorTotal?.toFixed(2) || '0,00'}`,
    new Date(booking.criadoEm).toLocaleDateString('pt-BR'),
  ]);

  // Combinar cabeçalhos e dados
  const csvContent = [headers, ...csvData]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n');

  // Adicionar BOM para UTF-8
  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });

  // Download
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportToJSON(data: Booking[], filename = 'reservas.json') {
  const jsonData = data.map(booking => ({
    id: booking.id,
    hóspede: {
      nome: booking.usuario.nome,
      email: booking.usuario.email,
      telefone: booking.usuario.telefone,
    },
    quarto: booking.quartoNumero,
    status: booking.statusHospedagem,
    checkIn: new Date(booking.dataCheckin).toLocaleDateString('pt-BR'),
    checkOut: new Date(booking.dataCheckout).toLocaleDateString('pt-BR'),
    valorTotal: booking.valorTotal,
    dataCriação: new Date(booking.criadoEm).toLocaleDateString('pt-BR'),
  }));

  const blob = new Blob([JSON.stringify(jsonData, null, 2)], {
    type: 'application/json',
  });

  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportToXLSX(data: Booking[], filename = 'reservas.xlsx') {
  // Para XLSX, vamos usar uma abordagem simples com CSV
  // Em produção, você pode usar bibliotecas como 'xlsx' ou 'exceljs'
  exportToCSV(data, filename.replace('.xlsx', '.csv'));
}

export function exportData(options: ExportOptions) {
  const { format, data, filename } = options;
  
  const defaultFilename = `reservas_${new Date().toISOString().split('T')[0]}`;
  const finalFilename = filename || defaultFilename;

  switch (format) {
    case 'csv':
      exportToCSV(data, `${finalFilename}.csv`);
      break;
    case 'json':
      exportToJSON(data, `${finalFilename}.json`);
      break;
    case 'xlsx':
      exportToXLSX(data, `${finalFilename}.xlsx`);
      break;
    default:
      throw new Error(`Formato de exportação não suportado: ${format}`);
  }
}

// Função para gerar relatório resumido
export function generateReport(data: Booking[]) {
  const total = data.length;
  const porStatus = data.reduce((acc, booking) => {
    acc[booking.statusHospedagem] = (acc[booking.statusHospedagem] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const valorTotal = data.reduce((sum, booking) => sum + (booking.valorTotal || 0), 0);

  return {
    total,
    porStatus,
    valorTotal,
    dataGeracao: new Date().toLocaleString('pt-BR'),
  };
}

// ===== FUNÇÕES PARA EXPORTAÇÃO FINANCEIRA =====

export function exportFinancialToCSV(data: FinancialTransaction[], filename = 'transacoes_financeiras.csv') {
  // Cabeçalhos
  const headers = [
    'ID',
    'Descrição',
    'Tipo',
    'Categoria',
    'Valor',
    'Moeda',
    'Forma de Pagamento',
    'Status',
    'Data da Transação',
    'Data do Pagamento',
    'NF-e Número',
    'Status NF-e',
    'Status Reconciliação',
    'Data Reconciliação',
    'Observações Reconciliação',
    'Data de Criação',
  ];

  // Dados
  const csvData = data.map(transaction => [
    transaction.id,
    transaction.descricao,
    transaction.tipo,
    transaction.categoria,
    `R$ ${transaction.valor?.toFixed(2) || '0,00'}`,
    transaction.moeda,
    transaction.formaPagamento,
    transaction.status,
    transaction.dataTransacao ? new Date(transaction.dataTransacao).toLocaleDateString('pt-BR') : '',
    transaction.dataPagamento ? new Date(transaction.dataPagamento).toLocaleDateString('pt-BR') : '',
    transaction.nfeNumero || '',
    transaction.nfeStatus || '',
    transaction.reconciliationStatus || '',
    transaction.reconciliationDate ? new Date(transaction.reconciliationDate).toLocaleDateString('pt-BR') : '',
    transaction.reconciliationNotes || '',
    transaction.criadoEm ? new Date(transaction.criadoEm).toLocaleDateString('pt-BR') : '',
  ]);

  // Combinar cabeçalhos e dados
  const csvContent = [headers, ...csvData]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n');

  // Adicionar BOM para UTF-8
  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });

  // Download
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportFinancialToJSON(data: FinancialTransaction[], filename = 'transacoes_financeiras.json') {
  const jsonData = data.map(transaction => ({
    id: transaction.id,
    descricao: transaction.descricao,
    tipo: transaction.tipo,
    categoria: transaction.categoria,
    valor: transaction.valor,
    moeda: transaction.moeda,
    formaPagamento: transaction.formaPagamento,
    status: transaction.status,
    dataTransacao: transaction.dataTransacao ? new Date(transaction.dataTransacao).toLocaleDateString('pt-BR') : null,
    dataPagamento: transaction.dataPagamento ? new Date(transaction.dataPagamento).toLocaleDateString('pt-BR') : null,
    nfeNumero: transaction.nfeNumero,
    nfeStatus: transaction.nfeStatus,
    reconciliationStatus: transaction.reconciliationStatus,
    reconciliationDate: transaction.reconciliationDate ? new Date(transaction.reconciliationDate).toLocaleDateString('pt-BR') : null,
    reconciliationNotes: transaction.reconciliationNotes,
    criadoEm: transaction.criadoEm ? new Date(transaction.criadoEm).toLocaleDateString('pt-BR') : null,
  }));

  const blob = new Blob([JSON.stringify(jsonData, null, 2)], {
    type: 'application/json',
  });

  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportFinancialToXLSX(data: FinancialTransaction[], filename = 'transacoes_financeiras.xlsx') {
  // Para XLSX, vamos usar uma abordagem simples com CSV
  // Em produção, você pode usar bibliotecas como 'xlsx' ou 'exceljs'
  exportFinancialToCSV(data, filename.replace('.xlsx', '.csv'));
}

export function exportFinancialToPDF(data: FinancialTransaction[], filename = 'transacoes_financeiras.pdf') {
  // Para PDF, vamos gerar um relatório HTML e converter
  // Em produção, você pode usar bibliotecas como 'jsPDF' ou 'puppeteer'
  
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Relatório Financeiro</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
        .header { text-align: center; margin-bottom: 30px; }
        .summary { margin-bottom: 20px; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Relatório Financeiro</h1>
        <p>Gerado em: ${new Date().toLocaleString('pt-BR')}</p>
      </div>
      
      <div class="summary">
        <h3>Resumo</h3>
        <p>Total de transações: ${data.length}</p>
        <p>Receitas: R$ ${data.filter(t => t.tipo === 'receita').reduce((sum, t) => sum + (t.valor || 0), 0).toFixed(2)}</p>
        <p>Despesas: R$ ${data.filter(t => t.tipo === 'despesa').reduce((sum, t) => sum + (t.valor || 0), 0).toFixed(2)}</p>
      </div>
      
      <table>
        <thead>
          <tr>
            <th>Descrição</th>
            <th>Tipo</th>
            <th>Categoria</th>
            <th>Valor</th>
            <th>Status</th>
            <th>Data</th>
          </tr>
        </thead>
        <tbody>
          ${data.map(transaction => `
            <tr>
              <td>${transaction.descricao}</td>
              <td>${transaction.tipo}</td>
              <td>${transaction.categoria}</td>
              <td>R$ ${transaction.valor?.toFixed(2) || '0,00'}</td>
              <td>${transaction.status}</td>
              <td>${transaction.dataTransacao ? new Date(transaction.dataTransacao).toLocaleDateString('pt-BR') : ''}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </body>
    </html>
  `;

  const blob = new Blob([htmlContent], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  
  // Abrir em nova aba para impressão
  const newWindow = window.open(url, '_blank');
  if (newWindow) {
    newWindow.print();
  }
}

export function exportFinancialData(options: FinancialExportOptions) {
  const { format, data, filename } = options;
  
  const defaultFilename = `transacoes_financeiras_${new Date().toISOString().split('T')[0]}`;
  const finalFilename = filename || defaultFilename;

  switch (format) {
    case 'csv':
      exportFinancialToCSV(data, `${finalFilename}.csv`);
      break;
    case 'json':
      exportFinancialToJSON(data, `${finalFilename}.json`);
      break;
    case 'xlsx':
      exportFinancialToXLSX(data, `${finalFilename}.xlsx`);
      break;
    case 'pdf':
      exportFinancialToPDF(data, `${finalFilename}.pdf`);
      break;
    default:
      throw new Error(`Formato de exportação não suportado: ${format}`);
  }
}

// Função para gerar relatório financeiro resumido
export function generateFinancialReport(data: FinancialTransaction[]) {
  const total = data.length;
  const receitas = data.filter(t => t.tipo === 'receita');
  const despesas = data.filter(t => t.tipo === 'despesa');
  
  const totalReceitas = receitas.reduce((sum, t) => sum + (t.valor || 0), 0);
  const totalDespesas = despesas.reduce((sum, t) => sum + (t.valor || 0), 0);
  const lucro = totalReceitas - totalDespesas;

  const porStatus = data.reduce((acc, transaction) => {
    acc[transaction.status] = (acc[transaction.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const porCategoria = data.reduce((acc, transaction) => {
    acc[transaction.categoria] = (acc[transaction.categoria] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return {
    total,
    totalReceitas,
    totalDespesas,
    lucro,
    porStatus,
    porCategoria,
    dataGeracao: new Date().toLocaleString('pt-BR'),
  };
}
