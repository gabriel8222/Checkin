// Script para testar autenticação no hotel-portal
const testAuth = async () => {
  try {
    // Testar login
    console.log('🔍 Testando login...');
    const loginResponse = await fetch('http://localhost:3000/api/v1/hotel-portal/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@hotel.com',
        password: 'admin123'
      })
    });

    if (!loginResponse.ok) {
      throw new Error(`Login falhou: ${loginResponse.status}`);
    }

    const loginData = await loginResponse.json();
    console.log('✅ Login bem-sucedido:', loginData.access_token ? 'Token obtido' : 'Sem token');

    // Testar endpoint de bookings com token
    console.log('🔍 Testando endpoint de bookings...');
    const bookingsResponse = await fetch('http://localhost:3000/api/v1/hotel-portal/bookings', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${loginData.access_token}`,
        'Content-Type': 'application/json',
      }
    });

    if (!bookingsResponse.ok) {
      throw new Error(`Bookings falhou: ${bookingsResponse.status}`);
    }

    const bookingsData = await bookingsResponse.json();
    console.log('✅ Bookings bem-sucedido:', bookingsData.hospedagens ? `${bookingsData.hospedagens.length} reservas` : 'Sem dados');

    return { success: true, token: loginData.access_token };
  } catch (error) {
    console.error('❌ Erro no teste:', error.message);
    return { success: false, error: error.message };
  }
};

// Executar teste
testAuth().then(result => {
  console.log('📊 Resultado final:', result);
});
