# Sistema de OCR para Upload de Documentos

## 📋 Visão Geral

O sistema de OCR (Optical Character Recognition) permite extrair automaticamente informações de documentos de identificação (RG, CPF, CNH, etc.) através de upload de imagens ou PDFs. Os dados extraídos são automaticamente preenchidos no formulário de nova reserva.

## 🚀 Funcionalidades

### ✅ Recursos Implementados

- **Upload de Documentos**: Suporte para imagens (JPG, PNG, WebP) e PDFs
- **Processamento OCR**: Extração automática de dados de documentos
- **Interface Intuitiva**: Modal com drag & drop e preview
- **Integração com Reservas**: Preenchimento automático do formulário
- **Validação de Arquivos**: Verificação de tipo e tamanho (máx. 10MB)
- **Tratamento de Erros**: Feedback visual para problemas de processamento
- **Dados Extraídos**:
  - Nome completo
  - CPF
  - RG
  - Data de nascimento
  - Endereço
  - Telefone
  - Email
  - Tipo de documento
  - Órgão emissor
  - Data de validade

## 🛠️ Como Usar

### 1. Acessar Nova Reserva
- Navegue para a página de **Reservas**
- Clique no botão **"➕ Nova Reserva"**

### 2. Upload de Documentos
- No modal de nova reserva, clique em **"Upload Documentos"**
- Arraste e solte arquivos ou clique para selecionar
- Formatos aceitos: `image/*,.pdf`
- Tamanho máximo: 10MB

### 3. Processamento OCR
- O sistema processa automaticamente o primeiro documento
- Clique em outros documentos para processá-los
- Aguarde o processamento (simulado: ~2 segundos)

### 4. Usar Dados Extraídos
- Revise os dados extraídos no painel direito
- Clique em **"Usar Dados Extraídos"** para preencher o formulário
- Os campos serão automaticamente preenchidos

## 🔧 Configuração Técnica

### Estrutura de Arquivos

```
src/
├── components/
│   ├── upload/
│   │   ├── DocumentUpload.tsx          # Componente básico de upload
│   │   ├── DocumentUploadModal.tsx     # Modal completo com OCR
│   │   └── index.ts                    # Exportações
│   └── bookings/
│       └── NewBookingModal.tsx         # Modal de nova reserva
├── services/
│   └── ocrService.ts                   # Serviço de processamento OCR
└── app/
    └── bookings/
        └── page.tsx                    # Página de reservas
```

### Variáveis de Ambiente

Para conectar a uma API OCR real, configure:

```env
NEXT_PUBLIC_OCR_API_URL=https://api.ocr-service.com
NEXT_PUBLIC_OCR_API_KEY=your-api-key-here
```

### APIs Suportadas

O sistema está preparado para integração com:

- **Google Vision API**
- **AWS Textract**
- **Azure Computer Vision**
- **Tesseract.js** (local)
- **Outras APIs OCR**

## 🔄 Fluxo de Processamento

```mermaid
graph TD
    A[Upload de Arquivo] --> B[Validação]
    B --> C{API Configurada?}
    C -->|Sim| D[Processar com API Real]
    C -->|Não| E[Processar com Mock]
    D --> F[Extrair Dados]
    E --> F
    F --> G[Formatar Dados]
    G --> H[Preencher Formulário]
```

## 📊 Dados Extraídos

### Estrutura de Retorno

```typescript
interface ExtractedData {
  nome?: string;           // Nome completo
  cpf?: string;           // CPF formatado
  rg?: string;            // Número do RG
  dataNascimento?: string; // Data de nascimento
  endereco?: string;      // Endereço completo
  telefone?: string;      // Telefone
  email?: string;         // Email
  documento?: string;     // Tipo de documento
  orgaoEmissor?: string;  // Órgão emissor
  validade?: string;      // Data de validade
}
```

### Exemplo de Resposta

```json
{
  "success": true,
  "data": {
    "nome": "João Silva Santos",
    "cpf": "123.456.789-00",
    "rg": "12.345.678-9",
    "dataNascimento": "15/03/1985",
    "endereco": "Rua das Flores, 123 - Centro - São Paulo/SP",
    "telefone": "(11) 99999-9999",
    "email": "joao.silva@email.com",
    "documento": "CNH",
    "orgaoEmissor": "DETRAN-SP",
    "validade": "15/03/2030"
  },
  "confidence": 0.95,
  "processingTime": 2000
}
```

## 🎯 Integração com Reservas

### Preenchimento Automático

Quando dados são extraídos via OCR:

1. **Nome** → Campo "Nome Completo"
2. **Email** → Campo "Email"
3. **Telefone** → Campo "Telefone"
4. **CPF** → Campo "CPF"
5. **RG** → Campo "RG"
6. **Data de Nascimento** → Campo "Data de Nascimento"
7. **Endereço** → Campo "Endereço"

### Validações

- **CPF**: Validação automática de formato e dígitos verificadores
- **Telefone**: Formatação automática
- **Data**: Conversão para formato brasileiro
- **Email**: Validação de formato

## 🚨 Tratamento de Erros

### Tipos de Erro

1. **Arquivo Inválido**: Tipo não suportado
2. **Arquivo Grande**: Excede 10MB
3. **Erro de Processamento**: Falha na API OCR
4. **Dados Incompletos**: OCR não conseguiu extrair todos os campos

### Feedback ao Usuário

- **Loading**: Spinner durante processamento
- **Sucesso**: Dados exibidos com opção de uso
- **Erro**: Mensagem clara do problema
- **Validação**: Alertas para arquivos inválidos

## 🔮 Próximos Passos

### Melhorias Planejadas

- [ ] **OCR em Tempo Real**: Processamento durante digitação
- [ ] **Múltiplos Documentos**: Processar vários arquivos simultaneamente
- [ ] **Confiança do OCR**: Indicador de precisão dos dados
- [ ] **Correção Manual**: Interface para corrigir dados extraídos
- [ ] **Histórico**: Salvar documentos processados
- [ ] **API Real**: Integração com serviço OCR de produção

### APIs Recomendadas

1. **Google Vision API**: Alta precisão, suporte a português
2. **AWS Textract**: Bom para documentos estruturados
3. **Azure Computer Vision**: Integração com ecossistema Microsoft
4. **Tesseract.js**: Processamento local, sem custos

## 📝 Exemplo de Uso

```typescript
import { ocrService } from '@/services/ocrService';

// Processar documento
const result = await ocrService.processDocument(file);

if (result.success) {
  // Usar dados extraídos
  const { nome, cpf, email } = result.data;
  console.log(`Nome: ${nome}, CPF: ${cpf}, Email: ${email}`);
} else {
  console.error('Erro:', result.error);
}
```

## 🤝 Contribuição

Para contribuir com o sistema OCR:

1. Implemente nova API no `ocrService.ts`
2. Adicione testes para validação
3. Documente novos campos extraídos
4. Atualize interface de usuário se necessário

---

**Nota**: O sistema atual usa dados mock para demonstração. Para produção, configure uma API OCR real através das variáveis de ambiente. 