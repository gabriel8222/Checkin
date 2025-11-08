const http = require('http');

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
const HEALTH_ENDPOINT = `${BACKEND_URL}/api/v1/health`;

function checkBackendHealth() {
  return new Promise((resolve, reject) => {
    const req = http.get(HEALTH_ENDPOINT, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          if (res.statusCode === 200) {
            resolve({ status: 'healthy', data: response });
          } else {
            reject({ status: 'unhealthy', statusCode: res.statusCode, data: response });
          }
        } catch (error) {
          reject({ status: 'error', error: 'Invalid JSON response' });
        }
      });
    });
    
    req.on('error', (error) => {
      reject({ status: 'error', error: error.message });
    });
    
    req.setTimeout(5000, () => {
      req.destroy();
      reject({ status: 'timeout', error: 'Request timeout' });
    });
  });
}

async function main() {
  console.log('🔍 Verificando status do backend...');
  console.log(`🌐 URL: ${BACKEND_URL}`);
  
  try {
    const result = await checkBackendHealth();
    console.log('✅ Backend está funcionando!');
    console.log('📊 Status:', result.status);
    console.log('📅 Timestamp:', result.data.timestamp);
    console.log('💬 Mensagem:', result.data.message);
  } catch (error) {
    console.error('❌ Backend não está acessível');
    console.error('🔍 Detalhes do erro:', error);
    
    if (error.status === 'timeout') {
      console.log('\n💡 Possíveis soluções:');
      console.log('1. Verifique se o backend está rodando: cd backend && npm run start:dev');
      console.log('2. Verifique se a porta 3001 está livre');
      console.log('3. Verifique se há firewall bloqueando a conexão');
    } else if (error.status === 'error') {
      console.log('\n💡 Possíveis soluções:');
      console.log('1. Verifique se o backend está rodando');
      console.log('2. Verifique se a URL está correta');
      console.log('3. Verifique se há problemas de rede');
    }
    
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { checkBackendHealth };
