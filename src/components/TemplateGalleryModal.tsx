import React, { useState } from 'react';
import { Layers, Replace, X } from 'lucide-react';
import { StickerArtwork } from '../data/stickers';
import { JOURNAL_TEMPLATES } from '../data/templates';
import type { TemplateDef } from '../types/journal';
import { DATE_COLOR_META, MOOD_META } from '../utils/journalLogic';

interface TemplateGalleryModalProps {
  open: boolean;
  onClose: () => void;
  onApply: (template: TemplateDef, mode: 'replace' | 'append') => void;
}

export const TemplateGalleryModal: React.FC<TemplateGalleryModalProps> = ({
  open,
  onClose,
  onApply,
}) => {
  const [applyMode, setApplyMode] = useState<'replace' | 'append'>('replace');

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-[#242422]/40 backdrop-blur-xs md:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="template-gallery-title"
        className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-t-3xl md:rounded-2xl bg-[#FBFBF8] border border-[#DEDCD4] shadow-2xl overflow-hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 md:px-6 py-4 border-b border-[#E6E3DB] bg-white">
          <div>
            <h2 id="template-gallery-title" className="font-display text-xl font-semibold text-[#242422]">
              Preset Journal Templates
            </h2>
            <p className="text-xs text-[#66645D] mt-0.5">
              Choose a hand-drawn layout with connected mindmap nodes and cute stickers.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-[#F2F0EA] rounded-lg" role="group" aria-label="Template apply mode">
              <button
                type="button"
                onClick={() => setApplyMode('replace')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  applyMode === 'replace' ? 'bg-white text-[#242422] shadow-xs' : 'text-[#66645D] hover:text-[#242422]'
                }`}
              >
                <Replace className="w-3.5 h-3.5" />
                <span>Replace page</span>
              </button>
              <button
                type="button"
                onClick={() => setApplyMode('append')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  applyMode === 'append' ? 'bg-white text-[#242422] shadow-xs' : 'text-[#66645D] hover:text-[#242422]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Add to page</span>
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close templates"
              className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg text-[#66645D] hover:bg-[#ECEAE4] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto p-5 md:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {JOURNAL_TEMPLATES.map((tpl) => {
            const accent = DATE_COLOR_META[tpl.accentColor];
            const mood = MOOD_META[tpl.mood];
            return (
              <div
                key={tpl.id}
                className="flex flex-col rounded-xl bg-white border border-[#DEDCD4] overflow-hidden transition-colors hover:border-[#B6B2A6]"
              >
                <div
                  className="aspect-[4/3] w-full flex items-center justify-center overflow-hidden border-b border-[#ECEAE4] p-3"
                  style={{ backgroundColor: accent.softBg }}
                >
                  {tpl.previewImage ? (
                    <img
                      src={tpl.previewImage}
                      alt={tpl.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover rounded-lg"
                    />
                  ) : (
                    <div className="w-full h-full rounded-lg bg-[#FCFBF8] paper-dots flex items-center justify-center p-4">
                      <StickerArtwork id={tpl.previewSvgId ?? 'daisy-cluster'} className="w-36 h-36" />
                    </div>
                  )}
                </div>
                <div className="p-4 flex flex-col flex-1">
                  <div className="text-[11px] text-[#66645D] flex items-center gap-1.5">
                    <span>{mood.label}</span>
                    <span aria-hidden="true">·</span>
                    <span>{tpl.templateNodes.length} elements</span>
                    <span aria-hidden="true">·</span>
                    <span>{tpl.templateArrows.length} arrows</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-base font-semibold text-[#242422]">
                    {tpl.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#66645D] leading-relaxed flex-1">
                    {tpl.subtitle}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onApply(tpl, applyMode);
                      onClose();
                    }}
                    className="mt-4 w-full rounded-lg bg-[#3F6A58] py-2.5 text-xs font-medium text-white hover:bg-[#2F5244] transition-colors min-h-[40px] cursor-pointer"
                  >
                    Use template
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
