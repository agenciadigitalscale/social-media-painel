// Contrato do cliente (2026-12-21): a IA adapta o modelo da agência ao projeto.
//
// Só sócio, e sempre com sessão — independente do PANEL_REQUIRE_AUTH: a rota
// gasta crédito da Anthropic e o pedido descreve a negociação com o cliente.
//
// O navegador manda só o PROJETO (serviços, quantidades, detalhes). CPF, CNPJ,
// endereço e valores nunca chegam aqui: a IA escreve tokens e o painel troca
// pelos dados no fim (`src/lib/contrato.ts`).
//
// A resposta é NDJSON em streaming: `{"t": "..."}` por trecho de texto, depois
// `{"fim": true, "stop": "end_turn"}` ou `{"erro": "..."}`. Um contrato leva
// alguns minutos; sem streaming a conexão ficaria muda esse tempo todo.

import Anthropic from '@anthropic-ai/sdk'
import { verifySession, type SessionEnv } from './_lib/session'
import { usuarioDaSessao } from './_lib/access-policy'
import { isSocio } from '../../src/lib/access'
import { MODELO_CLAUSULAS, SISTEMA_CONTRATO, pedidoDoContrato, type LicaoContrato, type ProjetoContrato } from './_lib/contratoModelo'

interface Env extends SessionEnv {
  ANTHROPIC_API_KEY?: string
}

function json(data: unknown, status: number) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })
}

const txt = (v: unknown, max: number) => (typeof v === 'string' ? v : '').slice(0, max)
const num = (v: unknown, max: number) => {
  const n = Math.round(Number(v))
  return Number.isFinite(n) ? Math.min(max, Math.max(0, n)) : 0
}

export function lerProjeto(body: unknown): ProjetoContrato | null {
  if (!body || typeof body !== 'object') return null
  const b = body as Record<string, unknown>
  const cliente = txt(b.cliente, 200).trim()
  const prazoMeses = num(b.prazoMeses, 120)
  if (!cliente || prazoMeses < 1) return null
  return {
    cliente,
    segmento: txt(b.segmento, 200),
    cidade: txt(b.cidade, 200),
    prazoMeses,
    socialMedia: b.socialMedia !== false,
    videos: num(b.videos, 200),
    posts: num(b.posts, 200),
    captacoes: num(b.captacoes, 60),
    trafego: b.trafego === true,
    landing: b.landing === true,
    pagamentoLanding: txt(b.pagamentoLanding, 500),
    servicosExtras: txt(b.servicosExtras, 4000),
    detalhes: txt(b.detalhes, 12000),
    licoes: lerLicoes(b.licoes),
  }
}

/** Até 40 aprendizados e ~60 mil caracteres no total: o pedido não pode crescer sem limite. */
function lerLicoes(v: unknown): LicaoContrato[] {
  if (!Array.isArray(v)) return []
  const out: LicaoContrato[] = []
  let total = 0
  for (const item of v.slice(0, 40)) {
    if (!item || typeof item !== 'object') continue
    const titulo = txt((item as Record<string, unknown>).titulo, 200).trim()
    const texto = txt((item as Record<string, unknown>).texto, 8000).trim()
    if (!texto || total + texto.length > 60000) continue
    total += texto.length
    out.push({ titulo: titulo || 'Regra', texto })
  }
  return out
}

export const onRequestPost: PagesFunction<Env> = async (ctx) => {
  const { request, env } = ctx
  const email = await verifySession(request.headers.get('Cookie'), env)
  if (!email) return json({ ok: false, error: 'Entre no painel de novo para gerar o contrato.' }, 401)
  if (!isSocio(usuarioDaSessao(email))) return json({ ok: false, error: 'Só os sócios geram contratos.' }, 403)

  let corpo: unknown = null
  try { corpo = await request.json() } catch { /* corpo inválido */ }
  const projeto = lerProjeto(corpo)
  if (!projeto) return json({ ok: false, error: 'Dados do projeto incompletos.' }, 400)

  // Teste sem custo: o modelo-padrão inteiro, sem adaptar ao projeto e sem chamar a IA.
  if ((corpo as { semIA?: unknown }).semIA === true) {
    const linhas = [JSON.stringify({ t: MODELO_CLAUSULAS }), JSON.stringify({ fim: true, stop: 'end_turn' })].join('\n') + '\n'
    return new Response(linhas, {
      headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
    })
  }

  if (!env.ANTHROPIC_API_KEY) return json({ ok: false, error: 'ANTHROPIC_API_KEY não configurada no Cloudflare.' }, 503)

  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY })
  const stream = client.beta.messages.stream({
    model: 'claude-opus-5-5',
    max_tokens: 32000,
    thinking: { type: 'adaptive' },
    output_config: { effort: 'high' },
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system: SISTEMA_CONTRATO,
    messages: [{ role: 'user', content: pedidoDoContrato(projeto) }],
  })

  const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>()
  const writer = writable.getWriter()
  const enc = new TextEncoder()
  let fechado = false
  const enviar = (o: unknown) => {
    if (fechado) return
    writer.write(enc.encode(JSON.stringify(o) + '\n')).catch(() => {
      // O navegador fechou a janela: para de gerar (e de gastar).
      fechado = true
      stream.abort()
    })
  }

  stream.on('text', t => enviar({ t }))
  const tarefa = (async () => {
    try {
      const msg = await stream.finalMessage()
      enviar({ fim: true, stop: msg.stop_reason })
    } catch (e) {
      let erro = 'Falha ao gerar o contrato.'
      if (e instanceof Anthropic.RateLimitError) erro = 'Muitos pedidos à IA agora. Tente de novo em um minuto.'
      else if (e instanceof Anthropic.AuthenticationError) erro = 'A chave da Anthropic foi recusada.'
      else if (e instanceof Anthropic.APIError) erro = `A IA respondeu com erro ${e.status ?? ''}`.trim() + '.'
      enviar({ erro })
    } finally {
      fechado = true
      await writer.close().catch(() => {})
    }
  })()
  ctx.waitUntil(tarefa)

  return new Response(readable, {
    headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  })
}
