import type {
  AnchorSide,
  ArrowDash,
  ArrowRoute,
  BacklogCategory,
  BacklogCategoryDef,
  BacklogItem,
  CanvasArrow,
  CanvasNode,
  DailyEntry,
  DateColorKey,
  JournalState,
  MoodKey,
  PlannerCategory,
  PlannerFieldDef,
  Priority,
  Project,
  ProjectStatus,
  ProjectTask,
  TemplateDef,
} from '../types/journal';

export const MOOD_META: Record<
  MoodKey,
  { label: string; colorKey: DateColorKey; hex: string; softBg: string; border: string }
> = {
  radiant: {
    label: 'Radiant',
    colorKey: 'ochre',
    hex: '#C68B2C',
    softBg: '#FBF3DF',
    border: '#E9D39D',
  },
  calm: {
    label: 'Calm',
    colorKey: 'sage',
    hex: '#3F6A58',
    softBg: '#E8F0EC',
    border: '#BDD1C7',
  },
  focused: {
    label: 'Focused',
    colorKey: 'sky',
    hex: '#4E74A6',
    softBg: '#E8F0F8',
    border: '#C1D4E8',
  },
  tired: {
    label: 'Tired',
    colorKey: 'lavender',
    hex: '#7B6299',
    softBg: '#F0EBF6',
    border: '#D5C7E4',
  },
  overwhelmed: {
    label: 'Heavy',
    colorKey: 'rose',
    hex: '#C96F7B',
    softBg: '#FBECEF',
    border: '#E8C2C8',
  },
};

export const DATE_COLOR_META: Record<
  DateColorKey,
  { label: string; hex: string; softBg: string; text: string; border: string }
> = {
  sage: {
    label: 'Calm / Personal',
    hex: '#3F6A58',
    softBg: '#E8F0EC',
    text: '#284639',
    border: '#B8CEC3',
  },
  rose: {
    label: 'Heart / Highlight',
    hex: '#C96F7B',
    softBg: '#FBECEF',
    text: '#7A3842',
    border: '#E7BDC4',
  },
  ochre: {
    label: 'Joy / Milestone',
    hex: '#C68B2C',
    softBg: '#FBF3DF',
    text: '#754F11',
    border: '#E8D19A',
  },
  sky: {
    label: 'Focus / Work',
    hex: '#4E74A6',
    softBg: '#E8F0F8',
    text: '#2B4A73',
    border: '#BCD1E8',
  },
  lavender: {
    label: 'Rest / Reflection',
    hex: '#7B6299',
    softBg: '#F0EBF6',
    text: '#4D3A63',
    border: '#D4C5E5',
  },
  coral: {
    label: 'Creative / Play',
    hex: '#D47254',
    softBg: '#FCEDE8',
    text: '#823D27',
    border: '#ECC3B5',
  },
};

export const CATEGORY_LABELS: Record<BacklogCategory, string> = {
  personal: 'Personal',
  work: 'Work',
  creative: 'Creative',
  health: 'Health',
  reading: 'Reading',
};

export const DEFAULT_PLANNER_CATEGORIES: PlannerCategory[] = [
  { id: 'cat-creative', label: 'Creative', colorKey: 'sage' },
  { id: 'cat-writing', label: 'Writing', colorKey: 'rose' },
  { id: 'cat-planning', label: 'Planning', colorKey: 'sky' },
  { id: 'cat-personal', label: 'Personal', colorKey: 'ochre' },
  { id: 'cat-memory', label: 'Memory', colorKey: 'lavender' },
  { id: 'cat-home', label: 'Home', colorKey: 'coral' },
];

