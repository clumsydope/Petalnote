import React, { useState } from 'react';
import { Calendar, Hash, ListFilter, Plus, Trash2, Type, X } from 'lucide-react';
import type {
  DateColorKey,
  PlannerCategory,
  PlannerFieldDef,
  PlannerFieldType,
  PlannerSelectOption,
} from '../types/journal';
import { createId, DATE_COLOR_META } from '../utils/journalLogic';

const COLOR_KEYS = Object.keys(DATE_COLOR_META) as DateColorKey[];

const FIELD_TYPES: Array<{
  type: PlannerFieldType;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { type: 'text', label: 'Text', desc: 'Notes, links, or owner', icon: Type },
  { type: 'number', label: 'Number', desc: 'Hours, points, or budget', icon: Hash },
  { type: 'date', label: 'Date', desc: 'Custom milestone date', icon: Calendar },
  { type: 'single_select', label: 'Single select', desc: 'Color-coded options', icon: ListFilter },
];

interface FieldModalProps {
  mode: 'create' | 'edit';
  initialField?: PlannerFieldDef;
  onClose: () => void;
  onSave: (payload: {
    name: string;
    type: PlannerFieldType;
    options?: PlannerSelectOption[];
  }) => void;
  onDelete?: () => void;
}

export const PlannerFieldModal: React.FC<FieldModalProps> = ({
  mode,
  initialField,
  onClose,
  onSave,
  onDelete,
}) => {
  const [name, setName] = useState(initialField?.name ?? '');
  const [type, setType] = useState<PlannerFieldType>(initialField?.type ?? 'single_select');
  const [options, setOptions] = useState<PlannerSelectOption[]>(
    initialField?.options && initialField.options.length > 0
      ? initialField.options.map((o) => ({ ...o }))
      : [
          { id: createId('opt'), label: 'Quick win', colorKey: 'sage' },
          { id: createId('opt'), label: 'Deep focus', colorKey: 'sky' },
        ],
  );
  const [newOptLabel, setNewOptLabel] = useState('');
  const [newOptColor, setNewOptColor] = useState<DateColorKey>('ochre');
  const [error, setError] = useState<string | null>(null);

  const handleAddOption = () => {
    const trimmed = newOptLabel.trim();
    if (!trimmed) return;
    setOptions((prev) => [
      ...prev,
      { id: createId('opt'), label: trimmed, colorKey: newOptColor },
    ]);
    setNewOptLabel('');
    const nextColorIdx = (COLOR_KEYS.indexOf(newOptColor) + 1) % COLOR_KEYS.length;
    setNewOptColor(COLOR_KEYS[nextColorIdx]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Enter a field name.');
      return;
    }
    const cleanOptions =
      type === 'single_select'
        ? options.filter((o) => o.label.trim().length > 0).map((o) => ({ ...o, label: o.label.trim() }))
        : undefined;
    if (type === 'single_select' && (!cleanOptions || cleanOptions.length === 0)) {
      setError('Add at least one option for a single-select field.');
      return;
    }
    onSave({ name: name.trim(), type, options: cleanOptions });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#242422]/40 backdrop-blur-xs sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="field-modal-title"
        className="w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-white border border-[#DEDCD4] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#ECEAE4]">
          <h2 id="field-modal-title" className="font-display text-lg font-semibold text-[#242422]">
            {mode === 'create' ? 'Add field' : `Edit “${initialField?.name}”`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close field dialog"
            className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-lg text-[#66645D] hover:bg-[#ECEAE4] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#57544D]">Field name</span>
            <input
              type="text"
              autoFocus
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError(null);
              }}
              placeholder="e.g. Energy, Effort, Owner, Reference"
              className="w-full rounded-lg bg-[#FAF9F6] border border-[#DEDCD4] px-3 py-2 text-sm text-[#242422] focus:bg-white focus:border-[#3F6A58] focus:outline-none min-h-[42px]"
            />
          </label>

          {mode === 'create' && (
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-[#57544D] block">Field type</span>
              <div className="grid grid-cols-2 gap-2">
                {FIELD_TYPES.map(({ type: t, label, desc, icon: Icon }) => {
                  const selected = type === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setType(t)}
                      className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#3F6A58] bg-[#E8F0EC]/70 text-[#1F3A2F]'
                          : 'border-[#E6E3DB] bg-[#FAF9F6] text-[#242422] hover:bg-[#F2F0EA]'
                      }`}
                    >
                      <Icon className="w-4 h-4 mt-0.5 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold">{label}</div>
                        <div className="text-[11px] text-[#66645D] leading-tight">{desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {type === 'single_select' && (
            <div className="space-y-2.5 pt-1">
              <span className="text-xs font-semibold text-[#57544D] block">Color options</span>
              <div className="space-y-1.5">
                {options.map((opt) => (
                  <div
                    key={opt.id}
                    className="flex items-center gap-2 rounded-lg border border-[#E6E3DB] bg-[#FCFBF8] px-2.5 py-1.5"
                  >
                    <select
                      aria-label={`Color for ${opt.label}`}
                      value={opt.colorKey}
                      onChange={(e) =>
                        setOptions((prev) =>
                          prev.map((o) =>
                            o.id === opt.id
                              ? { ...o, colorKey: e.target.value as DateColorKey }
                              : o,
                          ),
                        )
                      }
                      className="text-xs rounded border border-[#DEDCD4] bg-white px-1.5 py-1 cursor-pointer"
                      style={{
                        backgroundColor: DATE_COLOR_META[opt.colorKey].softBg,
                        color: DATE_COLOR_META[opt.colorKey].text,
                      }}
                    >
                      {COLOR_KEYS.map((k) => (
                        <option key={k} value={k}>
                          {k.charAt(0).toUpperCase() + k.slice(1)}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={opt.label}
                      onChange={(e) =>
                        setOptions((prev) =>
                          prev.map((o) => (o.id === opt.id ? { ...o, label: e.target.value } : o)),
                        )
                      }
                      aria-label="Option label"
                      className="flex-1 bg-transparent text-xs font-medium text-[#242422] focus:outline-none min-w-0"
                    />
                    <button
                      type="button"
                      onClick={() => setOptions((prev) => prev.filter((o) => o.id !== opt.id))}
                      aria-label={`Remove option ${opt.label}`}
                      className="p-1 text-[#8E8B82] hover:text-[#B42318] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newOptLabel}
                  onChange={(e) => setNewOptLabel(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddOption();
                    }
                  }}
                  placeholder="New option label..."
                  aria-label="New single-select option label"
                  className="flex-1 rounded-lg bg-[#FAF9F6] border border-[#DEDCD4] px-2.5 py-1.5 text-xs focus:bg-white focus:border-[#3F6A58] focus:outline-none min-h-[36px]"
                />
                <button
                  type="button"
                  onClick={handleAddOption}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#ECEAE4] hover:bg-[#DEDBD2] text-xs font-medium text-[#242422] min-h-[36px] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>
          )}

          {error && <p className="text-xs font-medium text-[#B42318]">{error}</p>}

          <div className="pt-2 flex items-center justify-between gap-2 border-t border-[#ECEAE4]">
            {mode === 'edit' && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  onDelete();
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#9F2C38] hover:bg-[#FBECEF] cursor-pointer min-h-[40px]"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete field</span>
              </button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-lg text-xs font-medium text-[#66645D] hover:bg-[#ECEAE4] cursor-pointer min-h-[40px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#3F6A58] hover:bg-[#2F5244] text-white text-xs font-medium cursor-pointer min-h-[40px]"
              >
                {mode === 'create' ? 'Create field' : 'Save changes'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

interface CategoryManagerModalProps {
  categories: PlannerCategory[];
  onClose: () => void;
  onAddCategory: (label: string, colorKey: DateColorKey) => void;
  onUpdateCategory: (id: string, patch: Partial<Omit<PlannerCategory, 'id'>>) => void;
  onDeleteCategory: (id: string) => void;
}

export const CategoryManagerModal: React.FC<CategoryManagerModalProps> = ({
  categories,
  onClose,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
}) => {
  const [label, setLabel] = useState('');
  const [colorKey, setColorKey] = useState<DateColorKey>('sage');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;
    onAddCategory(label.trim(), colorKey);
    setLabel('');
    const nextIdx = (COLOR_KEYS.indexOf(colorKey) + 1) % COLOR_KEYS.length;
    setColorKey(COLOR_KEYS[nextIdx]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#242422]/40 backdrop-blur-xs sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="category-modal-title"
        className="w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-white border border-[#DEDCD4] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#ECEAE4]">
          <div>
            <h2 id="category-modal-title" className="font-display text-lg font-semibold text-[#242422]">
              Planner categories
            </h2>
            <p className="text-xs text-[#66645D] mt-0.5">
              Each category tints rows and cards with its color.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close categories"
            className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-lg text-[#66645D] hover:bg-[#ECEAE4] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          <div className="space-y-2">
            {categories.map((cat) => {
              const meta = DATE_COLOR_META[cat.colorKey];
              return (
                <div
                  key={cat.id}
                  className="flex items-center gap-2.5 rounded-xl border border-[#E6E3DB] px-3 py-2"
                  style={{ backgroundColor: `${meta.softBg}99` }}
                >
                  <select
                    aria-label={`Color for ${cat.label}`}
                    value={cat.colorKey}
                    onChange={(e) =>
                      onUpdateCategory(cat.id, { colorKey: e.target.value as DateColorKey })
                    }
                    className="text-xs rounded-md border border-[#DEDCD4] bg-white px-1.5 py-1 cursor-pointer"
                  >
                    {COLOR_KEYS.map((k) => (
                      <option key={k} value={k}>
                        {k.charAt(0).toUpperCase() + k.slice(1)}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={cat.label}
                    onChange={(e) => onUpdateCategory(cat.id, { label: e.target.value })}
                    aria-label={`Category name ${cat.label}`}
                    className="flex-1 bg-transparent text-xs font-semibold text-[#242422] focus:outline-none min-w-0"
                  />
                  <button
                    type="button"
                    onClick={() => onDeleteCategory(cat.id)}
                    aria-label={`Delete category ${cat.label}`}
                    className="p-1.5 rounded-md text-[#66645D] hover:text-[#9F2C38] hover:bg-white/70 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>

          <form onSubmit={handleAdd} className="pt-3 border-t border-[#ECEAE4] space-y-2.5">
            <span className="text-xs font-semibold text-[#57544D] block">Create new category</span>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g. Health, Launch, Studio..."
                aria-label="New category label"
                className="flex-1 rounded-lg bg-[#FAF9F6] border border-[#DEDCD4] px-3 py-2 text-xs focus:bg-white focus:border-[#3F6A58] focus:outline-none min-h-[38px]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg bg-[#3F6A58] hover:bg-[#2F5244] px-3.5 py-2 text-xs font-medium text-white min-h-[38px] cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
            <div className="flex items-center gap-2">
              {COLOR_KEYS.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setColorKey(k)}
                  aria-label={`Pick ${DATE_COLOR_META[k].label} color`}
                  className={`w-6 h-6 rounded-full cursor-pointer ${
                    colorKey === k ? 'ring-2 ring-offset-2 ring-[#242422]' : ''
                  }`}
                  style={{ backgroundColor: DATE_COLOR_META[k].hex }}
                />
              ))}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
