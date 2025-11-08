-- CreateEnum
CREATE TYPE "TransactionType" AS ENUM ('receita', 'despesa');

-- CreateEnum
CREATE TYPE "TransactionCategory" AS ENUM ('hospedagem', 'consumos', 'servicos', 'manutencao', 'marketing', 'outros');

-- CreateEnum
CREATE TYPE "TransactionStatus" AS ENUM ('pendente', 'confirmado', 'pago', 'cancelado');

-- CreateEnum
CREATE TYPE "ReconciliationStatus" AS ENUM ('pendente', 'reconciliado');

-- CreateEnum
CREATE TYPE "NFeStatus" AS ENUM ('nao_emitida', 'emitida', 'enviada', 'autorizada', 'cancelada', 'erro');

-- CreateEnum
CREATE TYPE "BankStatementFileType" AS ENUM ('ofx', 'csv', 'txt');

-- CreateEnum
CREATE TYPE "BankStatementStatus" AS ENUM ('pendente', 'processado', 'erro');

-- CreateTable
CREATE TABLE "financial_transactions" (
    "id" TEXT NOT NULL,
    "hotelId" TEXT NOT NULL,
    "hospedagemId" TEXT,
    "paymentTransactionId" TEXT,
    "tipo" "TransactionType" NOT NULL,
    "categoria" "TransactionCategory" NOT NULL,
    "descricao" TEXT NOT NULL,
    "valor" DOUBLE PRECISION NOT NULL,
    "moeda" TEXT NOT NULL DEFAULT 'BRL',
    "formaPagamento" TEXT,
    "status" "TransactionStatus" NOT NULL DEFAULT 'pendente',
    "dataTransacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dataPagamento" TIMESTAMP(3),
    "nfeNumero" TEXT,
    "nfeStatus" "NFeStatus" NOT NULL DEFAULT 'nao_emitida',
    "nfeChave" TEXT,
    "nfeUrl" TEXT,
    "nfeXml" TEXT,
    "nfePdf" TEXT,
    "reconciliationStatus" "ReconciliationStatus" NOT NULL DEFAULT 'pendente',
    "reconciliationDate" TIMESTAMP(3),
    "reconciliationNotes" TEXT,
    "bankReconciliationId" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,
    "criadoPor" TEXT,
    "atualizadoPor" TEXT,

    CONSTRAINT "financial_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bank_reconciliations" (
    "id" TEXT NOT NULL,
    "hotelId" TEXT NOT NULL,
    "bankStatementId" TEXT,
    "descricao" TEXT NOT NULL,
    "valor" DOUBLE PRECISION NOT NULL,
    "dataTransacao" TIMESTAMP(3) NOT NULL,
    "dataProcessamento" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" "ReconciliationStatus" NOT NULL DEFAULT 'pendente',
    "observacoes" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bank_reconciliations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bank_statements" (
    "id" TEXT NOT NULL,
    "hotelId" TEXT NOT NULL,
    "nomeArquivo" TEXT NOT NULL,
    "tipoArquivo" "BankStatementFileType" NOT NULL,
    "dataInicio" TIMESTAMP(3) NOT NULL,
    "dataFim" TIMESTAMP(3) NOT NULL,
    "totalTransacoes" INTEGER NOT NULL DEFAULT 0,
    "valorTotal" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "status" "BankStatementStatus" NOT NULL DEFAULT 'pendente',
    "observacoes" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,
    "criadoPor" TEXT,

    CONSTRAINT "bank_statements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nfe_templates" (
    "id" TEXT NOT NULL,
    "hotelId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "template" JSONB NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,
    "criadoPor" TEXT,

    CONSTRAINT "nfe_templates_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "financial_transactions_hotelId_idx" ON "financial_transactions"("hotelId");

-- CreateIndex
CREATE INDEX "financial_transactions_tipo_idx" ON "financial_transactions"("tipo");

-- CreateIndex
CREATE INDEX "financial_transactions_status_idx" ON "financial_transactions"("status");

-- CreateIndex
CREATE INDEX "financial_transactions_dataTransacao_idx" ON "financial_transactions"("dataTransacao");

-- CreateIndex
CREATE INDEX "financial_transactions_reconciliationStatus_idx" ON "financial_transactions"("reconciliationStatus");

-- CreateIndex
CREATE INDEX "bank_reconciliations_hotelId_idx" ON "bank_reconciliations"("hotelId");

-- CreateIndex
CREATE INDEX "bank_reconciliations_status_idx" ON "bank_reconciliations"("status");

-- CreateIndex
CREATE INDEX "bank_reconciliations_dataTransacao_idx" ON "bank_reconciliations"("dataTransacao");

-- CreateIndex
CREATE INDEX "bank_statements_hotelId_idx" ON "bank_statements"("hotelId");

-- CreateIndex
CREATE INDEX "bank_statements_status_idx" ON "bank_statements"("status");

-- CreateIndex
CREATE INDEX "bank_statements_dataInicio_dataFim_idx" ON "bank_statements"("dataInicio", "dataFim");

-- CreateIndex
CREATE INDEX "nfe_templates_hotelId_idx" ON "nfe_templates"("hotelId");

-- CreateIndex
CREATE INDEX "nfe_templates_tipo_idx" ON "nfe_templates"("tipo");

-- CreateIndex
CREATE INDEX "nfe_templates_isActive_idx" ON "nfe_templates"("isActive");

-- AddForeignKey
ALTER TABLE "financial_transactions" ADD CONSTRAINT "financial_transactions_bankReconciliationId_fkey" FOREIGN KEY ("bankReconciliationId") REFERENCES "bank_reconciliations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bank_reconciliations" ADD CONSTRAINT "bank_reconciliations_bankStatementId_fkey" FOREIGN KEY ("bankStatementId") REFERENCES "bank_statements"("id") ON DELETE SET NULL ON UPDATE CASCADE;
