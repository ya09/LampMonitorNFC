import NfcManager, {Ndef} from 'react-native-nfc-manager';

// deve ser chamado uma vez no app
export async function initNfc() {
  try {
    await NfcManager.start();
  } catch {}
}

export function decodeNdefText(ndefMessage = []) {
  try {
    for (const rec of ndefMessage) {
      if (rec.tnf === Ndef.TNF_WELL_KNOWN && Ndef.text.isType(rec)) {
        return Ndef.text.decodePayload(rec.payload);
      }
      if (rec.tnf === Ndef.TNF_WELL_KNOWN && Ndef.uri.isType(rec)) {
        return Ndef.uri.decodePayload(rec.payload); // pode ser myapp://lamp/1
      }
    }
  } catch {}
  return null;
}

export function parseLampIdFromText(text) {
  if (!text) return null;
  // aceita "lamp:1" | "lamp/1" | "myapp://lamp/1"
  const byColon = text.match(/lamp[:/](\d+)/i);
  if (byColon) return byColon[1];
  const byUri = text.match(/lamp\/(\d+)/i);
  if (byUri) return byUri[1];
  return null;
}
