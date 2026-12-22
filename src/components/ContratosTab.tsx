/**
 * Aba 40 — "Contratos" (2026-12-21), só sócios. Um lugar só para os contratos:
 * a lista dos gerados, "Novo contrato" (qualquer cliente do cadastro, ou um nome
 * digitado para quem ainda não foi cadastrado) e os dados da agência.
 * Gerar/revisar/PDF é o mesmo `ContratoDialog` da aba Clientes.
 */
import { useEffect, useMemo, useState } from 'react'
import { Alert, Autocomplete, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField, Typography } from '@mui/material'
import { DS } from '../theme'
import ContratoDialog, { CamposParte, type InicioContrato } from './clientes/ContratoDialog'
import { EVENTO_CONTRATOS, formatarReais, type DadosAgencia } from '../lib/contrato'
import { carregarAgencia, carregarContratos, excluirContrato, salvarAgencia } from '../lib/contratoStore'
import { baixarContratoPdf, nomeDoArquivo } from '../lib/contratoPdf'
import AprendizadosDialog from './clientes/AprendizadosDialog'
import { EVENTO_LICOES, carregarLicoes } from '../lib/contratoAprendizado'

const dataBr = (iso: string) => { const [a, m, d] = iso.split('-'); return a && m && d ? `${d}/${m}/${a}` : '—' }

