// Configuração de todas as etiquetas do porto
// Dados estáticos de identificação de zonas

export const labelsData = {
  zones: [
    {
      type: 'zone',
      text: 'YARD',
      position: { x: 55, y: 25, z: -170 }
    },
        {
      type: 'zone',
      text: 'YARD',
      position: { x: 0, y: 25, z: 0 }
    },
    {
      type: 'zone',
      text: 'WAREHOUSE',
      position: { x: 150, y: 25, z: 50 }
    }
  ],

  docks: [
    {
      type: 'dock',
      text: 'DOCK A1',
      position: { x: -10, y: 20, z: -252 }
    },
    {
      type: 'dock',
      text: 'DOCK A2',
      position: { x: 30, y: 20, z: -251  }
    },
    {
      type: 'dock',
      text: 'DOCK A3',
      position: { x: 80, y: 20, z: -250 }
    }
  ],

  info: [
    {
      type: 'info',
      text: 'Estacionamento Camiões',
      position: { x: 0, y: 18, z: 30 }
    },
        {
      type: 'info',
      text: 'Administrative and secondary yard',
      position: { x: 140, y: 18, z: -65 }
    }
  ]
};