export const DEFAULT_BACKLOG_CATEGORIES: BacklogCategoryDef[] = [
  { id: 'blcat-place', label: 'Place', colorKey: 'sage', iconKey: 'place' },
  { id: 'blcat-manga', label: 'Manga', colorKey: 'rose', iconKey: 'manga' },
  { id: 'blcat-anime', label: 'Anime', colorKey: 'sky', iconKey: 'anime' },
  { id: 'blcat-book', label: 'Book', colorKey: 'ochre', iconKey: 'book' },
  { id: 'blcat-movies', label: 'Movies', colorKey: 'lavender', iconKey: 'movies' },
  { id: 'blcat-games', label: 'Games', colorKey: 'coral', iconKey: 'games' },
];

export const DEFAULT_PLANNER_FIELDS: PlannerFieldDef[] = [
  {
    id: 'field-stage',
    name: 'Focus',
    type: 'single_select',
    options: [
      { id: 'opt-quick', label: 'Quick win', colorKey: 'sage' },
      { id: 'opt-deep', label: 'Deep work', colorKey: 'sky' },
      { id: 'opt-cozy', label: 'Cozy task', colorKey: 'ochre' },
    ],
  },
  {
    id: 'field-est',
    name: 'Hours',
    type: 'number',
  },
];

export const PRIORITY_ORDER: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export function sortTasksSolvedBottom(tasks: ProjectTask[]): ProjectTask[] {
  return [...tasks].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    return a.order - b.order;
  });
}

export function toggleTaskSolved(task: ProjectTask): ProjectTask {
  const nextDone = !task.done;
  const nextStatus: ProjectStatus = nextDone
    ? 'done'
    : task.status === 'done' || !task.status
      ? 'in_progress'
      : task.status;
  return {
    ...task,
    done: nextDone,
    status: nextStatus,
  };
}

export function removeFieldFromProjects(projects: Project[], fieldId: string): Project[] {
  return projects.map((project) => ({
    ...project,
    tasks: project.tasks.map((task) => {
      if (!task.customValues || !(fieldId in task.customValues)) return task;
      const nextValues = { ...task.customValues };
      delete nextValues[fieldId];
      return { ...task, customValues: nextValues };
    }),
  }));
}

export function removeCategoryFromProjects(projects: Project[], categoryId: string): Project[] {
  return projects.map((project) => ({
    ...project,
    tasks: project.tasks.map((task) =>
      task.categoryId === categoryId ? { ...task, categoryId: undefined } : task,
    ),
  }));
}

export function matchCategoryIdByArea(
  area: string | undefined,
  categories: PlannerCategory[],
): string | undefined {
  if (!area) return undefined;
  const normalized = area.trim().toLowerCase();
  if (!normalized) return undefined;
  const found = categories.find((c) => c.label.toLowerCase() === normalized);
  return found?.id;
}

export function removeCategoryFromBacklog(
  items: BacklogItem[],
  categoryId: string,
): BacklogItem[] {
  return items.map((item) =>
    item.categoryId === categoryId ? { ...item, categoryId: undefined } : item,
  );
}

export function matchBacklogCategoryId(
  item: Pick<BacklogItem, 'category' | 'categoryId'>,
  categories: BacklogCategoryDef[],
): string | undefined {
  if (item.categoryId && categories.some((c) => c.id === item.categoryId)) {
    return item.categoryId;
  }
  const byLegacy: Record<BacklogCategory, string> = {
    personal: 'blcat-place',
    reading: 'blcat-book',
    creative: 'blcat-manga',
    work: 'blcat-movies',
    health: 'blcat-games',
  };
  const preferredId = byLegacy[item.category];
  if (preferredId && categories.some((c) => c.id === preferredId)) {
    return preferredId;
  }
  return undefined;
}

export function normalizeArrowStyle(
  style: CanvasArrow['style'],
  dash?: ArrowDash,
): { route: ArrowRoute; dash: ArrowDash } {
  if (style === 'dashed') {
    return { route: 'curved', dash: 'dashed' };
  }
  return { route: style, dash: dash ?? 'solid' };
}

