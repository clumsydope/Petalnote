import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowDownToLine,
  ArrowUp,
  ArrowUpRight,
  ArrowUpToLine,
  Bold,
  Calendar as CalendarIcon,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eraser,
  Heading2,
  Highlighter,
  Image as ImageIcon,
  ImagePlus,
  Italic,
  Layers,
  LayoutTemplate,
  Link2,
  List,
  MousePointer2,
  MoveUpRight,
  Palette,
  Quote,
  Redo2,
  RotateCcw,
  RotateCw,
  Sticker,
  Trash2,
  Type,
  Underline,
  Undo2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { STICKER_CATALOG, StickerArtwork, type StickerMeta } from '../data/stickers';
import type {
  AnchorSide,
  ArrowDash,
  ArrowRoute,
  CanvasArrow,
  CanvasNode,
  DailyEntry,
  DateColorKey,
  MoodKey,
  NodeTint,
  PaperStyle,
  TemplateDef,
} from '../types/journal';
import {
  addDaysToKey,
  computeArrowPath,
  createId,
  DATE_COLOR_META,
  findBestAnchors,
  formatDateKey,
  getAnchorPoint,
  getDayDisplayLabel,
  getDiaryTitlePlaceholder,
  MOOD_META,
  normalizeArrowStyle,
  reorderCanvasLayer,
} from '../utils/journalLogic';
import { MoodFaceSvg } from './MoodIcon';
import { TemplateGalleryModal } from './TemplateGalleryModal';

type EditorTool = 'select' | 'connect' | 'arrow';

const TINT_STYLES: Record<NodeTint, { label: string; bg: string; border: string; text: string }> = {
  ivory: { label: 'Ivory', bg: '#FFFDF7', border: '#D9D5C9', text: '#242422' },
  sage: { label: 'Sage', bg: '#E8F0EC', border: '#B4CEC0', text: '#223B30' },
  rose: { label: 'Blush', bg: '#FBECEF', border: '#E5BCC4', text: '#632F38' },
  ochre: { label: 'Honey', bg: '#FBF3DF', border: '#E5CD96', text: '#5E400E' },
  sky: { label: 'Sky', bg: '#E8F0F8', border: '#BBD0E6', text: '#233F61' },
  lavender: { label: 'Lilac', bg: '#F0EBF6', border: '#CFC0E0', text: '#423057' },
  clear: { label: 'Plain', bg: 'rgba(255,255,255,0.65)', border: 'transparent', text: '#242422' },
};

const ARROW_COLORS = ['#3F6A58', '#C68B2C', '#C96F7B', '#4E74A6', '#7B6299', '#4A453F'];

const TEXT_COLORS = [
  { label: 'Ink', hex: '#242422' },
  { label: 'Muted', hex: '#66645D' },
  { label: 'Sage', hex: '#2F5E4B' },
  { label: 'Rose', hex: '#B04D5B' },
  { label: 'Ochre', hex: '#9E6B18' },
  { label: 'Sky', hex: '#3B6091' },
  { label: 'Lavender', hex: '#674E87' },
  { label: 'Coral', hex: '#B85437' },
];

const ARROW_ROUTES: Array<{ id: ArrowRoute; label: string }> = [
  { id: 'curved', label: 'Curved' },
  { id: 'straight', label: 'Straight' },
  { id: 'orthogonal', label: '90° Route' },
];

interface DailyEntryViewProps {
  dateKey: string;
  onChangeDate: (dateKey: string) => void;
  entry: DailyEntry;
  dateTag: DateColorKey | null;
  onSetDateTag: (color: DateColorKey | null) => void;
  onUpdateEntry: (updater: (prev: DailyEntry) => DailyEntry, recordUndo?: boolean) => void;
  onApplyTemplate: (template: TemplateDef, mode: 'replace' | 'append') => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  linkedTaskCount: number;
  onJumpToCalendar: () => void;
}

