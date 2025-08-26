export const CONFIG = {
  // Use seu broker com WebSocket habilitado
  // Exemplo público (teste): HiveMQ WS seguro
  brokerUrl: 'wss://broker.hivemq.com:8884/mqtt',

  // Tópicos: planta/lamps/<id>/current
  topicPrefix: 'planta/lamps',

  // Limites por tomada (A) — padrão 10A; ajuste conforme seu circuito (10A ou 20A)
  lampThresholds: {
    1: 10,
    2: 10,
  },

  // NFC: o texto NDEF gravado pode ser "lamp:1" ou "lamp:2" (também aceita myapp://lamp/1)
};
