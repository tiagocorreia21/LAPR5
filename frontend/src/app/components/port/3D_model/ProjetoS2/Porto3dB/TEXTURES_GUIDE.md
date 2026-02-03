# 📘 Guia de Texturas PBR - Sistema de Múltiplos Mapas

## ✅ Requisito 3.3.4 - Implementação Completa

O sistema foi atualizado para suportar **múltiplos mapas de textura** conforme os requisitos:

### 🎯 O que foi implementado:

1. **MeshStandardMaterial** (substitui MeshPhongMaterial)
   - Renderização PBR (Physically Based Rendering)
   - Melhor qualidade visual e realismo
   - Suporte completo para múltiplos mapas

2. **Suporte a múltiplos mapas de textura:**
   - ✅ **Color Map** (obrigatório) - Cor base da textura
   - ✅ **Roughness Map** (opcional) - Controla rugosidade da superfície
   - ✅ **Bump Map** (opcional) - Simula relevo baseado em altura
   - ✅ **Normal Map** (opcional) - Simula detalhes de geometria

---

## 📦 Como usar no JSON

### Exemplo completo com todos os mapas:

```json
{
  "id": "truck_empty_1",
  "modelUrl": "./Objets/TruckVazio.glb",
  "textureUrl": "./Textures/ContainerVermelho.png",
  "roughnessMapUrl": "./Textures/ContainerVermelho_roughness.png",
  "normalMapUrl": "./Textures/ContainerVermelho_normal.png",
  "metalness": 0.2,
  "roughness": 0.7,
  "scale": { "x": 0.07, "y": 0.07, "z": 0.07 },
  "position": { "x": 30, "y": 12, "z": -5 },
  "rotation": 0,
  "category": "vehicle",
  "type": "truck_empty"
}
```

### Exemplo mínimo (só color map):

```json
{
  "id": "crane_1",
  "modelUrl": "./Objets/Guindaste.glb",
  "textureUrl": "./Textures/amarelho.png",
  "scale": { "x": 0.25, "y": 0.25, "z": 0.25 },
  "position": { "x": 30, "y": 10.8, "z": -251.5 },
  "rotation": 180,
  "dock": 1
}
```

---

## 🏗️ Propriedades do Material

### `metalness` (padrão: 0.0)
- **Valores:** 0.0 a 1.0
- **0.0** = Material não metálico (madeira, plástico, concreto)
- **1.0** = Material totalmente metálico (aço, alumínio)
- **Uso típico:**
  - Containers: `0.2 - 0.3` (metal pintado)
  - Camiões: `0.1 - 0.2` (plástico/metal)
  - Guindastes: `0.4 - 0.6` (estrutura metálica)
  - Chão/estradas: `0.0` (concreto/asfalto)

### `roughness` (padrão: 0.8)
- **Valores:** 0.0 a 1.0
- **0.0** = Superfície perfeitamente lisa (espelho)
- **1.0** = Superfície muito rugosa (fosco)
- **Uso típico:**
  - Containers novos: `0.3 - 0.5`
  - Containers velhos: `0.7 - 0.9`
  - Asfalto: `0.8 - 0.9`
  - Metal polido: `0.2 - 0.4`

---

## 🎨 Tipos de Mapas de Textura

### 1. **Color Map** (obrigatório)
- **Nome do ficheiro:** `NomeBase.png`
- **Formato:** sRGB
- **Função:** Define a cor base do material
- **Exemplo:** `ContainerVermelho.png`

### 2. **Roughness Map** (opcional)
- **Nome do ficheiro:** `NomeBase_roughness.png`
- **Formato:** Linear (escala de cinza)
- **Função:** Define áreas mais lisas (branco) ou rugosas (preto)
- **Exemplo:** `ContainerVermelho_roughness.png`
- **Dica:** Cinza médio (128,128,128) = roughness padrão

### 3. **Normal Map** (opcional)
- **Nome do ficheiro:** `NomeBase_normal.png`
- **Formato:** RGB tangent space
- **Função:** Simula detalhes de geometria sem adicionar polígonos
- **Exemplo:** `ContainerVermelho_normal.png`
- **Cor típica:** Azul/roxo (RGB: ~128,128,255)

### 4. **Bump Map** (opcional)
- **Nome do ficheiro:** `NomeBase_bump.png`
- **Formato:** Linear (escala de cinza)
- **Função:** Simula relevo baseado em altura
- **Exemplo:** `ContainerVermelho_bump.png`
- **Nota:** Menos eficiente que Normal Map, mas mais fácil de criar

---

## 🔧 Uso no Código JavaScript

### ModelLoader (já implementado):

```javascript
const modelLoader = new ModelLoader();

// Automático - lê do JSON
const truck = await modelLoader.createInstance({
  modelUrl: "./Objets/TruckVazio.glb",
  textureUrl: "./Textures/ContainerVermelho.png",
  roughnessMapUrl: "./Textures/ContainerVermelho_roughness.png",
  normalMapUrl: "./Textures/ContainerVermelho_normal.png",
  metalness: 0.2,
  roughness: 0.7,
  scale: { x: 0.07, y: 0.07, z: 0.07 },
  position: { x: 30, y: 12, z: -5 },
  rotation: 0
});

scene.add(truck);
```

---

## 🎯 Categorias de Objetos - Valores Recomendados

### **Containers**
```json
{
  "textureUrl": "./Textures/ContainerXXX.png",
  "roughnessMapUrl": "./Textures/ContainerXXX_roughness.png",
  "normalMapUrl": "./Textures/ContainerXXX_normal.png",
  "metalness": 0.3,
  "roughness": 0.6
}
```

