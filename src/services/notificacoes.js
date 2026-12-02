export function calcularDataDisparo(dataConsultaISO, minutosAntes) {
  const disparo = new Date(dataConsultaISO).getTime() - minutosAntes * 60000;
  if (disparo <= Date.now()) {
    return null;
  }
  return new Date(disparo);
}

export async function solicitarPermissaoNotificacao() {
  try {
    const Notifications = require("expo-notifications");
    const atual = await Notifications.getPermissionsAsync();
    if (atual.granted) return true;

    const pedido = await Notifications.requestPermissionsAsync();
    return !!pedido.granted;
  } catch (erro) {
    return false;
  }
}

export async function agendarLembreteConsulta(dataConsultaISO, minutosAntes, titulo, corpo) {
  const disparo = calcularDataDisparo(dataConsultaISO, minutosAntes);
  if (!disparo) return null;

  const permitido = await solicitarPermissaoNotificacao();
  if (!permitido) return null;

  try {
    const Notifications = require("expo-notifications");
    return await Notifications.scheduleNotificationAsync({
      content: { title: titulo, body: corpo },
      trigger: disparo,
    });
  } catch (erro) {
    return null;
  }
}
