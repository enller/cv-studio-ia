function extractSanitizedSheetHtml(sheetEl: HTMLElement): string {
  const clone = sheetEl.cloneNode(true) as HTMLElement;
  clone.removeAttribute('contenteditable');
  clone.removeAttribute('spellcheck');

  clone.querySelectorAll('script, style, iframe, object, embed').forEach((el) => el.remove());

  clone.querySelectorAll('*').forEach((node) => {
    node.removeAttribute('contenteditable');
    for (const attr of Array.from(node.attributes)) {
      if (attr.name.toLowerCase().startsWith('on')) {
        node.removeAttribute(attr.name);
      }
    }
  });

  return clone.innerHTML;
}

function escapeHtmlText(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function sanitizeFilename(name: string): string {
  const cleaned = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return cleaned || 'Curriculum';
}

function buildStandaloneCvDocument(
  innerHtml: string,
  title: string,
  forWord = false
): string {
  const htmlAttrs = forWord
    ? 'xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40" lang="es"'
    : 'lang="es"';

  return `<!doctype html>
<html ${htmlAttrs}>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtmlText(title)}</title>
    <style>
      @page {
        size: A4;
        margin: 15mm 18mm;
      }

      * {
        box-sizing: border-box;
      }

      html,
      body {
        margin: 0;
        padding: 0;
        background: #ffffff;
        color: #0f172a;
        font-family: "DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        font-size: 10.5pt;
        line-height: 1.5;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }

      .cv-page {
        max-width: 210mm;
        margin: 0 auto;
        padding: ${forWord ? '0' : '24px 28px'};
        background: #ffffff;
      }

      header {
        padding-bottom: 14px;
        border-bottom: 1px solid #cbd5e1;
        margin-bottom: 18px;
      }

      h1 {
        margin: 0;
        font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        font-size: 20pt;
        font-weight: 700;
        line-height: 1.2;
        color: #020617;
        letter-spacing: -0.02em;
      }

      header p {
        margin: 4px 0 0 0;
      }

      header p:first-of-type {
        font-size: 11.5pt;
        font-weight: 600;
        color: #4f46e5;
      }

      header p:last-of-type {
        margin-top: 8px;
        font-size: 9.5pt;
        color: #475569;
      }

      section {
        margin-top: 16px;
      }

      h2 {
        margin: 0 0 8px 0;
        padding-bottom: 4px;
        border-bottom: 1px solid #e2e8f0;
        font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        font-size: 11pt;
        font-weight: 700;
        color: #0f172a;
      }

      h3 {
        margin: 0;
        font-size: 10.5pt;
        font-weight: 700;
        color: #0f172a;
      }

      p {
        margin: 0 0 6px 0;
        color: #334155;
      }

      .print-break-avoid {
        margin-bottom: 14px;
        break-inside: avoid;
        page-break-inside: avoid;
      }

      .print-break-avoid > div:first-child {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        gap: 12px;
      }

      .print-break-avoid > div:first-child > span {
        font-size: 9pt;
        color: #64748b;
        white-space: nowrap;
      }

      ul {
        margin: 6px 0 0 0;
        padding-left: 18px;
      }

      li {
        margin-bottom: 4px;
        color: #334155;
      }

      strong, .font-semibold {
        font-weight: 600;
        color: #0f172a;
      }

      @media print {
        .cv-page {
          max-width: 100%;
          padding: 0;
          margin: 0;
        }
      }
    </style>
  </head>
  <body>
    <main class="cv-page">
      ${innerHtml}
    </main>
  </body>
</html>`;
}

export function openPrintWindow(sheetEl: HTMLElement, candidateName: string): boolean {
  const popup = window.open('', '_blank', 'width=900,height=1050');
  if (!popup) {
    return false;
  }

  const sanitizedHtml = extractSanitizedSheetHtml(sheetEl);
  const title = `CV — ${candidateName || 'Currículum'}`;
  const documentHtml = buildStandaloneCvDocument(sanitizedHtml, title, false);

  popup.document.open();
  popup.document.write(documentHtml);
  popup.document.close();

  let printed = false;
  const triggerPrint = () => {
    if (printed) return;
    printed = true;
    try {
      popup.focus();
      popup.print();
    } catch {
      // Ignore browser focus/print interruptions
    }
  };

  popup.onload = triggerPrint;
  window.setTimeout(triggerPrint, 250);

  return true;
}

export function downloadCvAsWordDoc(sheetEl: HTMLElement, candidateName: string): void {
  const sanitizedHtml = extractSanitizedSheetHtml(sheetEl);
  const title = `CV — ${candidateName || 'Currículum'}`;
  const wordHtml = buildStandaloneCvDocument(sanitizedHtml, title, true);

  const blob = new Blob(['\ufeff', wordHtml], {
    type: 'application/msword;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `CV_${sanitizeFilename(candidateName)}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
