import {
  addDaysToKey,
  DEFAULT_BACKLOG_CATEGORIES,
  DEFAULT_PLANNER_CATEGORIES,
  DEFAULT_PLANNER_FIELDS,
  instantiateTemplate,
} from '../utils/journalLogic';
import type { JournalState } from '../types/journal';
import { JOURNAL_TEMPLATES } from './templates';

export function buildSeedState(todayKey: string): JournalState {
  const morningTpl = JOURNAL_TEMPLATES[0];
  const mindmapTpl = JOURNAL_TEMPLATES[1];
  const scrapbookTpl = JOURNAL_TEMPLATES[2];
  const nightlyTpl = JOURNAL_TEMPLATES[4];

  const todayEntry = instantiateTemplate(morningTpl, todayKey);
  todayEntry.title = 'Morning Tea & Soft Focus';
  todayEntry.mood = 'calm';
  todayEntry.moodNote = 'Slow breathing, warm herbal tea, ready for a gentle productive day.';

  const dMinus1 = addDaysToKey(todayKey, -1);
  const dMinus2 = addDaysToKey(todayKey, -2);
  const dMinus4 = addDaysToKey(todayKey, -4);
  const dMinus6 = addDaysToKey(todayKey, -6);
  const dMinus9 = addDaysToKey(todayKey, -9);
  const dPlus2 = addDaysToKey(todayKey, 2);
  const dPlus5 = addDaysToKey(todayKey, 5);
  const dPlus8 = addDaysToKey(todayKey, 8);

  const entryMinus1 = instantiateTemplate(nightlyTpl, dMinus1);
  entryMinus1.title = 'Quiet Tuesday Wind-Down';
  entryMinus1.mood = 'tired';

  const entryMinus2 = instantiateTemplate(mindmapTpl, dMinus2);
  entryMinus2.title = 'Winter Studio Layout Ideas';
  entryMinus2.mood = 'focused';

  const entryMinus4 = instantiateTemplate(scrapbookTpl, dMinus4);
  entryMinus4.title = 'Bakery Walk & Holiday Lights';
  entryMinus4.mood = 'radiant';

  return {
    version: 3,
    plannerCategories: DEFAULT_PLANNER_CATEGORIES.map((c) => ({ ...c })),
    backlogCategories: DEFAULT_BACKLOG_CATEGORIES.map((c) => ({ ...c })),
    plannerFields: DEFAULT_PLANNER_FIELDS.map((f) => ({
      ...f,
      options: f.options ? f.options.map((o) => ({ ...o })) : undefined,
    })),
    entries: {
      [todayKey]: todayEntry,
      [dMinus1]: entryMinus1,
      [dMinus2]: entryMinus2,
      [dMinus4]: entryMinus4,
      [dMinus6]: {
        dateKey: dMinus6,
        title: 'Sketchbook Refill & Errands',
        mood: 'focused',
        moodNote: 'Picked up dot-grid refills and sage ink.',
        dateColor: 'sky',
        paperStyle: 'lined',
        richTextHtml:
          '<h2>Afternoon Wrap</h2><p>Restocked stationery shelf and organized December priorities into clear weekly steps.</p>',
        nodes: [],
        arrows: [],
        updatedAt: new Date().toISOString(),
      },
      [dMinus9]: {
        dateKey: dMinus9,
        title: 'Rainy Sunday Reset',
        mood: 'overwhelmed',
        moodNote: 'Long week—took a nap and listened to piano records.',
        dateColor: 'rose',
        paperStyle: 'plain',
        richTextHtml:
          '<h2>Gentle Reset</h2><p>Canceled non-essential errands so I could rest without guilt.</p>',
        nodes: [],
        arrows: [],
        updatedAt: new Date().toISOString(),
      },
    },
    dateTags: {
      [todayKey]: 'sage',
      [dPlus2]: 'rose',
      [dPlus5]: 'ochre',
      [dPlus8]: 'sky',
    },
    projects: [
      {
        id: 'proj-winter-zine',
        title: 'Winter Botanical Zine',
        description: 'A 16-page printable mini zine combining pressed leaf sketches, short essays, and tea recipes.',
        color: 'sage',
        status: 'in_progress',
        startDate: addDaysToKey(todayKey, -10),
        targetDate: dPlus8,
        createdAt: new Date().toISOString(),
        tasks: [
          {
            id: 'task-z1',
            title: 'Select 6 botanical spreads from sketchbook',
            note: 'Prefer fern, ginkgo, and chamomile studies.',
            done: true,
            status: 'done',
            categoryId: 'cat-creative',
            priority: 'high',
            dueDate: dMinus4,
            area: 'Creative',
            order: 0,
            customValues: { 'field-stage': 'opt-cozy', 'field-est': 2 },
          },
          {
            id: 'task-z2',
            title: 'Scan watercolor cover art at 300 DPI',
            note: 'Saved CMYK TIFF inside Studio folder.',
            done: true,
            status: 'done',
            categoryId: 'cat-creative',
            priority: 'medium',
            dueDate: dMinus1,
            area: 'Creative',
            order: 1,
            customValues: { 'field-stage': 'opt-quick', 'field-est': 1 },
          },
          {
            id: 'task-z3',
            title: 'Draft cozy tea notes for pages 8–10',
            note: 'Add roasted barley & honey ginger recipe.',
            done: false,
            status: 'in_progress',
            categoryId: 'cat-writing',
            priority: 'high',
            dueDate: todayKey,
            area: 'Writing',
            order: 2,
            customValues: { 'field-stage': 'opt-deep', 'field-est': 3 },
          },
          {
            id: 'task-z4',
            title: 'Test fold & print proof copy at home',
            note: 'Use 120gsm matte paper to check bleed.',
            done: false,
            status: 'planned',
            categoryId: 'cat-planning',
            priority: 'medium',
            dueDate: dPlus5,
            area: 'Planning',
            order: 3,
            customValues: { 'field-stage': 'opt-quick', 'field-est': 1.5 },
          },
        ],
      },
      {
        id: 'proj-reading-corner',
        title: 'Refresh Reading Corner',
        description: 'Make the window nook warmer and clutter-free before January starts.',
        color: 'ochre',
        status: 'planned',
        startDate: todayKey,
        targetDate: addDaysToKey(todayKey, 14),
        createdAt: new Date().toISOString(),
        tasks: [
          {
            id: 'task-r1',
            title: 'Sort nightstand book stack & donate extras',
            note: 'Dropped box off at neighborhood library.',
            done: true,
            status: 'done',
            categoryId: 'cat-personal',
            priority: 'low',
            dueDate: dMinus2,
            area: 'Personal',
            order: 0,
            customValues: { 'field-stage': 'opt-cozy', 'field-est': 1 },
          },
          {
            id: 'task-r2',
            title: 'Hang small brass wall lamp & linen shade',
            note: 'Waiting on drywall anchors delivery.',
            done: false,
            status: 'blocked',
            categoryId: 'cat-home',
            priority: 'medium',
            dueDate: dPlus2,
            area: 'Home',
            order: 1,
            customValues: { 'field-stage': 'opt-deep', 'field-est': 2 },
          },
          {
            id: 'task-r3',
            title: 'Frame pressed fern print beside bookshelf',
            note: 'Match walnut frame from desk shelf.',
            done: false,
            status: 'planned',
            categoryId: 'cat-creative',
            priority: 'low',
            dueDate: addDaysToKey(todayKey, 10),
            area: 'Creative',
            order: 2,
            customValues: { 'field-stage': 'opt-cozy', 'field-est': 0.5 },
          },
        ],
      },
      {
        id: 'proj-year-review',
        title: 'Year-End Reflection Booklet',
        description: 'Gather favorite photos, milestone dates, and quiet lessons for 2027.',
        color: 'lavender',
        status: 'in_progress',
        startDate: dMinus6,
        targetDate: addDaysToKey(todayKey, 7),
        createdAt: new Date().toISOString(),
        tasks: [
          {
            id: 'task-y1',
            title: 'Pick 12 highlight photos (one per month)',
            note: 'Saved album in favorites folder.',
            done: true,
            status: 'done',
            categoryId: 'cat-memory',
            priority: 'high',
            dueDate: dMinus6,
            area: 'Memory',
            order: 0,
            customValues: { 'field-stage': 'opt-cozy', 'field-est': 1.5 },
          },
          {
            id: 'task-y2',
            title: 'Color-code milestone dates in Calendar view',
            note: 'Mark trips ochre, quiet breaks lavender.',
            done: false,
            status: 'in_progress',
            categoryId: 'cat-planning',
            priority: 'medium',
            dueDate: dPlus2,
            area: 'Planning',
            order: 1,
            customValues: { 'field-stage': 'opt-quick', 'field-est': 1 },
          },
          {
            id: 'task-y3',
            title: 'Write gentle intentions for Q1 2027',
            note: 'Keep list to three calm themes.',
            done: false,
            status: 'planned',
            categoryId: 'cat-writing',
            priority: 'high',
            dueDate: dPlus8,
            area: 'Writing',
            order: 2,
            customValues: { 'field-stage': 'opt-deep', 'field-est': 2 },
          },
        ],
      },
    ],
    backlog: [
      {
        id: 'bl-1',
        title: 'Visit Kyoto Botanical Garden Conservatory',
        note: 'Go early weekday morning for quiet light.',
        category: 'personal',
        categoryId: 'blcat-place',
        priority: 'medium',
        done: false,
        createdAt: '2026-12-23T09:00:00Z',
      },
      {
        id: 'bl-2',
        title: 'Yotsuba&! Vol. 15',
        note: 'Cozy weekend re-read.',
        category: 'reading',
        categoryId: 'blcat-manga',
        priority: 'low',
        done: false,
        createdAt: '2026-12-22T18:30:00Z',
      },
      {
        id: 'bl-3',
        title: 'Frieren: Beyond Journey’s End',
        note: 'Recommended by Maya for rainy evenings.',
        category: 'creative',
        categoryId: 'blcat-anime',
        priority: 'high',
        scheduledDate: dPlus2,
        done: false,
        createdAt: '2026-12-22T14:00:00Z',
      },
      {
        id: 'bl-4',
        title: 'Wabi-Sabi for Artists, Designers, Poets & Philosophers',
        note: 'Check local independent bookshop.',
        category: 'reading',
        categoryId: 'blcat-book',
        priority: 'medium',
        done: false,
        createdAt: '2026-12-21T11:20:00Z',
      },
      {
        id: 'bl-5',
        title: 'Perfect Days (2023)',
        note: 'Save for a slow Sunday night movie.',
        category: 'work',
        categoryId: 'blcat-movies',
        priority: 'medium',
        done: false,
        createdAt: '2026-12-20T08:15:00Z',
      },
      {
        id: 'bl-6',
        title: 'A Short Hike',
        note: 'Finished summit trail and collected every feather.',
        category: 'health',
        categoryId: 'blcat-games',
        priority: 'low',
        done: true,
        createdAt: '2026-12-19T16:40:00Z',
      },
    ],
  };
}
