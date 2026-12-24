import { useCallback, useEffect, useState } from 'react';
import { buildSeedState } from '../data/seedData';
import type {
  ArchiveOutcome,
  BacklogCategory,
  BacklogCategoryDef,
  BacklogItem,
  DailyEntry,
  DateColorKey,
  JournalState,
  PlannerCategory,
  PlannerFieldDef,
  PlannerFieldType,
  PlannerSelectOption,
  Priority,
  Project,
  ProjectStatus,
  ProjectTask,
  TemplateDef,
} from '../types/journal';
import {
  createBlankEntry,
  createId,
  DEFAULT_BACKLOG_CATEGORIES,
  DEFAULT_PLANNER_CATEGORIES,
  formatDateKey,
  instantiateTemplate,
  parseImportedBackup,
  promoteBacklogToProject,
  removeCategoryFromBacklog,
  removeCategoryFromProjects,
  removeFieldFromProjects,
  reorderTasks,
  toggleTaskSolved,
} from '../utils/journalLogic';

const STORAGE_KEY = 'petalnote_journal_v1';

function loadInitialState(): JournalState {
  const todayKey = formatDateKey(new Date());
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = parseImportedBackup(raw);
      if (parsed.ok) {
        return parsed.state;
      }
    }
  } catch {
    // Fall back to fresh seed data if storage is unavailable
  }
  return buildSeedState(todayKey);
}