export function reorderCanvasLayer(
  nodes: CanvasNode[],
  nodeId: string,
  action: 'front' | 'forward' | 'backward' | 'back',
): CanvasNode[] {
  const ordered = [...nodes].sort((a, b) => a.zIndex - b.zIndex);
  const idx = ordered.findIndex((n) => n.id === nodeId);
  if (idx === -1) return nodes;

  const [item] = ordered.splice(idx, 1);
  if (action === 'front') {
    ordered.push(item);
  } else if (action === 'back') {
    ordered.unshift(item);
  } else if (action === 'forward') {
    ordered.splice(Math.min(ordered.length, idx + 1), 0, item);
  } else {
    ordered.splice(Math.max(0, idx - 1), 0, item);
  }

  return ordered.map((node, i) => ({ ...node, zIndex: i + 1 }));
}

export function migratePlannerState(state: JournalState): JournalState {
  const plannerCategories =
    Array.isArray(state.plannerCategories) && state.plannerCategories.length > 0
      ? state.plannerCategories
      : DEFAULT_PLANNER_CATEGORIES.map((c) => ({ ...c }));

  const backlogCategories =
    Array.isArray(state.backlogCategories) && state.backlogCategories.length > 0
      ? state.backlogCategories
      : DEFAULT_BACKLOG_CATEGORIES.map((c) => ({ ...c }));

  const plannerFields = Array.isArray(state.plannerFields)
    ? state.plannerFields
    : [];

  const projects = state.projects.map((project) => ({
    ...project,
    tasks: project.tasks.map((task) => {
      const resolvedStatus: ProjectStatus =
        task.status ?? (task.done ? 'done' : project.status === 'done' ? 'done' : 'planned');
      const resolvedCategoryId =
        task.categoryId ?? matchCategoryIdByArea(task.area, plannerCategories);
      return {
        ...task,
        status: resolvedStatus,
        categoryId: resolvedCategoryId,
        customValues: task.customValues ?? {},
      };
    }),
  }));

  const backlog = state.backlog.map((item) => ({
    ...item,
    categoryId: matchBacklogCategoryId(item, backlogCategories),
  }));

  const entries: Record<string, DailyEntry> = {};
  for (const [dateKey, entry] of Object.entries(state.entries)) {
    entries[dateKey] = {
      ...entry,
      arrows: (entry.arrows ?? []).map((arrow) => {
        const norm = normalizeArrowStyle(arrow.style, arrow.dash);
        return { ...arrow, style: norm.route, dash: norm.dash };
      }),
    };
  }

  return {
    ...state,
    entries,
    plannerCategories,
    plannerFields,
    backlogCategories,
    projects,
    backlog,
  };
}

export function createId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map((n) => parseInt(n, 10));
  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) {
    return new Date();
  }
  return new Date(y, m - 1, d);
}

export function addDaysToKey(dateKey: string, delta: number): string {
  const date = parseDateKey(dateKey);
  date.setDate(date.getDate() + delta);
  return formatDateKey(date);
}

export function getDayDisplayLabel(dateKey: string): { weekday: string; day: string; monthYear: string } {
  const date = parseDateKey(dateKey);
  return {
    weekday: date.toLocaleDateString('en-US', { weekday: 'long' }),
    day: String(date.getDate()),
    monthYear: date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
  };
}

export interface CalendarCell {
  dateKey: string;
  dayNumber: number;
  inCurrentMonth: boolean;
}

/**
 * Generates a full 6-row or 5-row Sunday-starting calendar grid for the given month (0-indexed).
 */
export function getMonthGrid(year: number, monthIndex: number): CalendarCell[] {
  const firstDay = new Date(year, monthIndex, 1);
  const startWeekday = firstDay.getDay(); // 0 = Sunday
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const totalCells = Math.ceil((startWeekday + daysInMonth) / 7) * 7;

  const cells: CalendarCell[] = [];
  for (let i = 0; i < totalCells; i++) {
    const cellDate = new Date(year, monthIndex, 1 - startWeekday + i);
    cells.push({
      dateKey: formatDateKey(cellDate),
      dayNumber: cellDate.getDate(),
      inCurrentMonth: cellDate.getMonth() === monthIndex && cellDate.getFullYear() === year,
    });
  }
  return cells;
}

