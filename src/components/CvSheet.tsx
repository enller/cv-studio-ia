import React from 'react';
import { CvData } from '../types/cv';

interface CvSheetProps {
  cv: CvData;
  generationKey: number;
  sheetRef: React.RefObject<HTMLElement | null>;
  onUserEdit: () => void;
}

export function CvSheet({ cv, generationKey, sheetRef, onUserEdit }: CvSheetProps) {
  return (
    <article
      key={generationKey}
      ref={sheetRef}
      contentEditable={true}
      suppressContentEditableWarning={true}
      onInput={onUserEdit}
      spellCheck={true}
      aria-label="Hoja de currículum editable"
      className="cv-sheet-editable print-sheet w-full flex-1 min-w-0 bg-white rounded-xl border border-slate-200 shadow-xs p-5 md:p-11 text-slate-800 break-words transition-colors focus:border-indigo-300 focus:ring-2 focus:ring-indigo-600/15"
    >
      {/* Cabecera: Nombre, Titular y Contacto */}
      <header className="pb-5 border-b border-slate-200">
        <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-slate-950 leading-tight">
          {cv.fullName}
        </h1>
        {cv.headline && (
          <p className="mt-1 text-[15px] font-medium text-[#4f46e5]">{cv.headline}</p>
        )}
        {cv.contactItems.length > 0 && (
          <p className="mt-2.5 text-[13px] text-slate-600 leading-relaxed">
            {cv.contactItems.join('  ·  ')}
          </p>
        )}
      </header>

      {/* Perfil Profesional */}
      {cv.summary && (
        <section className="mt-6">
          <h2 className="font-display text-sm font-semibold tracking-tight text-slate-900 border-b border-slate-200 pb-1.5 mb-2.5">
            Perfil profesional
          </h2>
          <p className="text-[13.5px] leading-relaxed text-slate-700">{cv.summary}</p>
        </section>
      )}

      {/* Experiencia Profesional */}
      {cv.experience.length > 0 && (
        <section className="mt-6">
          <h2 className="font-display text-sm font-semibold tracking-tight text-slate-900 border-b border-slate-200 pb-1.5 mb-3.5">
            Experiencia profesional
          </h2>
          <div className="space-y-5">
            {cv.experience.map((exp, idx) => (
              <div key={`${exp.company}-${idx}`} className="print-break-avoid">
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5">
                  <h3 className="font-display text-[14.5px] font-semibold text-slate-900">
                    {exp.role}
                  </h3>
                  <span className="text-xs font-medium text-slate-500 tabular-nums shrink-0">
                    {exp.period}
                  </span>
                </div>
                <p className="text-[13px] font-medium text-slate-600 mt-0.5">
                  {exp.company}
                  {exp.location ? ` · ${exp.location}` : ''}
                </p>
                {exp.achievements.length > 0 && (
                  <ul className="mt-2 list-disc pl-4 space-y-1.5 text-[13.5px] leading-relaxed text-slate-700">
                    {exp.achievements.map((item, aIdx) => (
                      <li key={aIdx}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Educación */}
      {cv.education.length > 0 && (
        <section className="mt-6">
          <h2 className="font-display text-sm font-semibold tracking-tight text-slate-900 border-b border-slate-200 pb-1.5 mb-3">
            Educación
          </h2>
          <div className="space-y-3.5">
            {cv.education.map((edu, idx) => (
              <div key={`${edu.institution}-${idx}`} className="print-break-avoid">
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5">
                  <h3 className="font-display text-[14px] font-semibold text-slate-900">
                    {edu.degree}
                  </h3>
                  <span className="text-xs font-medium text-slate-500 tabular-nums shrink-0">
                    {edu.period}
                  </span>
                </div>
                <p className="text-[13px] text-slate-600 mt-0.5">{edu.institution}</p>
                {edu.details && (
                  <p className="text-[13px] text-slate-600 mt-1 leading-relaxed">{edu.details}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Habilidades */}
      {cv.skills.length > 0 && (
        <section className="mt-6 print-break-avoid">
          <h2 className="font-display text-sm font-semibold tracking-tight text-slate-900 border-b border-slate-200 pb-1.5 mb-2.5">
            Habilidades
          </h2>
          <div className="space-y-1.5 text-[13.5px] leading-relaxed text-slate-700">
            {cv.skills.map((group, idx) => (
              <p key={`${group.category}-${idx}`}>
                <span className="font-semibold text-slate-900">{group.category}: </span>
                <span>{group.items.join(', ')}</span>
              </p>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
