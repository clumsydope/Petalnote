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

const NAV_ITEMS: Array<{ id: AppView; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'daily', label: 'Diary', icon: BookOpen },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'planner', label: 'Planner', icon: Route },
  { id: 'backlog', label: 'Backlog', icon: Inbox },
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
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#242422]">
      {/* Desktop & Mobile Top Navigation Bar (Strict 3-zone contract) */}
      <header className="sticky top-0 z-30 h-[52px] md:h-[64px] bg-[#F7F6F2]/95 backdrop-blur-md border-b border-[#E3E0D8]">
        <div className="max-w-6xl mx-auto h-full px-4 md:px-6 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveView('daily')}
            className="font-display text-xl font-semibold tracking-tight text-[#242422] whitespace-nowrap shrink-0 cursor-pointer"
          >
            PetalNote
          </button>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
            {NAV_ITEMS.map(({ id, label }) => {
              const active = activeView === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveView(id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-[#3F6A58]' : 'text-[#5E5B53] hover:text-[#242422]'
                  }`}
                >
                  {label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-[#3F6A58]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <PWAInstallButton onOpenBackup={() => setShowBackup(true)} compact={false} />
          </div>
        </div>
      </header>

      {/* Main Content Area (padded bottom on mobile for thumb-zone tab bar) */}
      <main className="flex-1 pb-24 md:pb-12">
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
            onApplyTemplate={(tpl, mode) => store.applyTemplateToDate(selectedDateKey, tpl, mode)}
            onUndo={() => store.undoEntry(selectedDateKey)}
            onRedo={() => store.redoEntry(selectedDateKey)}
            canUndo={store.canUndo(selectedDateKey)}
            canRedo={store.canRedo(selectedDateKey)}
            linkedTaskCount={linkedForDay.projectTasks.length + linkedForDay.backlogItems.length}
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
      </main>

      {/* Quiet Desktop Footer */}
      <footer className="hidden md:block border-t border-[#E6E3DB] py-5">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between text-xs text-[#737067]">
          <span>PetalNote · Saved privately on this device</span>
          <button
            type="button"
            onClick={() => setShowBackup(true)}
            className="hover:text-[#242422] underline-offset-4 hover:underline cursor-pointer"
          >
            Export / Import backup &amp; Android install
          </button>
        </div>
      </footer>

      {/* Mobile / Android Bottom Thumb-Zone Navigation (64px + top 52px = 116px <= 15% of 844px) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#DEDCD4] pb-safe"
      >
        <div className="grid grid-cols-4 h-16 items-center">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeView === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveView(id)}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center justify-center min-h-[44px] gap-1 transition-colors cursor-pointer ${
                  active ? 'text-[#3F6A58]' : 'text-[#6D6A62]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-medium leading-none">{label}</span>
              </button>
            );
          })}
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
