const axios = require('axios');

const BASE_URL = 'http://localhost:4009/api/v1';

async function testSuperAdminAPI() {
  console.log('🧪 Testando SuperAdmin Service...\n');

  try {
    // 1. Testar registro de SuperAdmin
    console.log('1. Testando registro de SuperAdmin...');
    const registerResponse = await axios.post(`${BASE_URL}/auth/register`, {
      name: 'Admin Principal',
      username: 'admin',
      email: 'admin@checkinexpress.com',
      password: 'admin123',
      role: 'superadmin'
    });
    console.log('✅ Registro criado:', registerResponse.data);
    console.log('');

    // 2. Testar login
    console.log('2. Testando login...');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'admin@checkinexpress.com',
      password: 'admin123'
    });
    console.log('✅ Login realizado:', loginResponse.data.user);
    const token = loginResponse.data.access_token;
    console.log('');

    // 3. Testar dashboard
    console.log('3. Testando dashboard...');
    const dashboardResponse = await axios.get(`${BASE_URL}/dashboard`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Dashboard:', dashboardResponse.data);
    console.log('');

    // 4. Testar criação de hotel
    console.log('4. Testando criação de hotel...');
    const hotelResponse = await axios.post(`${BASE_URL}/hotels`, {
      name: 'Hotel Teste',
      email: 'contato@hotelteste.com',
      phone: '(11) 99999-9999',
      address: 'Rua Teste, 123',
      city: 'São Paulo',
      state: 'SP',
      rooms: 50,
      status: 'active',
      plan: 'premium'
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Hotel criado:', hotelResponse.data);
    console.log('');

    // 5. Testar listagem de hotéis
    console.log('5. Testando listagem de hotéis...');
    const hotelsResponse = await axios.get(`${BASE_URL}/hotels`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Hotéis listados:', hotelsResponse.data);
    console.log('');

    // 6. Testar criação de solicitação de parceria
    console.log('6. Testando criação de solicitação de parceria...');
    const partnershipResponse = await axios.post(`${BASE_URL}/partnership-requests`, {
      hotelName: 'Hotel Parceiro',
      contactName: 'João Silva',
      email: 'joao@hotelparceiro.com',
      phone: '(11) 88888-8888',
      city: 'Rio de Janeiro',
      state: 'RJ',
      rooms: '100',
      partnershipType: 'premium',
      message: 'Interessado em parceria premium'
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Solicitação de parceria criada:', partnershipResponse.data);
    console.log('');

    // 7. Testar métricas
    console.log('7. Testando métricas...');
    const metricsResponse = await axios.get(`${BASE_URL}/metrics/summary`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Métricas:', metricsResponse.data);
    console.log('');

    // 8. Testar integrações
    console.log('8. Testando integrações...');
    const integrationsResponse = await axios.get(`${BASE_URL}/integrations`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Integrações:', integrationsResponse.data);
    console.log('');

    // 9. Testar sistema
    console.log('9. Testando informações do sistema...');
    const systemResponse = await axios.get(`${BASE_URL}/system/info`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Sistema:', systemResponse.data);
    console.log('');

    console.log('🎉 Todos os testes passaram com sucesso!');

  } catch (error) {
    console.error('❌ Erro no teste:', error.response?.data || error.message);
  }
}

testSuperAdminAPI();

