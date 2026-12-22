/**
 * Contrato do cliente (2026-12-21) — só sócio.
 *
 * Três passos: DADOS (cliente, condições, o que é próprio do projeto) → GERANDO
 * (a IA adapta o modelo, o texto aparece enquanto é escrito) → REVISAR (texto
 * editável, salvar, baixar PDF). O contrato salvo reabre direto na revisão.
 *
 * O que vai para a IA é só o projeto; CPF/CNPJ/endereço/valores entram no fim,
 * por `valoresDosTokens` — ver `src/lib/contrato.ts`.
 */
import { useEffect, useRef, useState } from 'react'
import {
  Alert, Box, Button, Checkbox, CircularProgress, Collapse, Dialog, DialogActions, DialogContent, DialogTitle, TextField, Typography,
} from '@mui/material'
import { DS } from '../../theme'
import { clickable } from '../../shared/a11y'
import EscolherQuando, { dataInput } from '../calendario/EscolherQuando'
import {
  PARTE_VAZIA, montarDocumento, pendenciasDoContrato, substituirTokens, totaisDoContrato, valoresDosTokens, formatarReais,
  type DadosAgencia, type DadosParte, type TermosContrato,
} from '../../lib/contrato'
import { carregarAgencia, carregarContratos, salvarAgencia, salvarContrato } from '../../lib/contratoStore'
import { baixarContratoPdf, nomeDoArquivo } from '../../lib/contratoPdf'
import {
  adicionarLicoes, carregarLicoes, clausulasAlteradas, licoesParaIA, salvarLicoes, semDadosDoCliente, textoDaLicao,
} from '../../lib/contratoAprendizado'

type ItemEnsinar = { titulo: string; texto: string; marcado: boolean }

export interface InicioContrato {
  segmento?: string
  cidade?: string
  videos?: number
  posts?: number
  socialMedia?: boolean
}

type Etapa = 'dados' | 'gerando' | 'revisar'

function termosPadrao(i: InicioContrato): TermosContrato {
  const hoje = new Date()
  return {
    mensalidade: 0, prazoMeses: 12, inicio: dataInput(hoje), diaVencimento: 10,
    socialMedia: i.socialMedia ?? true, videos: i.videos ?? 4, posts: i.posts ?? 4, captacoes: 1,
    trafego: false, landing: false, valorLanding: 0, pagamentoLanding: '',
    servicosExtras: '', detalhes: '', dataAssinatura: dataInput(hoje),
  }
}

const Rotulo = ({ children }: { children: string }) => (
  <Typography sx={{ fontSize: { xs: '0.62rem', xl: '0.68rem' }, fontWeight: 800, letterSpacing: '0.1em', color: DS.t3, mb: 0.8 }}>{children}</Typography>
)

function Alternar({ ligado, onChange, rotulo }: { ligado: boolean; onChange: (v: boolean) => void; rotulo: string }) {
  return (
    <Box {...clickable(() => onChange(!ligado))} aria-pressed={ligado} sx={{
      px: 1.4, height: 32, display: 'inline-flex', alignItems: 'center', borderRadius: '8px', cursor: 'pointer',
      fontSize: { xs: '0.76rem', xl: '0.82rem' }, fontWeight: 800, transition: 'all 0.15s ease',
      bgcolor: ligado ? DS.accent : 'transparent', color: ligado ? DS.onAccent : DS.t2,
      border: `1px solid ${ligado ? DS.accent : DS.border}`, '&:hover': { borderColor: DS.accent },
    }}>{rotulo}</Box>
  )
}

const campo = { inputLabel: { shrink: true } } as const

