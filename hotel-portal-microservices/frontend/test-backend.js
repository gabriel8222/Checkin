const axios = require('axios');

async function testBackend() {
  console.log('🧪 Testando conexão com o backend...');
  
  try {
    // Testar se o backend está rodando
    const response = await axios.get('http://localhost:3000/api/v1/hotel-portal/dashboard', {
      timeout: 5000
    });
    
    console.log('✅ Backend está rodando!');
    console.log('📊 Dados recebidos:', response.data);
    
  } catch (error) {
    console.log('❌ Erro ao conectar com o backend:');
    console.log('   - Status:', error.response?.status);
    console.log('   - Mensagem:', error.message);
    console.log('   - Código:', error.code);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('💡 O backend não está rodando na porta 3001');
    }
  }
}

testBackend();
