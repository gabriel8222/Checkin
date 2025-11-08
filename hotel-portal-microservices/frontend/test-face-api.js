#!/usr/bin/env node

/**
 * Script de teste para Azure Face API
 * Execute com: node test-face-api.js
 */

const https = require('https');
const fs = require('fs');
const path = require('path');

// Configurações (substitua pelos seus valores)
const AZURE_ENDPOINT = process.env.AZURE_FACE_ENDPOINT || 'https://your-face-api.cognitiveservices.azure.com/';
const AZURE_KEY = process.env.AZURE_FACE_KEY || 'your-azure-face-api-key-here';

console.log('🔍 Testando Azure Face API...\n');

// Função para testar endpoint
async function testEndpoint() {
  return new Promise((resolve, reject) => {
    const url = new URL(AZURE_ENDPOINT);
    
    const options = {
      hostname: url.hostname,
      port: 443,
      path: '/face/v1.0/detect?returnFaceId=true',
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': AZURE_KEY,
        'Content-Type': 'application/octet-stream'
      }
    };

    const req = https.request(options, (res) => {
      console.log(`📡 Status: ${res.statusCode}`);
      console.log(`📋 Headers:`, res.headers);
      
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        if (res.statusCode === 200) {
          console.log('✅ Azure Face API está funcionando!');
          console.log('📄 Resposta:', data);
          resolve(data);
        } else if (res.statusCode === 401) {
          console.log('❌ Erro 401: Chave de API inválida');
          console.log('💡 Verifique se a chave está correta no .env.local');
          reject(new Error('Chave inválida'));
        } else if (res.statusCode === 404) {
          console.log('❌ Erro 404: Endpoint não encontrado');
          console.log('💡 Verifique se o endpoint está correto');
          reject(new Error('Endpoint inválido'));
        } else {
          console.log(`❌ Erro ${res.statusCode}:`, data);
          reject(new Error(`Erro ${res.statusCode}`));
        }
      });
    });

    req.on('error', (error) => {
      console.log('❌ Erro de conexão:', error.message);
      reject(error);
    });

    // Enviar dados vazios para teste
    req.write('');
    req.end();
  });
}

// Função principal
async function main() {
  console.log('🔧 Configuração:');
  console.log(`   Endpoint: ${AZURE_ENDPOINT}`);
  console.log(`   Chave: ${AZURE_KEY.substring(0, 10)}...`);
  console.log('');

  // Verificar se as credenciais estão configuradas
  if (AZURE_KEY === 'your-azure-face-api-key-here') {
    console.log('⚠️  AVISO: Credenciais Azure não configuradas!');
    console.log('');
    console.log('📝 Para configurar:');
    console.log('   1. Crie o arquivo .env.local na pasta frontend/');
    console.log('   2. Adicione suas credenciais Azure:');
    console.log('      NEXT_PUBLIC_AZURE_FACE_ENDPOINT=https://sua-api.cognitiveservices.azure.com/');
    console.log('      NEXT_PUBLIC_AZURE_FACE_KEY=sua-chave-aqui');
    console.log('');
    console.log('   3. Execute: AZURE_FACE_ENDPOINT=sua-url AZURE_FACE_KEY=sua-chave node test-face-api.js');
    console.log('');
    console.log('🔗 Como obter credenciais:');
    console.log('   1. Acesse: https://portal.azure.com');
    console.log('   2. Crie um recurso "Face API"');
    console.log('   3. Copie o endpoint e a chave');
    console.log('');
    return;
  }

  try {
    await testEndpoint();
    console.log('');
    console.log('🎉 Teste concluído com sucesso!');
    console.log('✅ O módulo de reconhecimento facial está pronto para uso.');
  } catch (error) {
    console.log('');
    console.log('❌ Teste falhou:', error.message);
    console.log('');
    console.log('🔧 Soluções possíveis:');
    console.log('   1. Verifique se as credenciais estão corretas');
    console.log('   2. Verifique se o endpoint está correto');
    console.log('   3. Verifique se a Face API está ativa no Azure');
    console.log('   4. Verifique se há créditos disponíveis');
  }
}

// Executar teste
main().catch(console.error);