export function CamposParte({ valor, onChange, agencia }: { valor: DadosParte; onChange: (v: DadosParte) => void; agencia?: boolean }) {
  const set = (k: keyof DadosParte) => (e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...valor, [k]: e.target.value })
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.2 }}>
      <TextField size="small" label="Razão social" value={valor.razaoSocial} onChange={set('razaoSocial')} slotProps={campo} />
      <TextField size="small" label="CNPJ" value={valor.cnpj} onChange={set('cnpj')} slotProps={campo} />
      <TextField size="small" label={agencia ? 'Representante legal' : 'Representante'} value={valor.representante} onChange={set('representante')} slotProps={campo} />
      <TextField size="small" label="CPF do representante" value={valor.cpf} onChange={set('cpf')} slotProps={campo} />
      <TextField size="small" label="Endereço completo" value={valor.endereco} onChange={set('endereco')} slotProps={campo} sx={{ gridColumn: { sm: '1 / -1' } }} />
      <TextField size="small" label="Telefone / WhatsApp" value={valor.telefone} onChange={set('telefone')} slotProps={campo} />
      <TextField size="small" label="E-mail" value={valor.email} onChange={set('email')} slotProps={campo} />
    </Box>
  )
}

function Numero({ rotulo, valor, onChange, largura = 130, passo }: { rotulo: string; valor: number; onChange: (n: number) => void; largura?: number; passo?: number }) {
  return (
    <TextField size="small" type="number" label={rotulo} value={Number.isFinite(valor) && valor !== 0 ? valor : ''}
      onChange={e => onChange(Math.max(0, Number(e.target.value) || 0))}
      sx={{ width: largura }} slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: 0, step: passo ?? 1 } }} />
  )
}

