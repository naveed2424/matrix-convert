import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

interface CheatSheetRow {
  portal: string;
  maxKb: string;
  dimensions: string;
  format: string;
  notes: string;
}

const PORTAL_REQUIREMENTS: CheatSheetRow[] = [
  {
    portal: 'US Visa DS-160 & Green Card DV',
    maxKb: '240 KB max',
    dimensions: '600x600 to 1200x1200 px',
    format: 'JPG (sRGB)',
    notes: '1:1 square, white background, no glasses'
  },
  {
    portal: 'Indian Passport Seva / OCI / PAN',
    maxKb: '20 KB - 100 KB',
    dimensions: '200x200 / 35x45 mm',
    format: 'JPG',
    notes: 'Strict <=100 KB limit for signatures & photos'
  },
  {
    portal: 'UK Visas & Immigration (UKVI)',
    maxKb: '50 KB - 10 MB',
    dimensions: 'Min 600x750 px (4:5)',
    format: 'JPG / PNG',
    notes: 'Natural expression, uniform light grey/cream'
  },
  {
    portal: 'Schengen / EU Digital Visa Forms',
    maxKb: '100 KB - 500 KB',
    dimensions: '413x531 px (300 DPI)',
    format: 'JPG',
    notes: '35x45 mm portrait proportion'
  },
  {
    portal: 'LinkedIn / Indeed / Workday CVs',
    maxKb: '100 KB - 2 MB',
    dimensions: '400x400 px+ avatar',
    format: 'JPG / PNG / PDF',
    notes: 'Under 100 KB portraits load cleanly everywhere'
  },
  {
    portal: 'University Admissions & Exam Forms',
    maxKb: '50 KB - 200 KB',
    dimensions: '300x400 px / 150 DPI',
    format: 'JPG',
    notes: 'Use 100 KB compressor if auto-rejected'
  },
  {
    portal: 'WhatsApp / Gmail / Outlook Email',
    maxKb: '<= 100 KB web / 20 MB cap',
    dimensions: '1200 px max edge',
    format: 'JPG / WebP / PDF',
    notes: '100 KB keeps newsletters fast on mobile data'
  }
];

export async function generateImageSizeCheatSheetPdf(): Promise<Blob> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4
  const { width, height } = page.getSize();

  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  // Header band
  page.drawRectangle({
    x: 0,
    y: height - 96,
    width,
    height: 96,
    color: rgb(0.05, 0.09, 0.14)
  });

  page.drawText('fixpdf1 Image Size Requirements Cheat Sheet', {
    x: 36,
    y: height - 42,
    size: 18,
    font: fontBold,
    color: rgb(1, 1, 1)
  });

  page.drawText('Official File Weight & Dimension Targets for Passport, Visa, Job Portals & Email (https://fixpdf.org/)', {
    x: 36,
    y: height - 66,
    size: 9.5,
    font: fontRegular,
    color: rgb(0.58, 0.78, 0.96)
  });

  // Table header
  let cursorY = height - 134;
  page.drawText('1. Quick-Reference Portal Limits Table', {
    x: 36,
    y: cursorY,
    size: 13,
    font: fontBold,
    color: rgb(0.07, 0.11, 0.17)
  });

  cursorY -= 22;
  page.drawRectangle({
    x: 36,
    y: cursorY - 6,
    width: width - 72,
    height: 22,
    color: rgb(0.11, 0.25, 0.45)
  });

  page.drawText('Portal / Use Case', { x: 42, y: cursorY + 1, size: 9, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('Size Cap', { x: 215, y: cursorY + 1, size: 9, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('Dimensions', { x: 300, y: cursorY + 1, size: 9, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('Format & Notes', { x: 405, y: cursorY + 1, size: 9, font: fontBold, color: rgb(1, 1, 1) });

  cursorY -= 24;

  PORTAL_REQUIREMENTS.forEach((row, index) => {
    if (index % 2 === 0) {
      page.drawRectangle({
        x: 36,
        y: cursorY - 14,
        width: width - 72,
        height: 30,
        color: rgb(0.96, 0.97, 0.99)
      });
    }
    page.drawText(row.portal, { x: 42, y: cursorY + 2, size: 8.5, font: fontBold, color: rgb(0.1, 0.14, 0.2) });
    page.drawText(row.maxKb, { x: 215, y: cursorY + 2, size: 8.5, font: fontBold, color: rgb(0.05, 0.42, 0.28) });
    page.drawText(row.dimensions, { x: 300, y: cursorY + 2, size: 8, font: fontRegular, color: rgb(0.2, 0.24, 0.3) });
    page.drawText(`${row.format} - ${row.notes}`.slice(0, 44), {
      x: 405,
      y: cursorY + 2,
      size: 7.5,
      font: fontRegular,
      color: rgb(0.25, 0.28, 0.35)
    });
    cursorY -= 32;
  });

  // Practical Tips Section
  cursorY -= 14;
  page.drawText('2. How to Hit Any Portal Limit Without Losing Clarity', {
    x: 36,
    y: cursorY,
    size: 13,
    font: fontBold,
    color: rgb(0.07, 0.11, 0.17)
  });

  const tips = [
    '- Convert iPhone HEIC first: Most government & job portals reject .heic files immediately. Convert locally at https://fixpdf.org/heic-to-jpg.',
    '- Target 95 KB instead of 100.0 KB: Some server validators measure KiB vs KB (102,400 bytes vs 100,000 bytes). Staying ~95 KB guarantees pass.',
    '- Pick JPG over PNG for portraits: Lossless PNG carries multi-megabyte grain. Switching photos to JPG cuts weight by 70-85%.',
    '- Strip hidden EXIF headers safely: Clean camera location & software metadata locally at https://fixpdf.org/remove-image-metadata.',
    '- Compress to exact target KB: Run https://fixpdf.org/compress-image-to-100kb directly in browser RAM with zero server uploads.'
  ];

  cursorY -= 20;
  for (const tip of tips) {
    page.drawText(tip, {
      x: 40,
      y: cursorY,
      size: 9,
      font: fontRegular,
      color: rgb(0.18, 0.22, 0.28),
      maxWidth: width - 80,
      lineHeight: 13
    });
    cursorY -= 28;
  }

  // Footer
  page.drawLine({
    start: { x: 36, y: 58 },
    end: { x: width - 36, y: 58 },
    thickness: 0.75,
    color: rgb(0.82, 0.85, 0.9)
  });

  page.drawText('Free, private & browser-local utilities — https://fixpdf.org/ (fixpdf1) | Compiled by Naveed Afzal', {
    x: 36,
    y: 40,
    size: 8.5,
    font: fontRegular,
    color: rgb(0.4, 0.45, 0.52)
  });

  const bytes = await pdfDoc.save();
  const ab = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  return new Blob([ab], { type: 'application/pdf' });
}

export async function downloadImageSizeCheatSheetPdf(): Promise<void> {
  const blob = await generateImageSizeCheatSheetPdf();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'fixpdf1-image-size-requirements-cheat-sheet.pdf';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
