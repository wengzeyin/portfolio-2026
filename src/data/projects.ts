import rawProjects from './projects.json';

export interface CompositeSlice {
  type: 'image' | 'video';
  src: string;
  poster?: string;
  aspectRatio: string;
}

export interface ProjectSlide {
  id: string;
  index: number;
  group: string;
  label: string;
  title: string;
  thumb: string;
  aspectRatio: string;
  imgSrc: string | null;
  imgSrcSet: string | null;
  videoSrc: string | null;
  videoPoster: string | null;
  videoMode: 'phone-overlay' | 'full-panel' | null;
  compositeSlices?: CompositeSlice[];
}

export interface ProjectGroup {
  name: string;
  firstSlideId: string | null;
}

export interface PortfolioProject {
  id: string;
  num: string;
  name: string;
  shortDesc: string;
  platform: string;
  year: string;
  accent: string;
  bgGradient: string;
  coverType: 'layered-trail' | 'layered-pick' | 'layered-travel' | 'single';
  coverBg: string;
  coverFg?: string;
  tags: string[];
  summary: string;
  slideCount: number;
  groups: ProjectGroup[];
  slides: ProjectSlide[];
}

declare const __RAIL_FIRST__: Record<string, string>;
const firstThumbs = __RAIL_FIRST__;
export const PROJECTS: PortfolioProject[] = (rawProjects as PortfolioProject[]).map(project => ({
  ...project, slides: project.slides.map(slide => ({
    ...slide, thumb: firstThumbs[slide.thumb] ?? slide.thumb
  }))
}));