export default function ContratoDialog({ open, cliente, inicio = {}, onClose }: {
  open: boolean
  cliente: string
  inicio?: InicioContrato
  onClose: () => void
}) {
  const [etapa, setEtapa] = useState<Etapa>('dados')
  const [agencia, setAgencia] = useState<DadosAgencia>(() => carregarAgencia())
  const [verAgencia, setVerAgencia] = useState(false)
  const [contratante, setContratante] = useState<DadosParte>(PARTE_VAZIA)
  const [termos, setTermos] = useState<TermosContrato>(() => termosPadrao(inicio))
  const [previa, setPrevia] = useState('')
  const [texto, setTexto] = useState('')
  const [erro, setErro] = useState('')
  const [aviso, setAviso] = useState('')
  const [baixando, setBaixando] = useState(false)
  const [ensinar, setEnsinar] = useState<{ itens: ItemEnsinar[]; assinatura: string } | null>(null)
  const [ensinado, setEnsinado] = useState('')
  const [nLicoes, setNLicoes] = useState(0)
  const abortRef = useRef<AbortController | null>(null)
  const previaRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open) return
    const ag = carregarAgencia()
    setAgencia(ag)
    setVerAgencia(!ag.razaoSocial.trim() || !ag.representante.trim() || !ag.endereco.trim())
    const salvo = carregarContratos()[cliente]
    setErro(''); setAviso(''); setPrevia(''); setEnsinar(null); setEnsinado(''); setNLicoes(carregarLicoes().length)
    if (salvo) {
      setContratante(salvo.contratante); setTermos(salvo.termos); setTexto(salvo.texto); setEtapa('revisar')
    } else {
      setContratante({ ...PARTE_VAZIA, razaoSocial: cliente }); setTermos(termosPadrao(inicio)); setTexto(''); setEtapa('dados')
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, cliente])

  useEffect(() => () => abortRef.current?.abort(), [])
  useEffect(() => { previaRef.current?.scrollTo({ top: previaRef.current.scrollHeight }) }, [previa])

  const t = <K extends keyof TermosContrato>(k: K, v: TermosContrato[K]) => setTermos(prev => ({ ...prev, [k]: v }))
  const pendencias = pendenciasDoContrato(agencia, contratante, termos)
  const totais = totaisDoContrato(termos)

  const gerar = async (semIA = false) => {
    salvarAgencia(agencia)
    setErro(''); setAviso(''); setPrevia(''); setEtapa('gerando')
    const ctrl = new AbortController()
    abortRef.current = ctrl
    let clausulas = ''
    let stop: string | null = null
    try {
      const res = await fetch('/api/contrato', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl.signal,
        body: JSON.stringify({
          cliente, segmento: inicio.segmento ?? '', cidade: inicio.cidade ?? '', prazoMeses: termos.prazoMeses,
          socialMedia: termos.socialMedia, videos: termos.videos, posts: termos.posts, captacoes: termos.captacoes,
          trafego: termos.trafego, landing: termos.landing, pagamentoLanding: termos.pagamentoLanding,
          servicosExtras: termos.servicosExtras, detalhes: termos.detalhes, semIA,
          licoes: semIA ? [] : licoesParaIA(carregarLicoes()),
        }),
      })
      if (!res.ok || !res.body) {
        const j = await res.json().catch(() => null) as { error?: string } | null
        throw new Error(j?.error ?? `Erro ${res.status} ao gerar o contrato.`)
      }
      const leitor = res.body.getReader()
      const dec = new TextDecoder()
      let buf = ''
      for (;;) {
        const { done, value } = await leitor.read()
        if (done) break
        buf += dec.decode(value, { stream: true })
        const linhas = buf.split('\n')
        buf = linhas.pop() ?? ''
        for (const l of linhas) {
          if (!l.trim()) continue
          const ev = JSON.parse(l) as { t?: string; fim?: boolean; stop?: string; erro?: string }
          if (ev.erro) throw new Error(ev.erro)
          if (ev.t) { clausulas += ev.t; setPrevia(clausulas) }
          if (ev.fim) stop = ev.stop ?? null
        }
      }
      if (stop === 'refusal') throw new Error('A IA recusou este pedido. Revise os detalhes do projeto e tente de novo.')
      if (!stop) throw new Error('A conexão caiu antes do fim. Tente de novo.')
      const { texto: corpo, desconhecidos } = substituirTokens(clausulas, valoresDosTokens(contratante, termos))
      const doc = montarDocumento(agencia, contratante, termos, corpo)
      const avisos: string[] = []
      if (semIA) avisos.push('Teste sem IA: este é o modelo-padrão completo, sem adaptar ao projeto (todas as cláusulas, inclusive de serviços não contratados). Para o contrato de verdade, use "Gerar contrato com IA".')
      if (stop === 'max_tokens') avisos.push('O texto ficou longo demais e pode ter sido cortado no fim — confira a última cláusula.')
      if (desconhecidos.length) avisos.push(`Trechos para completar à mão: ${desconhecidos.map(d => `{{${d}}}`).join(', ')}.`)
      setAviso(avisos.join(' '))
      setTexto(doc)
      // O "original" só existe para contrato feito pela IA: é contra ele que se acham os ajustes.
      salvarContrato(cliente, { contratante, termos, texto: doc, geradoEm: Date.now(), original: semIA ? undefined : doc })
      setEtapa('revisar')
    } catch (e) {
      if (ctrl.signal.aborted) { setEtapa('dados'); return }
      setErro(e instanceof Error ? e.message : 'Falha ao gerar o contrato.')
      setEtapa('dados')
    } finally {
      abortRef.current = null
    }
  }

  /** Depois de salvar: se o sócio mexeu em cláusulas do texto da IA, oferece ensinar. */
  const oferecerEnsinar = (original: string | undefined, jaEnsinado: string | undefined) => {
    if (!original) return
    const alt = clausulasAlteradas(original, texto)
    const assinatura = JSON.stringify(alt)
    if (!alt.length || assinatura === jaEnsinado) return
    const valores = valoresDosTokens(contratante, termos)
    setEnsinar({
      assinatura,
      itens: alt.map(a => ({ titulo: a.titulo, texto: semDadosDoCliente(textoDaLicao(a), valores, { contratante, agencia }), marcado: true })),
    })
  }
  const salvar = () => {
    const atual = carregarContratos()[cliente]
    const marca = ensinado || atual?.ensinado
    salvarContrato(cliente, { contratante, termos, texto, geradoEm: Date.now(), original: atual?.original, ensinado: marca })
    oferecerEnsinar(atual?.original, marca)
  }
  const baixar = async () => {
    setBaixando(true)
    try { salvar(); await baixarContratoPdf(texto, nomeDoArquivo(cliente)) }
    catch { setErro('Não foi possível montar o PDF.') }
    finally { setBaixando(false) }
  }
  const fecharEnsinar = (ensinou: boolean) => {
    if (!ensinar) return
    if (ensinou) {
      const novas = ensinar.itens.filter(i => i.marcado && i.texto.trim()).map(i => ({ titulo: i.titulo, texto: i.texto.trim() }))
      if (novas.length) {
        salvarLicoes(adicionarLicoes(carregarLicoes(), novas))
        setNLicoes(carregarLicoes().length)
        setAviso(`Pronto: ${novas.length === 1 ? 'a IA vai seguir este ajuste' : `a IA vai seguir estes ${novas.length} ajustes`} nos próximos contratos. Dá para ver e editar em Contratos → Aprendizados da IA.`)
      }
    }
    // Ensinado ou dispensado: não pergunta de novo pelas mesmas alterações.
    setEnsinado(ensinar.assinatura)
    const atual = carregarContratos()[cliente]
    if (atual) salvarContrato(cliente, { ...atual, ensinado: ensinar.assinatura })
    setEnsinar(null)
  }
  const fechar = () => { abortRef.current?.abort(); onClose() }

  return (
    <Dialog open={open} onClose={etapa === 'gerando' ? undefined : fechar} maxWidth="md" fullWidth>
      <DialogTitle sx={{ pb: 0.5 }}>
        <Typography sx={{ fontSize: { xs: '1rem', xl: '1.1rem' }, fontWeight: 800 }}>Contrato · {cliente}</Typography>
        <Typography sx={{ fontSize: { xs: '0.72rem', xl: '0.78rem' }, color: DS.t2, mt: 0.3 }}>
          {etapa === 'dados' && 'A IA parte do modelo da agência e adapta as cláusulas a este projeto. CPF, CNPJ e endereço não vão para a IA — entram no documento no fim.'}
          {etapa === 'gerando' && 'Escrevendo o contrato. Leva alguns minutos — não feche esta janela.'}
          {etapa === 'revisar' && 'Revise e ajuste o texto antes de baixar. Linhas com "## " viram títulos de cláusula no PDF.'}
        </Typography>
      </DialogTitle>

      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '12px !important' }}>
        {erro && <Alert severity="error" onClose={() => setErro('')}>{erro}</Alert>}

        {etapa === 'dados' && (<>
          <Box>
            <Rotulo>CLIENTE (CONTRATANTE)</Rotulo>
            <CamposParte valor={contratante} onChange={setContratante} />
          </Box>

          <Box>
            <Rotulo>CONDIÇÕES</Rotulo>
            <Box sx={{ display: 'flex', gap: 1.2, flexWrap: 'wrap', alignItems: 'center' }}>
              <Numero rotulo="Mensalidade (R$)" valor={termos.mensalidade} onChange={v => t('mensalidade', v)} largura={160} passo={0.01} />
              <Numero rotulo="Prazo (meses)" valor={termos.prazoMeses} onChange={v => t('prazoMeses', Math.round(v))} />
              <Numero rotulo="Dia do vencimento" valor={termos.diaVencimento} onChange={v => t('diaVencimento', Math.min(31, Math.round(v)))} largura={150} />
              <EscolherQuando data={termos.inicio} hora="" onData={v => t('inicio', v)} onHora={() => {}} semHora direcao="livre" rotulo="Início" />
              <EscolherQuando data={termos.dataAssinatura} hora="" onData={v => t('dataAssinatura', v)} onHora={() => {}} semHora direcao="livre" rotulo="Assinatura" />
            </Box>
            {termos.mensalidade > 0 && termos.prazoMeses > 0 && (
              <Typography sx={{ fontSize: { xs: '0.7rem', xl: '0.76rem' }, color: DS.t2, mt: 0.8 }}>
                Honorários: {formatarReais(totais.honorarios)}{totais.landing > 0 ? ` + landing ${formatarReais(totais.landing)}` : ''} · Total: <b>{formatarReais(totais.total)}</b>
              </Typography>
            )}
          </Box>

          <Box>
            <Rotulo>O QUE FOI CONTRATADO</Rotulo>
            <Box sx={{ display: 'flex', gap: 0.8, flexWrap: 'wrap', mb: 1.2 }}>
              <Alternar ligado={termos.socialMedia} onChange={v => t('socialMedia', v)} rotulo="Gestão de redes" />
              <Alternar ligado={termos.trafego} onChange={v => t('trafego', v)} rotulo="Tráfego pago (Meta)" />
              <Alternar ligado={termos.landing} onChange={v => t('landing', v)} rotulo="Landing page" />
            </Box>
            <Box sx={{ display: 'flex', gap: 1.2, flexWrap: 'wrap' }}>
              <Numero rotulo="Vídeos / mês" valor={termos.videos} onChange={v => t('videos', Math.round(v))} />
              <Numero rotulo="Posts / mês" valor={termos.posts} onChange={v => t('posts', Math.round(v))} />
              <Numero rotulo="Captações / mês" valor={termos.captacoes} onChange={v => t('captacoes', Math.round(v))} largura={140} />
              {termos.landing && (<>
                <Numero rotulo="Valor da landing (R$)" valor={termos.valorLanding} onChange={v => t('valorLanding', v)} largura={170} passo={0.01} />
                <TextField size="small" label="Pagamento da landing" placeholder="à vista na assinatura" value={termos.pagamentoLanding}
                  onChange={e => t('pagamentoLanding', e.target.value)} sx={{ flex: 1, minWidth: 200 }} slotProps={campo} />
              </>)}
            </Box>
          </Box>

          <TextField size="small" multiline minRows={2} label="Serviços adicionais combinados" placeholder="Ex.: cobertura do evento de inauguração em março; gestão do Google Meu Negócio."
            value={termos.servicosExtras} onChange={e => t('servicosExtras', e.target.value)} slotProps={campo} />
          <TextField multiline minRows={5} label="Detalhes do projeto (a IA usa isto para personalizar o contrato)"
            placeholder="Tudo que foi combinado e é próprio deste cliente: objetivos, entregas especiais, prazos, quem aprova, limites de revisão, exclusividades, condições de pagamento diferentes, eventos, o que NÃO está incluso…"
            value={termos.detalhes} onChange={e => t('detalhes', e.target.value)} slotProps={campo} />

          <Box>
            <Box {...clickable(() => setVerAgencia(v => !v))} sx={{ cursor: 'pointer', display: 'inline-flex' }}>
              <Rotulo>{`DADOS DA AGÊNCIA (CONTRATADO) ${verAgencia ? '▴' : '▾'}`}</Rotulo>
            </Box>
            <Collapse in={verAgencia}>
              <Typography sx={{ fontSize: { xs: '0.68rem', xl: '0.74rem' }, color: DS.t3, mb: 1 }}>
                Preenchidos uma vez e guardados no painel (só sócios veem). Valem para todos os contratos.
              </Typography>
              <CamposParte valor={agencia} onChange={v => setAgencia({ ...agencia, ...v })} agencia />
              <TextField size="small" label="Cidade da assinatura" value={agencia.cidade} onChange={e => setAgencia({ ...agencia, cidade: e.target.value })}
                sx={{ mt: 1.2, width: 220 }} slotProps={campo} />
            </Collapse>
          </Box>

          {nLicoes > 0 && (
            <Typography sx={{ fontSize: { xs: '0.7rem', xl: '0.76rem' }, color: DS.t3 }}>
              A IA vai seguir {nLicoes === 1 ? '1 aprendizado' : `${nLicoes} aprendizados`} da agência (ajustes de contratos anteriores).
            </Typography>
          )}
          {pendencias.length > 0 && (
            <Typography sx={{ fontSize: { xs: '0.7rem', xl: '0.76rem' }, color: DS.amber }}>Falta: {pendencias.join(', ')}.</Typography>
          )}
        </>)}

        {etapa === 'gerando' && (
          <Box ref={previaRef} sx={{
            height: { xs: 360, xl: 520 }, overflowY: 'auto', p: 1.5, borderRadius: '10px', bgcolor: DS.field, border: `1px solid ${DS.border}`,
            fontSize: { xs: '0.74rem', xl: '0.82rem' }, color: DS.t2, whiteSpace: 'pre-wrap', lineHeight: 1.6,
          }}>
            {previa || (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, color: DS.t3 }}>
                <CircularProgress size={16} sx={{ color: DS.accent }} /> Lendo o modelo e o projeto…
              </Box>
            )}
          </Box>
        )}

        {etapa === 'revisar' && (<>
          {aviso && <Alert severity="warning" onClose={() => setAviso('')}>{aviso}</Alert>}
          <TextField multiline minRows={18} maxRows={28} value={texto} onChange={e => setTexto(e.target.value)}
            slotProps={{ htmlInput: { style: { fontSize: '0.8rem', lineHeight: 1.6 }, 'aria-label': 'Texto do contrato' } }} />
          <Typography sx={{ fontSize: { xs: '0.68rem', xl: '0.74rem' }, color: DS.t3 }}>
            Gerado pela IA a partir do modelo da agência. Antes de assinar, confira valores, datas e as cláusulas novas.
          </Typography>
        </>)}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
        {etapa === 'dados' && (<>
          <Button onClick={fechar} sx={{ color: DS.t2 }}>Cancelar</Button>
          {texto && <Button onClick={() => setEtapa('revisar')} sx={{ color: DS.t2 }}>Ver contrato salvo</Button>}
          <Button disabled={pendencias.length > 0} onClick={() => gerar(true)} sx={{ color: DS.t2 }}>Testar sem IA (grátis)</Button>
          <Button variant="contained" disabled={pendencias.length > 0} onClick={() => gerar()}>Gerar contrato com IA</Button>
        </>)}
        {etapa === 'gerando' && (
          <Button onClick={() => abortRef.current?.abort()} sx={{ color: DS.t2 }}>Parar</Button>
        )}
        {etapa === 'revisar' && (<>
          <Button onClick={fechar} sx={{ color: DS.t2 }}>Fechar</Button>
          <Button onClick={() => setEtapa('dados')} sx={{ color: DS.t2 }}>Mudar dados e gerar de novo</Button>
          <Button variant="outlined" onClick={salvar} sx={{ color: DS.t1, borderColor: DS.border }}>Salvar</Button>
          <Button variant="contained" disabled={!texto.trim() || baixando} onClick={baixar}>{baixando ? 'Montando…' : 'Baixar PDF'}</Button>
        </>)}
      </DialogActions>

      <Dialog open={!!ensinar} onClose={() => fecharEnsinar(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ pb: 0.5 }}>
          <Typography sx={{ fontSize: { xs: '1rem', xl: '1.1rem' }, fontWeight: 800 }}>Ensinar estes ajustes à IA?</Typography>
          <Typography sx={{ fontSize: { xs: '0.72rem', xl: '0.78rem' }, color: DS.t2, mt: 0.3 }}>
            Você mudou {ensinar?.itens.length === 1 ? '1 cláusula' : `${ensinar?.itens.length ?? 0} cláusulas`} do texto da IA. Os marcados viram regra para os próximos contratos.
            Os dados deste cliente já foram trocados por marcadores — confira e ajuste o texto se precisar.
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, pt: '12px !important' }}>
          {ensinar?.itens.map((it, i) => (
            <Box key={i} sx={{ border: `1px solid ${DS.border}`, borderRadius: '10px', p: 1.2, opacity: it.marcado ? 1 : 0.55 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.8 }}>
                <Checkbox size="small" checked={it.marcado} inputProps={{ 'aria-label': `Ensinar ${it.titulo}` }}
                  onChange={e => setEnsinar(s => s && { ...s, itens: s.itens.map((x, j) => j === i ? { ...x, marcado: e.target.checked } : x) })} />
                <Typography sx={{ fontSize: { xs: '0.78rem', xl: '0.86rem' }, fontWeight: 700 }}>{it.titulo}</Typography>
              </Box>
              <TextField multiline minRows={3} maxRows={12} fullWidth value={it.texto} disabled={!it.marcado}
                onChange={e => setEnsinar(s => s && { ...s, itens: s.itens.map((x, j) => j === i ? { ...x, texto: e.target.value } : x) })}
                slotProps={{ htmlInput: { style: { fontSize: '0.78rem', lineHeight: 1.55 } } }} />
            </Box>
          ))}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button onClick={() => fecharEnsinar(false)} sx={{ color: DS.t2 }}>Agora não</Button>
          <Button variant="contained" disabled={!ensinar?.itens.some(i => i.marcado && i.texto.trim())} onClick={() => fecharEnsinar(true)}>
            Ensinar à IA
          </Button>
        </DialogActions>
      </Dialog>
    </Dialog>
  )
}
