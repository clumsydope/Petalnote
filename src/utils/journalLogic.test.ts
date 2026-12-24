import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDaysToKey,
  calculateProjectProgress,
  computeArrowPath,
  DIARY_TITLE_PROMPTS,
  filterBacklog,
  findBestAnchors,
  getAnchorPoint,
  getDateColorInfo,
  getDiaryTitlePlaceholder,
  getMonthGrid,
  getMonthSummary,
  instantiateTemplate,
  migratePlannerState,
  normalizeArrowStyle,
  parseImportedBackup,
  promoteBacklogToProject,
  removeCategoryFromBacklog,
  removeCategoryFromProjects,
  removeFieldFromProjects,
  reorderCanvasLayer,
  reorderTasks,
  sortTasksSolvedBottom,
  toggleTaskSolved,
} from './journalLogic';
import type { BacklogItem, CanvasNode, DailyEntry, Project, TemplateDef } from '../types/journal';

test('getMonthGrid generates complete calendar weeks including leap year February', () => {
  const feb2024 = getMonthGrid(2024, 1); // Feb 2024 has 29 days
  assert.equal(feb2024.length % 7, 0);
  const inMonth = feb2024.filter((c) => c.inCurrentMonth);
  assert.equal(inMonth.length, 29);
  assert.equal(inMonth[28].dateKey, '2024-02-29');
});

test('addDaysToKey crosses month and year boundaries accurately', () => {
  assert.equal(addDaysToKey('2026-12-31', 1), '2027-01-01');
  assert.equal(addDaysToKey('2026-03-01', -1), '2026-02-28');
});

test('getDateColorInfo prioritizes explicit tag over mood color', () => {
  const entries: Record<string, DailyEntry> = {
    '2026-12-23': {
      dateKey: '2026-12-23',
      title: 'Morning',
      mood: 'calm',
      moodNote: '',
      dateColor: null,
      paperStyle: 'dots',
      richTextHtml: '<p>Hi</p>',
      nodes: [],
      arrows: [],
      updatedAt: '2026-12-23T08:00:00Z',
    },
  };
  assert.deepEqual(getDateColorInfo('2026-12-23', entries, {}), {
    colorKey: 'sage',
    source: 'mood',
  });
  assert.deepEqual(getDateColorInfo('2026-12-23', entries, { '2026-12-23': 'rose' }), {
    colorKey: 'rose',
    source: 'tag',
  });
});

test('getMonthSummary counts entries, moods, and colored dates accurately', () => {
  const entries: Record<string, DailyEntry> = {
    '2026-12-02': {
      dateKey: '2026-12-02',
      title: 'Day 2',
      mood: 'radiant',
      moodNote: '',
      dateColor: null,
      paperStyle: 'dots',
      richTextHtml: '',
      nodes: [],
      arrows: [],
      updatedAt: '2026-12-02T08:00:00Z',
    },
    '2026-11-30': {
      dateKey: '2026-11-30',
      title: 'Prev month',
      mood: 'tired',
      moodNote: '',
      dateColor: null,
      paperStyle: 'dots',
      richTextHtml: '',
      nodes: [],
      arrows: [],
      updatedAt: '2026-11-30T08:00:00Z',
    },
  };
  const summary = getMonthSummary(2026, 11, entries, { '2026-12-10': 'sky' });
  assert.equal(summary.entriesCount, 1);
  assert.equal(summary.coloredCount, 2);
  assert.equal(summary.moodCounts.radiant, 1);
  assert.equal(summary.colorCounts.sky, 1);
});

test('calculateProjectProgress and reorderTasks work cleanly', () => {
  const tasks = [
    { id: 't1', title: 'Draft', done: true, priority: 'high' as const, order: 0 },
    { id: 't2', title: 'Review', done: false, priority: 'medium' as const, order: 1 },
    { id: 't3', title: 'Publish', done: false, priority: 'low' as const, order: 2 },
  ];
  assert.deepEqual(calculateProjectProgress(tasks), { completed: 1, total: 3, percent: 33 });
  assert.deepEqual(calculateProjectProgress([]), { completed: 0, total: 0, percent: 0 });

  const moved = reorderTasks(tasks, 't2', 'up');
  assert.equal(moved[0].id, 't2');
  assert.equal(moved[0].order, 0);
  assert.equal(moved[1].id, 't1');
  assert.equal(moved[1].order, 1);
});

