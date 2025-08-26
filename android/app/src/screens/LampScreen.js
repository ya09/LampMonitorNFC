import React, {useEffect, useMemo, useState} from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {watchLamp} from '../mqtt';
import {CONFIG} from '../config';

function classifyCurrent(current, maxA) {
  if (current == null)
    return {
      level: 'Sem dados',
      color: '#999',
      tips: ['Aguardando leitura do MQTT...'],
    };
  const warn = 0.8 * maxA;

  if (current <= warn) {
    return {
      level: 'OK',
      color: '#22AA22',
      tips: [
        'Operação dentro do esperado.',
        'Mantenha o monitoramento periódico.',
      ],
    };
  } else if (current <= maxA) {
    return {
      level: 'Atenção',
      color: '#E6A800',
      tips: [
        'Evite ligar outros dispositivos na mesma tomada.',
        'Monitore por alguns minutos para ver se estabiliza.',
        'Verifique se a potência da lâmpada está dentro da especificação do circuito.',
      ],
    };
  } else {
    return {
      level: 'Sobrecarga',
      color: '#CC0000',
      tips: [
        'Desligue imediatamente para evitar aquecimento/falhas.',
        'Confirme a potência e o tipo de lâmpada adequados ao circuito.',
        'Se necessário, utilize um circuito/tomada com capacidade maior (ex.: 20A).',
        'Se a condição persistir, peça avaliação de um eletricista qualificado.',
      ],
    };
  }
}

export default function LampScreen({route}) {
  const lampId = String(route.params?.lampId || '1');
  const maxA = CONFIG.lampThresholds[lampId] ?? 10;

  const [data, setData] = useState({current: null, ts: null});

  useEffect(() => {
    // inscreve atualizações da lâmpada via MQTT
    const unsubscribe = watchLamp(lampId, payload => {
      setData({
        current: payload?.current ?? null,
        ts: payload?.ts ?? Date.now(),
      });
    });
    return unsubscribe;
  }, [lampId]);

  const status = useMemo(
    () => classifyCurrent(data.current, maxA),
    [data.current, maxA],
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Lâmpada {lampId}</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Corrente instantânea</Text>
        <Text style={styles.value}>
          {data.current != null ? `${data.current.toFixed(2)} A` : '—'}
        </Text>
        <Text style={styles.meta}>
          Limite: {maxA} A • Atualizado:{' '}
          {data.ts ? new Date(data.ts).toLocaleTimeString() : '—'}
        </Text>
      </View>

      <View style={[styles.card, {borderColor: status.color}]}>
        <Text style={[styles.status, {color: status.color}]}>
          {status.level}
        </Text>
        {status.tips.map((t, i) => (
          <Text key={i} style={styles.tip}>
            • {t}
          </Text>
        ))}
      </View>

      <Text style={styles.help}>
        Dica: publique no tópico{' '}
        <Text
          style={
            styles.mono
          }>{`${CONFIG.topicPrefix}/${lampId}/current`}</Text>{' '}
        um JSON como
        <Text
          style={
            styles.mono
          }>{` {"current": 1.35, "ts": ${Date.now()}} `}</Text>
        para ver o app atualizar.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, padding: 18},
  title: {fontSize: 22, fontWeight: '700', marginBottom: 16},
  card: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  label: {color: '#666', marginBottom: 4},
  value: {fontSize: 32, fontWeight: '800'},
  meta: {color: '#888', marginTop: 6},
  status: {fontSize: 20, fontWeight: '800', marginBottom: 8},
  tip: {color: '#444', marginTop: 2},
  help: {marginTop: 12, color: '#666'},
  mono: {fontFamily: 'monospace'},
});
