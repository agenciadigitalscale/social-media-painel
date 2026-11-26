/**
 * Clientes desativados (2026-11-26): saíram do painel inteiro — cards, listas,
 * filtros e alertas —, mas nada foi apagado. "Ativar" traz tudo de volta.
 */
import { useState } from 'react'
import { Box, Button, Collapse, Typography } from '@mui/material'
import { DS } from '../../theme'
import { clickable } from '../../shared/a11y'

export default function ClientesDesativados({ desativados, nomeDe, podeAtivar, onAtivar }: {
  desativados: string[]
  nomeDe: (id: string) => string
  podeAtivar: boolean
  onAtivar: (id: string) => void
}) {
  const [aberto, setAberto] = useState(false)
  if (desativados.length === 0) return null
  const lista = [...desativados].sort((a, b) => nomeDe(a).localeCompare(nomeDe(b), 'pt-BR'))

  return (
    <Box sx={{ borderRadius: '12px', border: `1px solid ${DS.border}`, bgcolor: DS.surface, px: { xs: 1.4, xl: 2 }, py: 1 }}>
      <Box {...clickable(() => setAberto(v => !v))} aria-expanded={aberto} sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer' }}>
        <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: DS.t3, flexShrink: 0 }} />
        <Typography sx={{ flex: 1, fontSize: { xs: '0.76rem', xl: '0.86rem' }, fontWeight: 700, color: DS.t1 }}>
          Clientes desativados · {desativados.length}
        </Typography>
        <Typography sx={{ fontSize: { xs: '0.7rem', xl: '0.78rem' }, color: DS.t3 }}>{aberto ? 'Fechar' : 'Ver'}</Typography>
      </Box>
      <Collapse in={aberto}>
        <Typography sx={{ fontSize: { xs: '0.72rem', xl: '0.8rem' }, color: DS.t2, mt: 1, mb: 1 }}>
          Não aparecem em nenhuma tela do painel, mas nada foi apagado. "Ativar" traz o cliente de volta com todos os conteúdos e o histórico.
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr', xl: 'repeat(3, 1fr)' }, gap: 0.8, pb: 0.6 }}>
          {lista.map(id => (
            <Box key={id} sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 1, borderRadius: '9px', bgcolor: DS.surfaceAlt, border: `1px solid ${DS.border}` }}>
              <Box sx={{ width: { xs: 30, xl: 36 }, height: { xs: 30, xl: 36 }, borderRadius: '8px', bgcolor: DS.field, border: `1px solid ${DS.border}`, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                <Typography sx={{ fontWeight: 900, fontSize: { xs: '0.82rem', xl: '0.92rem' }, color: DS.t2 }}>{nomeDe(id).charAt(0).toUpperCase()}</Typography>
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography noWrap sx={{ fontSize: { xs: '0.8rem', xl: '0.9rem' }, fontWeight: 800, color: DS.t1 }}>{nomeDe(id)}</Typography>
                <Typography sx={{ fontSize: { xs: '0.66rem', xl: '0.74rem' }, color: DS.t3 }}>Desativado</Typography>
              </Box>
              {podeAtivar && (
                <Button size="small" variant="outlined" onClick={() => {
                  if (window.confirm(`Ativar "${nomeDe(id)}"? O cliente e todos os conteúdos dele voltam a aparecer no painel.`)) onAtivar(id)
                }} sx={{ textTransform: 'none', fontWeight: 800, fontSize: { xs: '0.72rem', xl: '0.8rem' }, flexShrink: 0 }}>
                  Ativar
                </Button>
              )}
            </Box>
          ))}
        </Box>
      </Collapse>
    </Box>
  )
}
