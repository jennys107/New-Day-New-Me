
export type ChapterSize = 3 | 5 | 7 | 10;
export type ShapeType = 'star' | 'flower' | 'heart' | 'sparkle';

export interface Chapter {
  id: string;
  size: ChapterSize;
  goal: string;
  color: string; 
  shapeType: ShapeType;
  sceneImageUrl?: string;
  punchesCompleted: number;
  isComplete: boolean;
  createdAt: number;
}

export interface UserState {
  currentChapterId: string | null;
  chapters: Chapter[];
  collectionName: string;
}

export enum Screen {
  WELCOME = 'WELCOME',
  DASHBOARD = 'DASHBOARD',
  SELECTION = 'SELECTION',
  GOAL_INPUT = 'GOAL_INPUT',
  LOADING_ART = 'LOADING_ART',
  CHAPTER = 'CHAPTER', 
  COMPLETION = 'COMPLETION',
  HISTORY = 'HISTORY'
}
