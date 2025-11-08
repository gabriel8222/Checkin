/**
 * ============================================================================
 * 🧪 Script de Teste - Azure Face API
 * ============================================================================
 * Este script permite:
 * 1. Registrar um rosto (adicionar face)
 * 2. Detectar um rosto em uma imagem
 * 3. Comparar dois rostos (reconhecimento)
 * ============================================================================
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

// ============================================================================
// Configuração da Azure Face API
// ============================================================================
const AZURE_CONFIG = {
  endpoint: 'https://checkinexpress.cognitiveservices.azure.com',
  apiKey: process.env.AZURE_FACE_SUBSCRIPTION_KEY || '<defina_no_deploy>',
  apiVersion: 'v1.0',
};

// ============================================================================
// Cliente HTTP para Azure
// ============================================================================
const azureClient = axios.create({
  baseURL: `${AZURE_CONFIG.endpoint}`,
  headers: {
    'Ocp-Apim-Subscription-Key': AZURE_CONFIG.apiKey,
    'Content-Type': 'application/octet-stream',
  },
});

// ============================================================================
// Funções Auxiliares
// ============================================================================

/**
 * Detecta um rosto em uma imagem e retorna o Face ID
 */
async function detectFace(imagePath) {
  console.log('🔍 Detectando rosto na imagem:', imagePath);
  
  try {
    const imageBuffer = fs.readFileSync(imagePath);
    
    const response = await azureClient.post('/face/v1.0/detect', imageBuffer, {
      params: {
        returnFaceId: true,
        returnFaceLandmarks: false,
        // returnFaceAttributes removido - deprecado pela Azure
      },
    });

    if (response.data.length === 0) {
      console.log('❌ Nenhum rosto detectado na imagem!');
      return null;
    }

    const faceData = response.data[0];
    console.log('✅ Rosto detectado com sucesso!');
    console.log('📊 Face ID:', faceData.faceId);
    console.log('📊 Face Rectangle:', faceData.faceRectangle);

    return faceData;
  } catch (error) {
    console.error('❌ Erro ao detectar rosto:', error.response?.data || error.message);
    return null;
  }
}

/**
 * Compara dois rostos (verifica se são a mesma pessoa)
 */
