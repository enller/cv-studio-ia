import { AlertCircle, CheckCircle2, Lightbulb, Loader2, X } from 'lucide-react';
import { HtmlComment } from './HtmlComment';

interface GenerationModalProps {
  isOpen: boolean;
  isLoading: boolean;
  secondsLeft: number;
  interviewTip: string | null;
  error: string | null;
  isReady: boolean;
  onRevealCv: () => void;
  onCloseError: () => void;
}

export function GenerationModal({
  isOpen,
  isLoading,
  secondsLeft,
  interviewTip,
  error,
  isReady,
  onRevealCv,
  onCloseError,
}: GenerationModalProps) {
  if (!isOpen) return null;

  const showReadyButton = secondsLeft === 0 && !isLoading && isReady && !error;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="generation-modal-title"
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-[2px] p-2 sm:p-4"
    >
      <div className="w-[95%] max-w-md max-h-[92dvh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-xl p-4 sm:p-6 text-slate-900">
        {/* Encabezado con icono de carga y texto */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {error ? (
              <div className="w-9 h-9 rounded-full bg-red-50 flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5 text-red-600" aria-hidden="true" />
              </div>
            ) : showReadyButton ? (
              <div className="w-9 h-9 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" aria-hidden="true" />
              </div>
            ) : (
              <div className="w-9 h-9 rounded-full bg-indigo-50 flex items-center justify-center shrink-0">
                <Loader2 className="w-5 h-5 text-[#4f46e5] animate-spin" aria-hidden="true" />
              </div>
            )}

            <div>
              <h2
                id="generation-modal-title"
                className="font-display text-base font-semibold text-slate-900 leading-snug"
              >
                {error
                  ? 'No se pudo completar la generación'
                  : 'Optimizando tu currículum con IA...'}
              </h2>
              {!error && (
                <p className="text-xs text-slate-500 mt-0.5">
                  {showReadyButton
                    ? 'Tu currículum optimizado para ATS ya está preparado.'
                    : 'Estructurando logros, palabras clave ATS y formato profesional.'}
                </p>
              )}
            </div>
          </div>

          {error && (
            <button
              type="button"
              onClick={onCloseError}
              aria-label="Cerrar ventana"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Estado de error o contenido central */}
        {error ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
            <button
              type="button"
              onClick={onCloseError}
              className="w-full rounded-lg bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer"
            >
              Volver al formulario
            </button>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {/* Contenedor central 300x250px para Monetag */}
            <div className="flex justify-center">
              {/* <!-- ESPACIO PARA ANUNCIO MONETAG --> */}
              <div
                id="monetag-modal-slot-300x250"
                className="w-full max-w-[300px] h-[250px] shrink-0 rounded-xl border border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center text-center px-4"
              >
                <HtmlComment text="ESPACIO PARA ANUNCIO MONETAG" />
                <span className="text-[11px] font-medium text-slate-400">
                  Espacio reservado 300 × 250 px
                </span>
              </div>
            </div>

            {/* Recuadro de consejo breve de entrevista generado por la IA */}
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#4f46e5]">
                <Lightbulb className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Consejo de entrevista generado por IA</span>
              </div>
              <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-slate-700">
                {interviewTip
                  ? interviewTip
                  : 'Preparando una recomendación personalizada para tu entrevista según tu perfil...'}
              </p>
            </div>

            {/* Cuenta regresiva de 5 segundos o botón verde final */}
            <div className="pt-1">
              {showReadyButton ? (
                <button
                  type="button"
                  onClick={onRevealCv}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Ver mi Currículum Listo</span>
                </button>
              ) : (
                <div
                  aria-live="polite"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-center text-xs sm:text-sm font-medium text-slate-600 tabular-nums"
                >
                  {secondsLeft > 0
                    ? `Tu currículum estará listo en ${secondsLeft} ${secondsLeft === 1 ? 'segundo' : 'segundos'}...`
                    : 'Finalizando optimización con IA...'}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
