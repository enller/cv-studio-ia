import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Printer, RotateCcw, Share2 } from 'lucide-react';
import { CvFormPanel } from './components/CvFormPanel';
import { CvSheet } from './components/CvSheet';
import { GenerationModal } from './components/GenerationModal';
import { HtmlComment } from './components/HtmlComment';
import {
  DEFAULT_CV,
  SAMPLE_CURRENT_CV,
  SAMPLE_JOB_OFFER,
  SAMPLE_SCRATCH_NOTES,
} from './data/samples';
import { CvData, GenerationMode } from './types/cv';
import { downloadCvAsWordDoc, openPrintWindow } from './utils/cvExport';

function serializeCvToPlainText(cv: CvData): string {
  const lines: string[] = [];
  lines.push(cv.fullName);
  if (cv.headline) lines.push(cv.headline);
  if (cv.contactItems.length > 0) lines.push(cv.contactItems.join(' · '));
  lines.push('');

  if (cv.summary) {
    lines.push('PERFIL PROFESIONAL');
    lines.push(cv.summary);
    lines.push('');
  }

  if (cv.experience.length > 0) {
    lines.push('EXPERIENCIA PROFESIONAL');
    for (const exp of cv.experience) {
      lines.push(
        `${exp.role} — ${exp.company}${exp.location ? ` (${exp.location})` : ''} | ${exp.period}`
      );
      for (const item of exp.achievements) {
        lines.push(`• ${item}`);
      }
      lines.push('');
    }
  }

  if (cv.education.length > 0) {
    lines.push('EDUCACIÓN');
    for (const edu of cv.education) {
      lines.push(`${edu.degree} — ${edu.institution} | ${edu.period}`);
      if (edu.details) lines.push(edu.details);
    }
    lines.push('');
  }

  if (cv.skills.length > 0) {
    lines.push('HABILIDADES');
    for (const group of cv.skills) {
      lines.push(`${group.category}: ${group.items.join(', ')}`);
    }
  }

  return lines.join('\n').trim();
}

