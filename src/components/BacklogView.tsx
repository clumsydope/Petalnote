import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Calendar,
  Check,
  Clapperboard,
  Gamepad2,
  MapPin,
  PanelsTopLeft,
  Plus,
  Search,
  Shapes,
  Tag,
  Trash2,
  Tv,
  X,
} from 'lucide-react';
import type {
  BacklogCategory,
  BacklogCategoryDef,
  BacklogIconKey,
  BacklogItem,
  DateColorKey,
  Priority,
  Project,
} from '../types/journal';
import { DATE_COLOR_META, filterBacklog, formatDateKey } from '../utils/journalLogic';

const COLOR_KEYS = Object.keys(DATE_COLOR_META) as DateColorKey[];

const CARD_TINT_BY_COLOR: Record<DateColorKey, string> = {
  sage: '#F2F7F4',
  rose: '#FDF3F5',
  ochre: '#FDF8EB',
  sky: '#F1F6FC',
  lavender: '#F6F2FA',
  coral: '#FEF4F0',
};

const SOLVED_BG = '#ECFDF3';

const ICON_MAP: Record<
  BacklogIconKey,
  React.ComponentType<{ className?: string; style?: React.CSSProperties }>
> = {
  place: MapPin,
  manga: PanelsTopLeft,
  anime: Tv,
  book: BookOpen,
  movies: Clapperboard,
  games: Gamepad2,
  others: Shapes,
};

const BacklogCategoryIcon: React.FC<{
  iconKey?: BacklogIconKey;
  className?: string;
  color?: string;
}> = ({ iconKey = 'others', className = 'w-4 h-4', color }) => {
  const Icon = ICON_MAP[iconKey] ?? Shapes;
  return <Icon className={className} style={color ? { color } : undefined} />;
};

interface BacklogCategoryModalProps {
  categories: BacklogCategoryDef[];
  onClose: () => void;
  onAddCategory: (label: string, colorKey: DateColorKey) => void;
  onUpdateCategory: (id: string, patch: Partial<Omit<BacklogCategoryDef, 'id'>>) => void;
  onDeleteCategory: (id: string) => void;
}

