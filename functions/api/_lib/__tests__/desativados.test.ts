import { describe, expect, it } from 'vitest'
import { chaveCliente, desativadosDoValor } from '../desativados'

describe('desativados no servidor', () => {
  it('só conta quem está desativado agora, com qualquer grafia', () => {
    const s = desativadosDoValor(JSON.stringify({
      "Frango d'Água": { desativado: true, em: 1 },
      Genitex: { desativado: false, em: 2 },
    }))
    expect(s.has(chaveCliente('frango d’água'))).toBe(true)
    expect(s.has(chaveCliente('Genitex'))).toBe(false)
  })
  it('valor quebrado não para a varredura', () => {
    expect(desativadosDoValor('{oops').size).toBe(0)
    expect(desativadosDoValor(null).size).toBe(0)
  })
})
