import React, {useState, useCallback} from 'react';
import {View, Text, Pressable, Alert, StyleSheet} from 'react-native';
import NfcManager from 'react-native-nfc-manager';
import {decodeNdefText, parseLampIdFromText} from '../nfc';

export default function HomeScreen({navigation}) {
  const [scanning, setScanning] = useState(false);

  const startScan = useCallback(async () => {
    try {
      const isEnabled = await NfcManager.isEnabled();
      if (!isEnabled) {
        Alert.alert(
          'NFC desativado',
          'Ative o NFC nas configurações do aparelho.',
        );
        return;
      }
      setScanning(true);

      // leitura por "evento de descoberta"
      await NfcManager.registerTagEvent(tag => {
        const text = decodeNdefText(tag?.ndefMessage);
        const lampId = parseLampIdFromText(text);
        NfcManager.unregisterTagEvent().catch(() => {});
        setScanning(false);

        if (lampId === '1' || lampId === '2') {
          navigation.navigate('Lamp', {lampId});
        } else {
          Alert.alert(
            'Tag desconhecida',
            `Conteúdo NDEF: ${text ?? '(vazio)'}`,
          );
        }
      });
    } catch (e) {
      setScanning(false);
      Alert.alert('Erro ao ler NFC', String(e?.message || e));
      NfcManager.unregisterTagEvent().catch(() => {});
    }
  }, [navigation]);

  const stopScan = useCallback(() => {
    setScanning(false);
    NfcManager.unregisterTagEvent().catch(() => {});
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Aproxime a tag NFC da tomada</Text>
      <Text style={styles.subtitle}>
        Cada tag abre direto os dados da Lâmpada 1 ou 2
      </Text>

      <Pressable
        style={[styles.btn, scanning && styles.btnStop]}
        onPress={scanning ? stopScan : startScan}>
        <Text style={styles.btnTxt}>
          {scanning ? 'Parar leitura' : 'Ler NFC agora'}
        </Text>
      </Pressable>

      <View style={{height: 24}} />

      <Text style={styles.small}>Sem NFC? Acesse manualmente:</Text>
      <View style={styles.row}>
        <Pressable
          style={styles.btnGhost}
          onPress={() => navigation.navigate('Lamp', {lampId: '1'})}>
          <Text style={styles.btnGhostTxt}>Lâmpada 1</Text>
        </Pressable>
        <Pressable
          style={styles.btnGhost}
          onPress={() => navigation.navigate('Lamp', {lampId: '2'})}>
          <Text style={styles.btnGhostTxt}>Lâmpada 2</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, padding: 20, justifyContent: 'center'},
  title: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {fontSize: 14, textAlign: 'center', color: '#666'},
  btn: {
    backgroundColor: '#0066FF',
    padding: 14,
    borderRadius: 12,
    marginTop: 24,
  },
  btnStop: {backgroundColor: '#CC0000'},
  btnTxt: {color: '#fff', textAlign: 'center', fontWeight: '600'},
  small: {fontSize: 12, color: '#777', textAlign: 'center'},
  row: {flexDirection: 'row', gap: 12, justifyContent: 'center', marginTop: 12},
  btnGhost: {
    borderWidth: 1,
    borderColor: '#0066FF',
    padding: 12,
    borderRadius: 12,
  },
  btnGhostTxt: {color: '#0066FF', fontWeight: '600'},
});
