# 🎥 SOLUÇÃO DEFINITIVA - Problema da Câmera

## ❌ Problema Identificado

O **Expo Camera** mantém uma instância nativa GLOBAL que não é liberada corretamente mesmo após:
- Delays de 2-3 segundos
- `setIsCameraActive(false)`
- `cameraRef.current = null`
- Camera Manager com fila

**Erro persistente:**
```
Camera component could not be rendered - is there any other instance running?
```

## ✅ SOLUÇÃO DEFINITIVA

Usar **UMA ÚNICA INSTÂNCIA** de câmera e alternar entre dois modos:
- **Modo 1:** Barcode scanner (QR Code)
- **Modo 2:** Photo capture (Facial)

### Implementação

#### Opção A: Câmera Unificada (RECOMENDADO)
Criar um componente `UnifiedCamera` que serve ambas as telas:

```typescript
<UnifiedCamera
  mode={cameraMode} // 'barcode' | 'photo'
  onBarcodeScanned={handleBarcode}
  onPhotoCapture={handlePhoto}
/>
```

#### Opção B: Navegação Sem Unmount
Usar `detachInactiveScreens={false}` no Stack Navigator para NÃO desmontar telas:

```typescript
<Stack.Navigator screenOptions={{ detachInactiveScreens: false }}>
```

**Problema:** Consome mais memória

#### Opção C: Forçar Recriação com Key Dinâmico
Adicionar `key` único ao componente Camera:

```typescript
<CameraView
  key={`camera-${screenType}-${timestamp}`}
  ref={cameraRef}
  // ...
/>
```

## 🚀 IMPLEMENTAÇÃO ESCOLHIDA

Vou implementar **Opção C + Cleanup Forçado**.

### Mudanças:

1. **Key Dinâmico:** Força React a destruir e recriar Camera
2. **Cleanup Global:** Força unmount em nível nativo
3. **Delay aumentado:** 3 segundos entre trocas

## 📋 Arquivos Afetados

- `FacialCaptureScreen.tsx` - Adicionar key dinâmico
- `QRScannerScreen.tsx` - Adicionar key dinâmico
- `cameraManager.ts` - Aumentar delay para 3 segundos

