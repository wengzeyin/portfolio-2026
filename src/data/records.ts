export interface RecordTrack {
  no: string;
  title: string;
  anchor: string;
}

export interface VinylRecord {
  id: string;
  catalogNo: string;
  num: string;
  name: string;
  enTitle: string;
  subtitle: string;
  year: string;
  pageCount: number;
  coverSrc: string;
  vinylSrc: string;
  accent: string;
  vinylColor: string;
  vinylGroove: string;
  backBg: string;
  backInk: string;
  tracks: RecordTrack[];
}

export const VINYL_RECORDS: VinylRecord[] = [
  {
    id: 'trail',
    catalogNo: 'YIN–001',
    num: '01',
    name: '两步路',
    enTitle: '2BULU — SIDE A',
    subtitle: 'App 8.1—9.2 · 年度总结 H5 · 星盾 · 活动 SaaS',
    year: '2025–2026',
    pageCount: 38,
    coverSrc: 'assets/album-sq-trail.webp',
    vinylSrc: 'assets/prop-vinyl-green.webp',
    accent: '#40d899',
    vinylColor: '#126944',
    vinylGroove: '#2bd48d',
    backBg: '#10261d',
    backInk: '#e8f7f0',
    tracks: [
      { no: '01', title: '项目背景与设计目标', anchor: 'p1-02' },
      { no: '02', title: '品牌视觉与设计语言', anchor: 'p1-03' },
      { no: '03', title: '首页与社区体验重构', anchor: 'p1-07' },
      { no: '04', title: '登录注册动效设计', anchor: 'login' },
      { no: '05', title: '户外地图与星盾智能硬件', anchor: 'p3-01' },
      { no: '06', title: '年度足迹报告 H5', anchor: 'p2-01' }
    ]
  },
  {
    id: 'gold',
    catalogNo: 'YIN–002',
    num: '02',
    name: '黄金相册',
    enTitle: 'GOLD ALBUM — SIDE A',
    subtitle: '黄金珠宝私域经营小程序 · 0 到 1 落地',
    year: '2023–2025',
    pageCount: 20,
    coverSrc: 'assets/album-sq-gold.webp',
    vinylSrc: 'assets/prop-vinyl-black.webp',
    accent: '#f5b841',
    vinylColor: '#1d1f25',
    vinylGroove: '#f5b841',
    backBg: '#231c10',
    backInk: '#fcf5e6',
    tracks: [
      { no: '01', title: '项目背景与商家痛点', anchor: 'pgold02' },
      { no: '02', title: '产品架构与私域链路', anchor: 'pgold05' },
      { no: '03', title: '视觉规范与设计系统', anchor: 'pgold08' },
      { no: '04', title: '商家推品与金价海报', anchor: 'pgold11' },
      { no: '05', title: '核心界面展示', anchor: 'pgold14' }
    ]
  },
  {
    id: 'pick',
    catalogNo: 'YIN–003',
    num: '03',
    name: '拣帖',
    enTitle: 'PICK OUT — SIDE A',
    subtitle: '达人合作名片工具 · 微信小程序',
    year: '2024',
    pageCount: 16,
    coverSrc: 'assets/album-sq-pick.webp',
    vinylSrc: 'assets/prop-vinyl-black.webp',
    accent: '#7c8dff',
    vinylColor: '#1d1f25',
    vinylGroove: '#7c8dff',
    backBg: '#16192e',
    backInk: '#eef0ff',
    tracks: [
      { no: '01', title: '产品简介与合作流程', anchor: 'ppick03' },
      { no: '02', title: '品牌视觉与设计规范', anchor: 'ppick09' },
      { no: '03', title: '登录前置页趣味动效', anchor: 'ppick11' },
      { no: '04', title: '刊例卡片与编辑动效', anchor: 'ppick12' },
      { no: '05', title: '刊例详情与档期日历', anchor: 'ppick13' }
    ]
  },
  {
    id: 'collab',
    catalogNo: 'YIN–004',
    num: '04',
    name: '达人建联',
    enTitle: 'KOL SAAS — SIDE A',
    subtitle: '小红书达人合作 B 端工作台 · 149+ 页面',
    year: '2024',
    pageCount: 12,
    coverSrc: 'assets/album-sq-collab.webp',
    vinylSrc: 'assets/prop-vinyl-black.webp',
    accent: '#4e8cff',
    vinylColor: '#1d1f25',
    vinylGroove: '#4e8cff',
    backBg: '#101829',
    backInk: '#eaf1ff',
    tracks: [
      { no: '01', title: '项目背景与改版目标', anchor: 'pcollab02' },
      { no: '02', title: '信息架构与工作流', anchor: 'pcollab04' },
      { no: '03', title: '达人库与筛选体系', anchor: 'pcollab06' },
      { no: '04', title: '项目履约进度看板', anchor: 'pcollab08' }
    ]
  },
  {
    id: 'travel',
    catalogNo: 'YIN–005',
    num: '05',
    name: '游长治',
    enTitle: 'CHANGZHI — SIDE A',
    subtitle: '城市文旅名片 · 小程序改版探索',
    year: '2024',
    pageCount: 5,
    coverSrc: 'assets/album-sq-travel.webp',
    vinylSrc: 'assets/prop-vinyl-black.webp',
    accent: '#e5a34d',
    vinylColor: '#1d1f25',
    vinylGroove: '#e5a34d',
    backBg: '#241b11',
    backInk: '#fdf5ea',
    tracks: [
      { no: '01', title: '项目封面与文化基调', anchor: 'cover' },
      { no: '02', title: '原版分析与改版策略', anchor: 'ptravel02' },
      { no: '03', title: '首页与古建文旅重构', anchor: 'ptravel04' },
      { no: '04', title: '视觉延展与页面展示', anchor: 'ptravel05' }
    ]
  },
  {
    id: 'dawanji',
    catalogNo: 'YIN–006',
    num: '06',
    name: '大湾鸡抽卡',
    enTitle: 'DAWANJI GACHA — SIDE A',
    subtitle: '运营抽卡活动 · UI / 动效 / AIGC 探索',
    year: '2025',
    pageCount: 9,
    coverSrc: 'assets/album-sq-dawanji.webp',
    vinylSrc: 'assets/prop-vinyl-purple.webp',
    accent: '#a78bfa',
    vinylColor: '#2d1c4d',
    vinylGroove: '#c4b5fd',
    backBg: '#19122b',
    backInk: '#f3eeff',
    tracks: [
      { no: '01', title: '活动封面与视觉定位', anchor: 'dwj-01' },
      { no: '02', title: '灵感来源与 IP 构思', anchor: 'dwj-02' },
      { no: '03', title: '抽卡完整交互动效演示', anchor: 'dwj-03' },
      { no: '04', title: '核心成果界面展示', anchor: 'dwj-04' },
      { no: '05', title: '设计推导与细节规范', anchor: 'dwj-06' }
    ]
  }
];