export function useJournalStore() {
  const [state, setState] = useState<JournalState>(() => loadInitialState());
  const [lastSavedAt, setLastSavedAt] = useState<string>(() => new Date().toISOString());
  const [undoStack, setUndoStack] = useState<Record<string, DailyEntry[]>>({});
  const [redoStack, setRedoStack] = useState<Record<string, DailyEntry[]>>({});

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setLastSavedAt(new Date().toISOString());
    } catch {
      // Ignore quota errors gracefully; state stays active in memory
    }
  }, [state]);

  const getEntry = useCallback(
    (dateKey: string): DailyEntry => {
      return state.entries[dateKey] ?? createBlankEntry(dateKey);
    },
    [state.entries],
  );

  const updateEntry = useCallback(
    (dateKey: string, updater: (prev: DailyEntry) => DailyEntry, recordUndo = false) => {
      setState((prev) => {
        const current = prev.entries[dateKey] ?? createBlankEntry(dateKey);
        const nextEntry = {
          ...updater(current),
          dateKey,
          updatedAt: new Date().toISOString(),
        };
        if (recordUndo) {
          setUndoStack((u) => ({
            ...u,
            [dateKey]: [...(u[dateKey] ?? []).slice(-19), current],
          }));
          setRedoStack((r) => ({ ...r, [dateKey]: [] }));
        }
        return {
          ...prev,
          entries: {
            ...prev.entries,
            [dateKey]: nextEntry,
          },
        };
      });
    },
    [],
  );

  const undoEntry = useCallback(
    (dateKey: string) => {
      const history = undoStack[dateKey] ?? [];
      if (history.length === 0) return;
      const previous = history[history.length - 1];
      setUndoStack((u) => ({ ...u, [dateKey]: history.slice(0, -1) }));
      setState((prev) => {
        const current = prev.entries[dateKey] ?? createBlankEntry(dateKey);
        setRedoStack((r) => ({
          ...r,
          [dateKey]: [...(r[dateKey] ?? []).slice(-19), current],
        }));
        return {
          ...prev,
          entries: {
            ...prev.entries,
            [dateKey]: previous,
          },
        };
      });
    },
    [undoStack],
  );

  const redoEntry = useCallback(
    (dateKey: string) => {
      const future = redoStack[dateKey] ?? [];
      if (future.length === 0) return;
      const next = future[future.length - 1];
      setRedoStack((r) => ({ ...r, [dateKey]: future.slice(0, -1) }));
      setState((prev) => {
        const current = prev.entries[dateKey] ?? createBlankEntry(dateKey);
        setUndoStack((u) => ({
          ...u,
          [dateKey]: [...(u[dateKey] ?? []).slice(-19), current],
        }));
        return {
          ...prev,
          entries: {
            ...prev.entries,
            [dateKey]: next,
          },
        };
      });
    },
    [redoStack],
  );

  const applyTemplateToDate = useCallback(
    (dateKey: string, template: TemplateDef, mode: 'replace' | 'append') => {
      const generated = instantiateTemplate(template, dateKey);
      setState((prev) => {
        const current = prev.entries[dateKey] ?? createBlankEntry(dateKey);
        setUndoStack((u) => ({
          ...u,
          [dateKey]: [...(u[dateKey] ?? []).slice(-19), current],
        }));
        setRedoStack((r) => ({ ...r, [dateKey]: [] }));

        let nextEntry: DailyEntry;
        const nextTags = { ...prev.dateTags };

        if (mode === 'replace') {
          nextEntry = generated;
          nextTags[dateKey] = template.accentColor;
        } else {
          const maxZ = current.nodes.reduce((m, n) => Math.max(m, n.zIndex), 0);
          nextEntry = {
            ...current,
            title: current.title || generated.title,
            mood: current.mood ?? generated.mood,
            paperStyle: generated.paperStyle,
            richTextHtml: current.richTextHtml
              ? `${current.richTextHtml}<br/>${generated.richTextHtml}`
              : generated.richTextHtml,
            nodes: [
              ...current.nodes,
              ...generated.nodes.map((n, i) => ({
                ...n,
                x: n.x,
                y: n.y + 40,
                zIndex: maxZ + i + 1,
              })),
            ],
            arrows: [...current.arrows, ...generated.arrows],
            updatedAt: new Date().toISOString(),
          };
        }

        return {
          ...prev,
          entries: {
            ...prev.entries,
            [dateKey]: nextEntry,
          },
          dateTags: nextTags,
        };
      });
    },
    [],
  );

  const setDateTag = useCallback((dateKey: string, color: DateColorKey | null) => {
    setState((prev) => {
      const nextTags = { ...prev.dateTags };
      if (color === null) {
        delete nextTags[dateKey];
      } else {
        nextTags[dateKey] = color;
      }
      const nextEntries = { ...prev.entries };
      if (nextEntries[dateKey]) {
        nextEntries[dateKey] = {
          ...nextEntries[dateKey],
          dateColor: color,
        };
      }
      return { ...prev, dateTags: nextTags, entries: nextEntries };
    });
  }, []);

  // Project / Linear Planner CRUD
  const addProject = useCallback(
    (input: {
      title: string;
      description: string;
      color: DateColorKey;
      status: ProjectStatus;
      startDate: string;
      targetDate: string;
    }) => {
      const project: Project = {
        id: createId('proj'),
        title: input.title.trim(),
        description: input.description.trim(),
        color: input.color,
        status: input.status,
        startDate: input.startDate,
        targetDate: input.targetDate,
        tasks: [],
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, projects: [project, ...prev.projects] }));
      return project.id;
    },
    [],
  );

  const updateProject = useCallback((projectId: string, patch: Partial<Omit<Project, 'id' | 'tasks'>>) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === projectId ? { ...p, ...patch } : p)),
    }));
  }, []);

  const deleteProject = useCallback((projectId: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== projectId),
    }));
  }, []);

  const archiveProject = useCallback((projectId: string, outcome: ArchiveOutcome) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              status: outcome === 'done' ? 'done' : p.status,
              archivedState: outcome,
              archivedAt: new Date().toISOString(),
            }
          : p,
      ),
    }));
  }, []);

  const restoreProject = useCallback((projectId: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              archivedState: undefined,
              archivedAt: undefined,
              status: p.status === 'done' ? 'in_progress' : p.status,
            }
          : p,
      ),
    }));
  }, []);

  const addProjectTask = useCallback(
    (
      projectId: string,
      input: {
        title: string;
        note?: string;
        priority: Priority;
        status?: ProjectStatus;
        categoryId?: string;
        dueDate?: string;
        area?: string;
      },
    ) => {
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => {
          if (p.id !== projectId) return p;
          const maxOrder = p.tasks.reduce((m, t) => Math.max(m, t.order), -1);
          const status = input.status ?? 'planned';
          const task: ProjectTask = {
            id: createId('task'),
            title: input.title.trim(),
            note: input.note?.trim() || undefined,
            done: status === 'done',
            status,
            categoryId: input.categoryId || undefined,
            priority: input.priority,
            dueDate: input.dueDate || undefined,
            area: input.area?.trim() || undefined,
            order: maxOrder + 1,
            customValues: {},
          };
          return { ...p, tasks: [...p.tasks, task] };
        }),
      }));
    },
    [],
  );

  const updateProjectTask = useCallback(
    (
      projectId: string,
      taskId: string,
      patch: Partial<Omit<ProjectTask, 'id' | 'customValues'>> & {
        customValue?: { fieldId: string; value: string | number | undefined };
      },
    ) => {
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => {
          if (p.id !== projectId) return p;
          return {
            ...p,
            tasks: p.tasks.map((t) => {
              if (t.id !== taskId) return t;
              const { customValue, ...rest } = patch;
              let nextTask: ProjectTask = { ...t, ...rest };
              if (rest.status !== undefined) {
                nextTask.done = rest.status === 'done';
              }
              if (customValue) {
                const nextCustom = { ...(t.customValues ?? {}) };
                if (customValue.value === undefined || customValue.value === '') {
                  delete nextCustom[customValue.fieldId];
                } else {
                  nextCustom[customValue.fieldId] = customValue.value;
                }
                nextTask = { ...nextTask, customValues: nextCustom };
              }
              return nextTask;
            }),
          };
        }),
      }));
    },
    [],
  );

  const toggleProjectTask = useCallback((projectId: string, taskId: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              tasks: p.tasks.map((t) => (t.id === taskId ? toggleTaskSolved(t) : t)),
            }
          : p,
      ),
    }));
  }, []);

  // Planner Custom Fields CRUD
  const addPlannerField = useCallback(
    (input: { name: string; type: PlannerFieldType; options?: PlannerSelectOption[] }) => {
      const trimmed = input.name.trim();
      if (!trimmed) return;
      const newField: PlannerFieldDef = {
        id: createId('field'),
        name: trimmed,
        type: input.type,
        options: input.type === 'single_select' ? input.options ?? [] : undefined,
      };
      setState((prev) => ({
        ...prev,
        plannerFields: [...(prev.plannerFields ?? []), newField],
      }));
    },
    [],
  );

  const updatePlannerField = useCallback(
    (fieldId: string, patch: Partial<Omit<PlannerFieldDef, 'id'>>) => {
      setState((prev) => ({
        ...prev,
        plannerFields: (prev.plannerFields ?? []).map((f) =>
          f.id === fieldId ? { ...f, ...patch } : f,
        ),
      }));
    },
    [],
  );

  const deletePlannerField = useCallback((fieldId: string) => {
    setState((prev) => ({
      ...prev,
      plannerFields: (prev.plannerFields ?? []).filter((f) => f.id !== fieldId),
      projects: removeFieldFromProjects(prev.projects, fieldId),
    }));
  }, []);

  // Planner Categories CRUD
  const addPlannerCategory = useCallback((label: string, colorKey: DateColorKey) => {
    const trimmed = label.trim();
    if (!trimmed) return undefined;
    const newCat: PlannerCategory = {
      id: createId('cat'),
      label: trimmed,
      colorKey,
    };
    setState((prev) => ({
      ...prev,
      plannerCategories: [
        ...(prev.plannerCategories ?? DEFAULT_PLANNER_CATEGORIES),
        newCat,
      ],
    }));
    return newCat.id;
  }, []);

  const updatePlannerCategory = useCallback(
    (categoryId: string, patch: Partial<Omit<PlannerCategory, 'id'>>) => {
      setState((prev) => ({
        ...prev,
        plannerCategories: (prev.plannerCategories ?? DEFAULT_PLANNER_CATEGORIES).map((c) =>
          c.id === categoryId ? { ...c, ...patch } : c,
        ),
      }));
    },
    [],
  );

  const deletePlannerCategory = useCallback((categoryId: string) => {
    setState((prev) => ({
      ...prev,
      plannerCategories: (prev.plannerCategories ?? DEFAULT_PLANNER_CATEGORIES).filter(
        (c) => c.id !== categoryId,
      ),
      projects: removeCategoryFromProjects(prev.projects, categoryId),
    }));
  }, []);

  const moveProjectTask = useCallback((projectId: string, taskId: string, direction: 'up' | 'down') => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId ? { ...p, tasks: reorderTasks(p.tasks, taskId, direction) } : p,
      ),
    }));
  }, []);

  const deleteProjectTask = useCallback((projectId: string, taskId: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId ? { ...p, tasks: p.tasks.filter((t) => t.id !== taskId) } : p,
      ),
    }));
  }, []);

  const sendTaskToBacklog = useCallback((projectId: string, taskId: string) => {
    setState((prev) => {
      const proj = prev.projects.find((p) => p.id === projectId);
      const task = proj?.tasks.find((t) => t.id === taskId);
      if (!proj || !task) return prev;
      const backlogItem: BacklogItem = {
        id: createId('bl'),
        title: task.title,
        note: `Moved from ${proj.title}`,
        category: 'work',
        priority: task.priority,
        scheduledDate: task.dueDate,
        done: task.done,
        createdAt: new Date().toISOString(),
      };
      return {
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId ? { ...p, tasks: p.tasks.filter((t) => t.id !== taskId) } : p,
        ),
        backlog: [backlogItem, ...prev.backlog],
      };
    });
  }, []);

  // Backlog Categories CRUD (custom categories default to fallback 'others' icon)
  const addBacklogCategory = useCallback((label: string, colorKey: DateColorKey) => {
    const trimmed = label.trim();
    if (!trimmed) return undefined;
    const newCat: BacklogCategoryDef = {
      id: createId('blcat'),
      label: trimmed,
      colorKey,
      iconKey: 'others',
    };
    setState((prev) => ({
      ...prev,
      backlogCategories: [
        ...(prev.backlogCategories ?? DEFAULT_BACKLOG_CATEGORIES),
        newCat,
      ],
    }));
    return newCat.id;
  }, []);

  const updateBacklogCategory = useCallback(
    (categoryId: string, patch: Partial<Omit<BacklogCategoryDef, 'id'>>) => {
      setState((prev) => ({
        ...prev,
        backlogCategories: (prev.backlogCategories ?? DEFAULT_BACKLOG_CATEGORIES).map((c) =>
          c.id === categoryId ? { ...c, ...patch } : c,
        ),
      }));
    },
    [],
  );

  const deleteBacklogCategory = useCallback((categoryId: string) => {
    setState((prev) => ({
      ...prev,
      backlogCategories: (prev.backlogCategories ?? DEFAULT_BACKLOG_CATEGORIES).filter(
        (c) => c.id !== categoryId,
      ),
      backlog: removeCategoryFromBacklog(prev.backlog, categoryId),
    }));
  }, []);

  // Backlog CRUD
  const addBacklogItem = useCallback(
    (input: {
      title: string;
      note?: string;
      category: BacklogCategory;
      categoryId?: string;
      priority: Priority;
      scheduledDate?: string;
    }) => {
      const item: BacklogItem = {
        id: createId('bl'),
        title: input.title.trim(),
        note: (input.note ?? '').trim(),
        category: input.category,
        categoryId: input.categoryId || undefined,
        priority: input.priority,
        scheduledDate: input.scheduledDate || undefined,
        done: false,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, backlog: [item, ...prev.backlog] }));
    },
    [],
  );

  const updateBacklogItem = useCallback((itemId: string, patch: Partial<Omit<BacklogItem, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      backlog: prev.backlog.map((item) => (item.id === itemId ? { ...item, ...patch } : item)),
    }));
  }, []);

  const deleteBacklogItem = useCallback((itemId: string) => {
    setState((prev) => ({
      ...prev,
      backlog: prev.backlog.filter((item) => item.id !== itemId),
    }));
  }, []);

  const promoteBacklogItem = useCallback((itemId: string, projectId: string) => {
    setState((prev) => {
      const next = promoteBacklogToProject(
        prev.backlog,
        prev.projects,
        itemId,
        projectId,
        prev.plannerCategories ?? DEFAULT_PLANNER_CATEGORIES,
      );
      return { ...prev, backlog: next.backlog, projects: next.projects };
    });
  }, []);

  // Backup / Restore
  const exportJson = useCallback((): string => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const importJson = useCallback((rawJson: string): { ok: true } | { ok: false; error: string } => {
    const parsed = parseImportedBackup(rawJson);
    if (!parsed.ok) return parsed;
    setState(parsed.state);
    setUndoStack({});
    setRedoStack({});
    return { ok: true };
  }, []);

  const resetToDemo = useCallback(() => {
    const todayKey = formatDateKey(new Date());
    setState(buildSeedState(todayKey));
    setUndoStack({});
    setRedoStack({});
  }, []);

  return {
    state,
    lastSavedAt,
    getEntry,
    updateEntry,
    undoEntry,
    redoEntry,
    canUndo: (dateKey: string) => (undoStack[dateKey]?.length ?? 0) > 0,
    canRedo: (dateKey: string) => (redoStack[dateKey]?.length ?? 0) > 0,
    applyTemplateToDate,
    setDateTag,
    addProject,
    updateProject,
    deleteProject,
    archiveProject,
    restoreProject,
    addProjectTask,
    updateProjectTask,
    toggleProjectTask,
    moveProjectTask,
    deleteProjectTask,
    sendTaskToBacklog,
    addPlannerField,
    updatePlannerField,
    deletePlannerField,
    addPlannerCategory,
    updatePlannerCategory,
    deletePlannerCategory,
    addBacklogCategory,
    updateBacklogCategory,
    deleteBacklogCategory,
    addBacklogItem,
    updateBacklogItem,
    deleteBacklogItem,
    promoteBacklogItem,
    exportJson,
    importJson,
    resetToDemo,
  };
}