test('filterBacklog and promoteBacklogToProject transform items accurately', () => {
  const backlog: BacklogItem[] = [
    { id: 'b1', title: 'Paint cover', note: 'Watercolors', category: 'creative', priority: 'high', done: false, createdAt: '2026-12-01' },
    { id: 'b2', title: 'Read essay', note: 'Morning read', category: 'reading', priority: 'low', done: true, createdAt: '2026-12-02' },
    { id: 'b3', title: 'Buy pens', note: '0.38 gel ink', category: 'personal', priority: 'medium', done: false, createdAt: '2026-12-03' },
  ];
  const open = filterBacklog(backlog, { showDone: false });
  assert.equal(open.length, 2);
  assert.equal(open[0].id, 'b3');

  const highCreative = filterBacklog(backlog, { category: 'creative', priority: 'high' });
  assert.equal(highCreative.length, 1);
  assert.equal(highCreative[0].id, 'b1');

  const projects: Project[] = [
    {
      id: 'p1',
      title: 'Sketchbook',
      description: '',
      color: 'sage',
      status: 'in_progress',
      startDate: '2026-12-01',
      targetDate: '2026-12-30',
      tasks: [],
      createdAt: '2026-12-01',
    },
  ];
  const promoted = promoteBacklogToProject(backlog, projects, 'b1', 'p1');
  assert.equal(promoted.backlog.some((b) => b.id === 'b1'), false);
  assert.equal(promoted.projects[0].tasks.length, 1);
  assert.equal(promoted.projects[0].tasks[0].title, 'Paint cover');
});

test('mindmap anchor math and arrow paths compute valid bezier geometry', () => {
  const n1: CanvasNode = { id: 'n1', kind: 'textbox', x: 0, y: 0, width: 100, height: 60, rotation: 0, zIndex: 1 };
  const n2: CanvasNode = { id: 'n2', kind: 'textbox', x: 200, y: 0, width: 100, height: 60, rotation: 0, zIndex: 2 };
  const best = findBestAnchors(n1, n2);
  assert.deepEqual(best, { sourceSide: 'right', targetSide: 'left' });

  const start = getAnchorPoint(n1, best.sourceSide);
  const end = getAnchorPoint(n2, best.targetSide);
  assert.deepEqual(start, { x: 100, y: 30 });
  assert.deepEqual(end, { x: 200, y: 30 });

  const curved = computeArrowPath(start, end, 'curved', best.sourceSide, best.targetSide);
  assert.ok(curved.path.startsWith('M 100.0 30.0 C'));
  assert.equal(Math.round(curved.midX), 150);
});

test('instantiateTemplate remaps node reference keys into connected unique IDs', () => {
  const tpl: TemplateDef = {
    id: 'test-tpl',
    name: 'Test',
    subtitle: 'Sub',
    mood: 'calm',
    paperStyle: 'dots',
    accentColor: 'sage',
    defaultTitle: 'Hello',
    moodNote: 'Good',
    richTextHtml: '<p>Notes</p>',
    nodes: [],
    templateNodes: [
      { refKey: 'a', kind: 'textbox', x: 10, y: 10, width: 120, height: 60, rotation: 0, zIndex: 1, text: 'A' },
      { refKey: 'b', kind: 'textbox', x: 200, y: 10, width: 120, height: 60, rotation: 0, zIndex: 2, text: 'B' },
    ],
    templateArrows: [
      { sourceKey: 'a', sourceSide: 'right', targetKey: 'b', targetSide: 'left', style: 'curved', color: '#3F6A58', label: 'next' },
    ],
  };

  const entry = instantiateTemplate(tpl, '2026-12-23');
  assert.equal(entry.nodes.length, 2);
  assert.equal(entry.arrows.length, 1);
  assert.equal(entry.arrows[0].sourceId, entry.nodes[0].id);
  assert.equal(entry.arrows[0].targetId, entry.nodes[1].id);
  assert.notEqual(entry.nodes[0].id, 'a');
});

test('parseImportedBackup validates payload structure', () => {
  const bad = parseImportedBackup('{not json');
  assert.equal(bad.ok, false);

  const missing = parseImportedBackup(JSON.stringify({ version: 1 }));
  assert.equal(missing.ok, false);

  const good = parseImportedBackup(JSON.stringify({ version: 1, entries: {}, dateTags: {}, projects: [], backlog: [] }));
  assert.equal(good.ok, true);
});

