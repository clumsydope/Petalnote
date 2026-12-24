import React, { useMemo, useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  Hash,
  Inbox,
  ListFilter,
  Plus,
  Route,
  Search,
  StickyNote,
  Table2,
  Trash2,
  Type,
  XCircle,
} from 'lucide-react';
import type {
  ArchiveOutcome,
  DateColorKey,
  PlannerFieldDef,
  PlannerFieldType,
  PlannerSelectOption,
  Priority,
  Project,
  ProjectStatus,
  ProjectTask,
} from '../types/journal';
import {
  calculateProjectProgress,
  DATE_COLOR_META,
  formatDateKey,
  sortTasksSolvedBottom,
} from '../utils/journalLogic';
import { PlannerFieldModal } from './PlannerFieldPopover';

type PlannerViewTab = 'table' | 'timeline' | 'archived';

const STATUS_LABELS: Record<ProjectStatus, string> = {
  planned: 'Planned',
  in_progress: 'In Progress',
  blocked: 'Blocked',
  done: 'Done',
};

const STATUS_ORDER: ProjectStatus[] = ['planned', 'in_progress', 'blocked', 'done'];

const STATUS_STYLE: Record<ProjectStatus, { bg: string; text: string; border: string }> = {
  planned: { bg: '#F2F0EA', text: '#55524B', border: '#DBD7CE' },
  in_progress: { bg: '#E8F0F8', text: '#2B4A73', border: '#BDD1E8' },
  blocked: { bg: '#FBECEF', text: '#8A3341', border: '#E7BDC4' },
  done: { bg: '#DCFCE7', text: '#166534', border: '#86EFAC' },
};

const PRIORITY_STYLE: Record<Priority, { bg: string; text: string; border: string }> = {
  low: { bg: '#F4F3EE', text: '#5C5A52', border: '#DFDDD5' },
  medium: { bg: '#FBF3DF', text: '#754F11', border: '#E8D19A' },
  high: { bg: '#FCEDE8', text: '#8E3722', border: '#ECC3B5' },
};

const SOLVED_ROW_BG = '#ECFDF3';
const SOLVED_BORDER_COLOR = '#16A34A';

const FIELD_ICON: Record<PlannerFieldType, React.ComponentType<{ className?: string }>> = {
  text: Type,
  number: Hash,
  date: Calendar,
  single_select: ListFilter,
};

interface LinearPlannerViewProps {
  projects: Project[];
  fields: PlannerFieldDef[];
  onAddProject: (input: {
    title: string;
    description: string;
    color: DateColorKey;
    status: ProjectStatus;
    startDate: string;
    targetDate: string;
  }) => void;
  onUpdateProject: (projectId: string, patch: Partial<Omit<Project, 'id' | 'tasks'>>) => void;
  onDeleteProject: (projectId: string) => void;
  onArchiveProject: (projectId: string, outcome: ArchiveOutcome) => void;
  onRestoreProject: (projectId: string) => void;
  onAddTask: (
    projectId: string,
    input: {
      title: string;
      note?: string;
      priority: Priority;
      status?: ProjectStatus;
    },
  ) => void;
  onUpdateTask: (
    projectId: string,
    taskId: string,
    patch: Partial<Omit<ProjectTask, 'id' | 'customValues'>> & {
      customValue?: { fieldId: string; value: string | number | undefined };
    },
  ) => void;
  onToggleTask: (projectId: string, taskId: string) => void;
  onDeleteTask: (projectId: string, taskId: string) => void;
  onSendTaskToBacklog: (projectId: string, taskId: string) => void;
  onAddField: (input: { name: string; type: PlannerFieldType; options?: PlannerSelectOption[] }) => void;
  onUpdateField: (fieldId: string, patch: Partial<Omit<PlannerFieldDef, 'id'>>) => void;
  onDeleteField: (fieldId: string) => void;
}

const getTaskStatus = (task: ProjectTask): ProjectStatus =>
  task.status ?? (task.done ? 'done' : 'planned');

interface SolvedCheckButtonProps {
  done: boolean;
  label: string;
  onClick: () => void;
  size?: 'sm' | 'md';
}

const SolvedCheckButton: React.FC<SolvedCheckButtonProps> = ({
  done,
  label,
  onClick,
  size = 'md',
}) => {
  const circleCls = size === 'sm' ? 'w-5 h-5' : 'w-[22px] h-[22px]';
  const iconCls = size === 'sm' ? 'w-3 h-3 stroke-[3]' : 'w-3.5 h-3.5 stroke-[3]';
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={done}
      className="min-w-[34px] min-h-[34px] -m-1.5 inline-flex items-center justify-center rounded-full shrink-0 cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]"
    >
      <span
        className={`${circleCls} rounded-full inline-flex items-center justify-center transition-all ${
          done
            ? 'bg-[#16A34A] border-2 border-[#15803D] text-white shadow-[0_0_0_3px_rgba(22,163,74,0.2)]'
            : 'bg-white border-2 border-[#A6A298] text-transparent group-hover:border-[#16A34A] group-hover:bg-[#ECFDF3] group-hover:text-[#16A34A]/60'
        }`}
      >
        <Check className={iconCls} />
      </span>
    </button>
  );
};

interface ArchiveDropdownProps {
  projectTitle: string;
  onArchive: (outcome: ArchiveOutcome) => void;
}