const BacklogCategoryManagerModal: React.FC<BacklogCategoryModalProps> = ({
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
        aria-labelledby="backlog-cat-modal-title"
        className="w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-white border border-[#DEDCD4] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#ECEAE4]">
          <div>
            <h2
              id="backlog-cat-modal-title"
              className="font-display text-lg font-semibold text-[#242422]"
            >
              Backlog categories
            </h2>
            <p className="text-xs text-[#66645D] mt-0.5">
              Color-code cards by category. Custom categories use the Others icon.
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

        <div className="px-5 py-4 max-h-[45vh] overflow-y-auto">
          <div className="space-y-2">
            {categories.map((cat) => {
              const meta = DATE_COLOR_META[cat.colorKey];
              return (
                <div
                  key={cat.id}
                  className="flex items-center gap-2.5 rounded-xl border border-[#E6E3DB] px-3 py-2"
                  style={{ backgroundColor: CARD_TINT_BY_COLOR[cat.colorKey] }}
                >
                  <span
                    className="w-7 h-7 rounded-lg inline-flex items-center justify-center shrink-0 border"
                    style={{
                      backgroundColor: meta.softBg,
                      borderColor: meta.border,
                    }}
                    title={cat.iconKey === 'others' ? 'Others icon' : cat.label}
                  >
                    <BacklogCategoryIcon
                      iconKey={cat.iconKey}
                      className="w-3.5 h-3.5"
                      color={meta.hex}
                    />
                  </span>
                  <input
                    type="text"
                    value={cat.label}
                    onChange={(e) => onUpdateCategory(cat.id, { label: e.target.value })}
                    aria-label={`Category name ${cat.label}`}
                    className="flex-1 bg-transparent text-xs font-semibold text-[#242422] focus:outline-none min-w-0"
                  />
                  <select
                    aria-label={`Color for ${cat.label}`}
                    value={cat.colorKey}
                    onChange={(e) =>
                      onUpdateCategory(cat.id, { colorKey: e.target.value as DateColorKey })
                    }
                    className="text-xs rounded-md border border-[#DEDCD4] bg-white px-2 py-1 cursor-pointer"
                  >
                    {COLOR_KEYS.map((k) => (
                      <option key={k} value={k}>
                        {k.charAt(0).toUpperCase() + k.slice(1)}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => onDeleteCategory(cat.id)}
                    aria-label={`Delete category ${cat.label}`}
                    className="p-1.5 rounded-md text-[#66645D] hover:text-[#9F2C38] hover:bg-white/80 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleAdd} className="px-5 py-4 border-t border-[#ECEAE4] bg-[#FCFBF8] space-y-3">
          <span className="text-xs font-semibold text-[#57544D] block">
            Create custom category
          </span>
          <div className="flex items-center gap-2">
            <div
              className="w-9 h-9 rounded-lg border border-[#E2DFD6] bg-white inline-flex items-center justify-center shrink-0"
              title="Fallback Others icon"
            >
              <Shapes className="w-4 h-4 text-[#66645D]" />
            </div>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. Cafes, Albums, Crafts..."
              aria-label="New backlog category label"
              className="flex-1 rounded-lg bg-white border border-[#DEDCD4] px-3 py-2 text-xs focus:border-[#3F6A58] focus:outline-none min-h-[38px]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-[#3F6A58] hover:bg-[#2F5244] px-3.5 py-2 text-xs font-medium text-white min-h-[38px] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
          <div className="flex items-center gap-2.5 pt-0.5">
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
  );
};

interface BacklogViewProps {
  items: BacklogItem[];
  categories: BacklogCategoryDef[];
  projects: Project[];
  onAddItem: (input: {
    title: string;
    note?: string;
    category: BacklogCategory;
    categoryId?: string;
    priority: Priority;
    scheduledDate?: string;
  }) => void;
  onUpdateItem: (itemId: string, patch: Partial<Omit<BacklogItem, 'id'>>) => void;
  onDeleteItem: (itemId: string) => void;
  onPromoteToProject: (itemId: string, projectId: string) => void;
  onAddCategory: (label: string, colorKey: DateColorKey) => void;
  onUpdateCategory: (id: string, patch: Partial<Omit<BacklogCategoryDef, 'id'>>) => void;
  onDeleteCategory: (id: string) => void;
  onOpenDate: (dateKey: string) => void;
}

export const BacklogView: React.FC<BacklogViewProps> = ({
  items,
  categories,
  projects,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onPromoteToProject,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onOpenDate,
}) => {
  const todayKey = useMemo(() => formatDateKey(new Date()), []);
  const activeProjects = useMemo(
    () => projects.filter((p) => !p.archivedState),
    [projects],
  );

  const categoryMap = useMemo(() => {
    const map = new Map<string, BacklogCategoryDef>();
    for (const c of categories) map.set(c.id, c);
    return map;
  }, [categories]);

  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [categoryId, setCategoryId] = useState<string>(categories[0]?.id ?? '');
  const [priority, setPriority] = useState<Priority>('medium');

  const [query, setQuery] = useState('');
  const [filterCatId, setFilterCatId] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<Priority | 'all'>('all');
  const [showDone, setShowDone] = useState(true);
  const [sortBy, setSortBy] = useState<'newest' | 'priority' | 'title'>('newest');
  const [promotingId, setPromotingId] = useState<string | null>(null);
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  const visibleItems = useMemo(
    () =>
      filterBacklog(items, {
        query,
        categoryId: filterCatId,
        categories,
        priority: filterPriority,
        showDone,
        sortBy,
      }),
    [items, query, filterCatId, categories, filterPriority, showDone, sortBy],
  );

  const openCount = useMemo(() => items.filter((i) => !i.done).length, [items]);
  const solvedCount = useMemo(() => items.filter((i) => i.done).length, [items]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddItem({
      title,
      note,
      category: 'personal',
      categoryId: categoryId || undefined,
      priority,
    });
    setTitle('');
    setNote('');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-5 md:py-7 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-[#242422]">
            Backlog
          </h1>
          <p className="mt-1 text-xs text-[#66645D] font-mono-num">
            {openCount} open · {solvedCount} solved · Color-coded queue across places, media &amp; ideas
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCategoryModal(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-[#DEDCD4] hover:border-[#3F6A58] px-3.5 py-2 text-xs font-medium text-[#242422] min-h-[40px] whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <Tag className="w-3.5 h-3.5 text-[#3F6A58]" />
          <span>Categories</span>
        </button>
      </div>

      {/* Category Filter Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1" role="group" aria-label="Quick category filter">
        <button
          type="button"
          onClick={() => setFilterCatId('all')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap shrink-0 min-h-[36px] cursor-pointer transition-colors ${
            filterCatId === 'all'
              ? 'bg-[#242422] text-white border-[#242422]'
              : 'bg-white text-[#57544D] border-[#DEDCD4] hover:border-[#3F6A58]'
          }`}
        >
          <span>All</span>
          <span className="font-mono-num opacity-75">{items.length}</span>
        </button>
        {categories.map((cat) => {
          const meta = DATE_COLOR_META[cat.colorKey];
          const active = filterCatId === cat.id;
          const count = items.filter((i) => i.categoryId === cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilterCatId(active ? 'all' : cat.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap shrink-0 min-h-[36px] cursor-pointer transition-all ${
                active ? 'ring-1 ring-offset-1 ring-[#242422]' : 'hover:opacity-95'
              }`}
              style={{
                backgroundColor: active ? meta.softBg : '#FFFFFF',
                color: active ? meta.text : '#4A4842',
                borderColor: active ? meta.hex : '#DEDCD4',
              }}
            >
              <BacklogCategoryIcon
                iconKey={cat.iconKey}
                className="w-3.5 h-3.5 shrink-0"
                color={meta.hex}
              />
              <span>{cat.label}</span>
              <span className="font-mono-num text-[11px] opacity-70">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Quick Capture Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white border border-[#DEDCD4] p-4 md:p-5 space-y-3"
      >
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Capture a place, manga, anime, book, movie, game, or idea..."
            aria-label="New backlog item title"
            className="flex-1 rounded-lg bg-[#FAF9F6] border border-[#DEDCD4] px-3.5 py-2.5 text-sm text-[#242422] focus:bg-white focus:border-[#3F6A58] focus:outline-none min-h-[44px]"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#3F6A58] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#2F5244] min-h-[44px] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add to Backlog</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional note or recommendation source..."
            aria-label="Optional backlog note"
            className="flex-1 rounded-lg bg-[#FAF9F6] border border-[#E6E3DB] px-3 py-2 text-xs text-[#242422] focus:bg-white focus:border-[#3F6A58] focus:outline-none min-h-[38px]"
          />
          <div className="flex items-center gap-2">
            <select
              aria-label="Backlog category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="rounded-lg bg-[#FAF9F6] border border-[#E6E3DB] pl-3 pr-7 py-2 text-xs text-[#242422] min-h-[38px] cursor-pointer"
            >
              <option value="">Others</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
            <select
              aria-label="Backlog priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="rounded-lg bg-[#FAF9F6] border border-[#E6E3DB] pl-3 pr-7 py-2 text-xs text-[#242422] min-h-[38px] cursor-pointer"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>
      </form>

      {/* Search & Secondary Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#8E8B82] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search backlog..."
            aria-label="Search backlog"
            className="w-full rounded-lg bg-white border border-[#DEDCD4] pl-9 pr-3 py-2 text-xs text-[#242422] focus:border-[#3F6A58] focus:outline-none min-h-[38px]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by priority"
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value as Priority | 'all')}
            className="rounded-lg bg-white border border-[#DEDCD4] pl-3 pr-7 py-2 text-xs text-[#242422] min-h-[38px] cursor-pointer"
          >
            <option value="all">All priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select
            aria-label="Sort backlog"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'priority' | 'title')}
            className="rounded-lg bg-white border border-[#DEDCD4] pl-3 pr-7 py-2 text-xs text-[#242422] min-h-[38px] cursor-pointer"
          >
            <option value="newest">Newest</option>
            <option value="priority">Priority</option>
            <option value="title">A–Z</option>
          </select>
          <button
            type="button"
            onClick={() => setShowDone((v) => !v)}
            className={`px-3 py-2 rounded-lg text-xs font-medium min-h-[38px] border cursor-pointer whitespace-nowrap shrink-0 ${
              showDone
                ? 'bg-[#ECFDF3] border-[#16A34A] text-[#166534]'
                : 'bg-white border-[#DEDCD4] text-[#66645D]'
            }`}
          >
            {showDone ? 'Showing solved' : 'Hide solved'}
          </button>
        </div>
      </div>

      {/* Category-Tinted Backlog Row Cards (Solved moved to bottom with vivid green border) */}
      {visibleItems.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#DEDCD4] p-10 text-center">
          <p className="font-display text-lg text-[#242422]">Nothing matches here</p>
          <p className="mt-1 text-xs text-[#66645D]">
            Add a fresh item above or clear your filters to see saved items.
          </p>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {visibleItems.map((item) => {
            const cat = item.categoryId ? categoryMap.get(item.categoryId) : undefined;
            const catMeta = cat ? DATE_COLOR_META[cat.colorKey] : undefined;
            const cardBg = item.done
              ? SOLVED_BG
              : cat
                ? CARD_TINT_BY_COLOR[cat.colorKey]
                : '#FFFFFF';

            return (
              <li
                key={item.id}
                data-solved={item.done ? 'true' : 'false'}
                className={`rounded-2xl p-4 md:px-5 space-y-2.5 transition-all ${
                  item.done
                    ? 'border-2 border-[#16A34A] shadow-[0_0_0_2px_rgba(22,163,74,0.12)]'
                    : 'border border-[#DEDCD4]'
                }`}
                style={{
                  backgroundColor: cardBg,
                  borderColor: !item.done && catMeta ? catMeta.border : undefined,
                }}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    {/* Vivid emerald solved checkmark */}
                    <button
                      type="button"
                      onClick={() => onUpdateItem(item.id, { done: !item.done })}
                      aria-label={`Mark "${item.title}" as ${item.done ? 'open' : 'solved'}`}
                      aria-pressed={item.done}
                      className="min-w-[34px] min-h-[34px] -m-1.5 mt-[-2px] inline-flex items-center justify-center rounded-full shrink-0 cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]"
                    >
                      <span
                        className={`w-[22px] h-[22px] rounded-full inline-flex items-center justify-center transition-all ${
                          item.done
                            ? 'bg-[#16A34A] border-2 border-[#15803D] text-white shadow-[0_0_0_3px_rgba(22,163,74,0.22)]'
                            : 'bg-white border-2 border-[#A6A298] text-transparent group-hover:border-[#16A34A] group-hover:bg-[#ECFDF3] group-hover:text-[#16A34A]/60'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    </button>

                    <div className="min-w-0 space-y-1">
                      <p
                        className={`text-sm font-semibold leading-snug ${
                          item.done
                            ? 'text-[#166534] line-through decoration-[#16A34A]/65'
                            : 'text-[#242422]'
                        }`}
                      >
                        {item.title}
                      </p>
                      {item.note && (
                        <p
                          className={`text-xs leading-relaxed ${
                            item.done ? 'text-[#166534]/80' : 'text-[#5C5951]'
                          }`}
                        >
                          {item.note}
                        </p>
                      )}
                      <div
                        className={`text-[11px] flex flex-wrap items-center gap-2 pt-0.5 ${
                          item.done ? 'text-[#15803D]' : 'text-[#5C5951]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1 font-medium">
                          <BacklogCategoryIcon
                            iconKey={cat?.iconKey ?? 'others'}
                            className="w-3.5 h-3.5 shrink-0"
                            color={item.done ? '#15803D' : catMeta?.hex ?? '#6E6B63'}
                          />
                          <span>{cat?.label ?? 'Others'}</span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="capitalize">{item.priority} priority</span>
                        {item.done && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-[#15803D]">Solved</span>
                          </>
                        )}
                        {item.scheduledDate && (
                          <>
                            <span aria-hidden="true">·</span>
                            <button
                              type="button"
                              onClick={() => onOpenDate(item.scheduledDate!)}
                              className="inline-flex items-center gap-1 font-mono-num text-[#3F6A58] hover:underline cursor-pointer"
                            >
                              <Calendar className="w-3 h-3" />
                              Scheduled {item.scheduledDate}
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 pl-8 sm:pl-0 flex-wrap">
                    <select
                      aria-label={`Category for "${item.title}"`}
                      value={item.categoryId ?? ''}
                      onChange={(e) => {
                        if (e.target.value === '__manage__') {
                          setShowCategoryModal(true);
                          return;
                        }
                        onUpdateItem(item.id, { categoryId: e.target.value || undefined });
                      }}
                      className="rounded-md bg-white border border-[#DEDCD4] pl-2 pr-6 py-1 text-[11px] font-medium text-[#242422] min-h-[34px] cursor-pointer"
                    >
                      <option value="">Others</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                      <option value="__manage__">+ Manage…</option>
                    </select>
                    <input
                      type="date"
                      aria-label={`Schedule "${item.title}"`}
                      value={item.scheduledDate ?? ''}
                      onChange={(e) =>
                        onUpdateItem(item.id, { scheduledDate: e.target.value || undefined })
                      }
                      title="Schedule on calendar"
                      className="rounded-md bg-white border border-[#DEDCD4] px-2 py-1 text-[11px] font-mono-num text-[#242422] min-h-[34px]"
                    />
                    <button
                      type="button"
                      onClick={() => onUpdateItem(item.id, { scheduledDate: todayKey })}
                      className="px-2.5 py-1.5 rounded-md bg-white border border-[#DEDCD4] text-[11px] font-medium text-[#242422] hover:bg-[#ECEAE4] min-h-[34px] whitespace-nowrap cursor-pointer"
                    >
                      Today
                    </button>
                    {activeProjects.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setPromotingId(promotingId === item.id ? null : item.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#E8F0EC] text-[#284639] text-[11px] font-medium hover:bg-[#D4E4DC] min-h-[34px] whitespace-nowrap cursor-pointer"
                      >
                        <ArrowUpRight className="w-3 h-3" />
                        <span>Move to Planner</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteItem(item.id)}
                      aria-label={`Delete "${item.title}"`}
                      className="min-w-[34px] min-h-[34px] inline-flex items-center justify-center rounded-md text-[#7D7970] hover:bg-[#FBECEF] hover:text-[#8F3A47] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {promotingId === item.id && (
                  <div className="ml-8 p-3 rounded-xl bg-white/90 border border-[#E2DFD7] flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-medium text-[#57544D]">Pick an active project:</span>
                    {activeProjects.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          onPromoteToProject(item.id, p.id);
                          setPromotingId(null);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#FAF9F6] border border-[#DEDCD4] font-medium text-[#242422] hover:border-[#3F6A58] hover:bg-[#E8F0EC] cursor-pointer"
                      >
                        {p.title}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setPromotingId(null)}
                      className="px-2 py-1 text-[#66645D] hover:text-[#242422] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {showCategoryModal && (
        <BacklogCategoryManagerModal
          categories={categories}
          onClose={() => setShowCategoryModal(false)}
          onAddCategory={onAddCategory}
          onUpdateCategory={onUpdateCategory}
          onDeleteCategory={onDeleteCategory}
        />
      )}
    </div>
  );
};
