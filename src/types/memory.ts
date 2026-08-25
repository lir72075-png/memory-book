export type PaperType =
  | "dot"
  | "lined"
  | "grid"
  | "blank"
  | "cornell"
  | "todo"
  | "collage"
  | "timeline"
  | "kraft"
  | "triangle";

export const DEFAULT_PAPER_TYPE: PaperType = "dot";

export const PAPER_TYPES: PaperType[] = [
  "dot",
  "lined",
  "grid",
  "blank",
  "cornell",
  "todo",
  "collage",
  "timeline",
  "kraft",
  "triangle"
];

export const PAPER_LABELS: Record<PaperType, string> = {
  dot: "点阵纸",
  lined: "横线纸",
  grid: "方格纸",
  blank: "空白纸",
  cornell: "康奈尔笔记纸",
  todo: "待办清单纸",
  collage: "拼贴纸",
  timeline: "时间轴纸",
  kraft: "牛皮纸",
  triangle: "三角格纸"
};

export type MemoryBook = {
  id: string;
  title: string;
  subtitle?: string;
  coverImage?: string;
  theme?: string;
  startDate: string;
  createdAt: string;
  updatedAt: string;
};

export type MemoryPage = {
  id: string;
  bookId: string;
  pageNumber: number;
  date?: string;
  weekday?: string;
  title: string;
  content: string;
  images: MemoryImage[];
  paperType: PaperType;
  createdAt: string;
  updatedAt: string;
};

export type MemoryImage = {
  id: string;
  src: string;
  caption?: string;
  bookId?: string;
  pageId?: string;
  createdAt: string;
};
