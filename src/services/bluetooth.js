// Formato padrão BLE "Heart Rate Measurement": o 1º byte é flags; se o bit 0
// estiver ligado, o valor vem nos 2 bytes seguintes (little-endian); senão,
// vem no byte seguinte.
export function decodificarFrequencia(bytes) {
  const flags = bytes[0];
  const valorEm16Bits = (flags & 0x01) === 0x01;

  if (valorEm16Bits) {
    return bytes[1] | (bytes[2] << 8);
  }
  return bytes[1];
}

// Único ponto de troca entre o serviço simulado e o real. Em Expo Go, sem
// development build, não há como usar BLE real — por isso o padrão é true.
export const MODO_SIMULADO = true;

export function criarServicoBleSimulado() {
  return {
    conectar: async () => {},
    desconectar: () => {},
    observarFrequencia(cb) {
      const intervalo = setInterval(() => {
        const bpm = 60 + Math.floor(Math.random() * 41); // 60–100
        cb(bpm);
      }, 2000);
      return () => clearInterval(intervalo);
    },
  };
}

export function criarServicoBleReal() {
  // eslint-disable-next-line global-require
  const { BleManager } = require("react-native-ble-plx");
  const manager = new BleManager();
  let dispositivoConectado = null;

  return {
    async conectar() {
      const dispositivo = await new Promise((resolve, reject) => {
        manager.startDeviceScan(null, null, (erro, dispositivoEncontrado) => {
          if (erro) {
            manager.stopDeviceScan();
            reject(erro);
            return;
          }
          manager.stopDeviceScan();
          resolve(dispositivoEncontrado);
        });
      });
      dispositivoConectado = await dispositivo.connect();
      await dispositivoConectado.discoverAllServicesAndCharacteristics();
    },
    desconectar() {
      dispositivoConectado?.cancelConnection();
      dispositivoConectado = null;
    },
    observarFrequencia(cb) {
      if (!dispositivoConectado) return () => {};
      const assinatura = dispositivoConectado.monitorCharacteristicForService(
        "0x180D",
        "0x2A37",
        (erro, characteristic) => {
          if (erro || !characteristic?.value) return;
          const bytes = Buffer.from(characteristic.value, "base64");
          cb(decodificarFrequencia(Array.from(bytes)));
        }
      );
      return () => assinatura.remove();
    },
  };
}

export function criarServicoBle() {
  return MODO_SIMULADO ? criarServicoBleSimulado() : criarServicoBleReal();
}
