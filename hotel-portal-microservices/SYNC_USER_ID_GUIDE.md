# 🔧 Guia de Sincronização de ID do Usuário

## 🚨 **PROBLEMA**

O dashboard está apresentando erro 404 porque:
- **Senha correta**: `admin123`
- **ID inconsistente**: O token JWT gerado no login contém um ID diferente do que está no banco de dados do hotel-management-service

## ✅ **SOLUÇÃO: Sincronizar ID do Usuário**

### **PASSO 1: Fazer Login no Frontend**

1. Abra o navegador e vá para: **http://localhost:3001**
2. Faça login com:
   - **Email**: `admin@hotel.com`
   - **Senha**: `admin123`

### **PASSO 2: Obter o Token JWT**

1. Abra o **DevTools** (pressione `F12`)
2. Vá para a aba **Console**
3. Procure pela mensagem: `✅ Token adicionado ao header`
4. Logo abaixo você verá: `✅ Resposta recebida com sucesso: 200`
5. Procure por: `🔍 accessToken extraído:`
6. Copie o token JWT que aparece depois (é uma string longa começando com `eyJ...`)

**Exemplo de como o token aparece:**
```
🔍 accessToken extraído: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIwMWYzNmY1OS1kNmI4LTRkM2UtODQzYS05ZjBlMTNiNTNjYTMiLCJlbWFpbCI6ImFkbWluQGhvdGVsLmNvbSIsIm5hbWUiOiJBZG1pbmlzdHJhdG9yIiwicm9sZXMiOlsiYWRtaW4iLCJ1c2VyIl0sImlhdCI6MTc2MDcxMDUwNiwiZXhwIjoxNzYwNzExNDA2fQ.3020szgNGxx8BLNd7uHJwvHNb1cuY44C_AUSCBE7Eik
```

### **PASSO 3: Executar o Script de Sincronização**

1. Abra um terminal no diretório `hotel-management-service`:
   ```powershell
   cd hotel-portal-microservices/hotel-management-service
   ```

2. Execute o script passando o token JWT:
   ```powershell
   node sync-user-id-with-token.js SEU_TOKEN_AQUI
   ```

   **Substitua `SEU_TOKEN_AQUI` pelo token que você copiou no passo anterior.**

**Exemplo:**
```powershell
node sync-user-id-with-token.js eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIwMWYzNmY1OS1kNmI4LTRkM2UtODQzYS05ZjBlMTNiNTNjYTMiLCJlbWFpbCI6ImFkbWluQGhvdGVsLmNvbSIsIm5hbWUiOiJBZG1pbmlzdHJhdG9yIiwicm9sZXMiOlsiYWRtaW4iLCJ1c2VyIl0sImlhdCI6MTc2MDcxMDUwNiwiZXhwIjoxNzYwNzExNDA2fQ.3020szgNGxx8BLNd7uHJwvHNb1cuY44C_AUSCBE7Eik
```

### **PASSO 4: Verificar a Sincronização**

Se tudo correr bem, você verá:
```
🔧 Sincronizando ID do usuário com token JWT...

✅ Token decodificado:
   User ID (sub): 01f36f59-d6b8-4d3e-843a-9f0e13b53ca3
   Email: admin@hotel.com
   Name: Administrator
   Roles: admin, user

✅ Hotel encontrado: Hotel Teste (ID: cd2aed21-37e3-4773-b780-37a78691494c)

🔍 Usuário encontrado no banco:
   ID atual: 01f36f59-d6b8-4d3e-843a-9f0e13b53ca3
   Email: admin@hotel.com
   Nome: Administrator

✅ ID já está correto! Nenhuma ação necessária.
✅ Usuário já está associado ao hotel!
🎉 Sincronização concluída!
```

### **PASSO 5: Testar o Dashboard**

1. Volte ao navegador
2. Atualize a página (`F5` ou `Ctrl + R`)
3. O dashboard deve carregar sem erros 404
4. O componente "Eventos em Tempo Real" deve mostrar "Conectado"

## 🎯 **RESULTADO ESPERADO**

- ✅ Login funcionando com `senha123`
- ✅ Dashboard carregando sem erros 404
- ✅ Endpoint `/users/profile` retornando dados corretos
- ✅ Componente "Eventos em Tempo Real" funcionando
- ✅ Hotel ID disponível para todos os componentes

## ❌ **TROUBLESHOOTING**

### **Erro: "Token JWT não fornecido!"**
- Certifique-se de passar o token como argumento:
  ```powershell
  node sync-user-id-with-token.js SEU_TOKEN_AQUI
  ```

### **Erro: "Usuário não encontrado no banco!"**
- Verifique se o email está correto no token
- Execute `node sync-user-id-final.js` para ver todos os usuários no banco

### **Erro: "Conflito de IDs"**
- Há outro usuário com o mesmo ID
- Entre em contato para suporte técnico

### **Dashboard ainda dá erro 404**
- Faça logout e login novamente
- Limpe o cache do navegador (`Ctrl + Shift + Delete`)
- Verifique se o `hotel-management-service` está rodando

## 📞 **SUPORTE**

Se ainda houver problemas:
1. Execute: `node sync-user-id-final.js` e copie a saída
2. Verifique os logs do `hotel-management-service`
3. Verifique os logs do navegador (Console do DevTools)

---

**✅ Após seguir estes passos, o sistema estará 100% funcional!**

**Última atualização**: 2025-10-17






