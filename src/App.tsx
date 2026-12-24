import React, { useMemo, useState } from 'react';
import { BookOpen, CalendarDays, Inbox, Route } from 'lucide-react';
import { BackupModal } from './components/BackupModal';
import { BacklogView } from './components/BacklogView';
import { CalendarView } from './components/CalendarView';
import { DailyEntryView } from './components/DailyEntryView';
import { LinearPlannerView } from './components/LinearPlannerView';
import { OfflineIndicator, PWAInstallButton } from './components/PWAControls';
import { useJournalStore } from './hooks/useJournalStore';
import type { AppView } from './types/journal';
import {
  DEFAULT_BACKLOG_CATEGORIES,
  formatDateKey,
  getTasksAndBacklogForDate,
} from './utils/journalLogic';

const NAV_ITEMS: Array<{
  id: AppView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  tabBg: string;
  tabActiveBg: string;
  tabText: string;
}> = [
  {
    id: 'daily',
    label: 'Diary',
    icon: BookOpen,
    tabBg: '#466A5B',
    tabActiveBg: '#365C4B',
    tabText: '#FCF8EE',
  },
  {
    id: 'calendar',
    label: 'Calendar',
    icon: CalendarDays,
    tabBg: '#996A1E',
    tabActiveBg: '#825712',
    tabText: '#FCF8EE',
  },
  {
    id: 'planner',
    label: 'Planner',
    icon: Route,
    tabBg: '#45678E',
    tabActiveBg: '#335378',
    tabText: '#FCF8EE',
  },
  {
    id: 'backlog',
    label: 'Backlog',
    icon: Inbox,
    tabBg: '#9E5261',
    tabActiveBg: '#873F4E',
    tabText: '#FCF8EE',
  },
];

