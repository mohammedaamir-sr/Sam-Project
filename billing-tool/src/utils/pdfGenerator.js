import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { calcTotals, formatMoney } from '../context/BillingContext'

export async function generateInvoicePDF(invoice, settings = {}) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4', orientation: 'portrait' })
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()
  const totals = calcTotals(invoice)
  const cur = invoice.currency || '₹'

  // ── Helpers ──────────────────────────────────────────────────────────────
  const rgb = (hex) => {
    const r = parseInt(hex.slice(1, 3), 16)
    const g = parseInt(hex.slice(3, 5), 16)
    const b = parseInt(hex.slice(5, 7), 16)
    return [r, g, b]
  }
  const setFill = (hex) => doc.setFillColor(...rgb(hex))
  const setTxt  = (hex) => doc.setTextColor(...rgb(hex))
  const setDraw = (hex) => doc.setDrawColor(...rgb(hex))

  // ── Background ───────────────────────────────────────────────────────────
  setFill('#0a0a0f')
  doc.rect(0, 0, W, H, 'F')

  // ── Header band ──────────────────────────────────────────────────────────
  setFill('#17171f')
  doc.rect(0, 0, W, 110, 'F')

  // Volt accent line
  setFill('#a3f520')
  doc.rect(0, 108, W, 3, 'F')

  // Company name (left)
  const companyName = settings.companyName || invoice.from.name || 'Your Company'
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  setTxt('#a3f520')
  doc.text(companyName, 40, 44)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  setTxt('#64748b')
  const fromLines = [
    invoice.from.email,
    invoice.from.phone,
    invoice.from.address,
    invoice.from.gst ? `GSTIN: ${invoice.from.gst}` : null,
  ].filter(Boolean)
  fromLines.forEach((line, i) => doc.text(line, 40, 60 + i * 13))

  // INVOICE label + number (right)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(26)
  setTxt('#ffffff')
  doc.text('INVOICE', W - 40, 42, { align: 'right' })

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  setTxt('#a3f520')
  doc.text(`#${invoice.invoiceNo}`, W - 40, 58, { align: 'right' })

  // Status badge
  const statusColors = { paid: '#84d900', draft: '#64748b', sent: '#4d79ff', overdue: '#ff4d6d', cancelled: '#ff4d6d' }
  const sColor = statusColors[invoice.status] || '#64748b'
  const statusLabel = (invoice.status || 'draft').toUpperCase()
  doc.setFontSize(7.5)
  doc.setFont('helvetica', 'bold')
  const sw = doc.getTextWidth(statusLabel) + 16
  setFill(sColor + '22')
  doc.roundedRect(W - 40 - sw, 64, sw, 16, 3, 3, 'F')
  doc.setTextColor(...rgb(sColor))
  doc.text(statusLabel, W - 40 - sw / 2, 75, { align: 'center' })

  // ── Dates strip ──────────────────────────────────────────────────────────
  let y = 130
  const dateItems = [
    ['Issue Date', invoice.issueDate || '—'],
    ['Due Date',   invoice.dueDate   || '—'],
    ['Currency',   cur],
  ]
  dateItems.forEach(([label, val], i) => {
    const x = 40 + i * 170
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    setTxt('#64748b')
    doc.text(label, x, y)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    setTxt('#e8e8f0')
    doc.text(val, x, y + 14)
  })

  // ── Bill From / To ───────────────────────────────────────────────────────
  y = 180
  ;[['BILL FROM', invoice.from], ['BILL TO', invoice.to]].forEach(([title, party], col) => {
    const x = col === 0 ? 40 : W / 2 + 10
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(7.5)
    setTxt('#a3f520')
    doc.text(title, x, y)

    // Divider
    setDraw('#a3f520')
    doc.setLineWidth(0.5)
    doc.line(x, y + 4, x + 200, y + 4)

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    setTxt('#ffffff')
    doc.text(party.name || '—', x, y + 18)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8.5)
    setTxt('#94a3b8')
    const lines = [party.email, party.phone, party.address, party.gst ? `GSTIN: ${party.gst}` : null].filter(Boolean)
    lines.forEach((l, i) => doc.text(l, x, y + 30 + i * 13))
  })

  // ── Line Items Table ──────────────────────────────────────────────────────
  y = 310

  const tableRows = invoice.items.map(item => [
    item.description || '—',
    item.category || '—',
    `${item.qty} ${item.unit || ''}`.trim(),
    formatMoney(item.rate, cur),
    formatMoney(item.qty * item.rate, cur),
  ])

  autoTable(doc, {
    startY: y,
    head: [['Description', 'Category', 'Qty', 'Rate', 'Amount']],
    body: tableRows,
    margin: { left: 40, right: 40 },
    styles: {
      font: 'helvetica',
      fontSize: 8.5,
      cellPadding: { top: 9, bottom: 9, left: 10, right: 10 },
      textColor: [232, 232, 240],
      lineColor: [30, 30, 42],
      lineWidth: 0.5,
    },
    headStyles: {
      fillColor: [23, 23, 31],
      textColor: [163, 245, 32],
      fontStyle: 'bold',
      fontSize: 7.5,
    },
    alternateRowStyles: {
      fillColor: [18, 18, 26],
    },
    bodyStyles: {
      fillColor: [10, 10, 15],
    },
    columnStyles: {
      0: { cellWidth: 170 },
      1: { cellWidth: 80 },
      2: { cellWidth: 60, halign: 'right' },
      3: { cellWidth: 80, halign: 'right' },
      4: { cellWidth: 80, halign: 'right', fontStyle: 'bold', textColor: [232, 232, 240] },
    },
  })

  // ── Totals block ─────────────────────────────────────────────────────────
  const afterTable = doc.lastAutoTable.finalY + 20
  const totX = W - 40 - 220

  const totRows = [
    ['Subtotal',               formatMoney(totals.subtotal, cur), false],
    invoice.discount > 0
      ? [`Discount (${invoice.discountType === 'percent' ? invoice.discount + '%' : 'flat'})`,
         `- ${formatMoney(totals.discountAmt, cur)}`, false]
      : null,
    [`Tax (${invoice.taxRate}%)`, formatMoney(totals.taxAmt, cur), false],
    totals.shipping > 0
      ? ['Shipping', formatMoney(totals.shipping, cur), false]
      : null,
  ].filter(Boolean)

  let ty = afterTable
  totRows.forEach(([label, val]) => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8.5)
    setTxt('#94a3b8')
    doc.text(label, totX, ty)
    setTxt('#e8e8f0')
    doc.text(val, W - 40, ty, { align: 'right' })
    setDraw('#1e1e2a')
    doc.setLineWidth(0.3)
    doc.line(totX, ty + 6, W - 40, ty + 6)
    ty += 22
  })

  // Total row
  ty += 4
  setFill('#a3f520')
  doc.roundedRect(totX - 10, ty - 14, W - 40 - totX + 50, 30, 4, 4, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  setTxt('#0a0a0f')
  doc.text('TOTAL DUE', totX, ty + 5)
  doc.text(formatMoney(totals.total, cur), W - 44, ty + 5, { align: 'right' })

  // ── Notes & Terms ─────────────────────────────────────────────────────────
  let footY = Math.max(afterTable + 130, ty + 50)

  if (invoice.notes || invoice.terms) {
    setFill('#17171f')
    doc.roundedRect(40, footY, W - 80, invoice.notes && invoice.terms ? 90 : 50, 6, 6, 'F')

    let noteY = footY + 16
    if (invoice.notes) {
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(7.5)
      setTxt('#a3f520')
      doc.text('NOTES', 52, noteY)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8.5)
      setTxt('#94a3b8')
      const noteLines = doc.splitTextToSize(invoice.notes, W - 100)
      doc.text(noteLines, 52, noteY + 12)
      noteY += 12 + noteLines.length * 11 + 8
    }
    if (invoice.terms) {
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(7.5)
      setTxt('#64748b')
      doc.text('TERMS & CONDITIONS', 52, noteY)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      setTxt('#475569')
      doc.text(doc.splitTextToSize(invoice.terms, W - 100), 52, noteY + 12)
    }
  }

  // ── Footer ────────────────────────────────────────────────────────────────
  setFill('#a3f520')
  doc.rect(0, H - 28, W, 28, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8)
  setTxt('#0a0a0f')
  doc.text('Thank you for your business!', W / 2, H - 11, { align: 'center' })
  doc.text(`Generated by BillForge  •  ${invoice.invoiceNo}`, 40, H - 11)

  doc.save(`${invoice.invoiceNo}.pdf`)
}
