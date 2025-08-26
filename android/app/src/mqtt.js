import {Client, Message} from 'paho-mqtt';
import {CONFIG} from './config';

let client = null;
const subscribers = new Map(); // lampId -> Set(callback)

function notify(lampId, payload) {
  const set = subscribers.get(String(lampId));
  if (!set) return;
  set.forEach(cb => cb(payload));
}

function parseLampIdFromTopic(topic) {
  // esperado: <prefix>/LAMPID/current
  const parts = topic.split('/');
  // .../lamps/<id>/current
  const idIndex = parts.indexOf('lamps') + 1;
  return parts[idIndex];
}

export function connectMqtt() {
  if (client && client.isConnected()) return;

  const clientId = 'rn-' + Math.random().toString(16).slice(2);
  client = new Client(CONFIG.brokerUrl, clientId);

  client.onConnectionLost = () => {
    // tenta reconectar com um pequeno delay
    setTimeout(() => {
      tryConnect();
    }, 1500);
  };

  client.onMessageArrived = message => {
    try {
      const lampId = parseLampIdFromTopic(message.destinationName);
      let data;
      try {
        data = JSON.parse(message.payloadString);
      } catch {
        // fallback: payload numérico
        const v = parseFloat(message.payloadString);
        data = {current: isNaN(v) ? null : v, ts: Date.now()};
      }
      notify(lampId, data);
    } catch (e) {
      // silencioso
    }
  };

  function tryConnect() {
    client.connect({
      useSSL: CONFIG.brokerUrl.startsWith('wss://'),
      timeout: 5,
      onSuccess: () => {
        // Assina todas as lâmpadas (wildcard)
        const topic = `${CONFIG.topicPrefix}/+/current`;
        client.subscribe(topic, {qos: 0});
      },
      onFailure: () => {
        setTimeout(tryConnect, 2000);
      },
      cleanSession: true,
    });
  }

  tryConnect();
}

export function watchLamp(lampId, cb) {
  const key = String(lampId);
  if (!subscribers.has(key)) subscribers.set(key, new Set());
  subscribers.get(key).add(cb);
  return () => {
    subscribers.get(key)?.delete(cb);
  };
}
