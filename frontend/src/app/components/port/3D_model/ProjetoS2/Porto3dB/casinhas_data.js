// Configuração de todas as casinhas do porto
// Objetos estáticos (não geridos pelo backend)
export const casinhasData = [
  // Grupo 1 - Casinhas verticais principais
  { modelUrl: "./Objets/CasaV2.glb", textureUrl: "./Textures/Telhas/TetoColor.jpg", roughnessMapUrl: "./Textures/Telhas/TetoRoughness.jpg", normalMapUrl: "./Textures/Telhas/TetoNormal.jpg", bumpMapUrl: "./Textures/Telhas/TetoBump.jpg", scale: { x: 1, y: 0.5, z: 1.5 }, position: { x: 90, y: 12.3, z: -64 }, rotation: -57 },
  { modelUrl: "./Objets/CasaV2.glb", textureUrl: "./Textures/Telhas/TetoColor.jpg", roughnessMapUrl: "./Textures/Telhas/TetoRoughness.jpg", normalMapUrl: "./Textures/Telhas/TetoNormal.jpg", bumpMapUrl: "./Textures/Telhas/TetoBump.jpg", scale: { x: 1, y: 0.5, z: 1.5 }, position: { x: 111, y: 12.3, z: -78 }, rotation: -57 },
  { modelUrl: "./Objets/CasaV2.glb", textureUrl: "./Textures/Telhas/TetoColor.jpg", roughnessMapUrl: "./Textures/Telhas/TetoRoughness.jpg", normalMapUrl: "./Textures/Telhas/TetoNormal.jpg", bumpMapUrl: "./Textures/Telhas/TetoBump.jpg", scale: { x: 1, y: 0.5, z: 1.5 }, position: { x: 132, y: 12.3, z: -92 }, rotation: -57 },
  { modelUrl: "./Objets/CasaV2.glb", textureUrl: "./Textures/Telhas/TetoColor.jpg", roughnessMapUrl: "./Textures/Telhas/TetoRoughness.jpg", normalMapUrl: "./Textures/Telhas/TetoNormal.jpg", bumpMapUrl: "./Textures/Telhas/TetoBump.jpg", scale: { x: 1.3, y: 0.5, z: 1.3 }, position: { x: 190, y: 12.3, z: -99 }, rotation: -147 },
  
  // Grupo 2 - Casinhas com teto 2
  { modelUrl: "./Objets/CasaV2.glb", textureUrl: "./Textures/Teto2.jpg", scale: { x: 0.8, y: 0.5, z: 1 }, position: { x: 130, y: 12.3, z: -50 }, rotation: -57 },
  { modelUrl: "./Objets/CasaV2.glb", textureUrl: "./Textures/Teto2.jpg", scale: { x: 0.8, y: 0.5, z: 1 }, position: { x: 144, y: 12.3, z: -59 }, rotation: -57 },
  
  // Grupo 3 - Casinhas orientadas (O)
  { modelUrl: "./Objets/CasaO.glb", textureUrl: "./Textures/Teto3.jpg", scale: { x: 1.5, y: 0.5, z: 1 }, position: { x: 90, y: 12.3, z: 88 }, rotation: 90 },
  { modelUrl: "./Objets/CasaO.glb", textureUrl: "./Textures/Teto3.jpg", scale: { x: 1.5, y: 0.5, z: 1 }, position: { x: 108, y: 12.3, z: 88 }, rotation: 90 },
  { modelUrl: "./Objets/CasaO.glb", textureUrl: "./Textures/Teto3.jpg", scale: { x: 1.5, y: 0.5, z: 0.6 }, position: { x: 121, y: 12.3, z: 88 }, rotation: 90 },
  { modelUrl: "./Objets/CasaO.glb", textureUrl: "./Textures/Teto4.jpg", scale: { x: 1.5, y: 0.5, z: 2 }, position: { x: 155, y: 12.3, z: 88 }, rotation: 90 },
  
  // Grupo 4 - Casinhas com teto 5
  { modelUrl: "./Objets/CasaV2.glb", textureUrl: "./Textures/Teto5.jpg", scale: { x: 0.5, y: 0.5, z: 2.5 }, position: { x: 170, y: 12.3, z: 70 }, rotation: 45 },
  { modelUrl: "./Objets/CasaV2.glb", textureUrl: "./Textures/Teto5.jpg", scale: { x: 0.5, y: 0.5, z: 2.5 }, position: { x: 175, y: 12.3, z: 65 }, rotation: 45 },
  { modelUrl: "./Objets/CasaV2.glb", textureUrl: "./Textures/Teto5.jpg", scale: { x: 0.5, y: 0.5, z: 2.5 }, position: { x: 180, y: 12.3, z: 60 }, rotation: 45 },
  { modelUrl: "./Objets/CasaV2.glb", textureUrl: "./Textures/Teto5.jpg", scale: { x: 2.5, y: 0.5, z: 1 }, position: { x: 188, y: 12.3, z: 70 }, rotation: 90 },
  { modelUrl: "./Objets/CasaV2.glb", textureUrl: "./Textures/Teto5.jpg", scale: { x: 1, y: 0.5, z: 1 }, position: { x: 230, y: 12.3, z: 65 }, rotation: 90 },
  { modelUrl: "./Objets/CasaO.glb", textureUrl: "./Textures/Teto5.jpg", scale: { x: 1, y: 0.5, z: 1.5 }, position: { x: 213, y: 12.3, z: 82 }, rotation: 90 },
  
  // Grupo 5 - Casinhas com teto 7
  { modelUrl: "./Objets/CasaO.glb", textureUrl: "./Textures/Teto7.jpg", scale: { x: 0.8, y: 0.5, z: 0.8 }, position: { x: 110, y: 12.3, z: 60 }, rotation: 90 },
  { modelUrl: "./Objets/CasaO.glb", textureUrl: "./Textures/Teto7.jpg", scale: { x: 0.8, y: 0.5, z: 0.8 }, position: { x: 110, y: 12.3, z: 50 }, rotation: 90 },
  { modelUrl: "./Objets/CasaO.glb", textureUrl: "./Textures/Teto7.jpg", scale: { x: 2, y: 0.5, z: 0.8 }, position: { x: 95, y: 12.3, z: 77 }, rotation: 90 },
  
  // Grupo 6 - Casinhas pequenas
  { modelUrl: "./Objets/CasaV2.glb", textureUrl: "./Textures/Telhas/TetoColor.jpg", roughnessMapUrl: "./Textures/Telhas/TetoRoughness.jpg", normalMapUrl: "./Textures/Telhas/TetoNormal.jpg", bumpMapUrl: "./Textures/Telhas/TetoBump.jpg", scale: { x: 0.5, y: 0.5, z: 0.7 }, position: { x: 123, y: 12.3, z: 56 }, rotation: 90 },
  { modelUrl: "./Objets/CasaV2.glb", textureUrl: "./Textures/Telhas/TetoColor.jpg", roughnessMapUrl: "./Textures/Telhas/TetoRoughness.jpg", normalMapUrl: "./Textures/Telhas/TetoNormal.jpg", bumpMapUrl: "./Textures/Telhas/TetoBump.jpg", scale: { x: 0.5, y: 0.5, z: 0.7 }, position: { x: 123, y: 12.3, z: 50 }, rotation: 90 },
  { modelUrl: "./Objets/CasaV2.glb", textureUrl: "./Textures/Telhas/TetoColor.jpg", roughnessMapUrl: "./Textures/Telhas/TetoRoughness.jpg", normalMapUrl: "./Textures/Telhas/TetoNormal.jpg", bumpMapUrl: "./Textures/Telhas/TetoBump.jpg", scale: { x: 0.5, y: 0.5, z: 0.7 }, position: { x: 123, y: 12.3, z: 44 }, rotation: 90 },
  { modelUrl: "./Objets/CasaV2.glb", textureUrl: "./Textures/Telhas/TetoColor.jpg", roughnessMapUrl: "./Textures/Telhas/TetoRoughness.jpg", normalMapUrl: "./Textures/Telhas/TetoNormal.jpg", bumpMapUrl: "./Textures/Telhas/TetoBump.jpg", scale: { x: 0.5, y: 0.5, z: 0.7 }, position: { x: 120, y: 12.3, z: 43 }, rotation: 0 },
  { modelUrl: "./Objets/CasaV2.glb", textureUrl: "./Textures/Telhas/TetoColor.jpg", roughnessMapUrl: "./Textures/Telhas/TetoRoughness.jpg", normalMapUrl: "./Textures/Telhas/TetoNormal.jpg", bumpMapUrl: "./Textures/Telhas/TetoBump.jpg", scale: { x: 0.5, y: 0.5, z: 0.7 }, position: { x: 127, y: 12.3, z: 43 }, rotation: 0 },
  { modelUrl: "./Objets/CasaV2.glb", textureUrl: "./Textures/Telhas/TetoColor.jpg", roughnessMapUrl: "./Textures/Telhas/TetoRoughness.jpg", normalMapUrl: "./Textures/Telhas/TetoNormal.jpg", bumpMapUrl: "./Textures/Telhas/TetoBump.jpg", scale: { x: 0.5, y: 0.5, z: 0.7 }, position: { x: 134, y: 12.3, z: 43 }, rotation: 0 },
  { modelUrl: "./Objets/CasaV2.glb", textureUrl: "./Textures/Telhas/TetoColor.jpg", roughnessMapUrl: "./Textures/Telhas/TetoRoughness.jpg", normalMapUrl: "./Textures/Telhas/TetoNormal.jpg", bumpMapUrl: "./Textures/Telhas/TetoBump.jpg", scale: { x: 0.5, y: 0.5, z: 0.7 }, position: { x: 210, y: 12.3, z: 67 }, rotation: 0 },
  { modelUrl: "./Objets/CasaV2.glb", textureUrl: "./Textures/Telhas/TetoColor.jpg", roughnessMapUrl: "./Textures/Telhas/TetoRoughness.jpg", normalMapUrl: "./Textures/Telhas/TetoNormal.jpg", bumpMapUrl: "./Textures/Telhas/TetoBump.jpg", scale: { x: 0.5, y: 0.5, z: 0.7 }, position: { x: 216, y: 12.3, z: 67 }, rotation: 0 },
  { modelUrl: "./Objets/CasaV2.glb", textureUrl: "./Textures/Telhas/TetoColor.jpg", roughnessMapUrl: "./Textures/Telhas/TetoRoughness.jpg", normalMapUrl: "./Textures/Telhas/TetoNormal.jpg", bumpMapUrl: "./Textures/Telhas/TetoBump.jpg", scale: { x: 0.5, y: 0.5, z: 0.7 }, position: { x: 222, y: 12.3, z: 67 }, rotation: 0 },
  
  // Grupo 7 - Casinhas orientadas extras
  { modelUrl: "./Objets/CasaO.glb", textureUrl: "./Textures/Teto3.jpg", scale: { x: 1.5, y: 0.5, z: 0.6 }, position: { x: 225, y: 12.3, z: 60 }, rotation: 90 },
  { modelUrl: "./Objets/CasaO.glb", textureUrl: "./Textures/Teto3.jpg", scale: { x: 1, y: 0.5, z: 0.6 }, position: { x: 210, y: 12.3, z: 36 }, rotation: 90 },
  { modelUrl: "./Objets/CasaO.glb", textureUrl: "./Textures/Teto3.jpg", scale: { x: 1, y: 0.5, z: 0.6 }, position: { x: 210, y: 12.3, z: 48 }, rotation: 90 },
  { modelUrl: "./Objets/CasaO.glb", textureUrl: "./Textures/Teto3.jpg", scale: { x: 1, y: 0.5, z: 0.6 }, position: { x: 210, y: 12.3, z: 60 }, rotation: 90 },
  { modelUrl: "./Objets/CasaO.glb", textureUrl: "./Textures/Cimento.jpg", scale: { x: 1, y: 0.5, z: 1.5 }, position: { x: 190, y: 12.3, z: -15 }, rotation: -57 },
  { modelUrl: "./Objets/CasaO.glb", textureUrl: "./Textures/Cimento.jpg", scale: { x: 1, y: 0.5, z: 1.2 }, position: { x: 215, y: 12.3, z: -30 }, rotation: -57 },

  { modelUrl: "./Objets/CasaV2.glb", textureUrl: "./Textures/Telhas/TetoColor.jpg", roughnessMapUrl: "./Textures/Telhas/TetoRoughness.jpg", normalMapUrl: "./Textures/Telhas/TetoNormal.jpg", bumpMapUrl: "./Textures/Telhas/TetoBump.jpg", scale: { x: 1, y: 0.5, z: 3 }, position: { x: 282, y: 12.3, z: 60 }, rotation: 90 },
  { modelUrl: "./Objets/CasaV2.glb", textureUrl: "./Textures/Telhas/TetoColor.jpg", roughnessMapUrl: "./Textures/Telhas/TetoRoughness.jpg", normalMapUrl: "./Textures/Telhas/TetoNormal.jpg", bumpMapUrl: "./Textures/Telhas/TetoBump.jpg", scale: { x: 1, y: 0.5, z: 2.5 }, position: { x: 282, y: 12.3, z: 50 }, rotation: 90 },
  { modelUrl: "./Objets/CasaV2.glb", textureUrl: "./Textures/Telhas/TetoColor.jpg", roughnessMapUrl: "./Textures/Telhas/TetoRoughness.jpg", normalMapUrl: "./Textures/Telhas/TetoNormal.jpg", bumpMapUrl: "./Textures/Telhas/TetoBump.jpg", scale: { x: 1, y: 0.5, z: 2 }, position: { x: 282, y: 12.3, z: 40 }, rotation: 90 },
  { modelUrl: "./Objets/CasaV2.glb", textureUrl: "./Textures/Telhas/TetoColor.jpg", roughnessMapUrl: "./Textures/Telhas/TetoRoughness.jpg", normalMapUrl: "./Textures/Telhas/TetoNormal.jpg", bumpMapUrl: "./Textures/Telhas/TetoBump.jpg", scale: { x: 1, y: 0.5, z: 1.5 }, position: { x: 282, y: 12.3, z: 30 }, rotation: 90 },
  { modelUrl: "./Objets/CasaV2.glb", textureUrl: "./Textures/Telhas/TetoColor.jpg", roughnessMapUrl: "./Textures/Telhas/TetoRoughness.jpg", normalMapUrl: "./Textures/Telhas/TetoNormal.jpg", bumpMapUrl: "./Textures/Telhas/TetoBump.jpg", metalness: 0.2, roughness: 0.7, scale: { x: 0.5 , y: 2, z: 1.5 }, position: { x: 55, y: 12.2, z: -50 }, rotation: 0 },
  { modelUrl: "./Objets/CasaV2.glb", textureUrl: "./Textures/Telhas/TetoColor.jpg", roughnessMapUrl: "./Textures/Telhas/TetoRoughness.jpg", normalMapUrl: "./Textures/Telhas/TetoNormal.jpg", bumpMapUrl: "./Textures/Telhas/TetoBump.jpg", scale: { x: 0.5 , y: 2, z: 1.5 }, position: { x: 55, y: 12.2, z: -75 }, rotation: 0 },

  { modelUrl: "./Objets/CasaO.glb", textureUrl: "./Textures/Teto7.jpg", scale: { x: 0.8, y: 0.5, z: 0.8 }, position: { x: 58, y: 12.3, z: -85 }, rotation: 0 },
  { modelUrl: "./Objets/CasaO.glb", textureUrl: "./Textures/Teto7.jpg", scale: { x: 0.8, y: 0.5, z: 0.8 }, position: { x: 58, y: 12.3, z: -100 }, rotation: 0 },
  { modelUrl: "./Objets/CasaO.glb", textureUrl: "./Textures/Teto7.jpg", scale: { x: 2, y: 0.5, z: 1.5 }, position: { x: 40, y: 12.3, z: -150 }, rotation: 0 },
  { modelUrl: "./Objets/CasaO.glb", textureUrl: "./Textures/Teto7.jpg", scale: { x: 2, y: 0.5, z: 1.5 }, position: { x: 40, y: 12.3, z: -180 }, rotation: 0 },
  { modelUrl: "./Objets/CasaO.glb", textureUrl: "./Textures/Teto7.jpg", scale: { x: 1.5, y: 0.5, z: 1.5 }, position: { x: 48, y: 12.3, z: -210 }, rotation: 0 },

  // === ESTRADAS/CAMINHOS PRETOS (plano.glb com Spreto.jpg) ===
  { modelUrl: "./Objets/plano.glb", textureUrl: "./Textures/Spreto.jpg", scale: { x: 5, y: 1, z: 45 }, position: { x: 80, y: 12.4, z: -127 }, rotation: 110 },
  { modelUrl: "./Objets/plano.glb", textureUrl: "./Textures/Spreto.jpg", scale: { x: 50, y: 1, z: 33 }, position: { x: -10, y: 12.4, z: -32 }, rotation: 0 },
  { modelUrl: "./Objets/plano.glb", textureUrl: "./Textures/Spreto.jpg", scale: { x: 8, y: 1, z: 122 }, position: { x: 37, y: 12.4, z: -121 }, rotation: 0 },
  { modelUrl: "./Objets/plano.glb", textureUrl: "./Textures/Spreto.jpg", scale: { x: 75, y: 1, z: 3 }, position: { x: 28, y: 12.4, z: -240}, rotation: -1 },
  { modelUrl: "./Objets/plano.glb", textureUrl: "./Textures/Spreto.jpg", scale: { x: 5, y: 1, z: 53 }, position: { x: 95, y: 12.4, z: -188 }, rotation: 0 },
  { modelUrl: "./Objets/plano.glb", textureUrl: "./Textures/Spreto.jpg", scale: { x: 5, y: 1, z: 45 }, position: { x: 80, y: 12.4, z: -127 }, rotation: 110 },

  { modelUrl: "./Objets/plano.glb", textureUrl: "./Textures/WaterTexture.jpg", normalMapUrl: "./Textures/WaterNormal.jpg", scale: { x: 600, y: 1, z: 700 }, position: { x: -125, y: 5, z: -260 }, rotation: 0 },

 // === OBJETO COMUNIDADE (não selecionável) ===
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: -50, y: 12.2, z: 116 }, rotation: 0 },
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: -145, y: 12.2, z: 116 }, rotation: 0 },
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: -240, y: 12.2, z: 116 }, rotation: 0 },
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: 45, y: 12.2, z: 116 }, rotation: 0 },
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: 140, y: 12.2, z: 116 }, rotation: 0 },
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: 235, y: 12.2, z: 116 }, rotation: 0 },
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: 330, y: 12.2, z: 116 }, rotation: 0 },
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: 425, y: 12.2, z: 116 }, rotation: 0 },

  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: -50, y: 12.2, z: 209}, rotation: 0 },
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: -145, y: 12.2, z: 209 }, rotation: 0 },
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: -240, y: 12.2, z: 209 }, rotation: 0},
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: 45, y: 12.2, z: 209 }, rotation: 0 },
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: 140, y: 12.2, z: 209 }, rotation: 0 },
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: 235, y: 12.2, z: 209 }, rotation: 0 },
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: 330, y: 12.2, z: 209 }, rotation: 0 },
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: 425, y: 12.2, z: 209 }, rotation: 0 },

  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: -50, y: 12.2, z: 302 }, rotation: 0 },
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: -145, y: 12.2, z: 302 }, rotation: 0 },
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: -240, y: 12.2, z: 302 }, rotation: 0},
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: 45, y: 12.2, z: 302 }, rotation: 0 },
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: 140, y: 12.2, z: 302 }, rotation: 0 },
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: 235, y: 12.2, z: 302 }, rotation: 0 },
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: 330, y: 12.2, z: 302 }, rotation: 0 },
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: 425, y: 12.2, z: 302 }, rotation: 0 },


  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: -50, y: 12.2, z: 395 }, rotation: 0 },
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: -145, y: 12.2, z: 395 }, rotation: 0 },
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: -240, y: 12.2, z: 395 }, rotation: 0},
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: 45, y: 12.2, z: 395 }, rotation: 0 },
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: 140, y: 12.2, z: 395 }, rotation: 0 },
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: 235, y: 12.2, z: 395 }, rotation: 0 },
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: 330, y: 12.2, z: 395 }, rotation: 0 },
  { modelUrl: "./Objets/Comunidade.glb", scale: { x: 1, y: 1, z: 1 }, position: { x: 425, y: 12.2, z: 395 }, rotation: 0 },

  { modelUrl: "./Objets/Cubo.glb", textureUrl: "./Textures/Cimento/ConcreteColor.jpg", scale: { x: 110, y: 5, z: 3 }, position: { x: -180, y: 8, z: 67 }, rotation: 180 },
  { modelUrl: "./Objets/Cubo.glb", textureUrl: "./Textures/Cimento/ConcreteColor.jpg", scale: { x: 120, y: 5, z: 3 }, position: { x: 355, y: 8, z: 67 }, rotation: 180 },
  { modelUrl: "./Objets/Cubo.glb", textureUrl: "./Textures/Cimento/ConcreteColor.jpg", scale: { x: 190, y: 5, z: 3 }, position: { x: -291, y: 8, z: 254 }, rotation: 90 },

];
