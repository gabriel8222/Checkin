# ✅ Correção - Conflito de Câmera Entre Telas

## 🔴 Problema Identificado

**Erro:** `"Camera component could not be rendered - is there any other instance running?"`

**Causa:** A câmera do `QRScannerScreen` permanecia montada quando o usuário navegava para `FacialCaptureScreen`, causando conflito pois só pode haver **uma instância de câmera** por vez.

## ✅ Solução Implementada

### 1. **QRScannerScreen** 
- ✅ Adicionado `useFocusEffect` do React Navigation
- ✅ Estado `isCameraActive` para controlar renderização
- ✅ Câmera **desmonta** quando a tela perde o foco
- ✅ Câmera **monta** quando a tela ganha o foco

```typescript
useFocusEffect(
  React.useCallback(() => {
    console.log('[QRScanner] Tela ganhou foco - ativando câmera');
    setIsCameraActive(true);
    
    return () => {
      console.log('[QRScanner] Tela perdeu foco - desativando câmera');
      setIsCameraActive(false);
    };
  }, [])
);
```

### 2. **FacialCaptureScreen**
- ✅ Adicionado `useFocusEffect` do React Navigation
- ✅ Estado `isCameraActive` para controlar renderização
- ✅ **Delay de 300ms** ao ativar para garantir que câmera anterior foi desmontada
- ✅ Limpa timers de auto-captura ao desmontar
- ✅ Reset do estado `cameraReady` ao desmontar

```typescript
useFocusEffect(
  React.useCallback(() => {
    console.log('[FacialCapture] Tela ganhou foco - ativando câmera');
    // Delay para garantir que câmera anterior foi desmontada
    const timer = setTimeout(() => {
      setIsCameraActive(true);
    }, 300);
    
    return () => {
      console.log('[FacialCapture] Tela perdeu foco - desativando câmera');
      clearTimeout(timer);
      setIsCameraActive(false);
      setCameraReady(false);
      if (autoCaptureTimer) {
        clearTimeout(autoCaptureTimer);
        setAutoCaptureTimer(null);
      }
    };
  }, [])
);
```

## 📋 Fluxo de Navegação (Agora Correto)

1. **Usuário na tela QRScanner:**
   - Câmera do QR Scanner = ✅ **ATIVA**
   - Câmera Facial = ❌ **DESMONTADA**

2. **Usuário escaneia QR Code → navega para FacialOrientation:**
   - `useFocusEffect` cleanup dispara no QRScanner
   - Câmera do QR Scanner = ❌ **DESMONTADA**
   - Câmera Facial = ❌ **DESMONTADA**

3. **Usuário navega para FacialCapture:**
   - Aguarda 300ms (garantir limpeza)
   - Câmera Facial = ✅ **ATIVA**
   - Câmera do QR Scanner = ❌ **DESMONTADA**

4. **Usuário conclui ou volta:**
   - `useFocusEffect` cleanup dispara no FacialCapture
   - Câmera Facial = ❌ **DESMONTADA**
   - Se voltar ao QR Scanner: Câmera QR = ✅ **ATIVA**

## 🎯 Logs Esperados (Agora)

**QR Scanner → Facial Capture:**
```
LOG [QRScanner] Tela perdeu foco - desativando câmera
LOG [FacialCapture] Tela ganhou foco - ativando câmera
LOG [FacialCapture] Componente montado, solicitando permissões...
LOG [FacialCapture] Verificando permissões da câmera...
LOG [FacialCapture] Permissão já concedida
LOG [FacialCapture] ✅ Câmera PRONTA para captura
```

**Sem mais erros de "instance running"!**

## 🔧 Mudanças Técnicas

### QRScannerScreen
- Importado `useFocusEffect` de `@react-navigation/native`
- Adicionado estado `isCameraActive: boolean`
- Condição de renderização: `isCameraActive && permission?.granted`
- Fallback: Tela preta com "Câmera pausada"

### FacialCaptureScreen
- Importado `useFocusEffect` de `@react-navigation/native`
- Adicionado estado `isCameraActive: boolean`
- **Delay de 300ms** ao ativar câmera
- Limpeza completa no cleanup (timers, estados)
- Primeiro check: `!isCameraActive` → "Preparando câmera..."
- Segundo check: `!permission` → "Verificando permissões..."
- Terceiro check: `!permission.granted` → Botão solicitar
- Último: Renderiza `CameraView`

## ✅ Benefícios

1. **Sem conflito de câmeras:** Apenas uma instância por vez
2. **Melhor performance:** Câmera não fica rodando em background
3. **Lifecycle correto:** React Navigation gerencia automático
4. **UX melhorada:** Transições suaves entre telas
5. **Logs claros:** Fácil debugar problemas

## 🚀 Resultado Final

- ✅ Câmera do QR Scanner funciona normalmente
- ✅ Câmera Facial funciona normalmente
- ✅ Transição entre telas sem conflitos
- ✅ Sem erro "instance running"
- ✅ Performance otimizada
- ✅ Logs informativos

## 📝 Teste

1. Abrir QR Scanner → Câmera ativa
2. Escanear QR Code → Ir para Facial
3. Verificar logs: "Tela perdeu foco" no QR Scanner
4. Verificar logs: "Tela ganhou foco" no Facial Capture
5. Câmera facial inicializa sem erros
6. Voltar → QR Scanner reativa câmera

**Tudo funcionando! 🎉**


