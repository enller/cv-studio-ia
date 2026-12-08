import React from 'react';
import { AlertCircle, FileText, Loader2, BriefcaseBusiness, Eraser } from 'lucide-react';
import { GenerationMode } from '../types/cv';

interface CvFormPanelProps {
  mode: GenerationMode;
  onModeChange: (mode: GenerationMode) => void;
  rawNotes: string;
  onRawNotesChange: (value: string) => void;
  currentCv: string;
  onCurrentCvChange: (value: string) => void;
  jobOffer: string;
  onJobOfferChange: (value: string) => void;
  onFillExample: () => void;
  onClearFields: () => void;
  onGenerate: (e: React.FormEvent) => void;
  isLoading: boolean;
  error: string | null;
}

export function CvFormPanel({
  mode,
  onModeChange,
  rawNotes,
  onRawNotesChange,
  currentCv,
  onCurrentCvChange,
  jobOffer,
  onJobOfferChange,
  onFillExample,
  onClearFields,
  onGenerate,
  isLoading,
  error,
}: CvFormPanelProps) {
  const hasContent =
    mode === 'scratch'
      ? rawNotes.trim().length > 0
      : currentCv.trim().length > 0 || jobOffer.trim().length > 0;

  return (
    <section
      aria-label="Generador de currículum"
      className="w-full min-w-0 flex-1 flex flex-col bg-white rounded-xl border border-slate-200 shadow-xs p-4 sm:p-6"
    >
      {/* Pestañas del formulario */}
      <div
        role="tablist"
        aria-label="Modo de creación del currículum"
        className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'scratch'}
          onClick={() => onModeChange('scratch')}
          className={`flex items-center justify-center gap-1.5 sm:gap-2 px-2 sm:px-3 min-h-[42px] sm:min-h-0 py-2 text-xs sm:text-[13px] font-medium rounded-md transition-all min-w-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4f46e5] ${
            mode === 'scratch'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileText className="w-3.5 h-3.5 shrink-0 text-[#4f46e5]" aria-hidden="true" />
          <span className="truncate">Crear CV desde cero</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mode === 'tailor'}
          onClick={() => onModeChange('tailor')}
          className={`flex items-center justify-center gap-1.5 sm:gap-2 px-2 sm:px-3 min-h-[42px] sm:min-h-0 py-2 text-xs sm:text-[13px] font-medium rounded-md transition-all min-w-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4f46e5] ${
            mode === 'tailor'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <BriefcaseBusiness className="w-3.5 h-3.5 shrink-0 text-[#4f46e5]" aria-hidden="true" />
          <span className="truncate">Adaptar a una oferta</span>
        </button>
      </div>

      {/* Formulario activo */}
      <form onSubmit={onGenerate} className="mt-5 flex-1 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs text-slate-500">
            {mode === 'scratch'
              ? 'Escribe tus datos sueltos y la IA los estructurará en formato ATS.'
              : 'Pega tu CV y la oferta para alinear logros y palabras clave.'}
          </p>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onFillExample}
              disabled={isLoading}
              className="text-xs font-medium text-[#4f46e5] hover:text-[#4338ca] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              Cargar ejemplo
            </button>
            {hasContent && (
              <button
                type="button"
                onClick={onClearFields}
                disabled={isLoading}
                title="Limpiar campos"
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                <Eraser className="w-3 h-3" aria-hidden="true" />
                <span>Limpiar</span>
              </button>
            )}
          </div>
        </div>

        {mode === 'scratch' ? (
          <div className="flex-1 flex flex-col">
            <label
              htmlFor="raw-notes-input"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Tus datos, experiencia y estudios
            </label>
            <textarea
              id="raw-notes-input"
              rows={12}
              value={rawNotes}
              onChange={(e) => onRawNotesChange(e.target.value)}
              disabled={isLoading}
              placeholder="Ej. Nombre completo, ciudad, email, teléfono, LinkedIn, puesto objetivo, empresas donde trabajaste con fechas y logros concretos, estudios, certificaciones, herramientas e idiomas..."
              className="w-full flex-1 min-h-[260px] rounded-lg border border-slate-200 bg-slate-50/50 px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 leading-relaxed transition-colors focus:bg-white focus:border-[#4f46e5] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]/15 disabled:opacity-60 resize-y"
            />
          </div>
        ) : (
          <div className="flex-1 flex flex-col gap-4">
            <div className="flex-1 flex flex-col">
              <label
                htmlFor="current-cv-input"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Tu CV actual
              </label>
              <textarea
                id="current-cv-input"
                rows={7}
                value={currentCv}
                onChange={(e) => onCurrentCvChange(e.target.value)}
                disabled={isLoading}
                placeholder="Pega aquí el texto completo de tu currículum actual..."
                className="w-full flex-1 min-h-[160px] rounded-lg border border-slate-200 bg-slate-50/50 px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 leading-relaxed transition-colors focus:bg-white focus:border-[#4f46e5] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]/15 disabled:opacity-60 resize-y"
              />
            </div>

            <div className="flex-1 flex flex-col">
              <label
                htmlFor="job-offer-input"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Oferta de empleo
              </label>
              <textarea
                id="job-offer-input"
                rows={7}
                value={jobOffer}
                onChange={(e) => onJobOfferChange(e.target.value)}
                disabled={isLoading}
                placeholder="Pega aquí los requisitos, responsabilidades y descripción de la vacante..."
                className="w-full flex-1 min-h-[160px] rounded-lg border border-slate-200 bg-slate-50/50 px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 leading-relaxed transition-colors focus:bg-white focus:border-[#4f46e5] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]/15 disabled:opacity-60 resize-y"
              />
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs sm:text-sm text-red-700"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#4f46e5] hover:bg-[#4338ca] active:bg-[#3730a3] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4f46e5] focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Optimizando currículum...</span>
            </>
          ) : (
            <span>
              {mode === 'scratch' ? 'Generar Currículum' : 'Generar Currículum Adaptado'}
            </span>
          )}
        </button>
      </form>
    </section>
  );
}
