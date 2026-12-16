/**
 * Todos os clientes já cadastrados (2026-12-16): ativos e desativados, com a
 * classificação (Mensal/Freelancer) e a situação. Reativar devolve o cliente à
 * carteira e aos filtros com o cadastro, os conteúdos e o histórico de antes.
 */
import { useState } from 'react'
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, InputAdornment, TextField, Typography } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import { DS } from '../../theme'
import { clickable } from '../../shared/a11y'
import { rotuloMes } from '../../lib/planejamentoMes'
import { clientKey } from '../../lib/clientRoster'
import type { ClienteDaLista } from '../../lib/clientes'
import { InicialCliente } from './CadastroCliente'

type Filtro = 'todos' | 'ativos' | 'desativados'

const semAcento = (s: string) => clientKey(s).normalize('NFD').replace(/\p{M}/gu, '')

export default function TodosClientesDialog({ open, clientes, podeMudar, onClose, onDesativar, onReativar }: {
  open: boolean
  clientes: ClienteDaLista[]
  podeMudar: boolean
  onClose: () => void
  onDesativar: (id: string) => void
  onReativar: (id: string) => void
}) {
  const [busca, setBusca] = useState('')
  const [filtro, setFiltro] = useState<Filtro>('todos')
  const ativos = clientes.filter(c => c.ativo).length
  const filtros: { v: Filtro; r: string; n: number }[] = [
    { v: 'todos', r: 'Todos', n: clientes.length },
    { v: 'ativos', r: 'Ativos', n: ativos },
    { v: 'desativados', r: 'Desativados', n: clientes.length - ativos },
  ]
  const q = semAcento(busca)
  const lista = clientes.filter(c =>
    (filtro === 'todos' || (filtro === 'ativos') === c.ativo) &&
    (!q || semAcento(c.nome).includes(q) || semAcento(c.id).includes(q)))

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ pb: 1 }}>
        <Typography sx={{ fontSize: { xs: '1rem', xl: '1.15rem' }, fontWeight: 800 }}>Todos os clientes</Typography>
        <Typography sx={{ fontSize: { xs: '0.72rem', xl: '0.8rem' }, color: DS.t2, mt: 0.3 }}>
          Todos que já foram cadastrados. Reativar traz o cliente de volta com os conteúdos e o histórico.
        </Typography>
      </DialogTitle>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.2, pt: '4px !important' }}>
        <TextField size="small" placeholder="Buscar cliente" value={busca} onChange={e => setBusca(e.target.value)}
          slotProps={{
            htmlInput: { 'aria-label': 'Buscar cliente' },
            input: { startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 16, color: DS.t3 }} /></InputAdornment> },
          }} />
        <Box sx={{ display: 'flex', gap: 0.6, flexWrap: 'wrap' }}>
          {filtros.map(f => (
            <Box key={f.v} {...clickable(() => setFiltro(f.v))} aria-pressed={filtro === f.v} sx={{
              px: 1.3, height: { xs: 30, xl: 34 }, display: 'flex', alignItems: 'center', borderRadius: '8px', cursor: 'pointer',
              fontSize: { xs: '0.74rem', xl: '0.82rem' }, fontWeight: 800, transition: 'all 0.18s ease',
              bgcolor: filtro === f.v ? DS.accent : 'transparent', color: filtro === f.v ? DS.onAccent : DS.t2,
              border: `1px solid ${filtro === f.v ? DS.accent : DS.border}`,
            }}>{f.r} · {f.n}</Box>
          ))}
        </Box>
        <Box sx={{ border: `1px solid ${DS.border}`, borderRadius: '12px', overflow: 'hidden' }}>
          {lista.map((c, i) => (
            <Box key={c.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.2, px: 1.4, py: 1, borderTop: i ? `1px solid ${DS.border}` : 'none' }}>
              <InicialCliente nome={c.nome} tamanho={30} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography noWrap sx={{ fontSize: { xs: '0.82rem', xl: '0.92rem' }, fontWeight: 700, color: c.ativo ? DS.t1 : DS.t2 }}>{c.nome}</Typography>
                <Typography noWrap sx={{ fontSize: { xs: '0.68rem', xl: '0.76rem' }, color: DS.t3 }}>
                  {c.tipo === 'freelancer' ? 'Freelancer' : 'Mensal'}{c.saida ? ` · fora da carteira desde ${rotuloMes(c.saida)}` : ''}
                </Typography>
              </Box>
              <Box sx={{ px: 0.9, py: 0.35, borderRadius: '7px', flexShrink: 0, border: `1px solid ${c.ativo ? `${DS.green}55` : DS.border}`, bgcolor: c.ativo ? `${DS.green}12` : 'transparent' }}>
                <Typography sx={{ fontSize: { xs: '0.64rem', xl: '0.72rem' }, fontWeight: 800, color: c.ativo ? DS.green : DS.t3, lineHeight: 1.2 }}>{c.ativo ? 'Ativo' : 'Desativado'}</Typography>
              </Box>
              {podeMudar && (
                <Button size="small" variant={c.ativo ? 'text' : 'outlined'} onClick={() => (c.ativo ? onDesativar(c.id) : onReativar(c.id))}
                  sx={{ minWidth: { xs: 84, xl: 96 }, fontWeight: 800, fontSize: { xs: '0.7rem', xl: '0.78rem' }, flexShrink: 0, ...(c.ativo ? { color: DS.t3, '&:hover': { color: DS.redSoft, bgcolor: `${DS.red}14` } } : {}) }}>
                  {c.ativo ? 'Desativar' : 'Reativar'}
                </Button>
              )}
            </Box>
          ))}
          {lista.length === 0 && <Typography sx={{ p: 2.5, textAlign: 'center', fontSize: '0.78rem', color: DS.t3 }}>Nenhum cliente encontrado</Typography>}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} sx={{ color: DS.t2 }}>Fechar</Button>
      </DialogActions>
    </Dialog>
  )
}