test('sortTasksSolvedBottom places solved rows at bottom while preserving order', () => {
  const tasks = [
    { id: 't1', title: 'First done', done: true, priority: 'high' as const, order: 0 },
    { id: 't2', title: 'Open A', done: false, priority: 'medium' as const, order: 1 },
    { id: 't3', title: 'Second done', done: true, priority: 'low' as const, order: 2 },
    { id: 't4', title: 'Open B', done: false, priority: 'high' as const, order: 3 },
  ];
  const sorted = sortTasksSolvedBottom(tasks);
  assert.deepEqual(
    sorted.map((t) => t.id),
    ['t2', 't4', 't1', 't3'],
  );
});

test('toggleTaskSolved syncs done and status symmetrically', () => {
  const openTask = { id: 't1', title: 'Write', done: false, status: 'planned' as const, priority: 'medium' as const, order: 0 };
  const solved = toggleTaskSolved(openTask);
  assert.equal(solved.done, true);
  assert.equal(solved.status, 'done');

  const reopened = toggleTaskSolved(solved);
  assert.equal(reopened.done, false);
  assert.equal(reopened.status, 'in_progress');
});

test('removeFieldFromProjects and removeCategoryFromProjects clean references cleanly', () => {
  const projects: Project[] = [
    {
      id: 'p1',
      title: 'Zine',
      description: '',
      color: 'sage',
      status: 'in_progress',
      startDate: '2026-12-01',
      targetDate: '2026-12-30',
      createdAt: '2026-12-01',
      tasks: [
        {
          id: 't1',
          title: 'Sketch',
          done: false,
          priority: 'high',
          categoryId: 'cat-creative',
          order: 0,
          customValues: { f1: 'notes', f2: 3 },
        },
      ],
    },
  ];
  const withoutField = removeFieldFromProjects(projects, 'f1');
  assert.deepEqual(withoutField[0].tasks[0].customValues, { f2: 3 });

  const withoutCat = removeCategoryFromProjects(withoutField, 'cat-creative');
  assert.equal(withoutCat[0].tasks[0].categoryId, undefined);
});

test('migratePlannerState populates default categories and maps legacy area labels', () => {
  const migrated = migratePlannerState({
    version: 1,
    entries: {},
    dateTags: {},
    backlog: [],
    projects: [
      {
        id: 'p1',
        title: 'Legacy',
        description: '',
        color: 'ochre',
        status: 'planned',
        startDate: '2026-12-01',
        targetDate: '2026-12-10',
        createdAt: '2026-12-01',
        tasks: [
          { id: 't1', title: 'Draft', done: false, priority: 'medium', area: 'Writing', order: 0 },
          { id: 't2', title: 'Ship', done: true, priority: 'high', area: 'Unknown', order: 1 },
        ],
      },
    ],
  });
  assert.ok((migrated.plannerCategories?.length ?? 0) >= 6);
  assert.equal(migrated.projects[0].tasks[0].categoryId, 'cat-writing');
  assert.equal(migrated.projects[0].tasks[0].status, 'planned');
  assert.equal(migrated.projects[0].tasks[1].status, 'done');
});

test('computeArrowPath orthogonal 90-degree routing and normalizeArrowStyle work accurately', () => {
  const hh = computeArrowPath({ x: 0, y: 10 }, { x: 100, y: 70 }, 'orthogonal', 'right', 'left');
  assert.equal(hh.path, 'M 0.0 10.0 L 50.0 10.0 L 50.0 70.0 L 100.0 70.0');
  assert.equal(hh.midX, 50);
  assert.equal(hh.midY, 40);

  const vv = computeArrowPath({ x: 10, y: 0 }, { x: 90, y: 100 }, 'orthogonal', 'bottom', 'top');
  assert.equal(vv.path, 'M 10.0 0.0 L 10.0 50.0 L 90.0 50.0 L 90.0 100.0');

  const hv = computeArrowPath({ x: 0, y: 20 }, { x: 80, y: 100 }, 'orthogonal', 'right', 'top');
  assert.equal(hv.path, 'M 0.0 20.0 L 80.0 20.0 L 80.0 100.0');

  assert.deepEqual(normalizeArrowStyle('dashed'), { route: 'curved', dash: 'dashed' });
  assert.deepEqual(normalizeArrowStyle('orthogonal', 'dashed'), { route: 'orthogonal', dash: 'dashed' });
  assert.deepEqual(normalizeArrowStyle('straight'), { route: 'straight', dash: 'solid' });
});