export function getDateColorInfo(
  dateKey: string,
  entries: Record<string, DailyEntry>,
  dateTags: Record<string, DateColorKey>,
): { colorKey: DateColorKey; source: 'tag' | 'mood' } | null {
  const explicit = dateTags[dateKey] ?? entries[dateKey]?.dateColor;
  if (explicit) {
    return { colorKey: explicit, source: 'tag' };
  }
  const mood = entries[dateKey]?.mood;
  if (mood) {
    return { colorKey: MOOD_META[mood].colorKey, source: 'mood' };
  }
  return null;
}

export function getMonthSummary(
  year: number,
  monthIndex: number,
  entries: Record<string, DailyEntry>,
  dateTags: Record<string, DateColorKey>,
): {
  entriesCount: number;
  coloredCount: number;
  moodCounts: Record<MoodKey, number>;
  colorCounts: Record<DateColorKey, number>;
} {
  const prefix = `${year}-${String(monthIndex + 1).padStart(2, '0')}-`;
  const moodCounts: Record<MoodKey, number> = {
    radiant: 0,
    calm: 0,
    focused: 0,
    tired: 0,
    overwhelmed: 0,
  };
  const colorCounts: Record<DateColorKey, number> = {
    sage: 0,
    rose: 0,
    ochre: 0,
    sky: 0,
    lavender: 0,
    coral: 0,
  };

  let entriesCount = 0;
  let coloredCount = 0;

  const seenDates = new Set<string>();
  for (const key of Object.keys(entries)) {
    if (key.startsWith(prefix)) seenDates.add(key);
  }
  for (const key of Object.keys(dateTags)) {
    if (key.startsWith(prefix)) seenDates.add(key);
  }

  for (const dateKey of seenDates) {
    const entry = entries[dateKey];
    if (entry && (entry.title.trim() || entry.richTextHtml.trim() || entry.mood || entry.nodes.length > 0)) {
      entriesCount += 1;
    }
    if (entry?.mood) {
      moodCounts[entry.mood] += 1;
    }
    const color = getDateColorInfo(dateKey, entries, dateTags);
    if (color) {
      coloredCount += 1;
      colorCounts[color.colorKey] += 1;
    }
  }

  return { entriesCount, coloredCount, moodCounts, colorCounts };
}

export function calculateProjectProgress(tasks: ProjectTask[]): {
  completed: number;
  total: number;
  percent: number;
} {
  const total = tasks.length;
  if (total === 0) return { completed: 0, total: 0, percent: 0 };
  const completed = tasks.filter((t) => t.done).length;
  return { completed, total, percent: Math.round((completed / total) * 100) };
}

export function reorderTasks(tasks: ProjectTask[], taskId: string, direction: 'up' | 'down'): ProjectTask[] {
  const sorted = [...tasks].sort((a, b) => a.order - b.order);
  const idx = sorted.findIndex((t) => t.id === taskId);
  if (idx === -1) return tasks;
  const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (swapIdx < 0 || swapIdx >= sorted.length) return tasks;

  const next = [...sorted];
  const temp = next[idx];
  next[idx] = next[swapIdx];
  next[swapIdx] = temp;
  return next.map((task, order) => ({ ...task, order }));
}