### **Camiões**
```json
{
  "textureUrl": "./Textures/TruckXXX.png",
  "roughnessMapUrl": "./Textures/TruckXXX_roughness.png",
  "metalness": 0.2,
  "roughness": 0.5
}
```

### **Guindastes (Cranes)**
```json
{
  "textureUrl": "./Textures/amarelho.png",
  "roughnessMapUrl": "./Textures/amarelho_roughness.png",
  "metalness": 0.5,
  "roughness": 0.4
}
```

### **Chão/Estradas**
```json
{
  "textureUrl": "./Textures/Cimento2.jpg",
  "roughnessMapUrl": "./Textures/Cimento2_roughness.jpg",
  "bumpMapUrl": "./Textures/Cimento2_bump.jpg",
  "metalness": 0.0,
  "roughness": 0.9
}
```

### **Casinhas/Armazéns**
```json
{
  "textureUrl": "./Textures/Teto.jpg",
  "roughnessMapUrl": "./Textures/Teto_roughness.jpg",
  "normalMapUrl": "./Textures/Teto_normal.jpg",
  "metalness": 0.1,
  "roughness": 0.7
}
```

---

## 📁 Estrutura de Ficheiros de Textura

```
Textures/
├── ContainerVermelho.png          (color map)
├── ContainerVermelho_roughness.png (roughness map)
├── ContainerVermelho_normal.png    (normal map)
├── ContainerAzul.png
├── ContainerAzul_roughness.png
├── ContainerAzul_normal.png
├── Cimento2.jpg
├── Cimento2_roughness.jpg
├── Cimento2_bump.jpg
├── Teto.jpg
├── Teto_roughness.jpg
├── Teto_normal.jpg
└── ...
```

---

## ⚡ Performance

O sistema foi otimizado para:
- ✅ **Caching de texturas:** Cada textura é carregada apenas uma vez
- ✅ **Clonagem eficiente:** Materiais são clonados, não recriados
- ✅ **Lazy loading:** Texturas opcionais só carregam se definidas
- ✅ **Mipmapping:** Reduz aliasing e melhora performance
- ✅ **Filtering adequado:** LinearMipmapLinear para melhor qualidade

### Tamanhos recomendados:
- **Color maps:** 1024x1024 ou 2048x2048
- **Roughness maps:** 1024x1024 (podem ser menores: 512x512)
- **Normal/Bump maps:** 1024x1024
- **Formato:** PNG (com alpha) ou JPG (sem alpha)

---

## 🔄 Compatibilidade

### Retrocompatibilidade mantida:
- ✅ Objetos sem mapas adicionais continuam a funcionar
- ✅ Sistema antigo (só color map) totalmente suportado
- ✅ Propriedades opcionais não causam erros se omitidas

### Exemplo mínimo (compatível com código antigo):
```json
{
  "modelUrl": "./Objets/TruckVazio.glb",
  "textureUrl": "./Textures/ContainerVermelho.png",
  "scale": { "x": 0.07, "y": 0.07, "z": 0.07 },
  "position": { "x": 30, "y": 12, "z": -5 }
}
```

---

## 🎓 Como Criar Mapas de Textura

### Ferramentas recomendadas:
1. **Photoshop** - Plugin: nVidia Texture Tools
2. **GIMP** - Plugin: NormalMap
3. **Substance Designer** - Profissional
4. **CrazyBump** - Geração automática
5. **NormalMap Online** - https://cpetry.github.io/NormalMap-Online/

### Conversão rápida:
- **Roughness:** Converter color map para escala de cinza, ajustar contraste
- **Bump:** Usar canal de luminosidade da color map
- **Normal:** Usar ferramentas específicas (NormalMap Online)

---

## 📊 Verificação de Compliance (Requisito 3.3.4)

### ✅ Critérios cumpridos:

| Critério | Status | Implementação |
|----------|--------|---------------|
| Texturas distintas por categoria | ✅ | Cada categoria tem seu próprio conjunto de texturas |
| Propriedades do backend (JSON) | ✅ | Todas as propriedades vêm do port_data.json |
| Mínimo 2 mapas (color + outro) | ✅ | Suporte a color + roughness/bump/normal |
| Performance mantida | ✅ | Sistema de caching e otimizações implementadas |

---

## 🚀 Próximos Passos

1. **Criar mapas adicionais** para texturas existentes
2. **Atualizar port_data.json** com novos campos de mapas
3. **Testar performance** com todas as texturas carregadas
4. **Ajustar valores** de metalness/roughness por categoria

---

## 📞 Backend C# - Como Gerar JSON

O backend C# deve gerar JSON neste formato:

```csharp
public class DynamicObject {
    public string id { get; set; }
    public string modelUrl { get; set; }
    public string textureUrl { get; set; }
    public string roughnessMapUrl { get; set; }  // Opcional
    public string normalMapUrl { get; set; }     // Opcional
    public string bumpMapUrl { get; set; }       // Opcional
    public float metalness { get; set; } = 0.0f;
    public float roughness { get; set; } = 0.8f;
    public Scale scale { get; set; }
    public Position position { get; set; }
    public float rotation { get; set; }
    public string category { get; set; }
    public string type { get; set; }
    public int? dock { get; set; }
}
```

---

**Documentação atualizada:** 2025-11-17  
**Versão do sistema:** 2.0 (PBR with Multiple Texture Maps)