async function compareFaces(faceId1, faceId2) {
  console.log('🔄 Comparando rostos...');
  console.log('   Face 1:', faceId1);
  console.log('   Face 2:', faceId2);
  
  try {
    const response = await azureClient.post(
      '/face/v1.0/verify',
      {
        faceId1,
        faceId2,
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    const result = response.data;
    console.log('✅ Comparação concluída!');
    console.log('📊 Resultado:', {
      match: result.isIdentical ? '✅ MATCH' : '❌ NÃO MATCH',
      confiança: `${(result.confidence * 100).toFixed(2)}%`,
      threshold: 0.7,
      aprovado: result.confidence >= 0.7 ? '✅ SIM' : '❌ NÃO',
    });

    return result;
  } catch (error) {
    console.error('❌ Erro ao comparar rostos:', error.response?.data || error.message);
    return null;
  }
}

/**
 * Cria um PersonGroup para armazenar rostos de hóspedes
 */
async function createPersonGroup(personGroupId, name) {
  console.log('👥 Criando Person Group:', personGroupId);
  
  try {
    await azureClient.put(
      `/face/v1.0/persongroups/${personGroupId}`,
      {
        name,
        recognitionModel: 'recognition_04',
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    console.log('✅ Person Group criado com sucesso!');
    return true;
  } catch (error) {
    if (error.response?.status === 409) {
      console.log('⚠️  Person Group já existe. Continuando...');
      return true;
    }
    console.error('❌ Erro ao criar Person Group:', error.response?.data || error.message);
    return false;
  }
}

/**
 * Adiciona uma pessoa ao PersonGroup
 */
async function createPerson(personGroupId, name) {
  console.log('👤 Criando pessoa:', name);
  
  try {
    const response = await azureClient.post(
      `/face/v1.0/persongroups/${personGroupId}/persons`,
      { name },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    const personId = response.data.personId;
    console.log('✅ Pessoa criada com sucesso!');
    console.log('📊 Person ID:', personId);
    return personId;
  } catch (error) {
    console.error('❌ Erro ao criar pessoa:', error.response?.data || error.message);
    return null;
  }
}

/**
 * Adiciona uma foto de rosto para uma pessoa
 */
async function addPersonFace(personGroupId, personId, imagePath) {
  console.log('📸 Adicionando foto de rosto para a pessoa...');
  
  try {
    const imageBuffer = fs.readFileSync(imagePath);
    
    const response = await azureClient.post(
      `/face/v1.0/persongroups/${personGroupId}/persons/${personId}/persistedFaces`,
      imageBuffer
    );

    const persistedFaceId = response.data.persistedFaceId;
    console.log('✅ Foto adicionada com sucesso!');
    console.log('📊 Persisted Face ID:', persistedFaceId);
    return persistedFaceId;
  } catch (error) {
    console.error('❌ Erro ao adicionar foto:', error.response?.data || error.message);
    return null;
  }
}

/**
 * Treina o PersonGroup
 */
async function trainPersonGroup(personGroupId) {
  console.log('🎓 Iniciando treinamento do Person Group...');
  
  try {
    await azureClient.post(
      `/face/v1.0/persongroups/${personGroupId}/train`,
      {},
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    console.log('⏳ Treinamento iniciado. Aguardando conclusão...');

    // Aguardar conclusão do treinamento
    let isTraining = true;
    while (isTraining) {
      await new Promise(resolve => setTimeout(resolve, 1000));

      const statusResponse = await azureClient.get(`/face/v1.0/persongroups/${personGroupId}/training`);
      const status = statusResponse.data.status;

      console.log('   Status:', status);

      if (status === 'succeeded') {
        isTraining = false;
        console.log('✅ Treinamento concluído com sucesso!');
      } else if (status === 'failed') {
        isTraining = false;
        console.log('❌ Treinamento falhou!');
        return false;
      }
    }

    return true;
  } catch (error) {
    console.error('❌ Erro ao treinar PersonGroup:', error.response?.data || error.message);
    return false;
  }
}

/**
 * Identifica um rosto em um PersonGroup
 */
async function identifyFace(personGroupId, faceId) {
  console.log('🔍 Identificando rosto no PersonGroup...');
  
  try {
    const response = await azureClient.post(
      '/face/v1.0/identify',
      {
        personGroupId,
        faceIds: [faceId],
        maxNumOfCandidatesReturned: 1,
        confidenceThreshold: 0.7,
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    const result = response.data[0];
    
    if (result.candidates.length === 0) {
      console.log('❌ Nenhuma correspondência encontrada!');
      return null;
    }

    const match = result.candidates[0];
    console.log('✅ Correspondência encontrada!');
    console.log('📊 Person ID:', match.personId);
    console.log('📊 Confiança:', `${(match.confidence * 100).toFixed(2)}%`);

    return match;
  } catch (error) {
    console.error('❌ Erro ao identificar rosto:', error.response?.data || error.message);
    return null;
  }
}

// ============================================================================
// Cenários de Teste
// ============================================================================

/**
 * Teste 1: Detecção simples de rosto
 */
async function test1_DetectFace(imagePath) {
  console.log('\n╔═══════════════════════════════════════════════════════════╗');
  console.log('║  🧪 TESTE 1: Detecção de Rosto                          ║');
  console.log('╚═══════════════════════════════════════════════════════════╝\n');

  const faceData = await detectFace(imagePath);
  
  if (faceData) {
    return faceData.faceId;
  }
  
  return null;
}

/**
 * Teste 2: Comparação de dois rostos (Verify)
 */
async function test2_CompareFaces(imagePath1, imagePath2) {
  console.log('\n╔═══════════════════════════════════════════════════════════╗');
  console.log('║  🧪 TESTE 2: Comparação de Rostos (Verify)              ║');
  console.log('╚═══════════════════════════════════════════════════════════╝\n');

  const face1Data = await detectFace(imagePath1);
  if (!face1Data) return;

  console.log('');
  
  const face2Data = await detectFace(imagePath2);
  if (!face2Data) return;

  console.log('');
  
  await compareFaces(face1Data.faceId, face2Data.faceId);
}

/**
 * Teste 3: Registro e Reconhecimento com PersonGroup
 */
async function test3_RegisterAndIdentify(registerImagePath, identifyImagePath, personName) {
  console.log('\n╔═══════════════════════════════════════════════════════════╗');
  console.log('║  🧪 TESTE 3: Registro e Reconhecimento (PersonGroup)    ║');
  console.log('╚═══════════════════════════════════════════════════════════╝\n');

  const personGroupId = 'checkinexpress-guests';
  
  // 1. Criar PersonGroup
  await createPersonGroup(personGroupId, 'CheckInExpress Guests');
  console.log('');

  // 2. Criar Person
  const personId = await createPerson(personGroupId, personName);
  if (!personId) return;
  console.log('');

  // 3. Adicionar foto de rosto
  const persistedFaceId = await addPersonFace(personGroupId, personId, registerImagePath);
  if (!persistedFaceId) return;
  console.log('');

  // 4. Treinar PersonGroup
  const trained = await trainPersonGroup(personGroupId);
  if (!trained) return;
  console.log('');

  // 5. Detectar rosto na nova imagem
  const faceData = await detectFace(identifyImagePath);
  if (!faceData) return;
  console.log('');

  // 6. Identificar rosto
  const match = await identifyFace(personGroupId, faceData.faceId);
  
  if (match) {
    console.log('\n✅ SUCESSO! Rosto reconhecido com confiança de', `${(match.confidence * 100).toFixed(2)}%`);
    console.log('📊 Person ID:', match.personId);
    console.log('📊 Persisted Face ID:', persistedFaceId);
    
    return {
      personId: match.personId,
      persistedFaceId,
      confidence: match.confidence,
    };
  } else {
    console.log('\n❌ FALHA! Rosto não reconhecido.');
  }
}

// ============================================================================
// Menu Interativo
// ============================================================================

async function showMenu() {
  console.log('\n╔═══════════════════════════════════════════════════════════╗');
  console.log('║        🔬 Azure Face API - Testes Interativos           ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');
  console.log('\nEscolha um teste:');
  console.log('1. Detectar rosto em uma imagem');
  console.log('2. Comparar dois rostos (Verify)');
  console.log('3. Registrar e reconhecer rosto (PersonGroup)');
  console.log('0. Sair\n');
}

// ============================================================================
// Execução Principal
// ============================================================================

async function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log('╔═══════════════════════════════════════════════════════════╗');
    console.log('║          🔬 Azure Face API - Script de Testes            ║');
    console.log('╚═══════════════════════════════════════════════════════════╝\n');
    console.log('📖 Uso:');
    console.log('');
    console.log('1️⃣  Detectar rosto:');
    console.log('   node test-azure-face.js detect <caminho-da-imagem>');
    console.log('');
    console.log('2️⃣  Comparar dois rostos:');
    console.log('   node test-azure-face.js compare <imagem1> <imagem2>');
    console.log('');
    console.log('3️⃣  Registrar e reconhecer:');
    console.log('   node test-azure-face.js register <foto-registro> <foto-teste> <nome-pessoa>');
    console.log('');
    console.log('📝 Exemplos:');
    console.log('   node test-azure-face.js detect ./test-images/joao.jpg');
    console.log('   node test-azure-face.js compare ./test-images/joao1.jpg ./test-images/joao2.jpg');
    console.log('   node test-azure-face.js register ./test-images/joao1.jpg ./test-images/joao2.jpg "João Silva"');
    console.log('');
    return;
  }

  const command = args[0];

  try {
    switch (command) {
      case 'detect':
        if (args.length < 2) {
          console.log('❌ Uso: node test-azure-face.js detect <caminho-da-imagem>');
          return;
        }
        await test1_DetectFace(args[1]);
        break;

      case 'compare':
        if (args.length < 3) {
          console.log('❌ Uso: node test-azure-face.js compare <imagem1> <imagem2>');
          return;
        }
        await test2_CompareFaces(args[1], args[2]);
        break;

      case 'register':
        if (args.length < 4) {
          console.log('❌ Uso: node test-azure-face.js register <foto-registro> <foto-teste> <nome-pessoa>');
          return;
        }
        await test3_RegisterAndIdentify(args[1], args[2], args[3]);
        break;

      default:
        console.log('❌ Comando inválido:', command);
        console.log('   Comandos disponíveis: detect, compare, register');
    }
  } catch (error) {
    console.error('❌ Erro:', error.message);
  }
}

// Executar
if (require.main === module) {
  main();
}

module.exports = {
  detectFace,
  compareFaces,
  createPersonGroup,
  createPerson,
  addPersonFace,
  trainPersonGroup,
  identifyFace,
};