export function filterBacklog(
  items: BacklogItem[],
  opts: {
    query?: string;
    category?: BacklogCategory | 'all';
    categoryId?: string | 'all';
    categories?: BacklogCategoryDef[];
    priority?: Priority | 'all';
    showDone?: boolean;
    sortBy?: 'newest' | 'priority' | 'title';
  },
): BacklogItem[] {
  const q = (opts.query ?? '').trim().toLowerCase();
  const catMap = new Map<string, BacklogCategoryDef>();
  for (const c of opts.categories ?? []) catMap.set(c.id, c);

  const filtered = items.filter((item) => {
    if (!opts.showDone && item.done) return false;
    if (opts.categoryId && opts.categoryId !== 'all') {
      if (opts.categoryId === 'none') {
        if (item.categoryId) return false;
      } else if (item.categoryId !== opts.categoryId) {
        return false;
      }
    }
    if (opts.category && opts.category !== 'all' && item.category !== opts.category) return false;
    if (opts.priority && opts.priority !== 'all' && item.priority !== opts.priority) return false;
    if (q) {
      const customLabel = item.categoryId ? catMap.get(item.categoryId)?.label ?? '' : '';
      const hay = `${item.title} ${item.note} ${item.category} ${customLabel}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const sortBy = opts.sortBy ?? 'newest';
  return [...filtered].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    if (sortBy === 'priority') {
      return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
    }
    if (sortBy === 'title') {
      return a.title.localeCompare(b.title);
    }
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function promoteBacklogToProject(
  backlog: BacklogItem[],
  projects: Project[],
  itemId: string,
  projectId: string,
  categories: PlannerCategory[] = DEFAULT_PLANNER_CATEGORIES,
): { backlog: BacklogItem[]; projects: Project[] } {
  const item = backlog.find((b) => b.id === itemId);
  const targetProject = projects.find((p) => p.id === projectId);
  if (!item || !targetProject) {
    return { backlog, projects };
  }

  const maxOrder = targetProject.tasks.reduce((max, t) => Math.max(max, t.order), -1);
  const areaLabel = CATEGORY_LABELS[item.category];
  const newTask: ProjectTask = {
    id: createId('task'),
    title: item.title,
    done: item.done,
    priority: item.priority,
    status: item.done ? 'done' : 'planned',
    categoryId: matchCategoryIdByArea(areaLabel, categories),
    dueDate: item.scheduledDate,
    area: areaLabel,
    order: maxOrder + 1,
    customValues: {},
  };

  return {
    backlog: backlog.filter((b) => b.id !== itemId),
    projects: projects.map((p) =>
      p.id === projectId ? { ...p, tasks: [...p.tasks, newTask] } : p,
    ),
  };
}

export function getAnchorPoint(node: CanvasNode, side: AnchorSide): { x: number; y: number } {
  switch (side) {
    case 'top':
      return { x: node.x + node.width / 2, y: node.y };
    case 'right':
      return { x: node.x + node.width, y: node.y + node.height / 2 };
    case 'bottom':
      return { x: node.x + node.width / 2, y: node.y + node.height };
    case 'left':
      return { x: node.x, y: node.y + node.height / 2 };
  }
}

export function findBestAnchors(
  source: CanvasNode,
  target: CanvasNode,
): { sourceSide: AnchorSide; targetSide: AnchorSide } {
  const scx = source.x + source.width / 2;
  const scy = source.y + source.height / 2;
  const tcx = target.x + target.width / 2;
  const tcy = target.y + target.height / 2;
  const dx = tcx - scx;
  const dy = tcy - scy;

  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0
      ? { sourceSide: 'right', targetSide: 'left' }
      : { sourceSide: 'left', targetSide: 'right' };
  }
  return dy >= 0
    ? { sourceSide: 'bottom', targetSide: 'top' }
    : { sourceSide: 'top', targetSide: 'bottom' };
}

export function computeArrowPath(
  start: { x: number; y: number },
  end: { x: number; y: number },
  style: CanvasArrow['style'],
  sourceSide?: AnchorSide,
  targetSide?: AnchorSide,
): { path: string; midX: number; midY: number } {
  const { route } = normalizeArrowStyle(style);

  if (route === 'straight') {
    return {
      path: `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`,
      midX: (start.x + end.x) / 2,
      midY: (start.y + end.y) / 2,
    };
  }

  if (route === 'orthogonal') {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const startHoriz =
      sourceSide === 'left' || sourceSide === 'right'
        ? true
        : sourceSide === 'top' || sourceSide === 'bottom'
          ? false
          : Math.abs(dx) >= Math.abs(dy);
    const endHoriz =
      targetSide === 'left' || targetSide === 'right'
        ? true
        : targetSide === 'top' || targetSide === 'bottom'
          ? false
          : Math.abs(dx) >= Math.abs(dy);

    if (startHoriz && endHoriz) {
      const midX = (start.x + end.x) / 2;
      return {
        path: `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} L ${midX.toFixed(1)} ${start.y.toFixed(1)} L ${midX.toFixed(1)} ${end.y.toFixed(1)} L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`,
        midX,
        midY: (start.y + end.y) / 2,
      };
    }

    if (!startHoriz && !endHoriz) {
      const midY = (start.y + end.y) / 2;
      return {
        path: `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} L ${start.x.toFixed(1)} ${midY.toFixed(1)} L ${end.x.toFixed(1)} ${midY.toFixed(1)} L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`,
        midX: (start.x + end.x) / 2,
        midY,
      };
    }

    if (startHoriz) {
      return {
        path: `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} L ${end.x.toFixed(1)} ${start.y.toFixed(1)} L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`,
        midX: end.x,
        midY: start.y,
      };
    }

    return {
      path: `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} L ${start.x.toFixed(1)} ${end.y.toFixed(1)} L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`,
      midX: start.x,
      midY: end.y,
    };
  }

  const dist = Math.hypot(end.x - start.x, end.y - start.y);
  const offset = Math.max(36, Math.min(120, dist * 0.35));

  const dirVec = (side?: AnchorSide): { x: number; y: number } => {
    if (side === 'top') return { x: 0, y: -1 };
    if (side === 'bottom') return { x: 0, y: 1 };
    if (side === 'left') return { x: -1, y: 0 };
    if (side === 'right') return { x: 1, y: 0 };
    return { x: (end.x - start.x) / (dist || 1), y: (end.y - start.y) / (dist || 1) };
  };

  const sVec = dirVec(sourceSide);
  const tVec = targetSide
    ? dirVec(targetSide)
    : { x: -(end.x - start.x) / (dist || 1), y: -(end.y - start.y) / (dist || 1) };

  const c1x = start.x + sVec.x * offset;
  const c1y = start.y + sVec.y * offset;
  const c2x = end.x + tVec.x * offset;
  const c2y = end.y + tVec.y * offset;

  // Approximate cubic bezier midpoint at t = 0.5
  const midX = 0.125 * start.x + 0.375 * c1x + 0.375 * c2x + 0.125 * end.x;
  const midY = 0.125 * start.y + 0.375 * c1y + 0.375 * c2y + 0.125 * end.y;

  return {
    path: `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${end.x.toFixed(1)} ${end.y.toFixed(1)}`,
    midX,
    midY,
  };
}

export function instantiateTemplate(
  template: TemplateDef,
  dateKey: string,
): DailyEntry {
  const keyToId = new Map<string, string>();
  const nodes: CanvasNode[] = template.templateNodes.map((tplNode) => {
    const id = createId(tplNode.kind);
    keyToId.set(tplNode.refKey, id);
    const { refKey: _refKey, ...rest } = tplNode;
    return { ...rest, id };
  });

  const arrows: CanvasArrow[] = template.templateArrows
    .map((tplArrow) => {
      const sourceId = keyToId.get(tplArrow.sourceKey);
      const targetId = keyToId.get(tplArrow.targetKey);
      if (!sourceId || !targetId) return null;
      const norm = normalizeArrowStyle(tplArrow.style, tplArrow.dash);
      const arrow: CanvasArrow = {
        id: createId('arrow'),
        sourceId,
        sourceSide: tplArrow.sourceSide,
        targetId,
        targetSide: tplArrow.targetSide,
        style: norm.route,
        dash: norm.dash,
        color: tplArrow.color,
        label: tplArrow.label,
      };
      return arrow;
    })
    .filter((a): a is CanvasArrow => a !== null);

  return {
    dateKey,
    title: template.defaultTitle,
    mood: template.mood,
    moodNote: template.moodNote,
    dateColor: template.accentColor,
    paperStyle: template.paperStyle,
    richTextHtml: template.richTextHtml,
    nodes,
    arrows,
    templateId: template.id,
    updatedAt: new Date().toISOString(),
  };
}

export function createBlankEntry(dateKey: string): DailyEntry {
  return {
    dateKey,
    title: '',
    mood: null,
    moodNote: '',
    dateColor: null,
    paperStyle: 'dots',
    richTextHtml: '',
    nodes: [],
    arrows: [],
    updatedAt: new Date().toISOString(),
  };
}

export function parseImportedBackup(rawJson: string): { ok: true; state: JournalState } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Backup file is not a valid JSON object.' };
    }
    if (
      typeof parsed.entries !== 'object' ||
      parsed.entries === null ||
      !Array.isArray(parsed.projects) ||
      !Array.isArray(parsed.backlog)
    ) {
      return { ok: false, error: 'Backup file is missing entries, projects, or backlog.' };
    }
    return {
      ok: true,
      state: migratePlannerState({
        version: typeof parsed.version === 'number' ? parsed.version : 1,
        entries: parsed.entries,
        dateTags: typeof parsed.dateTags === 'object' && parsed.dateTags !== null ? parsed.dateTags : {},
        projects: parsed.projects,
        backlog: parsed.backlog,
        plannerCategories: Array.isArray(parsed.plannerCategories)
          ? parsed.plannerCategories
          : undefined,
        plannerFields: Array.isArray(parsed.plannerFields)
          ? parsed.plannerFields
          : undefined,
        backlogCategories: Array.isArray(parsed.backlogCategories)
          ? parsed.backlogCategories
          : undefined,
      }),
    };
  } catch {
    return { ok: false, error: 'Could not read JSON. Make sure you selected a valid PetalNote backup file.' };
  }
}

export function getTasksAndBacklogForDate(
  dateKey: string,
  projects: Project[],
  backlog: BacklogItem[],
): {
  projectTasks: Array<{ projectId: string; projectTitle: string; projectColor: DateColorKey; task: ProjectTask }>;
  backlogItems: BacklogItem[];
} {
  const projectTasks: Array<{ projectId: string; projectTitle: string; projectColor: DateColorKey; task: ProjectTask }> = [];
  for (const project of projects) {
    for (const task of project.tasks) {
      if (task.dueDate === dateKey) {
        projectTasks.push({
          projectId: project.id,
          projectTitle: project.title,
          projectColor: project.color,
          task,
        });
      }
    }
  }
  const backlogItems = backlog.filter((b) => b.scheduledDate === dateKey);
  return { projectTasks, backlogItems };
}

export const DIARY_TITLE_PROMPTS = {
  future: [
    'What do you plan for this date',
    'What are you looking forward to on this date',
    'What gentle plans fit this date',
  ],
  past: [
    'What was happening that day',
    'How do you feel that day',
    'How was that day experience',
  ],
  today: [
    'How do you feel today',
    'What is on your mind today',
    'What quiet moment stood out today',
  ],
} as const;

export function getDiaryTitlePlaceholder(
  dateKey: string,
  todayKey: string,
  randomValue = Math.random(),
): string {
  const pool =
    dateKey > todayKey
      ? DIARY_TITLE_PROMPTS.future
      : dateKey < todayKey
        ? DIARY_TITLE_PROMPTS.past
        : DIARY_TITLE_PROMPTS.today;
  const clamped = Math.min(Math.max(randomValue, 0), 0.999999);
  return pool[Math.floor(clamped * pool.length)];
}

