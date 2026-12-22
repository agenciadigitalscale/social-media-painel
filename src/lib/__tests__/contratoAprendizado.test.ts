import { describe, expect, it } from 'vitest'
import { adicionarLicoes, clausulasAlteradas, clausulasDoDocumento, semDadosDoCliente, textoDaLicao } from '../contratoAprendizado'
import { PARTE_VAZIA } from '../contrato'

const original = [
  '# CONTRATO DE PRESTAÇÃO DE SERVIÇOS DE MARKETING DIGITAL',
  '## CONTRATANTE', 'Razão Social: Padaria Pão Bom LTDA',
  '## CLÁUSULA PRIMEIRA – DO OBJETO', '1.1. Texto um.',
  '## CLÁUSULA SEGUNDA – DO PREÇO', '2.1. Mensalidade de R$ 2.500,00 (dois mil e quinhentos reais).',
  '## CLÁUSULA TERCEIRA – DO TRÁFEGO', '3.1. Tráfego.',
].join('\n\n')

describe('aprendizado do contrato', () => {
  it('lê só as cláusulas', () => {
    expect(clausulasDoDocumento(original).map(c => c.titulo)).toEqual([
      'CLÁUSULA PRIMEIRA – DO OBJETO', 'CLÁUSULA SEGUNDA – DO PREÇO', 'CLÁUSULA TERCEIRA – DO TRÁFEGO',
    ])
  })

  it('acha editadas, novas e apagadas; ignora espaço e o resto do documento', () => {
    const atual = original
      .replace('Razão Social: Padaria Pão Bom LTDA', 'Razão Social: Outra')
      .replace('1.1. Texto um.', '1.1.   Texto   um.')
      .replace('2.1. Mensalidade', '2.1. A mensalidade')
      .replace('## CLÁUSULA TERCEIRA – DO TRÁFEGO\n\n3.1. Tráfego.', 'CLÁUSULA QUARTA – DO EVENTO\n\n4.1. Evento.')
    const alt = clausulasAlteradas(original, atual)
    expect(alt.map(a => [a.titulo, !!a.antes, !!a.depois])).toEqual([
      ['CLÁUSULA SEGUNDA – DO PREÇO', true, true],
      ['CLÁUSULA QUARTA – DO EVENTO', false, true],
      ['CLÁUSULA TERCEIRA – DO TRÁFEGO', true, false],
    ])
    expect(textoDaLicao(alt[2])).toContain('Não incluir')
  })

  it('tira os dados do cliente', () => {
    const contratante = { ...PARTE_VAZIA, razaoSocial: 'Padaria Pão Bom LTDA', cnpj: '12.345.678/0001-90', representante: 'João da Silva', endereco: 'Rua das Flores, 10' }
    const agencia = { ...PARTE_VAZIA, razaoSocial: 'Agência', cpf: '111.222.333-44' }
    const t = semDadosDoCliente(
      'A Padaria Pão Bom LTDA (CNPJ 12.345.678/0001-90), por João da Silva, na Rua das Flores, 10, paga R$ 2.500,00 (dois mil e quinhentos reais). '
      + 'Agência: CPF 111.222.333-44. Outro CPF 999.888.777-66, e-mail x@y.com.br, fone (11) 98765-4321. 4 (quatro) vídeos e 4 (quatro) posts.',
      { MENSALIDADE: 'R$ 2.500,00 (dois mil e quinhentos reais)', QTD_VIDEOS: '4 (quatro)', QTD_POSTS: '4 (quatro)' },
      { contratante, agencia },
    )
    expect(t).toContain('{{CONTRATANTE}}')
    expect(t).toContain('{{MENSALIDADE}}')
    expect(t).toContain('[CNPJ da CONTRATANTE]')
    expect(t).toContain('[representante da CONTRATANTE]')
    expect(t).toContain('[endereço da CONTRATANTE]')
    expect(t).toContain('[CPF do representante da agência]')
    expect(t).not.toMatch(/\d{3}\.\d{3}\.\d{3}-\d{2}/)
    expect(t).not.toContain('x@y.com.br')
    expect(t).not.toContain('98765')
    // Mesmo valor em dois tokens: não chuta qual é.
    expect(t).toContain('4 (quatro) vídeos e 4 (quatro) posts')
  })

  it('ajuste novo da mesma cláusula substitui o antigo; regra livre acumula', () => {
    let l = adicionarLicoes([], [{ titulo: 'CLÁUSULA SEGUNDA – DO PREÇO', texto: 'v1' }, { titulo: 'Regra', texto: 'r1' }], 1)
    l = adicionarLicoes(l, [{ titulo: 'Cláusula segunda - do preço', texto: 'v2' }, { titulo: 'Regra', texto: 'r2' }], 2)
    expect(l.map(x => x.texto)).toEqual(['r1', 'v2', 'r2'])
  })
})
