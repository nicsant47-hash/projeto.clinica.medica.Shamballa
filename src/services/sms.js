export function montarMensagemConfirmacao({ paciente, data, hora, medico }) {
  return `Olá, ${paciente}! Confirmando sua consulta com ${medico} em ${data} às ${hora}. Clínica App.`;
}

export async function confirmarConsultaPorSms(telefone, mensagem) {
  const SMS = require("expo-sms");

  const disponivel = await SMS.isAvailableAsync();
  if (!disponivel) {
    return { enviado: false, motivo: "indisponivel" };
  }

  try {
    const resultado = await SMS.sendSMSAsync([telefone], mensagem);
    return { enviado: resultado.result === "sent" };
  } catch (erro) {
    return { enviado: false, motivo: "erro" };
  }
}
