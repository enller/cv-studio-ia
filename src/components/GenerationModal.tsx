import { AlertCircle, CheckCircle2, Lightbulb, Loader2, X } from 'lucide-react';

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
      <div className="relative w-[95%] max-w-md max-h-[92dvh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-xl p-5 sm:p-6 text-slate-900">
        {error && (
          <button
            type="button"
            onClick={onCloseError}
            aria-label="Cerrar ventana"
            className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}

        {/* Estado de error */}
        {error ? (
          <div className="flex flex-col items-center text-center space-y-4 py-1">
            <div className="w-11 h-11 rounded-full bg-red-50 flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-red-600" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="generation-modal-title"
                className="font-display text-base font-semibold text-slate-900"
              >
                No se pudo completar la generación
              </h2>
              <p className="mt-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 text-left">
                {error}
              </p>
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
          <div className="flex flex-col space-y-4">
            {/* Cabecera centrada con icono de carga */}
            <div className="flex flex-col items-center text-center">
              {showReadyButton ? (
                <div className="w-11 h-11 rounded-full bg-emerald-50 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" aria-hidden="true" />
                </div>
              ) : (
                <div className="w-11 h-11 rounded-full bg-indigo-50 flex items-center justify-center">
                  <Loader2 className="w-5 h-5 text-[#4f46e5] animate-spin" aria-hidden="true" />
                </div>
              )}

              <h2
                id="generation-modal-title"
                className="mt-3 font-display text-base font-semibold text-slate-900 leading-snug"
              >
                {showReadyButton
                  ? '¡Tu currículum está listo!'
                  : 'Optimizando tu currículum con IA...'}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {showReadyButton
                  ? 'Estructurado con palabras clave ATS y formato profesional.'
                  : 'Estructurando logros, palabras clave ATS y formato profesional.'}
              </p>
            </div>

            {/* Contador o mensaje de carga centrado vertical y horizontalmente */}
            {!showReadyButton ? (
              <div
                aria-live="polite"
                className="min-h-[84px] rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 flex flex-col items-center justify-center text-center"
              >
                {secondsLeft > 0 ? (
                  <>
                    <span className="font-display text-2xl font-bold text-[#4f46e5] tabular-nums leading-none">
                      {secondsLeft}
                    </span>
                    <span className="mt-1.5 text-xs sm:text-sm font-medium text-slate-600">
                      Tu currículum estará listo en {secondsLeft}{' '}
                      {secondsLeft === 1 ? 'segundo' : 'segundos'}...
                    </span>
                  </>
                ) : (
                  <span className="text-xs sm:text-sm font-medium text-slate-600">
                    Finalizando optimización con IA...
                  </span>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={onRevealCv}
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Ver mi Currículum Listo</span>
              </button>
            )}

            {/* Recuadro compacto de consejo breve de entrevista generado por la IA */}
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-3.5 text-left">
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
          </div>
        )}
      </div>
    </div>
  );
}
