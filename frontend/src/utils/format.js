// Rótulos, formatação e tratamento de erros da API compartilhados pelas telas.

export const STATUS = {
  AGENDADO: { label: 'Agendado', cls: 'bg-sky-100 text-sky-800 ring-sky-200' },
  AGUARDANDO_APROVACAO_ARTE: { label: 'Aguardando arte', cls: 'bg-amber-100 text-amber-800 ring-amber-200' },
  EM_PRODUCAO: { label: 'Em produção', cls: 'bg-violet-100 text-violet-800 ring-violet-200' },
  PRONTO: { label: 'Pronto', cls: 'bg-emerald-100 text-emerald-800 ring-emerald-200' },
  ENTREGUE: { label: 'Entregue', cls: 'bg-stone-200 text-stone-700 ring-stone-300' },
  CANCELADO: { label: 'Cancelado', cls: 'bg-rose-100 text-rose-800 ring-rose-200' },
}

export const STATUS_OPCOES = Object.keys(STATUS)

const FLUXO = ['AGENDADO', 'AGUARDANDO_APROVACAO_ARTE', 'EM_PRODUCAO', 'PRONTO', 'ENTREGUE']

/** Próxima etapa do fluxo de produção, ou null se já finalizado/cancelado. */
export function proximoStatus(status) {
  const i = FLUXO.indexOf(status)
  return i >= 0 && i < FLUXO.length - 1 ? FLUXO[i + 1] : null
}

export const MODALIDADES = {
  RETIRADA_LOJA: 'Retirada na loja',
  ENTREGA: 'Entrega',
  KIT_FESTA_MONTADA: 'Kit festa montada',
  PERSONALIZADOS_ENCOMENDA: 'Personalizados sob encomenda',
}

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
export const formatarMoeda = (v) => brl.format(Number(v ?? 0))

/** "2026-11-28" -> "28/11/2026" (sem passar por Date, evita problemas de fuso). */
export function formatarData(iso) {
  if (!iso) return ''
  const [a, m, d] = iso.split('-')
  return `${d}/${m}/${a}`
}

/** "15:00:00" -> "15:00". */
export const formatarHora = (h) => (h ? h.slice(0, 5) : '')

/**
 * Normaliza qualquer erro do axios em { message, fieldErrors, status }.
 * O backend responde { message, fieldErrors } em todos os erros.
 */
export function errorInfo(err) {
  if (err?.response) {
    const data = err.response.data
    return {
      status: err.response.status,
      message: data?.message || 'Ocorreu um erro inesperado. Tente novamente.',
      fieldErrors: data?.fieldErrors || {},
    }
  }
  if (err?.code === 'ECONNABORTED') {
    return {
      status: 0,
      message: 'O servidor demorou para responder. Se ele estava ocioso, aguarde um minuto e tente novamente.',
      fieldErrors: {},
    }
  }
  return {
    status: 0,
    message: 'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.',
    fieldErrors: {},
  }
}

export function resumoWhatsApp(a) {
  const idade = a.idadeAniversariante != null ? ` (${a.idadeAniversariante} anos)` : ''
  return [
    `*AteliêFesta* 🎉`,
    `Olá, ${a.cliente.nome}! Segue o resumo do seu pedido:`,
    ``,
    `📅 Data: ${formatarData(a.dataFesta)} às ${formatarHora(a.horarioFesta)}`,
    `🎈 Tema: ${a.tema}`,
    `🎂 Aniversariante: ${a.nomeAniversariante}${idade}`,
    `📦 Modalidade: ${MODALIDADES[a.modalidade] ?? a.modalidade}`,
    `📌 Status: ${STATUS[a.status]?.label ?? a.status}`,
    ``,
    `💰 Valor total: ${formatarMoeda(a.valorTotal)}`,
    `💰 Sinal pago: ${formatarMoeda(a.valorSinal)}`,
    `💰 Saldo a pagar: ${formatarMoeda(a.saldo)}`,
  ].join('\n')
}

export async function copiarTexto(texto) {
  try {
    await navigator.clipboard.writeText(texto)
    return true
  } catch {
    // Fallback para contextos sem Clipboard API (http, navegadores antigos)
    const ta = document.createElement('textarea')
    ta.value = texto
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  }
}

/**
 * Link wa.me para abrir a conversa com a cliente (com o texto já preenchido).
 * Aceita (35) 99999-0000, +55 35 99999-0000 etc. Retorna null se o telefone não parecer válido (10 a 11 dígitos + DDI opcional).
 */
export function linkWhatsApp(telefone, texto = '') {
  let d = String(telefone ?? '').replace(/\D/g, '')
  if (d.startsWith('55') && d.length >= 12) d = d.slice(2)
  if (d.length < 10 || d.length > 11) return null
  const query = texto ? `?text=${encodeURIComponent(texto)}` : ''
  return `https://wa.me/55${d}${query}`
}
