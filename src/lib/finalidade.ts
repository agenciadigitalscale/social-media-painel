/**
 * Finalidade de uma produção (2026-12-16): "Postagem" (o padrão) ou "Apenas
 * entrega" — vídeo avulso de freelancer, pedido extra de cliente mensal,
 * conteúdo que a agência entrega e não publica.
 *
 * Apenas entrega vive em Produções e não existe para quem cuida de postagem:
 * Calendário, Agendamento, Cronograma, Última postagem, metas e publicados.
 *
 * Todo card tem `item.dt` (data de postagem). Para estes ela é a data de
 * ENTREGA — calculada na leitura, nunca gravada duas vezes: mudar a entrega
 * em qualquer tela já muda atraso, ordem e mês do card.
 */
import type { ContentItem, ItemState } from '../types'

type Estados = Record<number, ItemState>

export function ehApenasEntrega(state?: Pick<ItemState, 'apenasEntrega'> | null): boolean {
  return state?.apenasEntrega === true
}

/** O card com a data que vale para ele: nos "Apenas entrega", a de entrega. */
export function comDataDaFinalidade(item: ContentItem, state?: ItemState): ContentItem {
  return ehApenasEntrega(state) && state?.deliveryDate ? { ...item, dt: new Date(state.deliveryDate) } : item
}

/** Só o que é para publicar — o que as telas de postagem recebem. */
export function soPostagem(items: ContentItem[], states: Estados): ContentItem[] {
  return items.filter(i => !ehApenasEntrega(states[i.i]))
}