export default function ContratosTab({ clientes, inicioDe }: {
  clientes: string[]
  inicioDe: (nome: string) => InicioContrato
}) {
  const [contratos, setContratos] = useState(carregarContratos)
  const [agencia, setAgencia] = useState<DadosAgencia>(carregarAgencia)
  const [aberto, setAberto] = useState<string | null>(null)
  const [escolhendo, setEscolhendo] = useState(false)
  const [novoNome, setNovoNome] = useState('')
  const [editandoAgencia, setEditandoAgencia] = useState(false)
  const [rascunho, setRascunho] = useState<DadosAgencia>(agencia)
  const [busca, setBusca] = useState('')
  const [apagar, setApagar] = useState<string | null>(null)
  const [verLicoes, setVerLicoes] = useState(false)
  const [nLicoes, setNLicoes] = useState(() => carregarLicoes().length)

  useEffect(() => {
    const reler = () => { setContratos(carregarContratos()); setAgencia(carregarAgencia()) }
    const relerLicoes = () => setNLicoes(carregarLicoes().length)
    window.addEventListener(EVENTO_CONTRATOS, reler)
    window.addEventListener(EVENTO_LICOES, relerLicoes)
    return () => { window.removeEventListener(EVENTO_CONTRATOS, reler); window.removeEventListener(EVENTO_LICOES, relerLicoes) }
  }, [])

  const lista = useMemo(() => {
    const q = busca.trim().toLowerCase()
    return Object.entries(contratos)
      .filter(([nome]) => !q || nome.toLowerCase().includes(q))
      .sort((a, b) => b[1].geradoEm - a[1].geradoEm)
  }, [contratos, busca])

  const agenciaOk = !!(agencia.razaoSocial.trim() && agencia.cnpj.trim() && agencia.representante.trim() && agencia.endereco.trim())

  const fecharContrato = () => { setAberto(null); setContratos(carregarContratos()); setAgencia(carregarAgencia()) }
  const comecar = () => {
    const nome = novoNome.trim()
    if (!nome) return
    setEscolhendo(false); setNovoNome(''); setAberto(nome)
  }

  const botao = { height: 36, textTransform: 'none', fontWeight: 700 } as const

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5, xl: 3.5 }, maxWidth: { xl: 1600 }, mx: 'auto' }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 1.5, flexWrap: 'wrap', mb: 2 }}>
        <Box sx={{ flex: 1, minWidth: 240 }}>
          <Typography sx={{ fontFamily: DS.fontDisplay, textTransform: 'uppercase', fontSize: { xs: '1.5rem', md: '1.9rem', xl: '2.3rem' }, color: DS.t1, lineHeight: 1 }}>
            Contratos
          </Typography>
          <Typography sx={{ fontSize: { xs: '0.78rem', xl: '0.88rem' }, color: DS.t2, mt: 0.4 }}>
            Gere, revise e baixe em PDF os contratos dos clientes. Só os sócios veem esta aba.
          </Typography>
        </Box>
        <Button variant="outlined" onClick={() => setVerLicoes(true)} sx={{ ...botao, color: DS.t1, borderColor: DS.border }}>
          Aprendizados da IA{nLicoes > 0 ? ` (${nLicoes})` : ''}
        </Button>
        <Button variant="outlined" onClick={() => { setRascunho(agencia); setEditandoAgencia(true) }} sx={{ ...botao, color: DS.t1, borderColor: DS.border }}>
          Dados da agência
        </Button>
        <Button variant="contained" onClick={() => setEscolhendo(true)} sx={botao}>Novo contrato</Button>
      </Box>

      {!agenciaOk && (
        <Alert severity="warning" sx={{ mb: 2 }} action={<Button size="small" onClick={() => { setRascunho(agencia); setEditandoAgencia(true) }}>Preencher</Button>}>
          Preencha os dados da agência (razão social, CNPJ, representante e endereço) — eles entram em todo contrato.
        </Alert>
      )}

      {Object.keys(contratos).length > 3 && (
        <TextField size="small" placeholder="Buscar cliente" value={busca} onChange={e => setBusca(e.target.value)} sx={{ mb: 1.5, width: { xs: '100%', sm: 320 } }} />
      )}

      {lista.length === 0 ? (
        <Box sx={{ p: 4, textAlign: 'center', borderRadius: '12px', bgcolor: DS.surface, border: `1px solid ${DS.border}` }}>
          <Typography sx={{ color: DS.t1, fontWeight: 700, mb: 0.5 }}>{busca ? 'Nenhum contrato com esse nome.' : 'Nenhum contrato gerado ainda.'}</Typography>
          {!busca && <Typography sx={{ color: DS.t2, fontSize: '0.85rem' }}>Clique em "Novo contrato" para começar. Para testar sem custo, use "Testar sem IA (grátis)" dentro do contrato.</Typography>}
        </Box>
      ) : (
        <Box sx={{ display: 'grid', gap: 1 }}>
          {lista.map(([nome, c]) => {
            const t = c.termos
            const servicos = [
              t.socialMedia && 'Social media',
              t.videos > 0 && `${t.videos} vídeos`,
              t.posts > 0 && `${t.posts} posts`,
              t.captacoes > 0 && `${t.captacoes} captação${t.captacoes > 1 ? 'ões' : ''}`,
              t.trafego && 'Tráfego',
              t.landing && 'Landing page',
            ].filter(Boolean).join(' · ')
            return (
              <Box key={nome} sx={{
                display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', p: { xs: 1.5, xl: 2 },
                borderRadius: '12px', bgcolor: DS.surface, border: `1px solid ${DS.border}`,
              }}>
                <Box sx={{ flex: 1, minWidth: 220 }}>
                  <Typography sx={{ color: DS.t1, fontWeight: 800, fontSize: { xs: '0.95rem', xl: '1.05rem' } }}>{nome}</Typography>
                  <Typography sx={{ color: DS.t2, fontSize: { xs: '0.78rem', xl: '0.86rem' }, mt: 0.3 }}>
                    {formatarReais(t.mensalidade)}/mês · {t.prazoMeses} meses · início {dataBr(t.inicio)}
                  </Typography>
                  {servicos && <Typography sx={{ color: DS.t3, fontSize: { xs: '0.72rem', xl: '0.8rem' }, mt: 0.3 }}>{servicos}</Typography>}
                </Box>
                <Typography sx={{ color: DS.t3, fontSize: { xs: '0.72rem', xl: '0.8rem' } }}>
                  Gerado em {new Date(c.geradoEm).toLocaleDateString('pt-BR')}
                </Typography>
                <Box sx={{ display: 'flex', gap: 0.8 }}>
                  <Button size="small" onClick={() => setApagar(nome)} sx={{ ...botao, height: 32, color: DS.t3 }}>Excluir</Button>
                  <Button size="small" variant="outlined" onClick={() => void baixarContratoPdf(c.texto, nomeDoArquivo(nome))}
                    sx={{ ...botao, height: 32, color: DS.t1, borderColor: DS.border }}>Baixar PDF</Button>
                  <Button size="small" variant="contained" onClick={() => setAberto(nome)} sx={{ ...botao, height: 32 }}>Abrir</Button>
                </Box>
              </Box>
            )
          })}
        </Box>
      )}

      {/* Escolher o cliente do contrato novo */}
      <Dialog open={escolhendo} onClose={() => setEscolhendo(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Novo contrato</DialogTitle>
        <DialogContent>
          <Typography sx={{ color: DS.t2, fontSize: '0.85rem', mb: 1.5 }}>
            Escolha o cliente ou digite o nome de um que ainda não foi cadastrado.
          </Typography>
          <Autocomplete freeSolo options={clientes} inputValue={novoNome} onInputChange={(_, v) => setNovoNome(v)}
            renderInput={p => <TextField {...p} autoFocus size="small" label="Cliente" onKeyDown={e => { if (e.key === 'Enter') comecar() }} />} />
          {novoNome.trim() && contratos[novoNome.trim()] && (
            <Typography sx={{ color: DS.amber, fontSize: '0.8rem', mt: 1 }}>Este cliente já tem contrato: ele vai abrir para você revisar ou gerar de novo.</Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setEscolhendo(false)} sx={{ color: DS.t2 }}>Cancelar</Button>
          <Button variant="contained" disabled={!novoNome.trim()} onClick={comecar}>Continuar</Button>
        </DialogActions>
      </Dialog>

      {/* Dados da agência */}
      <Dialog open={editandoAgencia} onClose={() => setEditandoAgencia(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Dados da agência</DialogTitle>
        <DialogContent>
          <Typography sx={{ color: DS.t2, fontSize: '0.85rem', mb: 2 }}>Entram como CONTRATADO em todos os contratos. Ficam salvos no painel, só para os sócios.</Typography>
          <CamposParte valor={rascunho} onChange={v => setRascunho({ ...rascunho, ...v })} agencia />
          <TextField size="small" label="Cidade da assinatura" value={rascunho.cidade} onChange={e => setRascunho({ ...rascunho, cidade: e.target.value })}
            slotProps={{ inputLabel: { shrink: true } }} sx={{ mt: 1.5, width: { xs: '100%', sm: 260 } }} />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setEditandoAgencia(false)} sx={{ color: DS.t2 }}>Cancelar</Button>
          <Button variant="contained" onClick={() => { salvarAgencia(rascunho); setAgencia(rascunho); setEditandoAgencia(false) }}>Salvar</Button>
        </DialogActions>
      </Dialog>

      {/* Confirmar exclusão */}
      <Dialog open={!!apagar} onClose={() => setApagar(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Excluir contrato?</DialogTitle>
        <DialogContent>
          <Typography sx={{ color: DS.t2, fontSize: '0.88rem' }}>
            O contrato de <b>{apagar}</b> sai do painel. Se você já baixou o PDF, o arquivo continua com você. O cliente não é afetado.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setApagar(null)} sx={{ color: DS.t2 }}>Cancelar</Button>
          <Button onClick={() => { if (apagar) setContratos(excluirContrato(apagar)); setApagar(null) }}
            sx={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', color: DS.red, '&:hover': { background: 'rgba(239,68,68,0.22)' } }}>
            Excluir
          </Button>
        </DialogActions>
      </Dialog>

      {aberto && <ContratoDialog open cliente={aberto} inicio={inicioDe(aberto)} onClose={fecharContrato} />}
      <AprendizadosDialog open={verLicoes} onClose={() => setVerLicoes(false)} />
    </Box>
  )
}
