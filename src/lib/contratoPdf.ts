/**
 * PDF do contrato, montado no navegador a partir da marcação de `lerDocumento`.
 * O jsPDF é carregado só no clique — ninguém mais no painel paga esse peso.
 * Helvetica padrão cobre os acentos do português (WinAnsi): á, ç, ã, º, ª, –.
 */
import { lerDocumento } from './contrato'

const A4 = { w: 210, h: 297 }
const MARGEM = 20
const TOPO = 38
const BASE = A4.h - 22
const LARANJA: [number, number, number] = [255, 122, 0]
/** Recorte da arte em /logotipo.png (1920×1080, fundo transparente). */
const RECORTE = { x: 471, y: 325, w: 957, h: 380 }

/**
 * O "Digital" do logotipo é BRANCO (feito para fundo escuro) e sumiria no papel.
 * Recorta a arte e pinta o branco de grafite; laranja e amarelo ficam como estão.
 */
async function logoParaPapel(): Promise<string | null> {
  try {
    const img = new Image()
    img.src = '/logotipo.png'
    await img.decode()
    const c = document.createElement('canvas')
    c.width = RECORTE.w; c.height = RECORTE.h
    const ctx = c.getContext('2d')
    if (!ctx) return null
    ctx.drawImage(img, RECORTE.x, RECORTE.y, RECORTE.w, RECORTE.h, 0, 0, RECORTE.w, RECORTE.h)
    const px = ctx.getImageData(0, 0, c.width, c.height)
    const d = px.data
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] > 0 && d[i] > 200 && d[i + 1] > 200 && d[i + 2] > 200) { d[i] = 34; d[i + 1] = 34; d[i + 2] = 34 }
    }
    ctx.putImageData(px, 0, 0)
    return c.toDataURL('image/png')
  } catch {
    return null
  }
}
const LARGURA = A4.w - MARGEM * 2

export async function baixarContratoPdf(texto: string, nomeArquivo: string): Promise<void> {
  const { jsPDF } = await import('jspdf')
  const logo = await logoParaPapel()
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  doc.setLineHeightFactor(1.45)
  let y = TOPO

  const alturaLinha = (pt: number) => pt * 1.45 * 0.3528
  const novaPagina = () => { doc.addPage(); y = TOPO }

  for (const b of lerDocumento(texto)) {
    if (b.tipo === 'titulo') {
      doc.setFont('helvetica', 'bold'); doc.setFontSize(14)
      const linhas = doc.splitTextToSize(b.texto, LARGURA - 10) as string[]
      for (const l of linhas) { doc.text(l, A4.w / 2, y, { align: 'center' }); y += alturaLinha(14) }
      y += 4
      continue
    }
    if (b.tipo === 'secao' || b.tipo === 'subsecao') {
      const pt = b.tipo === 'secao' ? 11 : 10.5
      doc.setFont('helvetica', 'bold'); doc.setFontSize(pt)
      const linhas = doc.splitTextToSize(b.texto, LARGURA) as string[]
      // Título nunca fica sozinho no pé da página: exige espaço para ele + duas linhas.
      if (y + 3 + alturaLinha(pt) * linhas.length + alturaLinha(10) * 2 > BASE) novaPagina()
      else y += 3
      for (const l of linhas) { doc.text(l, MARGEM, y); y += alturaLinha(pt) }
      y += 1
      continue
    }
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10)
    const recuo = /^[a-z]\)\s/.test(b.texto) ? 5 : 0
    const largura = LARGURA - recuo
    const linhas = doc.splitTextToSize(b.texto, largura) as string[]
    let i = 0
    while (i < linhas.length) {
      if (y + alturaLinha(10) > BASE) novaPagina()
      const cabem = Math.max(1, Math.floor((BASE - y) / alturaLinha(10)) + 1)
      const pedaco = linhas.slice(i, i + cabem)
      const ultimo = i + pedaco.length >= linhas.length
      doc.text(pedaco.join(' '), MARGEM + recuo, y, { align: 'justify', maxWidth: largura })
      y += alturaLinha(10) * pedaco.length
      i += pedaco.length
      if (!ultimo) novaPagina()
    }
    y += 2
  }

  const total = doc.getNumberOfPages()
  const alturaLogo = 13
  const larguraLogo = alturaLogo * (RECORTE.w / RECORTE.h)
  for (let p = 1; p <= total; p++) {
    doc.setPage(p)
    if (logo) doc.addImage(logo, 'PNG', MARGEM, 10, larguraLogo, alturaLogo)
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(120)
    doc.text('Agência Digital Scale', A4.w - MARGEM, 16, { align: 'right' })
    doc.text('Contrato de prestação de serviços', A4.w - MARGEM, 20, { align: 'right' })
    doc.setDrawColor(...LARANJA); doc.setLineWidth(0.6)
    doc.line(MARGEM, 27, A4.w - MARGEM, 27)
    doc.setDrawColor(210); doc.setLineWidth(0.2)
    doc.line(MARGEM, A4.h - 15, A4.w - MARGEM, A4.h - 15)
    doc.text(`Página ${p} de ${total}`, A4.w / 2, A4.h - 10, { align: 'center' })
  }
  doc.setTextColor(0)
  doc.save(nomeArquivo)
}

export function nomeDoArquivo(cliente: string): string {
  const base = cliente.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '')
  return `Contrato_${base || 'cliente'}.pdf`
}