const ArchiveDropdown: React.FC<ArchiveDropdownProps> = ({ projectTitle, onArchive }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Archive ${projectTitle}`}
        className="inline-flex items-center gap-1 rounded-md bg-white border border-[#DEDCD4] hover:border-[#3F6A58] px-2.5 py-1 text-[11px] font-medium text-[#4A4842] cursor-pointer whitespace-nowrap"
      >
        <Archive className="w-3.5 h-3.5" />
        <span>Archive</span>
        <ChevronDown className="w-3 h-3 opacity-70" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} aria-hidden="true" />
          <div
            role="menu"
            className="absolute right-0 mt-1.5 z-40 w-44 rounded-xl bg-white border border-[#DEDCD4] shadow-lg py-1"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onArchive('done');
              }}
              className="w-full px-3 py-2 text-left text-xs font-medium text-[#166534] hover:bg-[#ECFDF3] flex items-center gap-2 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5 text-[#16A34A]" />
              <span>Archive as Done</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onArchive('dropped');
              }}
              className="w-full px-3 py-2 text-left text-xs font-medium text-[#8A3341] hover:bg-[#FBECEF] flex items-center gap-2 cursor-pointer"
            >
              <XCircle className="w-3.5 h-3.5 text-[#C96F7B]" />
              <span>Archive as Dropped</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export const LinearPlannerView: React.FC<LinearPlannerViewProps> = ({
  projects,
  fields,
  onAddProject,
  onUpdateProject,
  onDeleteProject,
  onArchiveProject,
  onRestoreProject,
  onAddTask,
  onUpdateTask,
  onToggleTask,
  onDeleteTask,
  onSendTaskToBacklog,
  onAddField,
  onUpdateField,
  onDeleteField,
}) => {
  const [viewTab, setViewTab] = useState<PlannerViewTab>('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'all'>('all');
  const [archiveFilter, setArchiveFilter] = useState<'all' | ArchiveOutcome>('all');
  const [showSolved, setShowSolved] = useState(true);
  const [collapsedProjects, setCollapsedProjects] = useState<Record<string, boolean>>({});
  const [showNewForm, setShowNewForm] = useState(false);

  const [fieldModal, setFieldModal] = useState<
    | { mode: 'create' }
    | { mode: 'edit'; field: PlannerFieldDef }
    | null
  >(null);

  const todayKey = formatDateKey(new Date());
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newColor, setNewColor] = useState<DateColorKey>('sage');
  const [newStart, setNewStart] = useState(todayKey);
  const [newTarget, setNewTarget] = useState(todayKey);

  const [taskDrafts, setTaskDrafts] = useState<
    Record<string, { title: string; note: string }>
  >({});

  const activeProjects = useMemo(
    () => projects.filter((p) => !p.archivedState),
    [projects],
  );
  const archivedProjects = useMemo(
    () =>
      projects
        .filter((p) => !!p.archivedState)
        .filter((p) => (archiveFilter === 'all' ? true : p.archivedState === archiveFilter))
        .sort((a, b) => (b.archivedAt ?? '').localeCompare(a.archivedAt ?? '')),
    [projects, archiveFilter],
  );
  const totalArchivedCount = useMemo(
    () => projects.filter((p) => !!p.archivedState).length,
    [projects],
  );

  const toggleProjectCollapse = (projectId: string) => {
    setCollapsedProjects((prev) => ({ ...prev, [projectId]: !prev[projectId] }));
  };

  const getDraft = (projectId: string) =>
    taskDrafts[projectId] ?? { title: '', note: '' };

  const updateDraft = (
    projectId: string,
    patch: Partial<{ title: string; note: string }>,
  ) => {
    setTaskDrafts((prev) => ({
      ...prev,
      [projectId]: { ...getDraft(projectId), ...patch },
    }));
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddProject({
      title: newTitle,
      description: newDesc,
      color: newColor,
      status: 'planned',
      startDate: newStart,
      targetDate: newTarget >= newStart ? newTarget : newStart,
    });
    setNewTitle('');
    setNewDesc('');
    setShowNewForm(false);
    if (viewTab === 'archived') setViewTab('table');
  };

  const taskMatchesFilters = (task: ProjectTask, projectTitle: string) => {
    if (!showSolved && task.done) return false;
    const status = getTaskStatus(task);
    if (statusFilter !== 'all' && status !== statusFilter) return false;
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const customText = Object.values(task.customValues ?? {})
        .map((v) => String(v))
        .join(' ');
      const hay = `${task.title} ${task.note ?? ''} ${projectTitle} ${status} ${customText}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  };

  const totalColCount = 5 + fields.length + 1; // Title (1), Status, Priority, Note, ...fields, Actions, +Add field

  const getSolvedCellShadow = (isFirst: boolean, isLast: boolean): string => {
    const parts = [
      `inset 0 2px 0 0 ${SOLVED_BORDER_COLOR}`,
      `inset 0 -2px 0 0 ${SOLVED_BORDER_COLOR}`,
    ];
    if (isFirst) parts.push(`inset 2px 0 0 0 ${SOLVED_BORDER_COLOR}`);
    if (isLast) parts.push(`inset -2px 0 0 0 ${SOLVED_BORDER_COLOR}`);
    return parts.join(', ');
  };

  const hasActiveFilter =
    searchQuery.trim().length > 0 || statusFilter !== 'all' || !showSolved;

  const totals = useMemo(() => {
    let total = 0;
    let solved = 0;
    for (const p of activeProjects) {
      total += p.tasks.length;
      solved += p.tasks.filter((t) => t.done).length;
    }
    return { total, solved };
  }, [activeProjects]);

  return (
    <div className="max-w-[1360px] mx-auto px-4 md:px-6 py-5 md:py-7 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-[#242422]">
            Planner
          </h1>
          <p className="mt-1 text-xs text-[#66645D]">
            {activeProjects.length} active {activeProjects.length === 1 ? 'project' : 'projects'} ·{' '}
            <span className="font-mono-num">
              {totals.solved}/{totals.total}
            </span>{' '}
            solved · {totalArchivedCount} archived
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNewForm((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#3F6A58] px-4 py-2 text-xs font-medium text-white hover:bg-[#2F5244] min-h-[40px] whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Unified Toolbar: View Tabs + Search & Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-[#E3E0D8]">
        <div
          className="inline-flex items-center gap-1 p-1 bg-[#ECEAE4] rounded-lg self-start shrink-0"
          role="tablist"
          aria-label="Planner view mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewTab === 'table'}
            onClick={() => setViewTab('table')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] ${
              viewTab === 'table'
                ? 'bg-white text-[#242422] shadow-xs'
                : 'text-[#66645D] hover:text-[#242422]'
            }`}
          >
            <Table2 className="w-3.5 h-3.5" />
            <span>Table</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewTab === 'timeline'}
            onClick={() => setViewTab('timeline')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] ${
              viewTab === 'timeline'
                ? 'bg-white text-[#242422] shadow-xs'
                : 'text-[#66645D] hover:text-[#242422]'
            }`}
          >
            <Route className="w-3.5 h-3.5" />
            <span>Timeline</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewTab === 'archived'}
            onClick={() => setViewTab('archived')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] ${
              viewTab === 'archived'
                ? 'bg-white text-[#242422] shadow-xs'
                : 'text-[#66645D] hover:text-[#242422]'
            }`}
          >
            <Archive className="w-3.5 h-3.5" />
            <span>Archived{totalArchivedCount > 0 ? ` (${totalArchivedCount})` : ''}</span>
          </button>
        </div>

        {viewTab !== 'archived' ? (
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:flex-initial min-w-[180px] sm:w-56">
              <Search className="w-3.5 h-3.5 text-[#87847B] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter items or notes..."
                aria-label="Filter planner items"
                className="w-full rounded-lg bg-white border border-[#DEDCD4] pl-8 pr-3 py-1.5 text-xs text-[#242422] focus:border-[#3F6A58] focus:outline-none min-h-[36px]"
              />
            </div>

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as ProjectStatus | 'all')}
              className="rounded-lg bg-white border border-[#DEDCD4] pl-3 pr-7 py-1.5 text-xs text-[#242422] min-h-[36px] cursor-pointer"
            >
              <option value="all">All statuses</option>
              {STATUS_ORDER.map((st) => (
                <option key={st} value={st}>
                  {STATUS_LABELS[st]}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setShowSolved((v) => !v)}
              aria-pressed={!showSolved}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium min-h-[36px] whitespace-nowrap shrink-0 cursor-pointer ${
                showSolved
                  ? 'bg-white border-[#DEDCD4] text-[#4E4C46] hover:border-[#16A34A]'
                  : 'bg-[#ECFDF3] border-[#16A34A] text-[#166534]'
              }`}
            >
              {showSolved ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{showSolved ? 'Hide solved' : 'Show solved'}</span>
            </button>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setShowSolved(true);
                }}
                className="text-xs font-medium text-[#3F6A58] hover:underline px-1.5 py-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-1.5" role="group" aria-label="Filter archived projects">
            {(['all', 'done', 'dropped'] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setArchiveFilter(opt)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border capitalize cursor-pointer min-h-[34px] ${
                  archiveFilter === opt
                    ? opt === 'done'
                      ? 'bg-[#ECFDF3] border-[#16A34A] text-[#166534]'
                      : opt === 'dropped'
                        ? 'bg-[#FBECEF] border-[#C96F7B] text-[#8A3341]'
                        : 'bg-[#242422] border-[#242422] text-white'
                    : 'bg-white border-[#DEDCD4] text-[#5C5951] hover:border-[#3F6A58]'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Collapsible New Project Form */}
      {showNewForm && (
        <form
          onSubmit={handleCreateProject}
          className="rounded-2xl bg-white border border-[#DEDCD4] p-5 space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#57544D]">Project title</span>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Spring Sketchbook Series"
                className="w-full rounded-lg bg-[#FAF9F6] border border-[#DEDCD4] px-3 py-2 text-sm text-[#242422] focus:bg-white focus:border-[#3F6A58] focus:outline-none min-h-[42px]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#57544D]">Short description</span>
              <input
                type="text"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="What is the finish line?"
                className="w-full rounded-lg bg-[#FAF9F6] border border-[#DEDCD4] px-3 py-2 text-sm text-[#242422] focus:bg-white focus:border-[#3F6A58] focus:outline-none min-h-[42px]"
              />
            </label>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-[#57544D]">Start</span>
                <input
                  type="date"
                  value={newStart}
                  onChange={(e) => setNewStart(e.target.value)}
                  className="rounded-lg bg-[#FAF9F6] border border-[#DEDCD4] px-3 py-2 text-xs font-mono-num text-[#242422] min-h-[38px]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-[#57544D]">Target</span>
                <input
                  type="date"
                  value={newTarget}
                  onChange={(e) => setNewTarget(e.target.value)}
                  className="rounded-lg bg-[#FAF9F6] border border-[#DEDCD4] px-3 py-2 text-xs font-mono-num text-[#242422] min-h-[38px]"
                />
              </label>
              <div className="space-y-1">
                <span className="text-xs font-medium text-[#57544D] block">Accent</span>
                <div className="flex items-center gap-1.5 h-[38px]">
                  {(Object.keys(DATE_COLOR_META) as DateColorKey[]).map((k) => (
                    <button
                      key={k}
                      type="button"
                      aria-label={`Project color ${DATE_COLOR_META[k].label}`}
                      onClick={() => setNewColor(k)}
                      className={`w-6 h-6 rounded-full cursor-pointer ${
                        newColor === k ? 'ring-2 ring-offset-2 ring-[#242422]' : ''
                      }`}
                      style={{ backgroundColor: DATE_COLOR_META[k].hex }}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowNewForm(false)}
                className="px-4 py-2 rounded-lg text-xs font-medium text-[#66645D] hover:bg-[#ECEAE4] min-h-[40px] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#3F6A58] text-white text-xs font-medium hover:bg-[#2F5244] min-h-[40px] cursor-pointer"
              >
                Create Project
              </button>
            </div>
          </div>
        </form>
      )}

      {/* ==================== ARCHIVED TAB ==================== */}
      {viewTab === 'archived' ? (
        archivedProjects.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#DEDCD4] p-12 text-center">
            <Archive className="w-7 h-7 text-[#9A968D] mx-auto mb-2.5" />
            <p className="font-display text-lg text-[#242422]">No archived projects yet</p>
            <p className="mt-1 text-xs text-[#66645D]">
              Use the Archive dropdown on any project header to file it away as Done or Dropped.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {archivedProjects.map((project) => {
              const pColor = DATE_COLOR_META[project.color];
              const progress = calculateProjectProgress(project.tasks);
              const isDone = project.archivedState === 'done';

              return (
                <article
                  key={project.id}
                  data-archived-state={project.archivedState}
                  className={`rounded-2xl p-5 space-y-3 ${
                    isDone
                      ? 'bg-[#ECFDF3] border-2 border-[#16A34A]'
                      : 'bg-[#FAF8F6] border border-[#DFC9CC]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: isDone ? '#16A34A' : pColor.hex }}
                        />
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold border ${
                            isDone
                              ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#166534]'
                              : 'bg-[#FBECEF] border-[#E7BDC4] text-[#8A3341]'
                          }`}
                        >
                          {isDone ? (
                            <Check className="w-3 h-3 stroke-[3]" />
                          ) : (
                            <XCircle className="w-3 h-3" />
                          )}
                          <span>{isDone ? 'Archived · Done' : 'Archived · Dropped'}</span>
                        </span>
                        <span className="font-mono-num text-[#66645D]">
                          {progress.completed}/{progress.total} solved ({progress.percent}%)
                        </span>
                        {project.archivedAt && (
                          <span className="font-mono-num text-[#7D7970]">
                            · {project.archivedAt.slice(0, 10)}
                          </span>
                        )}
                      </div>
                      <h2 className="font-display text-xl font-semibold text-[#242422]">
                        {project.title}
                      </h2>
                      {project.description && (
                        <p className="text-xs text-[#5C5951] max-w-2xl">{project.description}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onRestoreProject(project.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-[#DEDCD4] hover:border-[#3F6A58] px-3 py-2 text-xs font-medium text-[#242422] cursor-pointer min-h-[38px]"
                      >
                        <ArchiveRestore className="w-3.5 h-3.5 text-[#3F6A58]" />
                        <span>Restore</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteProject(project.id)}
                        aria-label={`Delete archived project ${project.title}`}
                        className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-lg bg-white border border-[#E5BCC4] text-[#8F3A47] hover:bg-[#FBECEF] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {project.tasks.length > 0 && (
                    <div className="pt-2 border-t border-black/5 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[#4A4842]">
                      {sortTasksSolvedBottom(project.tasks).map((task) => (
                        <span
                          key={task.id}
                          className={task.done ? 'line-through text-[#166534]/80' : ''}
                        >
                          {task.done ? '✓ ' : '○ '}
                          {task.title}
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )
      ) : activeProjects.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#DEDCD4] p-10 text-center">
          <p className="font-display text-lg text-[#242422]">No active projects</p>
          <p className="mt-1 text-xs text-[#66645D]">
            Create a new project or restore one from the Archived tab.
          </p>
        </div>
      ) : viewTab === 'table' ? (
        /* ==================== TABLE VIEW (Unified Sheet: no Category, no Due Date, with Note) ==================== */
        <div className="rounded-2xl bg-white border border-[#DEDCD4] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-max border-collapse text-left">
              <thead>
                <tr className="bg-[#F6F4EE] border-b border-[#DEDCD4] text-[11px] font-semibold uppercase tracking-wider text-[#5C5951]">
                  <th
                    scope="col"
                    className="sticky left-0 z-20 bg-[#F6F4EE] px-3 py-2.5 min-w-[220px] sm:min-w-[280px] w-[220px] sm:w-[290px] border-r border-[#E6E3DB]"
                  >
                    <div className="flex items-center gap-2.5 pl-1">
                      <span
                        className="w-5 h-5 rounded-full bg-[#DCFCE7] text-[#16A34A] inline-flex items-center justify-center shrink-0"
                        title="Solved"
                      >
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                      <span>Title</span>
                    </div>
                  </th>
                  <th scope="col" className="px-2.5 py-2.5 min-w-[126px] w-[132px] border-r border-[#EAE7DF] whitespace-nowrap">
                    Status
                  </th>
                  <th scope="col" className="px-2.5 py-2.5 min-w-[108px] w-[112px] border-r border-[#EAE7DF] whitespace-nowrap">
                    Priority
                  </th>
                  <th scope="col" className="px-2.5 py-2.5 min-w-[230px] w-[260px] border-r border-[#EAE7DF] whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5">
                      <StickyNote className="w-3 h-3" />
                      <span>Note</span>
                    </span>
                  </th>
                  {fields.map((field) => {
                    const FIcon = FIELD_ICON[field.type];
                    const widthCls =
                      field.type === 'number'
                        ? 'min-w-[92px] w-[96px]'
                        : field.type === 'date'
                          ? 'min-w-[144px] w-[148px]'
                          : 'min-w-[132px] w-[142px]';
                    return (
                      <th
                        key={field.id}
                        scope="col"
                        className={`px-2.5 py-2.5 ${widthCls} border-r border-[#EAE7DF]`}
                      >
                        <button
                          type="button"
                          onClick={() => setFieldModal({ mode: 'edit', field })}
                          className="inline-flex items-center gap-1.5 hover:text-[#242422] uppercase whitespace-nowrap cursor-pointer"
                          title={`Edit ${field.name} field`}
                        >
                          <FIcon className="w-3 h-3 shrink-0" />
                          <span>{field.name}</span>
                        </button>
                      </th>
                    );
                  })}
                  <th scope="col" className="px-2 py-2.5 min-w-[78px] w-[78px] text-center border-r border-[#EAE7DF] whitespace-nowrap">
                    Actions
                  </th>
                  <th scope="col" className="px-2 py-1.5 min-w-[108px] w-[108px] bg-[#F2F0EA]">
                    <button
                      type="button"
                      onClick={() => setFieldModal({ mode: 'create' })}
                      className="w-full inline-flex items-center justify-center gap-1 rounded-md bg-white border border-[#D4D1C7] hover:border-[#3F6A58] hover:bg-[#E8F0EC] px-2.5 py-1.5 text-[11px] font-semibold normal-case tracking-normal text-[#284639] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add field</span>
                    </button>
                  </th>
                </tr>
              </thead>

              <tbody>
                {activeProjects.map((project, pIdx) => {
                  const pColor = DATE_COLOR_META[project.color];
                  const progress = calculateProjectProgress(project.tasks);
                  const isCollapsed = !!collapsedProjects[project.id];
                  const visibleTasks = sortTasksSolvedBottom(project.tasks).filter((t) =>
                    taskMatchesFilters(t, project.title),
                  );
                  const draft = getDraft(project.id);

                  return (
                    <React.Fragment key={project.id}>
                      {/* Project Group Header Row */}
                      <tr
                        className={`bg-[#F8F7F2] border-b border-[#E3E0D8] ${
                          pIdx > 0 ? 'border-t-2 border-t-[#DEDCD4]' : ''
                        }`}
                      >
                        <td colSpan={totalColCount + 1} className="p-0">
                          <div className="sticky left-0 flex flex-wrap items-center justify-between gap-3 px-3 py-2.5 w-full max-w-[calc(100vw-34px)] md:max-w-[calc(100vw-210px)] xl:max-w-[1220px]">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <button
                                type="button"
                                onClick={() => toggleProjectCollapse(project.id)}
                                aria-label={`${isCollapsed ? 'Expand' : 'Collapse'} ${project.title}`}
                                className="w-7 h-7 inline-flex items-center justify-center rounded-md text-[#5C5951] hover:bg-[#E8E5DC] cursor-pointer shrink-0"
                              >
                                {isCollapsed ? (
                                  <ChevronRight className="w-4 h-4" />
                                ) : (
                                  <ChevronDown className="w-4 h-4" />
                                )}
                              </button>
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: pColor.hex }}
                              />
                              <h2 className="font-display text-base font-semibold text-[#242422] truncate">
                                {project.title}
                              </h2>
                            </div>

                            <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
                              <div className="hidden sm:flex items-center gap-2">
                                <div className="w-20 h-1.5 rounded-full bg-[#E5E2D9] overflow-hidden">
                                  <div
                                    className="h-full rounded-full transition-all duration-300"
                                    style={{
                                      width: `${progress.percent}%`,
                                      backgroundColor:
                                        progress.percent === 100 ? '#16A34A' : pColor.hex,
                                    }}
                                  />
                                </div>
                                <span className="text-[11px] font-mono-num text-[#5C5951] whitespace-nowrap">
                                  {progress.completed}/{progress.total} ({progress.percent}%)
                                </span>
                              </div>
                              <select
                                aria-label={`Status for project ${project.title}`}
                                value={project.status}
                                onChange={(e) =>
                                  onUpdateProject(project.id, {
                                    status: e.target.value as ProjectStatus,
                                  })
                                }
                                className="rounded-md bg-white border border-[#DEDCD4] px-2 py-1 text-[11px] font-medium text-[#242422] cursor-pointer"
                              >
                                {STATUS_ORDER.map((st) => (
                                  <option key={st} value={st}>
                                    {STATUS_LABELS[st]}
                                  </option>
                                ))}
                              </select>
                              <ArchiveDropdown
                                projectTitle={project.title}
                                onArchive={(outcome) => onArchiveProject(project.id, outcome)}
                              />
                              <button
                                type="button"
                                onClick={() => onDeleteProject(project.id)}
                                aria-label={`Delete project ${project.title}`}
                                className="w-7 h-7 inline-flex items-center justify-center rounded-md text-[#7D7970] hover:bg-[#FBECEF] hover:text-[#8F3A47] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>

                      {/* Task Rows */}
                      {!isCollapsed &&
                        visibleTasks.map((task) => {
                          const st = task.done ? 'done' : getTaskStatus(task);
                          const stStyle = STATUS_STYLE[st];
                          const prStyle = PRIORITY_STYLE[task.priority];
                          const rowBg = task.done ? SOLVED_ROW_BG : '#FFFFFF';

                          return (
                            <tr
                              key={task.id}
                              data-solved={task.done ? 'true' : 'false'}
                              className="group border-b border-[#ECEAE2] transition-colors"
                              style={{ backgroundColor: rowBg }}
                            >
                              {/* Sticky Solved Checkmark + Title Cell */}
                              <td
                                className="sticky left-0 z-10 px-3 py-2 border-r border-[#E6E3DB]"
                                style={{
                                  backgroundColor: rowBg,
                                  boxShadow: task.done ? getSolvedCellShadow(true, false) : undefined,
                                }}
                              >
                                <div className="flex items-center gap-2.5">
                                  <SolvedCheckButton
                                    done={task.done}
                                    onClick={() => onToggleTask(project.id, task.id)}
                                    label={`Mark "${task.title}" as ${task.done ? 'open' : 'solved'}`}
                                  />
                                  <input
                                    type="text"
                                    value={task.title}
                                    onChange={(e) =>
                                      onUpdateTask(project.id, task.id, { title: e.target.value })
                                    }
                                    aria-label={`Title for ${task.title}`}
                                    className={`w-full bg-transparent text-[13px] font-medium focus:bg-white focus:px-1.5 focus:rounded focus:outline-none focus:ring-1 focus:ring-[#3F6A58] py-1 truncate ${
                                      task.done
                                        ? 'text-[#166534] line-through decoration-[#16A34A]/65'
                                        : 'text-[#242422]'
                                    }`}
                                  />
                                </div>
                              </td>

                              {/* Status Cell */}
                              <td
                                className="px-2 py-2 border-r border-[#EAE7DF]"
                                style={{
                                  boxShadow: task.done ? getSolvedCellShadow(false, false) : undefined,
                                }}
                              >
                                <select
                                  aria-label={`Status for ${task.title}`}
                                  value={st}
                                  onChange={(e) =>
                                    onUpdateTask(project.id, task.id, {
                                      status: e.target.value as ProjectStatus,
                                    })
                                  }
                                  className="w-full rounded-md border px-2 py-1 text-[11px] font-semibold cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#3F6A58]"
                                  style={{
                                    backgroundColor: stStyle.bg,
                                    color: stStyle.text,
                                    borderColor: stStyle.border,
                                  }}
                                >
                                  {STATUS_ORDER.map((s) => (
                                    <option key={s} value={s}>
                                      {STATUS_LABELS[s]}
                                    </option>
                                  ))}
                                </select>
                              </td>

                              {/* Priority Cell */}
                              <td
                                className="px-2 py-2 border-r border-[#EAE7DF]"
                                style={{
                                  boxShadow: task.done ? getSolvedCellShadow(false, false) : undefined,
                                }}
                              >
                                <select
                                  aria-label={`Priority for ${task.title}`}
                                  value={task.priority}
                                  onChange={(e) =>
                                    onUpdateTask(project.id, task.id, {
                                      priority: e.target.value as Priority,
                                    })
                                  }
                                  className="w-full rounded-md border px-2 py-1 text-[11px] font-semibold capitalize cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#3F6A58]"
                                  style={{
                                    backgroundColor: prStyle.bg,
                                    color: prStyle.text,
                                    borderColor: prStyle.border,
                                  }}
                                >
                                  <option value="low">Low</option>
                                  <option value="medium">Medium</option>
                                  <option value="high">High</option>
                                </select>
                              </td>

                              {/* Note Cell */}
                              <td
                                className="px-2 py-2 border-r border-[#EAE7DF]"
                                style={{
                                  boxShadow: task.done ? getSolvedCellShadow(false, false) : undefined,
                                }}
                              >
                                <input
                                  type="text"
                                  value={task.note ?? ''}
                                  placeholder="Add a note..."
                                  aria-label={`Note for ${task.title}`}
                                  onChange={(e) =>
                                    onUpdateTask(project.id, task.id, { note: e.target.value })
                                  }
                                  className={`w-full bg-transparent text-xs py-1 px-1.5 rounded placeholder:text-[#A19E95] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#3F6A58] ${
                                    task.done ? 'text-[#166534]' : 'text-[#4E4C46]'
                                  }`}
                                />
                              </td>

                              {/* Dynamic Custom Fields */}
                              {fields.map((field) => {
                                const rawVal = task.customValues?.[field.id];
                                if (field.type === 'single_select') {
                                  const selOpt = field.options?.find((o) => o.id === rawVal);
                                  const optMeta = selOpt ? DATE_COLOR_META[selOpt.colorKey] : undefined;
                                  return (
                                    <td
                                      key={field.id}
                                      className="px-2 py-2 border-r border-[#EAE7DF]"
                                      style={{
                                        boxShadow: task.done
                                          ? getSolvedCellShadow(false, false)
                                          : undefined,
                                      }}
                                    >
                                      <select
                                        aria-label={`${field.name} for ${task.title}`}
                                        value={typeof rawVal === 'string' ? rawVal : ''}
                                        onChange={(e) =>
                                          onUpdateTask(project.id, task.id, {
                                            customValue: {
                                              fieldId: field.id,
                                              value: e.target.value || undefined,
                                            },
                                          })
                                        }
                                        className="w-full rounded-md border px-2 py-1 text-[11px] font-semibold cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#3F6A58]"
                                        style={
                                          optMeta
                                            ? {
                                                backgroundColor: optMeta.softBg,
                                                color: optMeta.text,
                                                borderColor: optMeta.border,
                                              }
                                            : {
                                                backgroundColor: '#FFFFFF',
                                                color: '#807D74',
                                                borderColor: '#E1DED5',
                                              }
                                        }
                                      >
                                        <option value="">—</option>
                                        {(field.options ?? []).map((opt) => (
                                          <option key={opt.id} value={opt.id}>
                                            {opt.label}
                                          </option>
                                        ))}
                                      </select>
                                    </td>
                                  );
                                }

                                if (field.type === 'number') {
                                  return (
                                    <td
                                      key={field.id}
                                      className="px-2 py-2 border-r border-[#EAE7DF]"
                                      style={{
                                        boxShadow: task.done
                                          ? getSolvedCellShadow(false, false)
                                          : undefined,
                                      }}
                                    >
                                      <input
                                        type="number"
                                        step="any"
                                        placeholder="—"
                                        aria-label={`${field.name} for ${task.title}`}
                                        value={rawVal === undefined ? '' : String(rawVal)}
                                        onChange={(e) =>
                                          onUpdateTask(project.id, task.id, {
                                            customValue: {
                                              fieldId: field.id,
                                              value:
                                                e.target.value === ''
                                                  ? undefined
                                                  : Number(e.target.value),
                                            },
                                          })
                                        }
                                        className="w-full bg-transparent text-xs font-mono-num text-[#242422] py-1 px-1.5 rounded focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#3F6A58]"
                                      />
                                    </td>
                                  );
                                }

                                if (field.type === 'date') {
                                  return (
                                    <td
                                      key={field.id}
                                      className="px-2 py-2 border-r border-[#EAE7DF]"
                                      style={{
                                        boxShadow: task.done
                                          ? getSolvedCellShadow(false, false)
                                          : undefined,
                                      }}
                                    >
                                      <input
                                        type="date"
                                        aria-label={`${field.name} for ${task.title}`}
                                        value={typeof rawVal === 'string' ? rawVal : ''}
                                        onChange={(e) =>
                                          onUpdateTask(project.id, task.id, {
                                            customValue: {
                                              fieldId: field.id,
                                              value: e.target.value || undefined,
                                            },
                                          })
                                        }
                                        className="w-full bg-transparent text-[11px] font-mono-num text-[#3A3833] py-1 px-1 rounded focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#3F6A58]"
                                      />
                                    </td>
                                  );
                                }

                                return (
                                  <td
                                    key={field.id}
                                    className="px-2 py-2 border-r border-[#EAE7DF]"
                                    style={{
                                      boxShadow: task.done
                                        ? getSolvedCellShadow(false, false)
                                        : undefined,
                                    }}
                                  >
                                    <input
                                      type="text"
                                      placeholder="—"
                                      aria-label={`${field.name} for ${task.title}`}
                                      value={typeof rawVal === 'string' ? rawVal : ''}
                                      onChange={(e) =>
                                        onUpdateTask(project.id, task.id, {
                                          customValue: {
                                            fieldId: field.id,
                                            value: e.target.value || undefined,
                                          },
                                        })
                                      }
                                      className="w-full bg-transparent text-xs text-[#242422] py-1 px-1.5 rounded focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#3F6A58]"
                                    />
                                  </td>
                                );
                              })}

                              {/* Actions Cell */}
                              <td
                                className="px-1.5 py-2 border-r border-[#EAE7DF]"
                                style={{
                                  boxShadow: task.done ? getSolvedCellShadow(false, false) : undefined,
                                }}
                              >
                                <div className="flex items-center justify-center gap-0.5">
                                  <button
                                    type="button"
                                    onClick={() => onSendTaskToBacklog(project.id, task.id)}
                                    aria-label={`Send "${task.title}" to backlog`}
                                    title="Send to backlog"
                                    className="p-1.5 rounded-md text-[#66645D] hover:bg-white/80 hover:text-[#242422] cursor-pointer"
                                  >
                                    <Inbox className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onDeleteTask(project.id, task.id)}
                                    aria-label={`Delete "${task.title}"`}
                                    title="Delete item"
                                    className="p-1.5 rounded-md text-[#7D7970] hover:bg-[#FBECEF] hover:text-[#8F3A47] cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>

                              <td
                                className="px-2 py-2"
                                style={{
                                  boxShadow: task.done ? getSolvedCellShadow(false, true) : undefined,
                                }}
                              />
                            </tr>
                          );
                        })}

                      {/* Inline Add Item Row */}
                      {!isCollapsed && (
                        <tr className="bg-[#FCFBF8] border-b border-[#E3E0D8]">
                          <td className="sticky left-0 z-10 bg-[#FCFBF8] px-3 py-2 border-r border-[#E6E3DB]">
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                if (!draft.title.trim()) return;
                                onAddTask(project.id, {
                                  title: draft.title,
                                  note: draft.note || undefined,
                                  priority: 'medium',
                                  status: 'planned',
                                });
                                updateDraft(project.id, { title: '', note: '' });
                              }}
                              className="flex items-center gap-2"
                            >
                              <Plus className="w-4 h-4 text-[#87847B] shrink-0" />
                              <input
                                type="text"
                                value={draft.title}
                                onChange={(e) =>
                                  updateDraft(project.id, { title: e.target.value })
                                }
                                placeholder="Add item to project..."
                                aria-label={`Add item to ${project.title}`}
                                className="w-full bg-transparent text-xs text-[#242422] placeholder:text-[#8E8B82] focus:outline-none py-1"
                              />
                            </form>
                          </td>
                          <td colSpan={totalColCount} className="px-2.5 py-1.5">
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={draft.note}
                                onChange={(e) =>
                                  updateDraft(project.id, { note: e.target.value })
                                }
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' && draft.title.trim()) {
                                    e.preventDefault();
                                    onAddTask(project.id, {
                                      title: draft.title,
                                      note: draft.note || undefined,
                                      priority: 'medium',
                                      status: 'planned',
                                    });
                                    updateDraft(project.id, { title: '', note: '' });
                                  }
                                }}
                                placeholder="Optional note..."
                                aria-label={`Note for new item in ${project.title}`}
                                className="w-56 max-w-full rounded-md bg-white border border-[#E1DED5] px-2.5 py-1 text-[11px] text-[#4E4C46] focus:border-[#3F6A58] focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  if (!draft.title.trim()) return;
                                  onAddTask(project.id, {
                                    title: draft.title,
                                    note: draft.note || undefined,
                                    priority: 'medium',
                                    status: 'planned',
                                  });
                                  updateDraft(project.id, { title: '', note: '' });
                                }}
                                disabled={!draft.title.trim()}
                                className="rounded-md bg-[#242422] hover:bg-[#3A3834] disabled:opacity-35 px-3 py-1 text-[11px] font-medium text-white cursor-pointer whitespace-nowrap shrink-0"
                              >
                                Add
                              </button>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* ==================== TIMELINE VIEW ==================== */
        <div className="space-y-5">
          {activeProjects.map((project) => {
            const pColor = DATE_COLOR_META[project.color];
            const progress = calculateProjectProgress(project.tasks);
            const sortedTasks = sortTasksSolvedBottom(project.tasks).filter((t) =>
              taskMatchesFilters(t, project.title),
            );

            return (
              <article
                key={project.id}
                className="rounded-2xl bg-white border border-[#DEDCD4] overflow-hidden"
              >
                <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#ECEAE2]">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 text-xs text-[#66645D] font-mono-num">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: pColor.hex }}
                      />
                      <span>
                        {progress.completed}/{progress.total} solved ({progress.percent}%)
                      </span>
                    </div>
                    <h2 className="font-display text-xl font-semibold text-[#242422]">
                      {project.title}
                    </h2>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      aria-label={`Status for ${project.title}`}
                      value={project.status}
                      onChange={(e) =>
                        onUpdateProject(project.id, { status: e.target.value as ProjectStatus })
                      }
                      className="rounded-lg bg-[#FAF9F6] border border-[#DEDCD4] px-3 py-1.5 text-xs font-medium text-[#242422] cursor-pointer"
                    >
                      {STATUS_ORDER.map((st) => (
                        <option key={st} value={st}>
                          {STATUS_LABELS[st]}
                        </option>
                      ))}
                    </select>
                    <ArchiveDropdown
                      projectTitle={project.title}
                      onArchive={(outcome) => onArchiveProject(project.id, outcome)}
                    />
                  </div>
                </div>

                <div className="h-1.5 w-full bg-[#F2F0EA]">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${progress.percent}%`,
                      backgroundColor: progress.percent === 100 ? '#16A34A' : pColor.hex,
                    }}
                  />
                </div>

                <div className="p-5 overflow-x-auto">
                  <div className="flex items-center gap-0 min-w-max pb-1">
                    {sortedTasks.length === 0 ? (
                      <p className="text-xs text-[#7D7970]">
                        No matching milestones in this project.
                      </p>
                    ) : (
                      sortedTasks.map((task, idx) => (
                        <div key={task.id} className="flex items-center">
                          <div
                            data-solved={task.done ? 'true' : 'false'}
                            className={`w-60 rounded-xl p-3.5 space-y-2 transition-all ${
                              task.done
                                ? 'bg-[#ECFDF3] border-2 border-[#16A34A] shadow-[0_0_0_2px_rgba(22,163,74,0.12)]'
                                : 'bg-[#FCFBF8] border border-[#E2DFD7]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`text-[11px] font-mono-num ${
                                  task.done ? 'text-[#15803D] font-semibold' : 'text-[#66645D]'
                                }`}
                              >
                                {task.done ? 'Solved' : `Step ${idx + 1}`}
                              </span>
                              <SolvedCheckButton
                                size="sm"
                                done={task.done}
                                onClick={() => onToggleTask(project.id, task.id)}
                                label={`Mark "${task.title}" as ${task.done ? 'open' : 'solved'}`}
                              />
                            </div>
                            <p
                              className={`text-xs font-medium leading-snug ${
                                task.done
                                  ? 'text-[#166534] line-through decoration-[#16A34A]/65'
                                  : 'text-[#242422]'
                              }`}
                            >
                              {task.title}
                            </p>
                            {task.note && (
                              <p
                                className={`text-[11px] leading-snug line-clamp-2 ${
                                  task.done ? 'text-[#166534]/80' : 'text-[#6E6B63]'
                                }`}
                              >
                                {task.note}
                              </p>
                            )}
                            <div className="pt-1 text-[11px] capitalize text-[#66645D]">
                              {task.priority} priority
                            </div>
                          </div>
                          {idx < sortedTasks.length - 1 && (
                            <div className="flex items-center px-1" aria-hidden="true">
                              <div
                                className="w-6 h-0.5"
                                style={{
                                  backgroundColor: task.done ? '#16A34A' : '#D8D5CB',
                                }}
                              />
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Custom Field Create / Edit Modal */}
      {fieldModal && (
        <PlannerFieldModal
          mode={fieldModal.mode}
          initialField={fieldModal.mode === 'edit' ? fieldModal.field : undefined}
          onClose={() => setFieldModal(null)}
          onSave={(payload) => {
            if (fieldModal.mode === 'create') {
              onAddField(payload);
            } else {
              onUpdateField(fieldModal.field.id, {
                name: payload.name,
                options: payload.options,
              });
            }
          }}
          onDelete={
            fieldModal.mode === 'edit' ? () => onDeleteField(fieldModal.field.id) : undefined
          }
        />
      )}
    </div>
  );
};
