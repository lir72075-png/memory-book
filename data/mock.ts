export type Book = {
  id: string;
  title: string;
  subtitle: string;
  year: string;
  coverImage: string;
  color: string;
  accent: string;
  pages: number;
  decoration: "flower" | "tape" | "sketch";
};

export type MemoryPage = {
  id: string;
  bookId: string;
  pageNumber: number;
  date: string;
  weekday: string;
  weather: string;
  title: string;
  image: string;
  text: string;
  sketch: string;
  flower?: string;
};

export type CalendarDayData = {
  day: number;
  hasEntry?: boolean;
  selected?: boolean;
  marker?: "wash" | "flower" | "tape" | "ink";
  image?: string;
  excerpt?: string;
  weather?: string;
};

export type PaperStyle = {
  id: string;
  name: string;
  description: string;
  className: string;
  selected?: boolean;
};

export const books: Book[] = [
  {
    id: "spring-days",
    title: "春天的故事",
    subtitle: "2025",
    year: "2025",
    coverImage:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=640&q=80",
    color: "#cdb28d",
    accent: "#4d3927",
    pages: 128,
    decoration: "flower"
  },
  {
    id: "xiamen-travel",
    title: "旅行笔记",
    subtitle: "厦门 · 2024",
    year: "2024",
    coverImage:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=640&q=80",
    color: "#e7dbc3",
    accent: "#5d4a35",
    pages: 76,
    decoration: "tape"
  },
  {
    id: "daily-pieces",
    title: "日常碎片",
    subtitle: "life",
    year: "2025",
    coverImage:
      "https://images.unsplash.com/photo-1512850183-6d7990f42385?auto=format&fit=crop&w=640&q=80",
    color: "#efe3c8",
    accent: "#5f4a32",
    pages: 94,
    decoration: "flower"
  },
  {
    id: "ideas",
    title: "灵感收集",
    subtitle: "ideas",
    year: "2025",
    coverImage:
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=640&q=80",
    color: "#a78a66",
    accent: "#f2e6cf",
    pages: 58,
    decoration: "flower"
  }
];

export const pages: MemoryPage[] = [
  {
    id: "p18",
    bookId: "spring-days",
    pageNumber: 18,
    date: "2025.06.18",
    weekday: "周三",
    weather: "晴 28°C",
    title: "厦门的小巷",
    image:
      "https://images.unsplash.com/photo-1512850183-6d7990f42385?auto=format&fit=crop&w=640&q=80",
    text: "在厦门的第二天，天气很好，风也很温柔。走在老街的小巷里，好像时间都慢了下来。",
    sketch: "old street",
    flower: "daisy"
  },
  {
    id: "p19",
    bookId: "spring-days",
    pageNumber: 19,
    date: "2025.06.18",
    weekday: "周三",
    weather: "晴 28°C",
    title: "花墙与海风",
    image:
      "https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=640&q=80",
    text: "傍晚的路边有很多小花，远处能听见海浪。把这些颜色夹进书里，等冬天再打开。",
    sketch: "botanical study"
  },
  {
    id: "p20",
    bookId: "spring-days",
    pageNumber: 20,
    date: "2025.06.19",
    weekday: "周四",
    weather: "多云 26°C",
    title: "海边早餐",
    image:
      "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=640&q=80",
    text: "早上买了热咖啡，坐在窗边看船慢慢经过。今天没有计划，也刚刚好。",
    sketch: "shore"
  },
  {
    id: "p21",
    bookId: "spring-days",
    pageNumber: 21,
    date: "2025.06.21",
    weekday: "周六",
    weather: "晴 30°C",
    title: "山路",
    image:
      "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=640&q=80",
    text: "山路有潮湿的树影，走到半山时看见一小片光，像是旧相册里漏进来的夏天。",
    sketch: "mountain"
  },
  {
    id: "p22",
    bookId: "spring-days",
    pageNumber: 22,
    date: "2025.06.22",
    weekday: "周日",
    weather: "小雨 24°C",
    title: "雨后",
    image:
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=640&q=80",
    text: "雨后的叶子很亮，街角的面包店在烤肉桂卷。今天的纸页闻起来应该是温暖的。",
    sketch: "leaf"
  },
  {
    id: "p23",
    bookId: "spring-days",
    pageNumber: 23,
    date: "2025.06.23",
    weekday: "周一",
    weather: "晴 29°C",
    title: "蓝色海面",
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=640&q=80",
    text: "海边的风吹散了计划表。只记得浪花、灯塔，还有口袋里被揉皱的票根。",
    sketch: "lighthouse"
  }
];

export const paperStyles: PaperStyle[] = [
  { id: "kraft", name: "牛皮纸", description: "粗纤维", className: "kraft-texture" },
  { id: "cream", name: "米白纸", description: "柔软棉纸", className: "paper-texture" },
  { id: "aged", name: "米黄旧纸", description: "泛黄边缘", className: "old-paper", selected: true },
  { id: "sketch", name: "素描本", description: "铅笔纹理", className: "paper-texture sketch-lines" },
  { id: "grid", name: "格子纸", description: "浅咖网格", className: "paper-texture paper-grid" },
  { id: "letter", name: "信纸", description: "横线页", className: "paper-texture paper-lines" },
  { id: "washi", name: "和纸", description: "细腻纤维", className: "washi-paper" },
  { id: "watercolor", name: "水彩纸", description: "微凹凸", className: "watercolor-paper" },
  { id: "book", name: "复古书页", description: "旧书印痕", className: "vintage-page" }
];