export default function App() {
  const [mode, setMode] = useState<GenerationMode>('scratch');
  const [rawNotes, setRawNotes] = useState('');
  const [currentCv, setCurrentCv] = useState('');
  const [jobOffer, setJobOffer] = useState('');

  const [cvData, setCvData] = useState<CvData>(DEFAULT_CV);
  const [generationKey, setGenerationKey] = useState(1);
  const [hasInlineEdits, setHasInlineEdits] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(5);
  const [pendingCv, setPendingCv] = useState<CvData | null>(null);
  const [interviewTip, setInterviewTip] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const [copiedState, setCopiedState] = useState<'idle' | 'copied'>('idle');
  const [shareState, setShareState] = useState<'idle' | 'shared' | 'copied'>('idle');
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const sheetRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isModalOpen || secondsLeft <= 0) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isModalOpen, secondsLeft]);

  const getActiveSheetText = (): string => {
    const domText = sheetRef.current?.innerText?.trim();
    return domText && domText.length > 0 ? domText : serializeCvToPlainText(cvData);
  };

  const handleModeChange = (nextMode: GenerationMode) => {
    setMode(nextMode);
    setError(null);
  };

  const handleFillExample = () => {
    setError(null);
    if (mode === 'scratch') {
      setRawNotes(SAMPLE_SCRATCH_NOTES);
    } else {
      setCurrentCv(SAMPLE_CURRENT_CV);
      setJobOffer(SAMPLE_JOB_OFFER);
    }
  };

  const handleClearFields = () => {
    setError(null);
    if (mode === 'scratch') {
      setRawNotes('');
    } else {
      setCurrentCv('');
      setJobOffer('');
    }
  };

  const handleResetSheet = () => {
    setCvData(DEFAULT_CV);
    setGenerationKey((prev) => prev + 1);
    setHasInlineEdits(false);
  };

  const handleRestoreGenerated = () => {
    setGenerationKey((prev) => prev + 1);
    setHasInlineEdits(false);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'scratch' && rawNotes.trim().length < 15) {
      setError('Escribe al menos tus datos básicos, experiencia o estudios para generar el CV.');
      return;
    }
    if (mode === 'tailor') {
      if (currentCv.trim().length < 15) {
        setError('Pega tu currículum actual para poder adaptarlo.');
        return;
      }
      if (jobOffer.trim().length < 15) {
        setError('Pega la descripción de la oferta de empleo objetivo.');
        return;
      }
    }

    setPendingCv(null);
    setInterviewTip(null);
    setModalError(null);
    setSecondsLeft(5);
    setIsModalOpen(true);
    setIsLoading(true);

    try {
      const payload = JSON.stringify({
        mode,
        rawNotes: mode === 'scratch' ? rawNotes : undefined,
        currentCv: mode === 'tailor' ? currentCv : undefined,
        jobOffer: mode === 'tailor' ? jobOffer : undefined,
      });

      let response: globalThis.Response;
      try {
        response = await fetch('/api/cv/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
        });
      } catch {
        // Reintento breve por si el servidor estaba reiniciando o hubo un corte momentáneo
        await new Promise((resolve) => setTimeout(resolve, 900));
        response = await fetch('/api/cv/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
        });
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'No se pudo generar el currículum.');
      }

      if (!data?.cv) {
        throw new Error('La respuesta no contiene un currículum válido.');
      }

      setPendingCv(data.cv);
      setInterviewTip(
        typeof data.interviewTip === 'string' && data.interviewTip.trim().length > 0
          ? data.interviewTip.trim()
          : 'Prepara dos ejemplos concretos con métricas medibles de tus proyectos recientes para destacar en la entrevista.'
      );
    } catch (err: unknown) {
      const rawMessage = err instanceof Error ? err.message : '';
      const message =
        rawMessage === 'Failed to fetch' || rawMessage.toLowerCase().includes('networkerror')
          ? 'No se pudo conectar con el servidor de la aplicación. Recarga la página e inténtalo de nuevo.'
          : rawMessage || 'Ocurrió un error inesperado al conectar con el servidor.';
      setModalError(message);
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRevealCv = () => {
    if (pendingCv) {
      setCvData(pendingCv);
      setGenerationKey((prev) => prev + 1);
      setHasInlineEdits(false);
    }
    setPendingCv(null);
    setIsModalOpen(false);
  };

  const handleCloseModalError = () => {
    setIsModalOpen(false);
    setModalError(null);
  };

  const getCandidateName = (): string => {
    const headingText = sheetRef.current?.querySelector('h1')?.innerText?.trim();
    return headingText || cvData.fullName;
  };

  const handlePrint = () => {
    setExportNotice(null);
    if (!sheetRef.current) {
      window.print();
      return;
    }

    const opened = openPrintWindow(sheetRef.current, getCandidateName());
    if (!opened) {
      setExportNotice(
        'Tu navegador bloqueó la ventana emergente de impresión. Usa "Descargar HTML / Word" o habilita las ventanas emergentes.'
      );
    }
  };

  const handleDownloadWord = () => {
    setExportNotice(null);
    if (!sheetRef.current) return;
    downloadCvAsWordDoc(sheetRef.current, getCandidateName());
  };

  const handleCopyText = async () => {
    const text = getActiveSheetText();
    try {
      await navigator.clipboard.writeText(text);
      setCopiedState('copied');
      window.setTimeout(() => setCopiedState('idle'), 2200);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedState('copied');
      window.setTimeout(() => setCopiedState('idle'), 2200);
    }
  };

  const handleShare = async () => {
    const text = getActiveSheetText();
    const firstLine = text.split('\n')[0]?.trim() || 'Currículum';
    const title = `CV — ${firstLine}`;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title,
          text,
        });
        setShareState('shared');
        window.setTimeout(() => setShareState('idle'), 2200);
        return;
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
      }
    }

    try {
      await navigator.clipboard.writeText(text);
      setShareState('copied');
      window.setTimeout(() => setShareState('idle'), 2400);
    } catch {
      setShareState('idle');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 overflow-x-clip">
      {/* Barra superior SaaS */}
      <header className="no-print bg-white border-b border-slate-200">
        <div className="max-w-[1400px] mx-auto px-3.5 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleResetSheet();
            }}
            className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect width="24" height="24" rx="6" fill="#4f46e5" />
              <path
                d="M7.5 8.5H16.5M7.5 12H14M7.5 15.5H12"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <span>CV Studio IA</span>
          </a>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleResetSheet}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Restablecer plantilla</span>
            </button>
          </div>
        </div>
      </header>

      {/* Workspace de dos columnas (apilado en móvil, 2 columnas en escritorio) */}
      <main className="max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 lg:gap-8 items-start">
          {/* Columna izquierda: Formularios + Banner inferior Monetag */}
          <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-4 no-print min-w-0">
            <CvFormPanel
              mode={mode}
              onModeChange={handleModeChange}
              rawNotes={rawNotes}
              onRawNotesChange={setRawNotes}
              currentCv={currentCv}
              onCurrentCvChange={setCurrentCv}
              jobOffer={jobOffer}
              onJobOfferChange={setJobOffer}
              onFillExample={handleFillExample}
              onClearFields={handleClearFields}
              onGenerate={handleGenerate}
              isLoading={isLoading}
              error={error}
            />

            {/* <!-- BANNER INFERIOR MONETAG --> */}
            <div
              id="monetag-bottom-banner"
              className="w-full min-h-[90px] rounded-xl border border-dashed border-slate-300 bg-white px-4 py-3 flex items-center justify-center text-center"
            >
              <HtmlComment text="BANNER INFERIOR MONETAG" />
              <span className="text-xs font-medium text-slate-400">
                Banner horizontal inferior reservado para Monetag
              </span>
            </div>
          </div>

          {/* Columna derecha: Barra de acciones + Hoja editable */}
          <div className="lg:col-span-7 print-container min-w-0">
            {/* Barra de acciones encima de la hoja */}
            <div className="no-print mb-3.5 flex flex-col md:flex-row md:flex-wrap md:items-center md:justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <p className="text-xs text-slate-500">
                  Haz clic en cualquier palabra de la hoja para editarla directamente.
                </p>
                {hasInlineEdits && (
                  <button
                    type="button"
                    onClick={handleRestoreGenerated}
                    className="text-xs font-medium text-[#4f46e5] hover:text-[#4338ca] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Deshacer cambios
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 md:flex md:flex-wrap items-center gap-2.5 md:gap-2 w-full md:w-auto shrink-0">
                <button
                  type="button"
                  onClick={handleCopyText}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 min-h-[44px] md:min-h-0 py-2.5 md:py-2 text-xs font-medium text-slate-700 shadow-2xs transition-colors min-w-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4f46e5]"
                >
                  {copiedState === 'copied' ? (
                    <>
                      <Check className="w-3.5 h-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
                      <span className="truncate text-emerald-700">Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                      <span className="truncate">Copiar texto</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 min-h-[44px] md:min-h-0 py-2.5 md:py-2 text-xs font-medium text-slate-700 shadow-2xs transition-colors min-w-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4f46e5]"
                >
                  {shareState !== 'idle' ? (
                    <>
                      <Check className="w-3.5 h-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
                      <span className="truncate text-emerald-700">
                        {shareState === 'shared' ? 'Compartido' : 'Copiado'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3.5 h-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                      <span className="truncate">Compartir</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#4f46e5] hover:bg-[#4338ca] px-3 md:px-3.5 min-h-[44px] md:min-h-0 py-2.5 md:py-2 text-xs font-semibold text-white shadow-2xs transition-colors min-w-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4f46e5] focus-visible:ring-offset-2"
                >
                  <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">Imprimir / Guardar PDF</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadWord}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 min-h-[44px] md:min-h-0 py-2.5 md:py-2 text-xs font-medium text-slate-700 shadow-2xs transition-colors min-w-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4f46e5]"
                >
                  <Download className="w-3.5 h-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                  <span className="truncate">Descargar HTML / Word</span>
                </button>
              </div>
            </div>

            {exportNotice && (
              <div
                role="status"
                className="no-print mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800 flex items-center justify-between gap-3"
              >
                <span>{exportNotice}</span>
                <button
                  type="button"
                  onClick={() => setExportNotice(null)}
                  className="text-xs font-semibold text-amber-900 hover:underline shrink-0 cursor-pointer"
                >
                  Entendido
                </button>
              </div>
            )}

            {/* Hoja de papel editable */}
            <CvSheet
              cv={cvData}
              generationKey={generationKey}
              sheetRef={sheetRef}
              onUserEdit={() => {
                if (!hasInlineEdits) setHasInlineEdits(true);
              }}
            />
          </div>
        </div>
      </main>

      {/* Modal de carga, consejo de entrevista IA y espacio Monetag */}
      <GenerationModal
        isOpen={isModalOpen}
        isLoading={isLoading}
        secondsLeft={secondsLeft}
        interviewTip={interviewTip}
        error={modalError}
        isReady={pendingCv !== null}
        onRevealCv={handleRevealCv}
        onCloseError={handleCloseModalError}
      />
    </div>
  );
}
