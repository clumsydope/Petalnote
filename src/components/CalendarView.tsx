import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, Circle, X } from 'lucide-react';
import type { BacklogItem, DailyEntry, DateColorKey, Project } from '../types/journal';
import {
  DATE_COLOR_META,
  formatDateKey,
  getDateColorInfo,
  getDayDisplayLabel,
  getMonthGrid,
  getMonthSummary,
  getTasksAndBacklogForDate,
  MOOD_META,
} from '../utils/journalLogic';
import { MoodFaceSvg } from './MoodIcon';

interface CalendarViewProps {
  entries: Record<string, DailyEntry>;
  dateTags: Record<string, DateColorKey>;
  projects: Project[];
  backlog: BacklogItem[];
  onSetDateTag: (dateKey: string, color: DateColorKey | null) => void;
  onOpenDailyEntry: (dateKey: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const CalendarView: React.FC<CalendarViewProps> = ({
  entries,
  dateTags,
  projects,
  backlog,
  onSetDateTag,
  onOpenDailyEntry,
}) => {
  const today = useMemo(() => new Date(), []);
  const todayKey = useMemo(() => formatDateKey(today), [today]);

  const [cursorYear, setCursorYear] = useState(today.getFullYear());
  const [cursorMonth, setCursorMonth] = useState(today.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);
  const [colorFilter, setColorFilter] = useState<DateColorKey | 'all'>('all');

  const monthLabel = useMemo(
    () => new Date(cursorYear, cursorMonth, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    [cursorYear, cursorMonth],
  );

  const cells = useMemo(() => getMonthGrid(cursorYear, cursorMonth), [cursorYear, cursorMonth]);
  const summary = useMemo(
    () => getMonthSummary(cursorYear, cursorMonth, entries, dateTags),
    [cursorYear, cursorMonth, entries, dateTags],
  );

  const goPrevMonth = () => {
    if (cursorMonth === 0) {
      setCursorYear((y) => y - 1);
      setCursorMonth(11);
    } else {
      setCursorMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (cursorMonth === 11) {
      setCursorYear((y) => y + 1);
      setCursorMonth(0);
    } else {
      setCursorMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    setCursorYear(today.getFullYear());
    setCursorMonth(today.getMonth());
    setSelectedDateKey(todayKey);
  };

  const selectedEntry = entries[selectedDateKey];
  const selectedTag = dateTags[selectedDateKey] ?? selectedEntry?.dateColor ?? null;
  const selectedDisplay = getDayDisplayLabel(selectedDateKey);
  const selectedLinked = useMemo(
    () => getTasksAndBacklogForDate(selectedDateKey, projects, backlog),
    [selectedDateKey, projects, backlog],
  );

  const stripHtml = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-5 md:py-7 space-y-5">
      {/* Header & Summary */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-[#242422]">
            {monthLabel}
          </h1>
          <p className="mt-1 text-xs text-[#66645D] font-mono-num">
            {summary.entriesCount} journal pages · {summary.coloredCount} color-coded dates
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrevMonth}
            aria-label="Previous month"
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg bg-white border border-[#DEDCD4] text-[#242422] hover:bg-[#ECEAE4] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goToday}
            className="px-4 py-2 min-h-[40px] rounded-lg bg-white border border-[#DEDCD4] text-xs font-medium text-[#242422] hover:bg-[#ECEAE4] cursor-pointer"
          >
            Today
          </button>
          <button
            type="button"
            onClick={goNextMonth}
            aria-label="Next month"
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg bg-white border border-[#DEDCD4] text-[#242422] hover:bg-[#ECEAE4] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Color-Code Filter Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1" role="group" aria-label="Filter calendar by color code">
        <button
          type="button"
          onClick={() => setColorFilter('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
            colorFilter === 'all'
              ? 'bg-[#242422] text-white'
              : 'bg-white border border-[#DEDCD4] text-[#57544D] hover:bg-[#F2F0EA]'
          }`}
        >
          All dates
        </button>
        {(Object.keys(DATE_COLOR_META) as DateColorKey[]).map((key) => {
          const meta = DATE_COLOR_META[key];
          const active = colorFilter === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setColorFilter(active ? 'all' : key)}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] transition-colors ${
                active ? 'ring-2 ring-offset-1 ring-[#242422]' : 'border border-[#DEDCD4] bg-white hover:bg-[#F7F6F2]'
              }`}
              style={active ? { backgroundColor: meta.softBg, color: meta.text } : undefined}
            >
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: meta.hex }} />
              <span>{meta.label}</span>
              <span className="font-mono-num opacity-70">{summary.colorCounts[key]}</span>
            </button>
          );
        })}
      </div>

      {/* Main Split: Calendar Grid + Selected Date Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 rounded-2xl bg-white border border-[#DEDCD4] overflow-hidden">
          <div className="grid grid-cols-7 border-b border-[#ECEAE4] bg-[#FAF9F6]">
            {WEEKDAYS.map((wd) => (
              <div
                key={wd}
                className="py-2.5 text-center text-[11px] font-semibold text-[#66645D] tracking-wide"
              >
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {cells.map((cell) => {
              const entry = entries[cell.dateKey];
              const colorInfo = getDateColorInfo(cell.dateKey, entries, dateTags);
              const colorMeta = colorInfo ? DATE_COLOR_META[colorInfo.colorKey] : null;
              const isToday = cell.dateKey === todayKey;
              const isSelected = cell.dateKey === selectedDateKey;
              const matchesFilter = colorFilter === 'all' || colorInfo?.colorKey === colorFilter;
              const linked = getTasksAndBacklogForDate(cell.dateKey, projects, backlog);
              const dueCount = linked.projectTasks.length + linked.backlogItems.length;

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  onClick={() => setSelectedDateKey(cell.dateKey)}
                  aria-label={`${cell.dateKey}${colorMeta ? `, ${colorMeta.label}` : ''}${entry?.title ? `, ${entry.title}` : ''}`}
                  className={`relative min-h-[72px] md:min-h-[96px] p-1.5 md:p-2 text-left border-b border-r border-[#F0EDE6] flex flex-col justify-between transition-colors cursor-pointer ${
                    !cell.inCurrentMonth ? 'opacity-40' : ''
                  } ${!matchesFilter ? 'opacity-25' : ''} ${
                    isSelected ? 'ring-2 ring-inset ring-[#3F6A58] z-10' : 'hover:bg-[#FAF9F5]'
                  }`}
                  style={
                    colorMeta && matchesFilter && cell.inCurrentMonth
                      ? { backgroundColor: `${colorMeta.softBg}CC` }
                      : undefined
                  }
                >
                  <div className="flex items-center justify-between gap-1 w-full">
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 text-xs font-mono-num font-medium rounded-full ${
                        isToday ? 'bg-[#3F6A58] text-white' : 'text-[#242422]'
                      }`}
                    >
                      {cell.dayNumber}
                    </span>
                    {entry?.mood && (
                      <span className="hidden sm:inline-flex" title={MOOD_META[entry.mood].label}>
                        <MoodFaceSvg mood={entry.mood} size={18} active />
                      </span>
                    )}
                  </div>

                  <div className="w-full space-y-0.5 mt-1">
                    {entry?.title && (
                      <p className="hidden md:block text-[10px] leading-tight font-medium text-[#3A3833] truncate">
                        {entry.title}
                      </p>
                    )}
                    <div className="flex items-center gap-1 flex-wrap">
                      {colorMeta && (
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: colorMeta.hex }}
                        />
                      )}
                      {dueCount > 0 && (
                        <span className="text-[10px] font-mono-num text-[#57544D]">
                          {dueCount} due
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Date Detail Side Panel */}
        <aside className="lg:col-span-4 rounded-2xl bg-white border border-[#DEDCD4] p-5 space-y-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-mono-num text-[#66645D]">{selectedDisplay.monthYear}</p>
              <h2 className="font-display text-2xl font-semibold text-[#242422] mt-0.5">
                {selectedDisplay.weekday}, {selectedDisplay.day}
              </h2>
            </div>
            {selectedEntry?.mood && (
              <div className="flex flex-col items-center gap-0.5">
                <MoodFaceSvg mood={selectedEntry.mood} size={34} active />
                <span className="text-[10px] font-medium text-[#66645D]">
                  {MOOD_META[selectedEntry.mood].label}
                </span>
              </div>
            )}
          </div>

          {/* Color-code selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#57544D]">Color-code this date</span>
              {selectedTag && (
                <button
                  type="button"
                  onClick={() => onSetDateTag(selectedDateKey, null)}
                  className="inline-flex items-center gap-1 text-[11px] text-[#66645D] hover:text-[#242422] cursor-pointer"
                >
                  <X className="w-3 h-3" />
                  Clear
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {(Object.keys(DATE_COLOR_META) as DateColorKey[]).map((key) => {
                const meta = DATE_COLOR_META[key];
                const active = selectedTag === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onSetDateTag(selectedDateKey, active ? null : key)}
                    className={`flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-left transition-colors min-h-[38px] cursor-pointer ${
                      active
                        ? 'ring-2 ring-inset ring-[#242422]'
                        : 'bg-[#FAF9F6] border border-[#EAE7DF] hover:bg-[#F2F0EA]'
                    }`}
                    style={active ? { backgroundColor: meta.softBg, color: meta.text } : undefined}
                  >
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: meta.hex }} />
                    <span className="truncate">{meta.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Journal Entry Preview */}
          <div className="pt-4 border-t border-[#ECEAE4] space-y-2">
            <h3 className="text-xs font-semibold text-[#57544D]">Journal entry</h3>
            {selectedEntry && (selectedEntry.title || selectedEntry.richTextHtml || selectedEntry.nodes.length > 0) ? (
              <div className="space-y-1.5">
                <p className="font-display text-base font-medium text-[#242422]">
                  {selectedEntry.title || 'Untitled page'}
                </p>
                {selectedEntry.richTextHtml && (
                  <p className="text-xs text-[#66645D] leading-relaxed line-clamp-3">
                    {stripHtml(selectedEntry.richTextHtml)}
                  </p>
                )}
                <p className="text-[11px] text-[#7D7970] font-mono-num">
                  {selectedEntry.nodes.length} canvas items · {selectedEntry.arrows.length} arrows
                </p>
              </div>
            ) : (
              <p className="text-xs text-[#7D7970] leading-relaxed">
                No journal page yet for this day. Start writing or drop in a cute preset template.
              </p>
            )}
          </div>

          {/* Linked Tasks & Backlog */}
          {(selectedLinked.projectTasks.length > 0 || selectedLinked.backlogItems.length > 0) && (
            <div className="pt-4 border-t border-[#ECEAE4] space-y-2">
              <h3 className="text-xs font-semibold text-[#57544D]">Scheduled items</h3>
              <ul className="space-y-2">
                {selectedLinked.projectTasks.map(({ projectTitle, projectColor, task }) => (
                  <li key={task.id} className="flex items-start gap-2 text-xs">
                    {task.done ? (
                      <CheckCircle2 className="w-4 h-4 text-[#3F6A58] shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-[#9A978D] shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <p className={task.done ? 'line-through text-[#8E8B82]' : 'text-[#242422] font-medium'}>
                        {task.title}
                      </p>
                      <p className="text-[11px] text-[#66645D]" style={{ color: DATE_COLOR_META[projectColor].text }}>
                        {projectTitle}
                      </p>
                    </div>
                  </li>
                ))}
                {selectedLinked.backlogItems.map((item) => (
                  <li key={item.id} className="flex items-start gap-2 text-xs">
                    <Circle className="w-4 h-4 text-[#C68B2C] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-[#242422] font-medium">{item.title}</p>
                      <p className="text-[11px] text-[#66645D]">Backlog reminder</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button
            type="button"
            onClick={() => onOpenDailyEntry(selectedDateKey)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#3F6A58] py-2.5 px-4 text-sm font-medium text-white hover:bg-[#2F5244] transition-colors min-h-[44px] cursor-pointer"
          >
            <span>Open Diary Entry</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </aside>
      </div>
    </div>
  );
};
