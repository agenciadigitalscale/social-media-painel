import { describe, expect, it } from 'vitest'



import {
  AGENCIA_VAZIA, PARTE_VAZIA, cronogramaDeParcelas, dataCurta, dataTermino, inteiroPorExtenso, lerDocumento,
  montarDocumento, pendenciasDoContrato, quantidadeComExtenso, reaisPorExtenso, substituirTokens, totaisDoContrato,
  valorComExtenso, valoresDosTokens, TOKENS_CONTRATO, type TermosContrato,
} from '../contrato'

const termos: TermosContrato = {
  mensalidade: 2500, prazoMeses: 6, inicio: '2027-01-15', diaVencimento: 10,
  socialMedia: true, videos: 8, posts: 4, captacoes: 2, trafego: true,
  landing: true, valorLanding: 1500, pagamentoLanding: 'à vista na assinatura',
  servicosExtras: '', detalhes: '', dataAssinatura: '2027-01-10',
}
const cliente = { ...PARTE_VAZIA, razaoSocial: 'Padaria Teste Ltda', cnpj: '00.000.000/0001-00', representante: 'Fulana', cpf: '000.000.000-00', endereco: 'Rua A, 1' }
const agencia = { ...AGENCIA_VAZIA, razaoSocial: 'Agência Teste Ltda', representante: 'Beltrano', endereco: 'Rua B, 2' }

describe('por extenso', () => {
  it('inteiros', () => {
    expect(inteiroPorExtenso(0)).toBe('zero')
    expect(inteiroPorExtenso(1)).toBe('um')
    expect(inteiroPorExtenso(16)).toBe('dezesseis')
    expect(inteiroPorExtenso(21)).toBe('vinte e um')
    expect(inteiroPorExtenso(100)).toBe('cem')
    expect(inteiroPorExtenso(101)).toBe('cento e um')
    expect(inteiroPorExtenso(1000)).toBe('mil')
    expect(inteiroPorExtenso(2500)).toBe('dois mil e quinhentos')
    expect(inteiroPorExtenso(2350)).toBe('dois mil trezentos e cinquenta')
    expect(inteiroPorExtenso(1_000_000)).toBe('um milhão')
    expect(inteiroPorExtenso(2_030_000)).toBe('dois milhões e trinta mil')
  })
  it('feminino', () => {
    expect(inteiroPorExtenso(1, 'f')).toBe('uma')
    expect(inteiroPorExtenso(2, 'f')).toBe('duas')
    expect(quantidadeComExtenso(2, 'f')).toBe('2 (duas)')
  })
  it('reais', () => {
    expect(reaisPorExtenso(1)).toBe('um real')
    expect(reaisPorExtenso(2500)).toBe('dois mil e quinhentos reais')
    expect(reaisPorExtenso(1_000_000)).toBe('um milhão de reais')
    expect(reaisPorExtenso(10.5)).toBe('dez reais e cinquenta centavos')
    expect(valorComExtenso(2500)).toMatch(/^R\$\s2\.500,00 \(dois mil e quinhentos reais\)$/)
  })
})

describe('datas e parcelas', () => {
  it('término é o dia anterior ao fim do prazo', () => {
    expect(dataCurta(dataTermino('2027-01-01', 12)!)).toBe('31/12/2027')
    expect(dataCurta(dataTermino('2027-01-15', 6)!)).toBe('14/07/2027')
  })
  it('primeira parcela vai para o mês seguinte se o dia já passou no início', () => {
    const p = cronogramaDeParcelas(termos)
    expect(p).toHaveLength(6)
    expect(dataCurta(p[0].vencimento)).toBe('10/02/2027')
    expect(dataCurta(p[5].vencimento)).toBe('10/07/2027')
  })
  it('dia 31 cai no último dia dos meses curtos', () => {
    const p = cronogramaDeParcelas({ mensalidade: 1, prazoMeses: 3, inicio: '2027-01-01', diaVencimento: 31 })
    expect(p.map(x => dataCurta(x.vencimento))).toEqual(['31/01/2027', '28/02/2027', '31/03/2027'])
  })
  it('totais somam a landing só quando contratada', () => {
    expect(totaisDoContrato(termos)).toEqual({ honorarios: 15000, landing: 1500, total: 16500 })
    expect(totaisDoContrato({ ...termos, landing: false }).total).toBe(15000)
  })
})

describe('tokens', () => {
  it('cobre todos os tokens da lista', () => {
    const v = valoresDosTokens(cliente, termos)
    for (const t of TOKENS_CONTRATO) expect(v[t]).toBeTruthy()
    expect(v.CRONOGRAMA.split('\n')).toHaveLength(6 + 2)
    expect(v.CRONOGRAMA).toContain('Landing page: R$')
  })
  it('troca os conhecidos e aponta os inventados', () => {
    const r = substituirTokens('Paga {{MENSALIDADE}} e {{ INVENTADO }}.', { MENSALIDADE: 'R$ 1,00' })
    expect(r.texto).toBe('Paga R$ 1,00 e {{ INVENTADO }}.')
    expect(r.desconhecidos).toEqual(['INVENTADO'])
  })
})

describe('documento', () => {
  it('monta qualificação, cláusulas e assinaturas, e lê de volta', () => {
    const doc = montarDocumento(agencia, cliente, termos, '## CLÁUSULA PRIMEIRA – DO OBJETO\n\n1.1. Texto.')
    const blocos = lerDocumento(doc)
    expect(blocos[0]).toEqual({ tipo: 'titulo', texto: 'CONTRATO DE PRESTAÇÃO DE SERVIÇOS DE MARKETING DIGITAL' })
    expect(blocos.filter(b => b.tipo === 'secao').map(b => b.texto)).toEqual(['CONTRATANTE', 'CONTRATADO', 'CLÁUSULA PRIMEIRA – DO OBJETO', 'CONTRATANTE', 'CONTRATADO'])
    expect(doc).toContain('Atibaia/SP, 10 de janeiro de 2027.')
    expect(doc).toContain('CNPJ: 00.000.000/0001-00')
  })
  it('reconhece título e cláusulas em texto colado sem marcação', () => {
    const colado = 'CONTRATO DE PRESTAÇÃO DE SERVIÇOS\nCONTRATANTE:\nFulano.\nCLÁUSULA PRIMEIRA – DO OBJETO\n1.1. A cláusula segunda trata do preço.'
    expect(lerDocumento(colado).map(b => b.tipo)).toEqual(['titulo', 'secao', 'paragrafo', 'secao', 'paragrafo'])
  })
  it('pendências', () => {
    expect(pendenciasDoContrato(agencia, cliente, termos)).toEqual([])
    expect(pendenciasDoContrato(AGENCIA_VAZIA, PARTE_VAZIA, { ...termos, mensalidade: 0 })).toContain('dados da agência')
  })
})