export const DailyEntryView: React.FC<DailyEntryViewProps> = ({
  dateKey,
  onChangeDate,
  entry,
  dateTag,
  onSetDateTag,
  onUpdateEntry,
  onApplyTemplate,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  linkedTaskCount,
  onJumpToCalendar,
}) => {
  const todayKey = useMemo(() => formatDateKey(new Date()), []);
  const dateInfo = useMemo(() => getDayDisplayLabel(dateKey), [dateKey]);
  const titlePlaceholder = useMemo(
    () => getDiaryTitlePlaceholder(dateKey, todayKey),
    [dateKey, todayKey],
  );

  const editorRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const [tool, setTool] = useState<EditorTool>('select');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedArrowId, setSelectedArrowId] = useState<string | null>(null);
  const [connectSource, setConnectSource] = useState<{ nodeId: string; side?: AnchorSide } | null>(null);
  const [freeArrowStart, setFreeArrowStart] = useState<{ x: number; y: number } | null>(null);
  const [arrowRouteDraft, setArrowRouteDraft] = useState<ArrowRoute>('curved');
  const [arrowDashDraft, setArrowDashDraft] = useState<ArrowDash>('solid');
  const [arrowColorDraft, setArrowColorDraft] = useState<string>('#3F6A58');

  const [textColor, setTextColor] = useState<string>('#242422');
  const [showTextColors, setShowTextColors] = useState(false);
  const [showLayers, setShowLayers] = useState(false);

  const [showStickers, setShowStickers] = useState(false);
  const [stickerGroup, setStickerGroup] = useState<'All' | StickerMeta['group']>('All');
  const [showTemplates, setShowTemplates] = useState(false);

  const dragRef = useRef<{
    nodeId: string;
    startPointerX: number;
    startPointerY: number;
    origX: number;
    origY: number;
    hasMoved: boolean;
  } | null>(null);

  const [dragLivePos, setDragLivePos] = useState<{ nodeId: string; x: number; y: number } | null>(null);

  // Sync contentEditable when switching dates or applying templates
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (el.innerHTML !== entry.richTextHtml) {
      el.innerHTML = entry.richTextHtml;
    }
    setSelectedNodeId(null);
    setSelectedArrowId(null);
    setConnectSource(null);
    setFreeArrowStart(null);
  }, [dateKey, entry.templateId, entry.richTextHtml]);

  // Keyboard Delete for selected canvas elements
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (isEditing) return;

      if (e.key === 'Escape') {
        setTool('select');
        setConnectSource(null);
        setFreeArrowStart(null);
        setSelectedNodeId(null);
        setSelectedArrowId(null);
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && (selectedNodeId || selectedArrowId)) {
        e.preventDefault();
        if (selectedNodeId) {
          onUpdateEntry(
            (prev) => ({
              ...prev,
              nodes: prev.nodes.filter((n) => n.id !== selectedNodeId),
              arrows: prev.arrows.filter(
                (a) => a.sourceId !== selectedNodeId && a.targetId !== selectedNodeId,
              ),
            }),
            true,
          );
          setSelectedNodeId(null);
        } else if (selectedArrowId) {
          onUpdateEntry(
            (prev) => ({
              ...prev,
              arrows: prev.arrows.filter((a) => a.id !== selectedArrowId),
            }),
            true,
          );
          setSelectedArrowId(null);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedNodeId, selectedArrowId, onUpdateEntry]);

  const effectiveNodes = useMemo(() => {
    if (!dragLivePos) return entry.nodes;
    return entry.nodes.map((n) =>
      n.id === dragLivePos.nodeId ? { ...n, x: dragLivePos.x, y: dragLivePos.y } : n,
    );
  }, [entry.nodes, dragLivePos]);

  const selectedNode = useMemo(
    () => effectiveNodes.find((n) => n.id === selectedNodeId) ?? null,
    [effectiveNodes, selectedNodeId],
  );

  const selectedArrow = useMemo(
    () => entry.arrows.find((a) => a.id === selectedArrowId) ?? null,
    [entry.arrows, selectedArrowId],
  );

  const canvasHeight = useMemo(() => {
    const maxBottom = effectiveNodes.reduce((m, n) => Math.max(m, n.y + n.height), 260);
    return Math.max(340, maxBottom + 72);
  }, [effectiveNodes]);

  const execRichCommand = (command: string, value?: string) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    document.execCommand(command, false, value);
    const html = el.innerHTML;
    onUpdateEntry((prev) => ({ ...prev, richTextHtml: html }));
  };

  const insertChecklistItem = () => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const html = '<p><input type="checkbox" /> <span>To-do item</span></p>';
    document.execCommand('insertHTML', false, html);
    onUpdateEntry((prev) => ({ ...prev, richTextHtml: el.innerHTML }));
  };

  const addTextboxNode = (tint: NodeTint = 'ivory') => {
    const count = entry.nodes.filter((n) => n.kind === 'textbox').length;
    const maxZ = entry.nodes.reduce((m, n) => Math.max(m, n.zIndex), 0);
    const id = createId('textbox');
    const newNode: CanvasNode = {
      id,
      kind: 'textbox',
      x: 40 + ((count * 38) % 360),
      y: 36 + ((count * 26) % 140),
      width: 184,
      height: 82,
      rotation: 0,
      zIndex: maxZ + 1,
      text: 'New note\nConnect me to an idea!',
      tint,
      textStyle: 'body',
    };
    onUpdateEntry((prev) => ({ ...prev, nodes: [...prev.nodes, newNode] }), true);
    setSelectedNodeId(id);
    setSelectedArrowId(null);
    setTool('select');
  };

  const addStickerNode = (meta: StickerMeta) => {
    const maxZ = entry.nodes.reduce((m, n) => Math.max(m, n.zIndex), 0);
    const id = createId('sticker');
    const newNode: CanvasNode = {
      id,
      kind: 'sticker',
      x: 110 + ((entry.nodes.length * 34) % 320),
      y: 44 + ((entry.nodes.length * 22) % 150),
      width: meta.defaultWidth,
      height: meta.defaultHeight,
      rotation: (entry.nodes.length % 2 === 0 ? -1 : 1) * 3,
      zIndex: maxZ + 1,
      stickerId: meta.id,
    };
    onUpdateEntry((prev) => ({ ...prev, nodes: [...prev.nodes, newNode] }), true);
    setSelectedNodeId(id);
    setSelectedArrowId(null);
    setShowStickers(false);
    setTool('select');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        // Resize gently so localStorage stays happy
        const maxSide = 360;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(60, Math.round(img.width * scale));
        const h = Math.max(60, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        const maxZ = entry.nodes.reduce((m, n) => Math.max(m, n.zIndex), 0);
        const id = createId('photo');
        onUpdateEntry(
          (prev) => ({
            ...prev,
            nodes: [
              ...prev.nodes,
              {
                id,
                kind: 'illustration',
                x: 80,
                y: 36,
                width: Math.min(220, w),
                height: Math.min(220, h),
                rotation: -1.5,
                zIndex: maxZ + 1,
                imageSrc: dataUrl,
                imageAlt: file.name || 'Scrapbook photo',
              },
            ],
          }),
          true,
        );
        setSelectedNodeId(id);
      };
      img.src = String(reader.result ?? '');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const completeConnection = (targetNodeId: string, targetSide?: AnchorSide) => {
    if (!connectSource || connectSource.nodeId === targetNodeId) {
      setConnectSource(null);
      return;
    }
    const sourceNode = entry.nodes.find((n) => n.id === connectSource.nodeId);
    const targetNode = entry.nodes.find((n) => n.id === targetNodeId);
    if (!sourceNode || !targetNode) {
      setConnectSource(null);
      return;
    }
    const autoSides = findBestAnchors(sourceNode, targetNode);
    const newArrow: CanvasArrow = {
      id: createId('arrow'),
      sourceId: sourceNode.id,
      sourceSide: connectSource.side ?? autoSides.sourceSide,
      targetId: targetNode.id,
      targetSide: targetSide ?? autoSides.targetSide,
      style: arrowRouteDraft,
      dash: arrowDashDraft,
      color: arrowColorDraft,
    };
    onUpdateEntry((prev) => ({ ...prev, arrows: [...prev.arrows, newArrow] }), true);
    setSelectedArrowId(newArrow.id);
    setSelectedNodeId(null);
    setConnectSource(null);
    setTool('select');
  };

  const handleNodePointerDown = (e: React.PointerEvent, node: CanvasNode) => {
    // Allow interacting with textarea/input when editing
    const target = e.target as HTMLElement;
    if (target.tagName === 'TEXTAREA' && tool === 'select' && selectedNodeId === node.id) {
      return;
    }
    if (tool === 'connect') {
      e.stopPropagation();
      if (!connectSource) {
        setConnectSource({ nodeId: node.id });
      } else {
        completeConnection(node.id);
      }
      return;
    }
    if (tool === 'arrow') {
      return;
    }
    e.stopPropagation();
    setSelectedNodeId(node.id);
    setSelectedArrowId(null);
    dragRef.current = {
      nodeId: node.id,
      startPointerX: e.clientX,
      startPointerY: e.clientY,
      origX: node.x,
      origY: node.y,
      hasMoved: false,
    };
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const handleNodePointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.startPointerX;
    const dy = e.clientY - d.startPointerY;
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
      d.hasMoved = true;
    }
    const maxW = (canvasRef.current?.clientWidth ?? 760) - 48;
    const nextX = Math.max(4, Math.min(maxW, Math.round(d.origX + dx)));
    const nextY = Math.max(4, Math.round(d.origY + dy));
    setDragLivePos({ nodeId: d.nodeId, x: nextX, y: nextY });
  };

  const handleNodePointerUp = () => {
    const d = dragRef.current;
    if (!d) return;
    if (d.hasMoved && dragLivePos && dragLivePos.nodeId === d.nodeId) {
      const finalX = dragLivePos.x;
      const finalY = dragLivePos.y;
      onUpdateEntry(
        (prev) => ({
          ...prev,
          nodes: prev.nodes.map((n) => (n.id === d.nodeId ? { ...n, x: finalX, y: finalY } : n)),
        }),
        true,
      );
    }
    dragRef.current = null;
    setDragLivePos(null);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.round(e.clientX - rect.left);
    const y = Math.round(e.clientY - rect.top);

    if (tool === 'arrow') {
      if (!freeArrowStart) {
        setFreeArrowStart({ x, y });
      } else {
        const newArrow: CanvasArrow = {
          id: createId('arrow'),
          sourcePoint: freeArrowStart,
          targetPoint: { x, y },
          style: arrowRouteDraft,
          dash: arrowDashDraft,
          color: arrowColorDraft,
        };
        onUpdateEntry((prev) => ({ ...prev, arrows: [...prev.arrows, newArrow] }), true);
        setFreeArrowStart(null);
        setSelectedArrowId(newArrow.id);
        setTool('select');
      }
      return;
    }

    if (e.target === canvasRef.current || (e.target as HTMLElement).dataset.canvasBg === 'true') {
      setSelectedNodeId(null);
      setSelectedArrowId(null);
      setConnectSource(null);
    }
  };

  const duplicateNode = (node: CanvasNode) => {
    const maxZ = entry.nodes.reduce((m, n) => Math.max(m, n.zIndex), 0);
    const copy: CanvasNode = {
      ...node,
      id: createId(node.kind),
      x: node.x + 24,
      y: node.y + 24,
      zIndex: maxZ + 1,
    };
    onUpdateEntry((prev) => ({ ...prev, nodes: [...prev.nodes, copy] }), true);
    setSelectedNodeId(copy.id);
  };

  const paperClass =
    entry.paperStyle === 'lined'
      ? 'paper-lined'
      : entry.paperStyle === 'grid'
        ? 'paper-grid'
        : entry.paperStyle === 'plain'
          ? 'paper-plain'
          : 'paper-dots';

  const filteredStickers =
    stickerGroup === 'All'
      ? STICKER_CATALOG
      : STICKER_CATALOG.filter((s) => s.group === stickerGroup);

  const activeColorMeta = dateTag
    ? DATE_COLOR_META[dateTag]
    : entry.mood
      ? DATE_COLOR_META[MOOD_META[entry.mood].colorKey]
      : null;

  const sortedLayers = useMemo(
    () => [...effectiveNodes].sort((a, b) => b.zIndex - a.zIndex),
    [effectiveNodes],
  );

  const getLayerLabel = (node: CanvasNode): string => {
    if (node.kind === 'textbox') {
      const firstLine = (node.text ?? '').split('\n')[0]?.trim();
      return firstLine || 'Textbox';
    }
    if (node.kind === 'sticker') {
      const found = STICKER_CATALOG.find((s) => s.id === node.stickerId);
      return found?.label ?? 'Sticker';
    }
    return node.imageAlt || 'Photo';
  };

  const applyLayerAction = (
    nodeId: string,
    action: 'front' | 'forward' | 'backward' | 'back',
  ) => {
    onUpdateEntry(
      (prev) => ({
        ...prev,
        nodes: reorderCanvasLayer(prev.nodes, nodeId, action),
      }),
      true,
    );
  };

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-5 md:py-7 space-y-5">
      {/* Date Navigation & Entry Header */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onChangeDate(addDaysToKey(dateKey, -1))}
              aria-label="Previous day"
              className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg bg-white border border-[#DEDCD4] text-[#242422] hover:bg-[#ECEAE4] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-2.5 px-1 min-w-0">
              <h1 className="font-display text-xl sm:text-2xl md:text-3xl font-semibold tracking-tight text-[#242422] whitespace-nowrap">
                {dateInfo.weekday}, {dateInfo.day}
              </h1>
              <span className="text-xs sm:text-sm text-[#66645D] font-mono-num whitespace-nowrap">{dateInfo.monthYear}</span>
            </div>
            <button
              type="button"
              onClick={() => onChangeDate(addDaysToKey(dateKey, 1))}
              aria-label="Next day"
              className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg bg-white border border-[#DEDCD4] text-[#242422] hover:bg-[#ECEAE4] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            {dateKey !== todayKey && (
              <button
                type="button"
                onClick={() => onChangeDate(todayKey)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#E8F0EC] text-[#284639] hover:bg-[#D5E4DC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Today
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {linkedTaskCount > 0 && (
              <button
                type="button"
                onClick={onJumpToCalendar}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#66645D] hover:text-[#242422] px-2 py-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <CalendarIcon className="w-3.5 h-3.5" />
                <span>{linkedTaskCount} scheduled on calendar</span>
              </button>
            )}
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              aria-label="Undo canvas change"
              className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-lg border border-[#DEDCD4] bg-white text-[#242422] hover:bg-[#ECEAE4] disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              aria-label="Redo canvas change"
              className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-lg border border-[#DEDCD4] bg-white text-[#242422] hover:bg-[#ECEAE4] disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
            >
              <Redo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowTemplates(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#3F6A58] bg-white px-3.5 py-2 text-xs font-semibold text-[#3F6A58] hover:bg-[#E8F0EC] transition-colors whitespace-nowrap shrink-0 min-h-[38px] cursor-pointer"
            >
              <LayoutTemplate className="w-4 h-4" />
              <span>Templates</span>
            </button>
          </div>
        </div>

        {/* Title + Calendar Color Quick Tag */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <input
            type="text"
            value={entry.title}
            onChange={(e) => onUpdateEntry((prev) => ({ ...prev, title: e.target.value }))}
            placeholder={titlePlaceholder}
            aria-label="Diary entry title"
            className="flex-1 bg-transparent font-display text-lg md:text-xl font-medium text-[#242422] placeholder:text-[#98958B] border-b border-transparent focus:border-[#3F6A58] focus:outline-none py-1"
          />
          <div className="flex items-center gap-2.5 text-xs text-[#66645D] shrink-0">
            <span className="whitespace-nowrap">Date color:</span>
            <div className="flex items-center gap-2 ml-0.5" role="group" aria-label="Calendar color tag">
              {(Object.keys(DATE_COLOR_META) as DateColorKey[]).map((key) => {
                const meta = DATE_COLOR_META[key];
                const isActive = (dateTag ?? null) === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onSetDateTag(isActive ? null : key)}
                    aria-label={`Mark date as ${meta.label}`}
                    title={meta.label}
                    className={`w-6 h-6 rounded-full transition-transform cursor-pointer ${
                      isActive ? 'scale-110 ring-2 ring-offset-2 ring-[#242422]' : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: meta.hex }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Mood Tracker Strip */}
      <section
        aria-label="Mood tracker"
        className="rounded-2xl bg-white border border-[#DEDCD4] px-4 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#66645D] mr-1">Mood</span>
          {(Object.keys(MOOD_META) as MoodKey[]).map((moodKey) => {
            const meta = MOOD_META[moodKey];
            const selected = entry.mood === moodKey;
            return (
              <button
                key={moodKey}
                type="button"
                onClick={() =>
                  onUpdateEntry((prev) => ({
                    ...prev,
                    mood: prev.mood === moodKey ? null : moodKey,
                  }))
                }
                aria-pressed={selected}
                className={`inline-flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-medium transition-all min-h-[40px] cursor-pointer ${
                  selected
                    ? 'shadow-xs'
                    : 'bg-transparent text-[#66645D] hover:bg-[#F4F2EC]'
                }`}
                style={
                  selected
                    ? {
                        backgroundColor: meta.softBg,
                        color: '#242422',
                        boxShadow: `inset 0 0 0 1.5px ${meta.border}`,
                      }
                    : undefined
                }
              >
                <MoodFaceSvg mood={moodKey} size={24} active={selected} />
                <span>{meta.label}</span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2 lg:w-72">
          <input
            type="text"
            value={entry.moodNote}
            onChange={(e) => onUpdateEntry((prev) => ({ ...prev, moodNote: e.target.value }))}
            placeholder="Add a short mood reflection..."
            aria-label="Mood reflection note"
            className="w-full rounded-lg bg-[#F7F6F2] border border-[#E6E3DB] px-3 py-2 text-xs text-[#242422] placeholder:text-[#8E8B82] focus:border-[#3F6A58] focus:bg-white focus:outline-none min-h-[38px]"
          />
        </div>
      </section>

      {/* Main Tactile Journal Sheet (Rich Text + Interactive Scrapbook & Mindmap Canvas) */}
      <section className={`rounded-2xl border border-[#DEDCD4] overflow-hidden shadow-xs ${paperClass}`}>
        {/* Unified Two-Row Top Toolbar */}
        <div className="bg-white/95 border-b border-[#E6E3DB]">
          {/* Row 1: Rich Text Formatting (with Text Color) & Paper Style */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 md:px-4 py-2 border-b border-[#F0EDE6]">
            <div className="flex flex-nowrap items-center gap-0.5 overflow-x-auto max-w-full" role="toolbar" aria-label="Rich text formatting">
              <button
                type="button"
                onClick={() => execRichCommand('formatBlock', 'h2')}
                aria-label="Heading"
                title="Heading"
                className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-md text-[#44423C] hover:bg-[#ECEAE4] cursor-pointer"
              >
                <Heading2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => execRichCommand('bold')}
                aria-label="Bold"
                title="Bold"
                className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-md text-[#44423C] hover:bg-[#ECEAE4] cursor-pointer"
              >
                <Bold className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => execRichCommand('italic')}
                aria-label="Italic"
                title="Italic"
                className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-md text-[#44423C] hover:bg-[#ECEAE4] cursor-pointer"
              >
                <Italic className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => execRichCommand('underline')}
                aria-label="Underline"
                title="Underline"
                className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-md text-[#44423C] hover:bg-[#ECEAE4] cursor-pointer"
              >
                <Underline className="w-4 h-4" />
              </button>

              {/* Text Color Picker */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowTextColors((v) => !v)}
                  aria-label="Text color"
                  aria-expanded={showTextColors}
                  title="Change text color"
                  className={`min-w-[36px] min-h-[36px] inline-flex flex-col items-center justify-center rounded-md cursor-pointer ${
                    showTextColors ? 'bg-[#E8F0EC] text-[#284639]' : 'text-[#44423C] hover:bg-[#ECEAE4]'
                  }`}
                >
                  <Palette className="w-3.5 h-3.5" />
                  <span
                    className="w-4 h-1 rounded-full mt-0.5"
                    style={{ backgroundColor: textColor }}
                    aria-hidden="true"
                  />
                </button>
              </div>

              <span className="w-px h-5 bg-[#E6E3DB] mx-1" aria-hidden="true" />
              <button
                type="button"
                onClick={() => execRichCommand('insertUnorderedList')}
                aria-label="Bullet list"
                title="Bullet list"
                className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-md text-[#44423C] hover:bg-[#ECEAE4] cursor-pointer"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={insertChecklistItem}
                aria-label="Insert checklist item"
                title="Checklist"
                className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-md text-[#44423C] hover:bg-[#ECEAE4] cursor-pointer"
              >
                <CheckSquare className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => execRichCommand('formatBlock', 'blockquote')}
                aria-label="Quote block"
                title="Quote"
                className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-md text-[#44423C] hover:bg-[#ECEAE4] cursor-pointer"
              >
                <Quote className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => execRichCommand('hiliteColor', '#F6E6A9')}
                aria-label="Highlight text"
                title="Highlight"
                className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-md text-[#44423C] hover:bg-[#ECEAE4] cursor-pointer"
              >
                <Highlighter className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => execRichCommand('removeFormat')}
                aria-label="Clear formatting"
                title="Clear formatting"
                className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-md text-[#44423C] hover:bg-[#ECEAE4] cursor-pointer"
              >
                <Eraser className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#F2F0EA] rounded-lg" role="group" aria-label="Paper style">
              {(['dots', 'lined', 'grid', 'plain'] as PaperStyle[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => onUpdateEntry((prev) => ({ ...prev, paperStyle: p }))}
                  className={`px-2.5 py-1 text-[11px] font-medium capitalize rounded-md transition-colors cursor-pointer ${
                    entry.paperStyle === p
                      ? 'bg-white text-[#242422] shadow-xs'
                      : 'text-[#66645D] hover:text-[#242422]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Expandable Text Color Swatch Bar (never clipped by overflow-x-auto) */}
          {showTextColors && (
            <div className="px-3 md:px-4 py-2 bg-[#FAF9F6] border-b border-[#EAE7DF] flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[#5C5951] font-medium mr-1">Text color:</span>
              {TEXT_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  aria-label={`Set text color ${c.label}`}
                  onMouseDown={(e) => {
                    // Prevent editor blur so active text selection stays highlighted
                    e.preventDefault();
                    setTextColor(c.hex);
                    execRichCommand('foreColor', c.hex);
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-medium cursor-pointer ${
                    textColor === c.hex
                      ? 'bg-white border-[#3F6A58] ring-1 ring-[#3F6A58]/40 text-[#242422]'
                      : 'bg-white border-[#E2DFD6] text-[#4E4C46] hover:border-[#9E9B92]'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span>{c.label}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShowTextColors(false)}
                aria-label="Close text colors"
                className="ml-auto p-1 rounded text-[#66645D] hover:bg-[#ECEAE4] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Row 2: Scrapbook & Mindmap Canvas Tools + Layers Toggle */}
          <div className="px-3 md:px-4 py-2 flex flex-wrap items-center justify-between gap-2 bg-[#FCFBF8]">
            <div className="flex flex-wrap items-center gap-1.5" role="toolbar" aria-label="Scrapbook and mindmap tools">
              <button
                type="button"
                onClick={() => {
                  setTool('select');
                  setConnectSource(null);
                  setFreeArrowStart(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium min-h-[36px] whitespace-nowrap shrink-0 cursor-pointer ${
                  tool === 'select' ? 'bg-[#3F6A58] text-white' : 'bg-[#F2F0EA] text-[#242422] hover:bg-[#E6E3DB]'
                }`}
              >
                <MousePointer2 className="w-3.5 h-3.5" />
                <span>Move</span>
              </button>

              <button
                type="button"
                onClick={() => addTextboxNode('ivory')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#F2F0EA] text-[#242422] hover:bg-[#E6E3DB] min-h-[36px] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Type className="w-3.5 h-3.5" />
                <span>Textbox</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setTool(tool === 'connect' ? 'select' : 'connect');
                  setConnectSource(null);
                  setFreeArrowStart(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium min-h-[36px] whitespace-nowrap shrink-0 cursor-pointer ${
                  tool === 'connect' ? 'bg-[#3F6A58] text-white' : 'bg-[#F2F0EA] text-[#242422] hover:bg-[#E6E3DB]'
                }`}
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>Connect Node</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setTool(tool === 'arrow' ? 'select' : 'arrow');
                  setFreeArrowStart(null);
                  setConnectSource(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium min-h-[36px] whitespace-nowrap shrink-0 cursor-pointer ${
                  tool === 'arrow' ? 'bg-[#3F6A58] text-white' : 'bg-[#F2F0EA] text-[#242422] hover:bg-[#E6E3DB]'
                }`}
              >
                <MoveUpRight className="w-3.5 h-3.5" />
                <span>Arrow</span>
              </button>

              <button
                type="button"
                onClick={() => setShowStickers((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium min-h-[36px] whitespace-nowrap shrink-0 cursor-pointer ${
                  showStickers ? 'bg-[#3F6A58] text-white' : 'bg-[#F2F0EA] text-[#242422] hover:bg-[#E6E3DB]'
                }`}
              >
                <Sticker className="w-3.5 h-3.5" />
                <span>Stickers</span>
              </button>

              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#F2F0EA] text-[#242422] hover:bg-[#E6E3DB] min-h-[36px] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ImagePlus className="w-3.5 h-3.5" />
                <span>Photo</span>
              </button>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </div>

            <div className="flex items-center gap-2 text-xs text-[#66645D]">
              {(tool === 'arrow' || tool === 'connect') && (
                <div className="flex items-center gap-1.5 mr-1 flex-wrap">
                  <select
                    aria-label="New arrow path"
                    value={arrowRouteDraft}
                    onChange={(e) => setArrowRouteDraft(e.target.value as ArrowRoute)}
                    className="rounded-md bg-white border border-[#DEDCD4] pl-2 pr-6 py-1 text-[11px] font-medium text-[#242422] min-h-[32px] cursor-pointer"
                  >
                    {ARROW_ROUTES.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="New arrow line style"
                    value={arrowDashDraft}
                    onChange={(e) => setArrowDashDraft(e.target.value as ArrowDash)}
                    className="rounded-md bg-white border border-[#DEDCD4] pl-2 pr-6 py-1 text-[11px] font-medium text-[#242422] min-h-[32px] cursor-pointer"
                  >
                    <option value="solid">Solid</option>
                    <option value="dashed">Dashed</option>
                  </select>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowLayers((v) => !v)}
                aria-pressed={showLayers}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium min-h-[36px] border whitespace-nowrap shrink-0 cursor-pointer ${
                  showLayers
                    ? 'bg-[#E8F0EC] border-[#3F6A58] text-[#284639]'
                    : 'bg-white border-[#DEDCD4] text-[#242422] hover:border-[#3F6A58]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Layers ({entry.nodes.length})</span>
              </button>
            </div>
          </div>

          {(tool === 'connect' || tool === 'arrow') && (
            <div className="px-4 py-1.5 bg-[#E8F0EC]/70 border-t border-[#D3E2DA] text-[11px] font-medium text-[#284639]">
              {tool === 'connect'
                ? connectSource
                  ? 'Now tap a target node to link with an arrow.'
                  : 'Tap a source node first, then tap a target node.'
                : freeArrowStart
                  ? 'Tap anywhere on the canvas to place the arrow tip.'
                  : 'Tap anywhere on the canvas to start drawing a free arrow.'}
            </div>
          )}
        </div>

        {/* Sticker Picker Drawer */}
        {showStickers && (
          <div className="bg-white border-b border-[#E6E3DB] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1 p-1 bg-[#F2F0EA] rounded-lg overflow-x-auto">
                {(['All', 'Botanical', 'Cozy', 'Stationery', 'Doodles'] as const).map((group) => (
                  <button
                    key={group}
                    type="button"
                    onClick={() => setStickerGroup(group)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                      stickerGroup === group
                        ? 'bg-white text-[#242422] shadow-xs'
                        : 'text-[#66645D] hover:text-[#242422]'
                    }`}
                  >
                    {group}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowStickers(false)}
                aria-label="Close sticker tray"
                className="p-1.5 rounded-lg text-[#66645D] hover:bg-[#ECEAE4] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2.5 max-h-56 overflow-y-auto pr-1">
              {filteredStickers.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => addStickerNode(st)}
                  className="flex flex-col items-center gap-1 rounded-xl p-2 bg-[#FCFBF8] border border-[#EAE7DF] hover:border-[#3F6A58] hover:bg-[#F3F7F5] transition-colors cursor-pointer"
                >
                  <div className="w-12 h-12 flex items-center justify-center">
                    <StickerArtwork id={st.id} />
                  </div>
                  <span className="text-[10px] font-medium text-[#57544D] truncate w-full text-center">
                    {st.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Selected Node / Arrow Contextual Controls */}
        {(selectedNode || selectedArrow) && (
          <div className="px-4 py-2.5 bg-[#F4F2EC] border-b border-[#E6E3DB] flex flex-wrap items-center justify-between gap-2 text-xs">
            {selectedNode && (
              <div className="flex flex-wrap items-center gap-2">
                {selectedNode.kind === 'textbox' && (
                  <div className="flex items-center gap-1" role="group" aria-label="Textbox tint color">
                    {(Object.keys(TINT_STYLES) as NodeTint[]).map((tint) => (
                      <button
                        key={tint}
                        type="button"
                        title={TINT_STYLES[tint].label}
                        aria-label={`Set textbox color ${TINT_STYLES[tint].label}`}
                        onClick={() =>
                          onUpdateEntry((prev) => ({
                            ...prev,
                            nodes: prev.nodes.map((n) =>
                              n.id === selectedNode.id ? { ...n, tint } : n,
                            ),
                          }))
                        }
                        className={`w-5 h-5 rounded-full border cursor-pointer ${
                          selectedNode.tint === tint ? 'ring-2 ring-[#3F6A58] ring-offset-1' : ''
                        }`}
                        style={{
                          backgroundColor: TINT_STYLES[tint].bg,
                          borderColor:
                            tint === 'clear' ? '#B9B6AC' : TINT_STYLES[tint].border,
                        }}
                      />
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setTool('connect');
                    setConnectSource({ nodeId: selectedNode.id });
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white border border-[#DEDCD4] text-[#242422] hover:bg-[#E8F0EC] cursor-pointer"
                >
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#3F6A58]" />
                  <span>Connect from here</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onUpdateEntry((prev) => ({
                      ...prev,
                      nodes: prev.nodes.map((n) =>
                        n.id === selectedNode.id ? { ...n, rotation: n.rotation - 5 } : n,
                      ),
                    }))
                  }
                  aria-label="Rotate left"
                  className="p-1.5 rounded-md bg-white border border-[#DEDCD4] hover:bg-[#ECEAE4] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateEntry((prev) => ({
                      ...prev,
                      nodes: prev.nodes.map((n) =>
                        n.id === selectedNode.id ? { ...n, rotation: n.rotation + 5 } : n,
                      ),
                    }))
                  }
                  aria-label="Rotate right"
                  className="p-1.5 rounded-md bg-white border border-[#DEDCD4] hover:bg-[#ECEAE4] cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateEntry((prev) => ({
                      ...prev,
                      nodes: prev.nodes.map((n) =>
                        n.id === selectedNode.id
                          ? {
                              ...n,
                              width: Math.max(48, Math.round(n.width * 0.88)),
                              height: Math.max(30, Math.round(n.height * 0.88)),
                            }
                          : n,
                      ),
                    }))
                  }
                  aria-label="Scale down"
                  className="p-1.5 rounded-md bg-white border border-[#DEDCD4] hover:bg-[#ECEAE4] cursor-pointer"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateEntry((prev) => ({
                      ...prev,
                      nodes: prev.nodes.map((n) =>
                        n.id === selectedNode.id
                          ? {
                              ...n,
                              width: Math.min(340, Math.round(n.width * 1.14)),
                              height: Math.min(300, Math.round(n.height * 1.14)),
                            }
                          : n,
                      ),
                    }))
                  }
                  aria-label="Scale up"
                  className="p-1.5 rounded-md bg-white border border-[#DEDCD4] hover:bg-[#ECEAE4] cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => duplicateNode(selectedNode)}
                  aria-label="Duplicate element"
                  className="p-1.5 rounded-md bg-white border border-[#DEDCD4] hover:bg-[#ECEAE4] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateEntry(
                      (prev) => ({
                        ...prev,
                        nodes: prev.nodes.filter((n) => n.id !== selectedNode.id),
                        arrows: prev.arrows.filter(
                          (a) => a.sourceId !== selectedNode.id && a.targetId !== selectedNode.id,
                        ),
                      }),
                      true,
                    );
                    setSelectedNodeId(null);
                  }}
                  aria-label="Delete selected element"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white border border-[#E5BCC4] text-[#8F3A47] hover:bg-[#FBECEF] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            )}

            {selectedArrow && (() => {
              const norm = normalizeArrowStyle(selectedArrow.style, selectedArrow.dash);
              return (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-[#57544D]">Path:</span>
                {ARROW_ROUTES.map(({ id: rt, label }) => (
                  <button
                    key={rt}
                    type="button"
                    onClick={() => {
                      setArrowRouteDraft(rt);
                      onUpdateEntry((prev) => ({
                        ...prev,
                        arrows: prev.arrows.map((a) =>
                          a.id === selectedArrow.id
                            ? { ...a, style: rt, dash: norm.dash }
                            : a,
                        ),
                      }));
                    }}
                    className={`px-2.5 py-1 rounded-md cursor-pointer whitespace-nowrap ${
                      norm.route === rt
                        ? 'bg-[#3F6A58] text-white'
                        : 'bg-white border border-[#DEDCD4] text-[#242422]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
                <label className="inline-flex items-center gap-1.5 ml-1">
                  <span className="font-medium text-[#57544D]">Line:</span>
                  <select
                    aria-label="Arrow line style"
                    value={norm.dash}
                    onChange={(e) => {
                      const nextDash = e.target.value as ArrowDash;
                      setArrowDashDraft(nextDash);
                      onUpdateEntry((prev) => ({
                        ...prev,
                        arrows: prev.arrows.map((a) =>
                          a.id === selectedArrow.id
                            ? { ...a, style: norm.route, dash: nextDash }
                            : a,
                        ),
                      }));
                    }}
                    className="rounded-md bg-white border border-[#DEDCD4] pl-2 pr-6 py-1 text-xs font-medium text-[#242422] cursor-pointer"
                  >
                    <option value="solid">Solid</option>
                    <option value="dashed">Dashed</option>
                  </select>
                </label>
                <div className="flex items-center gap-1 ml-1">
                  {ARROW_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      aria-label={`Set arrow color ${hex}`}
                      onClick={() => {
                        setArrowColorDraft(hex);
                        onUpdateEntry((prev) => ({
                          ...prev,
                          arrows: prev.arrows.map((a) =>
                            a.id === selectedArrow.id ? { ...a, color: hex } : a,
                          ),
                        }));
                      }}
                      className={`w-5 h-5 rounded-full cursor-pointer ${
                        selectedArrow.color === hex ? 'ring-2 ring-offset-1 ring-[#242422]' : ''
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
                <input
                  type="text"
                  value={selectedArrow.label ?? ''}
                  onChange={(e) =>
                    onUpdateEntry((prev) => ({
                      ...prev,
                      arrows: prev.arrows.map((a) =>
                        a.id === selectedArrow.id ? { ...a, label: e.target.value } : a,
                      ),
                    }))
                  }
                  placeholder="Arrow label..."
                  aria-label="Arrow label"
                  className="rounded-md bg-white border border-[#DEDCD4] px-2.5 py-1 text-xs w-32 focus:outline-none focus:border-[#3F6A58]"
                />
                <button
                  type="button"
                  onClick={() => {
                    onUpdateEntry(
                      (prev) => ({
                        ...prev,
                        arrows: prev.arrows.filter((a) => a.id !== selectedArrow.id),
                      }),
                      true,
                    );
                    setSelectedArrowId(null);
                  }}
                  aria-label="Delete arrow"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white border border-[#E5BCC4] text-[#8F3A47] hover:bg-[#FBECEF] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
              );
            })()}
          </div>
        )}

        {/* Diary Writing Area (now cleanly uninterrupted beneath the unified top toolbar) */}
        <div className="px-5 md:px-8 pt-4 pb-3">
          <div className="flex items-center gap-2 text-[11px] text-[#66645D] mb-1.5">
            <span>Diary notes</span>
            {activeColorMeta && (
              <>
                <span aria-hidden="true">·</span>
                <span style={{ color: activeColorMeta.text }}>{activeColorMeta.label}</span>
              </>
            )}
          </div>
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            data-placeholder="Start writing your thoughts, gratitude, or reflections..."
            aria-label="Rich text diary editor"
            onInput={(e) => {
              const html = (e.currentTarget as HTMLDivElement).innerHTML;
              onUpdateEntry((prev) => ({ ...prev, richTextHtml: html }));
            }}
            className="journal-prose min-h-[104px] max-w-3xl text-[15px] text-[#242422] focus:outline-none"
          />
        </div>

        {/* Subtle Dashed Stationery Divider */}
        <div className="mx-5 md:mx-8 border-t border-dashed border-[#D6D2C7]" />

        {/* Canvas Container + Toggleable Floating Layers Panel */}
        <div className="relative">
          {showLayers && (
            <aside
              aria-label="Item layers"
              className="absolute top-3 right-3 z-50 w-72 max-w-[calc(100%-24px)] rounded-xl bg-white/95 backdrop-blur-md border border-[#DEDCD4] shadow-xl overflow-hidden"
            >
              <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[#ECEAE4] bg-[#FAF9F6]">
                <div className="flex items-center gap-2">
                  <Layers className="w-3.5 h-3.5 text-[#3F6A58]" />
                  <span className="text-xs font-semibold text-[#242422]">Layers</span>
                  <span className="text-[11px] font-mono-num text-[#6E6B63]">
                    {sortedLayers.length}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowLayers(false)}
                  aria-label="Close layers panel"
                  className="p-1 rounded text-[#66645D] hover:bg-[#ECEAE4] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="max-h-64 overflow-y-auto divide-y divide-[#F0EDE6]">
                {sortedLayers.length === 0 ? (
                  <p className="px-3.5 py-5 text-center text-[11px] text-[#7D7970]">
                    No items on the canvas yet.
                  </p>
                ) : (
                  sortedLayers.map((node, idx) => {
                    const isSel = selectedNodeId === node.id;
                    const isTop = idx === 0;
                    const isBottom = idx === sortedLayers.length - 1;
                    const KindIcon =
                      node.kind === 'textbox'
                        ? Type
                        : node.kind === 'sticker'
                          ? Sticker
                          : ImageIcon;
                    return (
                      <div
                        key={node.id}
                        className={`px-2.5 py-2 flex items-center gap-2 text-xs transition-colors ${
                          isSel ? 'bg-[#E8F0EC]' : 'hover:bg-[#FAF9F6]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedNodeId(node.id);
                            setSelectedArrowId(null);
                          }}
                          className="flex-1 flex items-center gap-2 text-left min-w-0 cursor-pointer"
                        >
                          <KindIcon className="w-3.5 h-3.5 text-[#5C5951] shrink-0" />
                          <span className="truncate font-medium text-[#242422]">
                            {getLayerLabel(node)}
                          </span>
                        </button>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            disabled={isTop}
                            onClick={() => applyLayerAction(node.id, 'front')}
                            title="Bring to front"
                            aria-label={`Bring ${getLayerLabel(node)} to front`}
                            className="p-1 rounded text-[#5C5951] hover:bg-white disabled:opacity-25 cursor-pointer"
                          >
                            <ArrowUpToLine className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={isTop}
                            onClick={() => applyLayerAction(node.id, 'forward')}
                            title="Bring forward"
                            aria-label={`Bring ${getLayerLabel(node)} forward`}
                            className="p-1 rounded text-[#5C5951] hover:bg-white disabled:opacity-25 cursor-pointer"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={isBottom}
                            onClick={() => applyLayerAction(node.id, 'backward')}
                            title="Send backward"
                            aria-label={`Send ${getLayerLabel(node)} backward`}
                            className="p-1 rounded text-[#5C5951] hover:bg-white disabled:opacity-25 cursor-pointer"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={isBottom}
                            onClick={() => applyLayerAction(node.id, 'back')}
                            title="Send to back"
                            aria-label={`Send ${getLayerLabel(node)} to back`}
                            className="p-1 rounded text-[#5C5951] hover:bg-white disabled:opacity-25 cursor-pointer"
                          >
                            <ArrowDownToLine className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateEntry(
                                (prev) => ({
                                  ...prev,
                                  nodes: prev.nodes.filter((n) => n.id !== node.id),
                                  arrows: prev.arrows.filter(
                                    (a) => a.sourceId !== node.id && a.targetId !== node.id,
                                  ),
                                }),
                                true,
                              );
                              if (selectedNodeId === node.id) setSelectedNodeId(null);
                            }}
                            title="Delete item"
                            aria-label={`Delete layer ${getLayerLabel(node)}`}
                            className="p-1 rounded text-[#8F3A47] hover:bg-[#FBECEF] cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </aside>
          )}

          {/* Horizontally scrollable canvas wrapper so desktop coordinates stay intact on narrow Android screens */}
          <div className="overflow-x-auto">
          <div
            ref={canvasRef}
            data-testid="scrapbook-canvas"
            data-canvas-bg="true"
            onClick={handleCanvasClick}
            className={`relative min-w-[720px] w-full ${
              tool === 'arrow' ? 'cursor-crosshair' : 'cursor-default'
            }`}
            style={{ height: `${canvasHeight}px` }}
          >
            {/* Empty Canvas Hint */}
            {effectiveNodes.length === 0 && entry.arrows.length === 0 && (
              <div
                data-canvas-bg="true"
                className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 pointer-events-none"
              >
                <p className="font-display text-lg text-[#5E5B53]">
                  Your scrapbook &amp; mindmap canvas
                </p>
                <p className="mt-1 text-xs text-[#7D7970] max-w-sm">
                  Add connected textboxes, draw curved arrows, place cute stickers, or pick a hand-drawn preset template above.
                </p>
              </div>
            )}

            {/* Free Arrow Start Marker */}
            {freeArrowStart && (
              <div
                className="absolute w-3 h-3 rounded-full bg-[#3F6A58] ring-4 ring-[#3F6A58]/20 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                style={{ left: freeArrowStart.x, top: freeArrowStart.y }}
              />
            )}

            {/* Dynamic SVG Mindmap Arrows Layer */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              style={{ zIndex: 2 }}
              aria-label="Mindmap arrows layer"
            >
              <defs>
                {ARROW_COLORS.map((hex) => {
                  const safeId = hex.replace('#', '');
                  return (
                    <marker
                      key={hex}
                      id={`arrow-${safeId}`}
                      viewBox="0 0 10 10"
                      refX="8.5"
                      refY="5"
                      markerWidth="7"
                      markerHeight="7"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill={hex} />
                    </marker>
                  );
                })}
              </defs>

              {entry.arrows.map((arrow) => {
                const sourceNode = arrow.sourceId
                  ? effectiveNodes.find((n) => n.id === arrow.sourceId)
                  : undefined;
                const targetNode = arrow.targetId
                  ? effectiveNodes.find((n) => n.id === arrow.targetId)
                  : undefined;

                const start =
                  sourceNode && arrow.sourceSide
                    ? getAnchorPoint(sourceNode, arrow.sourceSide)
                    : sourceNode && targetNode
                      ? getAnchorPoint(sourceNode, findBestAnchors(sourceNode, targetNode).sourceSide)
                      : arrow.sourcePoint;

                const end =
                  targetNode && arrow.targetSide
                    ? getAnchorPoint(targetNode, arrow.targetSide)
                    : targetNode && sourceNode
                      ? getAnchorPoint(targetNode, findBestAnchors(sourceNode, targetNode).targetSide)
                      : arrow.targetPoint;

                if (!start || !end) return null;

                const norm = normalizeArrowStyle(arrow.style, arrow.dash);
                const { path, midX, midY } = computeArrowPath(
                  start,
                  end,
                  norm.route,
                  arrow.sourceSide,
                  arrow.targetSide,
                );
                const isSelected = selectedArrowId === arrow.id;
                const markerId = `arrow-${arrow.color.replace('#', '')}`;

                return (
                  <g
                    key={arrow.id}
                    className="pointer-events-auto cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedArrowId(arrow.id);
                      setSelectedNodeId(null);
                    }}
                  >
                    {/* Wider invisible hit target */}
                    <path
                      d={path}
                      fill="none"
                      stroke="transparent"
                      strokeWidth="16"
                      strokeLinejoin="round"
                    />
                    <path
                      d={path}
                      fill="none"
                      stroke={arrow.color}
                      strokeWidth={isSelected ? 3.2 : 2.2}
                      strokeDasharray={norm.dash === 'dashed' ? '7 5' : undefined}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      markerEnd={`url(#${markerId})`}
                      opacity={isSelected ? 1 : 0.88}
                    />
                    {arrow.label && (
                      <g transform={`translate(${midX}, ${midY})`}>
                        <rect
                          x={-Math.max(28, arrow.label.length * 3.1 + 10)}
                          y={-11}
                          width={Math.max(56, arrow.label.length * 6.2 + 20)}
                          height={22}
                          rx={11}
                          fill="#FCFBF8"
                          stroke={arrow.color}
                          strokeWidth="1.2"
                        />
                        <text
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill="#242422"
                          fontSize="11"
                          fontWeight="500"
                          fontFamily="Plus Jakarta Sans, sans-serif"
                        >
                          {arrow.label}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Draggable Nodes (Textboxes, Stickers, Illustrations) */}
            {effectiveNodes.map((node) => {
              const isSelected = selectedNodeId === node.id;
              const isSource = connectSource?.nodeId === node.id;
              const showPorts = isSelected || tool === 'connect';
              const tint = TINT_STYLES[node.tint ?? 'ivory'];

              return (
                <div
                  key={node.id}
                  onPointerDown={(e) => handleNodePointerDown(e, node)}
                  onPointerMove={handleNodePointerMove}
                  onPointerUp={handleNodePointerUp}
                  onPointerCancel={handleNodePointerUp}
                  style={{
                    left: `${node.x}px`,
                    top: `${node.y}px`,
                    width: `${node.width}px`,
                    height: `${node.height}px`,
                    transform: `rotate(${node.rotation}deg)`,
                    zIndex: isSelected ? 40 : node.zIndex,
                  }}
                  className={`absolute select-none touch-none ${
                    tool === 'connect' ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
                  } ${
                    isSelected
                      ? 'ring-2 ring-[#3F6A58] ring-offset-2 rounded-xl'
                      : isSource
                        ? 'ring-2 ring-[#C68B2C] ring-offset-2 rounded-xl'
                        : ''
                  }`}
                >
                  {node.kind === 'textbox' && (
                    <div
                      className="w-full h-full rounded-xl border px-3 py-2 shadow-xs flex flex-col"
                      style={{
                        backgroundColor: tint.bg,
                        borderColor: tint.border,
                        color: tint.text,
                      }}
                    >
                      <textarea
                        value={node.text ?? ''}
                        onChange={(e) =>
                          onUpdateEntry((prev) => ({
                            ...prev,
                            nodes: prev.nodes.map((n) =>
                              n.id === node.id ? { ...n, text: e.target.value } : n,
                            ),
                          }))
                        }
                        aria-label="Mindmap textbox content"
                        className={`w-full h-full resize-none bg-transparent focus:outline-none leading-snug ${
                          node.textStyle === 'heading'
                            ? 'font-display font-semibold text-sm'
                            : 'text-xs font-medium'
                        }`}
                      />
                    </div>
                  )}

                  {node.kind === 'sticker' && (
                    <div className="w-full h-full flex items-center justify-center pointer-events-none">
                      <StickerArtwork id={node.stickerId ?? 'daisy-cluster'} />
                    </div>
                  )}

                  {node.kind === 'illustration' && (
                    <div className="w-full h-full rounded-xl overflow-hidden border border-[#E2DFD6] bg-white p-1.5 shadow-sm pointer-events-none">
                      <img
                        src={node.imageSrc}
                        alt={node.imageAlt ?? 'Journal illustration'}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover rounded-lg"
                      />
                    </div>
                  )}

                  {/* 4 Connect Node Anchor Ports */}
                  {showPorts &&
                    (['top', 'right', 'bottom', 'left'] as AnchorSide[]).map((side) => {
                      const posClass =
                        side === 'top'
                          ? '-top-2 left-1/2 -translate-x-1/2'
                          : side === 'right'
                            ? 'top-1/2 -right-2 -translate-y-1/2'
                            : side === 'bottom'
                              ? '-bottom-2 left-1/2 -translate-x-1/2'
                              : 'top-1/2 -left-2 -translate-y-1/2';
                      return (
                        <button
                          key={side}
                          type="button"
                          aria-label={`Connect ${side} port`}
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!connectSource) {
                              setTool('connect');
                              setConnectSource({ nodeId: node.id, side });
                            } else {
                              completeConnection(node.id, side);
                            }
                          }}
                          className={`absolute ${posClass} w-4 h-4 rounded-full bg-white border-2 border-[#3F6A58] hover:bg-[#3F6A58] hover:scale-125 transition-transform cursor-pointer z-50`}
                        />
                      );
                    })}
                </div>
              );
            })}
          </div>
          </div>
        </div>
      </section>

      <TemplateGalleryModal
        open={showTemplates}
        onClose={() => setShowTemplates(false)}
        onApply={onApplyTemplate}
      />
    </div>
  );
};
