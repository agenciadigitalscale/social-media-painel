/**
 * "Aprendizados da IA" (2026-12-22) — o que a IA segue em todo contrato novo.
 * Vêm de dois lugares: ajustes ensinados ao salvar um contrato e regras escritas
 * aqui à mão. Editar e apagar valem para os próximos contratos, não para os já feitos.
 */
import { useEffect, useState } from 'react'
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField, Typography } from '@mui/material'
import { DS } from '../../theme'
import { EVENTO_LICOES, adicionarLicoes, carregarLicoes, salvarLicoes, type LicaoContrato } from '../../lib/contratoAprendizado'

export default function AprendizadosDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [licoes, setLicoes] = useState<LicaoContrato[]>(carregarLicoes)
  const [nova, setNova] = useState('')
  const [editando, setEditando] = useState<{ id: string; texto: string } | null>(null)

  useEffect(() => {
    if (open) { setLicoes(carregarLicoes()); setNova(''); setEditando(null) }
    const reler = () => setLicoes(carregarLicoes())
    window.addEventListener(EVENTO_LICOES, reler)
    return () => window.removeEventListener(EVENTO_LICOES, reler)
  }, [open])

  const gravar = (l: LicaoContrato[]) => setLicoes(salvarLicoes(l))
  const acrescentar = () => {
    if (!nova.trim()) return
    gravar(adicionarLicoes(licoes, [{ titulo: 'Regra', texto: nova.trim() }]))
    setNova('')
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ pb: 0.5 }}>
        <Typography sx={{ fontSize: { xs: '1rem', xl: '1.1rem' }, fontWeight: 800 }}>Aprendizados da IA</Typography>
        <Typography sx={{ fontSize: { xs: '0.72rem', xl: '0.78rem' }, color: DS.t2, mt: 0.3 }}>
          Tudo aqui vai junto em cada contrato novo, e vale mais que o modelo. Entra quando você ensina um ajuste ao salvar um
          contrato, ou escrevendo uma regra abaixo. Não muda contratos já feitos.
        </Typography>
      </DialogTitle>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.2, pt: '12px !important' }}>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
          <TextField multiline minRows={2} fullWidth size="small" value={nova} onChange={e => setNova(e.target.value)}
            placeholder='Nova regra. Ex.: "Multa de rescisão sempre 30% do restante, nunca 50%." ou "Contrato de evento: incluir cláusula de cancelamento por chuva."' />
          <Button variant="contained" disabled={!nova.trim()} onClick={acrescentar} sx={{ height: 40, whiteSpace: 'nowrap', fontWeight: 700 }}>Adicionar</Button>
        </Box>

        {licoes.length === 0 ? (
          <Typography sx={{ color: DS.t3, fontSize: { xs: '0.8rem', xl: '0.88rem' }, py: 2, textAlign: 'center' }}>
            Nenhum aprendizado ainda. Gere um contrato com IA, ajuste o texto e salve — o painel pergunta se deve ensinar.
          </Typography>
        ) : [...licoes].reverse().map(l => (
          <Box key={l.id} sx={{ border: `1px solid ${DS.border}`, borderRadius: '10px', p: 1.4, bgcolor: DS.surface }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.6 }}>
              <Typography sx={{ flex: 1, fontWeight: 700, fontSize: { xs: '0.8rem', xl: '0.88rem' }, color: DS.t1 }}>{l.titulo}</Typography>
              <Typography sx={{ fontSize: '0.7rem', color: DS.t3 }}>{new Date(l.criadoEm).toLocaleDateString('pt-BR')}</Typography>
              {editando?.id === l.id ? (<>
                <Button size="small" onClick={() => setEditando(null)} sx={{ color: DS.t2 }}>Cancelar</Button>
                <Button size="small" variant="contained" disabled={!editando.texto.trim()}
                  onClick={() => { gravar(licoes.map(x => x.id === l.id ? { ...x, texto: editando.texto.trim() } : x)); setEditando(null) }}>Salvar</Button>
              </>) : (<>
                <Button size="small" onClick={() => setEditando({ id: l.id, texto: l.texto })} sx={{ color: DS.t2 }}>Editar</Button>
                <Button size="small" onClick={() => gravar(licoes.filter(x => x.id !== l.id))} sx={{ color: DS.red }}>Apagar</Button>
              </>)}
            </Box>
            {editando?.id === l.id ? (
              <TextField multiline minRows={3} maxRows={14} fullWidth value={editando.texto} onChange={e => setEditando({ id: l.id, texto: e.target.value })}
                slotProps={{ htmlInput: { style: { fontSize: '0.78rem', lineHeight: 1.55 } } }} />
            ) : (
              <Typography sx={{ whiteSpace: 'pre-wrap', fontSize: { xs: '0.76rem', xl: '0.84rem' }, color: DS.t2, lineHeight: 1.55, maxHeight: 180, overflowY: 'auto' }}>
                {l.texto}
              </Typography>
            )}
          </Box>
        ))}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} sx={{ color: DS.t2 }}>Fechar</Button>
      </DialogActions>
    </Dialog>
  )
}
