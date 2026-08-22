/**
 * API Client — all communication with the Spring Boot BFF.
 */

// ── CONFIGURATION ──────────────────────────────────────────────────
// Update this to your Mac Mini's local IP address
export const BFF_BASE_URL = 'http://localhost:8080';

// Hardcoded for now — will come from a profile selector later
let CHILD_ID = 'arya-001';

export function setChildId(id: string) {
  CHILD_ID = id;
}

export function getChildId(): string {
  return CHILD_ID;
}

// ── HTTP helpers ────────────────────────────────────────────────────

async function get<T>(path: string): Promise<T> {
  console.log(`[API] GET ${path}`);
  try {
    const resp = await fetch(`${BFF_BASE_URL}${path}`, {
      method: 'GET',
      headers: { 
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      },
    });
    console.log(`[API] GET ${path} -> Status: ${resp.status}`);
    if (!resp.ok) {
      const errorText = await resp.text();
      console.log(`[API] GET ${path} -> Error:`, errorText);
      throw new Error(`GET ${path} failed: ${resp.status}`);
    }
    const data = await resp.json();
    console.log(`[API] GET ${path} -> Success: parsed ${JSON.stringify(data).length} bytes`);
    if (path.includes('/lessons/')) {
      console.log(`[API] GET lessons data:`, JSON.stringify(data).substring(0, 200));
    }
    return data;
  } catch (err) {
    console.log(`[API] GET ${path} -> Exception:`, err);
    throw err;
  }
}

async function post<T>(path: string, body?: unknown): Promise<T> {
  const resp = await fetch(`${BFF_BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!resp.ok) {
    throw new Error(`POST ${path} failed: ${resp.status}`);
  }
  return resp.json();
}

// ── Types ───────────────────────────────────────────────────────────

export type Subject = 'SCIENCE' | 'MATHS' | 'ENGLISH';
export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';
export type LessonStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
export type QuestionType = 'MCQ' | 'DRAG_DROP' | 'FILL_BLANK';
export type RewardType = 'BADGE' | 'MEDAL_BRONZE' | 'MEDAL_SILVER' | 'MEDAL_GOLD' | 'TROPHY' | 'AVATAR';

export interface SubjectSummary {
  subject: Subject;
  displayName: string;
  iconName: string;
  lessonsCompleted: number;
  lessonsTotal: number;
  progressPercent: number;
  avgStarRating: number;
}

export interface RewardDTO {
  id: string;
  type: RewardType;
  name: string;
  description: string;
  iconName: string;
  earnedAt: string;
}

export interface LessonSummaryDTO {
  id: string;
  subject: Subject;
  unitName: string;
  topicName: string;
  sequenceOrder: number;
  difficulty: Difficulty;
  status: LessonStatus;
  starRating: number | null;
  contentTitle: string | null;
}

export interface Dashboard {
  childId: string;
  childName: string;
  avatarId: string | null;
  level: number;
  levelTitle: string;
  totalXp: number;
  xpToNextLevel: number;
  currentStreak: number;
  longestStreak: number;
  subjects: SubjectSummary[];
  recentRewards: RewardDTO[];
  nextLesson: LessonSummaryDTO | null;
}

export interface ContentSection {
  heading: string;
  body: string;
  imageDescription: string | null;
  imageUrl: string | null;
  audioUrl?: string;
  funFact: string | null;
}

export interface LessonContent {
  title: string;
  introduction: string;
  audioUrl?: string;
  sections: ContentSection[];
  summary: string;
  summaryAudioUrl?: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  questionText: string;
  audioUrl?: string;
  hint: string | null;
  options: string[] | null;
  correctOptionIndex: number | null;
  sentenceWithBlank: string | null;
  correctAnswer: string | null;
  acceptableAnswers: string[] | null;
  draggableItems: string[] | null;
  dropTargets: string[] | null;
  correctMapping: Record<string, string> | null;
}

export interface LessonDTO {
  id: string;
  subject: Subject;
  unitName: string;
  topicName: string;
  sequenceOrder: number;
  difficulty: Difficulty;
  content: LessonContent;
  assessmentQuestions: Question[];
  status: LessonStatus;
  starRating: number | null;
}

export interface AssessmentAnswer {
  questionId: string;
  givenAnswer: string;
  timeSpentSeconds?: number;
}

export interface AssessmentResultDTO {
  assessmentId: string;
  score: number;
  totalQuestions: number;
  starRating: number;
  xpEarned: number;
  newTotalXp: number;
  newLevel: number | null;
  newLevelTitle: string | null;
  newRewards: RewardDTO[];
  currentStreak: number;
}

// ── API functions ───────────────────────────────────────────────────

export const api = {
  // Profile
  createChild: (name: string, age: number) =>
    post<{ id: string }>('/api/children', { name, age }),

  getDashboard: () =>
    get<Dashboard>(`/api/children/${CHILD_ID}/dashboard`),

  // Lessons
  getLessonsForSubject: (subject: Subject) =>
    get<LessonSummaryDTO[]>(`/api/children/${CHILD_ID}/lessons/${subject}`),

  getLesson: (lessonId: string) =>
    get<LessonDTO>(`/api/lessons/${lessonId}`),

  startLesson: (lessonId: string) =>
    post<void>(`/api/lessons/${lessonId}/start`),

  getNextLesson: () =>
    get<LessonSummaryDTO>(`/api/children/${CHILD_ID}/next-lesson`),

  // Assessments
  submitAssessment: (lessonId: string, answers: AssessmentAnswer[]) =>
    post<AssessmentResultDTO>('/api/assessments', {
      lessonId,
      childId: CHILD_ID,
      answers,
    }),

  // Rewards
  getRewards: () =>
    get<RewardDTO[]>(`/api/children/${CHILD_ID}/rewards`),
};