test('reorderCanvasLayer manages front, forward, backward, and back stacking cleanly', () => {
  const nodes: CanvasNode[] = [
    { id: 'a', kind: 'textbox', x: 0, y: 0, width: 100, height: 60, rotation: 0, zIndex: 1 },
    { id: 'b', kind: 'sticker', x: 10, y: 10, width: 80, height: 80, rotation: 0, zIndex: 2 },
    { id: 'c', kind: 'textbox', x: 20, y: 20, width: 100, height: 60, rotation: 0, zIndex: 3 },
  ];
  const byZ = (list: CanvasNode[]) => [...list].sort((x, y) => x.zIndex - y.zIndex).map((n) => n.id);
  assert.deepEqual(byZ(reorderCanvasLayer(nodes, 'a', 'front')), ['b', 'c', 'a']);
  assert.deepEqual(byZ(reorderCanvasLayer(nodes, 'c', 'back')), ['c', 'a', 'b']);
  assert.deepEqual(byZ(reorderCanvasLayer(nodes, 'a', 'forward')), ['b', 'a', 'c']);
  assert.deepEqual(byZ(reorderCanvasLayer(nodes, 'c', 'backward')), ['a', 'c', 'b']);
});

test('backlog preset migration, categoryId filter, and category removal work cleanly', () => {
  const migrated = migratePlannerState({
    version: 1,
    dateTags: {},
    projects: [],
    entries: {
      '2026-12-23': {
        dateKey: '2026-12-23',
        title: 'Test',
        mood: null,
        moodNote: '',
        dateColor: null,
        paperStyle: 'dots',
        richTextHtml: '',
        nodes: [],
        arrows: [{ id: 'ar1', sourcePoint: { x: 0, y: 0 }, targetPoint: { x: 50, y: 50 }, style: 'dashed', color: '#3F6A58' }],
        updatedAt: '2026-12-23T00:00:00Z',
      },
    },
    backlog: [
      { id: 'b1', title: 'Read book', note: '', category: 'reading', priority: 'medium', done: true, createdAt: '2026-12-01' },
      { id: 'b2', title: 'Watch film', note: '', category: 'work', priority: 'high', done: false, createdAt: '2026-12-02' },
    ],
  });
  assert.equal(migrated.backlogCategories?.length, 6);
  assert.equal(migrated.backlog[0].categoryId, 'blcat-book');
  assert.equal(migrated.backlog[1].categoryId, 'blcat-movies');
  assert.equal(migrated.entries['2026-12-23'].arrows[0].style, 'curved');
  assert.equal(migrated.entries['2026-12-23'].arrows[0].dash, 'dashed');

  const filtered = filterBacklog(migrated.backlog, { categoryId: 'blcat-book', showDone: true });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, 'b1');

  const cleaned = removeCategoryFromBacklog(migrated.backlog, 'blcat-book');
  assert.equal(cleaned[0].categoryId, undefined);
});

test('getDiaryTitlePlaceholder returns randomized matching prompts for future, past, and today', () => {
  const today = '2026-12-23';

  const futurePool: readonly string[] = DIARY_TITLE_PROMPTS.future;
  assert.equal(getDiaryTitlePlaceholder('2026-12-24', today, 0), 'What do you plan for this date');
  assert.ok(futurePool.includes(getDiaryTitlePlaceholder('2027-01-05', today, 0.7)));

  const pastPool: readonly string[] = DIARY_TITLE_PROMPTS.past;
  assert.equal(getDiaryTitlePlaceholder('2026-12-22', today, 0), 'What was happening that day');
  assert.equal(getDiaryTitlePlaceholder('2026-12-22', today, 0.4), 'How do you feel that day');
  assert.equal(getDiaryTitlePlaceholder('2026-12-22', today, 0.9), 'How was that day experience');
  assert.ok(pastPool.includes(getDiaryTitlePlaceholder('2026-12-01', today, 0.5)));

  const todayPool: readonly string[] = DIARY_TITLE_PROMPTS.today;
  assert.equal(getDiaryTitlePlaceholder(today, today, 0), 'How do you feel today');
  assert.ok(todayPool.includes(getDiaryTitlePlaceholder(today, today, 0.6)));
});


