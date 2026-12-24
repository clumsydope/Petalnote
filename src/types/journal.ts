export type AppView = 'daily' | 'calendar' | 'planner' | 'backlog';

export type MoodKey = 'radiant' | 'calm' | 'focused' | 'tired' | 'overwhelmed';

export type DateColorKey = 'sage' | 'rose' | 'ochre' | 'sky' | 'lavender' | 'coral';

export type PaperStyle = 'dots' | 'lined' | 'grid' | 'plain';

export type NodeTint = 'ivory' | 'sage' | 'rose' | 'ochre' | 'sky' | 'lavender' | 'clear';

export type AnchorSide = 'top' | 'right' | 'bottom' | 'left';

export type ArrowRoute = 'curved' | 'straight' | 'orthogonal';

export type ArrowDash = 'solid' | 'dashed';

export type ArrowStyle = ArrowRoute | 'dashed';

export type CanvasNodeKind = 'textbox' | 'sticker' | 'illustration';

export interface CanvasNode {
  id: string;
  kind: CanvasNodeKind;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  // Textbox properties
  text?: string;
  tint?: NodeTint;
  textStyle?: 'body' | 'heading' | 'hand';
  // Sticker properties
  stickerId?: string;
  // Illustration properties (generated image path or uploaded photo data URL)
  imageSrc?: string;
  imageAlt?: string;
}

export interface CanvasArrow {
  id: string;
  sourceId?: string;
  sourceSide?: AnchorSide;
  sourcePoint?: { x: number; y: number };
  targetId?: string;
  targetSide?: AnchorSide;
  targetPoint?: { x: number; y: number };
  style: ArrowStyle;
  dash?: ArrowDash;
  color: string;
  label?: string;
}

export interface DailyEntry {
  dateKey: string; // YYYY-MM-DD
  title: string;
  mood: MoodKey | null;
  moodNote: string;
  dateColor: DateColorKey | null;
  paperStyle: PaperStyle;
  richTextHtml: string;
  nodes: CanvasNode[];
  arrows: CanvasArrow[];
  templateId?: string;
  updatedAt: string;
}

export type ProjectStatus = 'planned' | 'in_progress' | 'blocked' | 'done';

export type Priority = 'low' | 'medium' | 'high';

export type PlannerFieldType = 'text' | 'number' | 'date' | 'single_select';

export interface PlannerSelectOption {
  id: string;
  label: string;
  colorKey: DateColorKey;
}

export interface PlannerFieldDef {
  id: string;
  name: string;
  type: PlannerFieldType;
  options?: PlannerSelectOption[];
}

export interface PlannerCategory {
  id: string;
  label: string;
  colorKey: DateColorKey;
}

export type ArchiveOutcome = 'done' | 'dropped';

export interface ProjectTask {
  id: string;
  title: string;
  note?: string;
  done: boolean;
  priority: Priority;
  status?: ProjectStatus;
  categoryId?: string;
  dueDate?: string; // YYYY-MM-DD
  area?: string;
  order: number;
  customValues?: Record<string, string | number>;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  color: DateColorKey;
  status: ProjectStatus;
  archivedState?: ArchiveOutcome;
  archivedAt?: string;
  startDate: string;
  targetDate: string;
  tasks: ProjectTask[];
  createdAt: string;
}

export type BacklogCategory = 'personal' | 'work' | 'creative' | 'health' | 'reading';

export type BacklogIconKey = 'place' | 'manga' | 'anime' | 'book' | 'movies' | 'games' | 'others';

export interface BacklogCategoryDef {
  id: string;
  label: string;
  colorKey: DateColorKey;
  iconKey: BacklogIconKey;
}

export interface BacklogItem {
  id: string;
  title: string;
  note: string;
  category: BacklogCategory;
  categoryId?: string;
  priority: Priority;
  scheduledDate?: string; // YYYY-MM-DD
  done: boolean;
  createdAt: string;
}

export interface TemplateDef {
  id: string;
  name: string;
  subtitle: string;
  mood: MoodKey;
  paperStyle: PaperStyle;
  accentColor: DateColorKey;
  previewImage?: string;
  previewSvgId?: string;
  defaultTitle: string;
  moodNote: string;
  richTextHtml: string;
  nodes: Omit<CanvasNode, 'id'>[] & { key?: string }[];
  templateNodes: Array<Omit<CanvasNode, 'id'> & { refKey: string }>;
  templateArrows: Array<{
    sourceKey: string;
    sourceSide: AnchorSide;
    targetKey: string;
    targetSide: AnchorSide;
    style: ArrowStyle;
    dash?: ArrowDash;
    color: string;
    label?: string;
  }>;
}

export interface JournalState {
  version: number;
  entries: Record<string, DailyEntry>;
  dateTags: Record<string, DateColorKey>;
  projects: Project[];
  backlog: BacklogItem[];
  plannerCategories?: PlannerCategory[];
  plannerFields?: PlannerFieldDef[];
  backlogCategories?: BacklogCategoryDef[];
}