export default function App() {
  const todayKey = useMemo(() => formatDateKey(new Date()), []);
  const [activeView, setActiveView] = useState<AppView>('daily');
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);
  const [showBackup, setShowBackup] = useState(false);

  const store = useJournalStore();
  const activeEntry = store.getEntry(selectedDateKey);
  const activeDateTag = store.state.dateTags[selectedDateKey] ?? activeEntry.dateColor ?? null;
  const linkedForDay = useMemo(
    () => getTasksAndBacklogForDate(selectedDateKey, store.state.projects, store.state.backlog),
    [selectedDateKey, store.state.projects, store.state.backlog],
  );

  const openDateInDaily = (dateKey: string) => {
    setSelectedDateKey(dateKey);
    setActiveView('daily');
  };

  return (
    <div className="min-h-screen flex flex-col desk-linen text-[#262129]">
      {/* Mobile Compact Purple Cloth Top Header (48px + 66px bottom bookmarks = 114px <= 15% of 844px) */}
      <header className="md:hidden sticky top-0 z-30 h-[48px] bg-[#4A3358] border-b border-[#382544] shadow-sm">
        <div className="h-full px-4 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setActiveView('daily')}
            className="font-display text-lg font-semibold tracking-tight text-[#FCF7EC] whitespace-nowrap shrink-0 cursor-pointer"
          >
            PetalNote
          </button>
          <div className="shrink-0">
            <PWAInstallButton onOpenBackup={() => setShowBackup(true)} compact={true} />
          </div>
        </div>
      </header>

      {/* Main Physical Hardcover Journal Wrapper (Spine on RIGHT, Cutout Paper Tabs on LEFT) */}
      <div className="flex-1 w-full max-w-[1480px] mx-auto px-0 md:pl-16 md:pr-8 md:py-7 flex items-stretch">
        {/* Bound Purple Hardcover Frame (extra binding margin on RIGHT spine) */}
        <div className="journal-cover flex-1 min-w-0 md:rounded-[20px] md:p-4 md:pl-5 md:pr-9 relative flex flex-col">
          {/* Subtle decorative stitched bookcloth perimeter (desktop only) */}
          <div
            aria-hidden="true"
            className="hidden md:block pointer-events-none absolute inset-2.5 rounded-[14px] journal-stitch"
          />

          {/* Quiet Top Strip on the Purple Cover (Desktop: wordmark + Backup & App) */}
          <div className="hidden md:flex relative z-10 items-center justify-between gap-8 px-2 pb-3">
            <button
              type="button"
              onClick={() => setActiveView('daily')}
              className="font-display text-2xl font-semibold tracking-tight text-[#FCF7EC] whitespace-nowrap shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
            >
              PetalNote
            </button>
            <div className="shrink-0">
              <PWAInstallButton onOpenBackup={() => setShowBackup(true)} compact={false} />
            </div>
          </div>

          {/* Open Cream Cotton Notebook Page + Integrated Sticky Left Cutout Paper Tabs */}
          <div className="relative z-10 flex-1 min-w-0 flex items-stretch">
            {/* Desktop Sticky Cutout Paper Bookmark Tabs — physically fused into left edge of the page */}
            <nav
              aria-label="Primary navigation"
              className="hidden md:flex flex-col gap-2 sticky top-4 self-start z-30 -ml-[54px] -mr-[1px] pt-12 w-[55px] shrink-0"
            >
              {NAV_ITEMS.map(({ id, label, tabBg, tabActiveBg, tabText }) => {
                const active = activeView === id;
                return (
                  <div
                    key={id}
                    className={`bookmark-paper-wrap ${
                      active ? '-translate-x-1.5 z-20' : 'translate-x-0 hover:-translate-x-1 z-10'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveView(id)}
                      aria-current={active ? 'page' : undefined}
                      style={{
                        backgroundColor: active ? tabActiveBg : tabBg,
                        color: tabText,
                      }}
                      className={`bookmark-paper-btn relative w-full flex items-center justify-center pl-2.5 pr-2 py-5 min-h-[118px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCF7EC] ${
                        active
                          ? 'opacity-100 ring-1 ring-inset ring-[#FCF8EE]/40'
                          : 'opacity-92 hover:opacity-100'
                      }`}
                    >
                      {/* Seamless cream page-cut bridge along right edge for active tab */}
                      {active && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute right-0 inset-y-0 w-[4px] bg-[#FCF7EC]/35"
                        />
                      )}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-2 left-[9px] right-1.5 border border-dashed border-[#FCF8EE]/32 rounded-l-md"
                      />
                      <span className="bookmark-spine-text font-hand text-[22px] font-bold leading-none tracking-wide whitespace-nowrap">
                        {label}
                      </span>
                    </button>
                  </div>
                );
              })}
            </nav>

            <main className="relative z-10 flex-1 min-w-0 journal-page md:rounded-l-[14px] md:rounded-r-[6px] pb-24 md:pb-8 flex flex-col">
              {/* 1.5s ease-in-out right-spine-hinged opening page stage */}
              <div className="page-turn-stage flex-1 min-w-0">
                <div key={activeView} className="page-open-anim min-w-0">
                  {activeView === 'daily' && (
                    <DailyEntryView
                      dateKey={selectedDateKey}
                      onChangeDate={setSelectedDateKey}
                      entry={activeEntry}
                      dateTag={activeDateTag}
                      onSetDateTag={(color) => store.setDateTag(selectedDateKey, color)}
                      onUpdateEntry={(updater, recordUndo) =>
                        store.updateEntry(selectedDateKey, updater, recordUndo)
                      }
                      onApplyTemplate={(tpl, mode) =>
                        store.applyTemplateToDate(selectedDateKey, tpl, mode)
                      }
                      onUndo={() => store.undoEntry(selectedDateKey)}
                      onRedo={() => store.redoEntry(selectedDateKey)}
                      canUndo={store.canUndo(selectedDateKey)}
                      canRedo={store.canRedo(selectedDateKey)}
                      linkedTaskCount={
                        linkedForDay.projectTasks.length + linkedForDay.backlogItems.length
                      }
                      onJumpToCalendar={() => setActiveView('calendar')}
                    />
                  )}

                  {activeView === 'calendar' && (
                    <CalendarView
                      entries={store.state.entries}
                      dateTags={store.state.dateTags}
                      projects={store.state.projects}
                      backlog={store.state.backlog}
                      onSetDateTag={store.setDateTag}
                      onOpenDailyEntry={openDateInDaily}
                    />
                  )}

                  {activeView === 'planner' && (
                    <LinearPlannerView
                      projects={store.state.projects}
                      fields={store.state.plannerFields ?? []}
                      onAddProject={store.addProject}
                      onUpdateProject={store.updateProject}
                      onDeleteProject={store.deleteProject}
                      onArchiveProject={store.archiveProject}
                      onRestoreProject={store.restoreProject}
                      onAddTask={store.addProjectTask}
                      onUpdateTask={store.updateProjectTask}
                      onToggleTask={store.toggleProjectTask}
                      onDeleteTask={store.deleteProjectTask}
                      onSendTaskToBacklog={store.sendTaskToBacklog}
                      onAddField={store.addPlannerField}
                      onUpdateField={store.updatePlannerField}
                      onDeleteField={store.deletePlannerField}
                    />
                  )}

                  {activeView === 'backlog' && (
                    <BacklogView
                      items={store.state.backlog}
                      categories={store.state.backlogCategories ?? DEFAULT_BACKLOG_CATEGORIES}
                      projects={store.state.projects}
                      onAddItem={store.addBacklogItem}
                      onUpdateItem={store.updateBacklogItem}
                      onDeleteItem={store.deleteBacklogItem}
                      onPromoteToProject={store.promoteBacklogItem}
                      onAddCategory={store.addBacklogCategory}
                      onUpdateCategory={store.updateBacklogCategory}
                      onDeleteCategory={store.deleteBacklogCategory}
                      onOpenDate={openDateInDaily}
                    />
                  )}
                </div>
              </div>

              {/* Quiet Cream Page Footer (Desktop) */}
              <footer className="hidden md:block border-t border-[#E6DCC8] mx-6 mt-6 pt-4">
                <div className="flex items-center justify-between text-xs text-[#73695D]">
                  <span>PetalNote · Saved privately on this device</span>
                  <button
                    type="button"
                    onClick={() => setShowBackup(true)}
                    className="hover:text-[#262129] underline-offset-4 hover:underline cursor-pointer"
                  >
                    Export / Import backup &amp; Android install
                  </button>
                </div>
              </footer>
            </main>
          </div>
        </div>
      </div>

      {/* Mobile / Android Bottom Bookmark Navigation (Handwritten Caveat ribbon tabs peeking upward) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 pb-safe pointer-events-none"
      >
        <div className="relative bg-[#4A3358] border-t border-[#382544] px-2 pt-1.5 pointer-events-auto shadow-[0_-6px_18px_rgba(34,21,42,0.22)]">
          <div className="grid grid-cols-4 gap-1.5 items-end">
            {NAV_ITEMS.map(({ id, label, icon: Icon, tabBg, tabActiveBg, tabText }) => {
              const active = activeView === id;
              return (
                <div
                  key={id}
                  className={`bookmark-bottom-wrap ${
                    active ? '-translate-y-2.5 z-20' : 'translate-y-0 z-10'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveView(id)}
                    aria-current={active ? 'page' : undefined}
                    style={{
                      backgroundColor: active ? tabActiveBg : tabBg,
                      color: tabText,
                    }}
                    className={`bookmark-bottom-btn w-full flex flex-col items-center justify-end min-h-[54px] pt-4 pb-2 px-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCF7EC] ${
                      active ? 'opacity-100 min-h-[60px]' : 'opacity-90'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 mb-0.5 opacity-95" />
                    <span className="font-hand text-[19px] font-bold leading-none whitespace-nowrap">
                      {label}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </nav>

      <BackupModal
        open={showBackup}
        onClose={() => setShowBackup(false)}
        exportJson={store.exportJson}
        importJson={store.importJson}
        resetToDemo={store.resetToDemo}
      />

      <OfflineIndicator />
    </div>
  );
}
