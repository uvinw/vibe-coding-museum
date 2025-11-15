
export interface ProjectOverview {
  problem: string;
  solution: string;
  features: string;
  outcome: string;
  corePrompt: string;
}

export interface RepoMeta {
  id: string;
  name: string;
  description?: string; // Optional description
  ai_studio_url: string;
  timestamp: number;
  author?: string;
  contributors?: string[];
  tags: string[];
  techStack: string[];
  apisUsed: string[];
  projectOverview?: ProjectOverview; // AI-generated project overview
}

export interface RepoScreenshots {
  urls: string[];
}

// Combined type for UI ease
export interface RepoData extends RepoMeta {
  screenshots: string[];
  loading: boolean;
}

export interface UploadPayload {
  zipFile: File;
  screenshots: File[];
  aiStudioUrl: string;
  name: string;
  contributors: string[];
}

export interface Comment {
  id: string;
  author: string;
  text: string;
  timestamp: number;
  replies?: Comment[]; // Recursive nesting for threads
}

export interface CodeSnippet {
  title: string;
  language: string;
  code: string;
}

export interface Reaction {
  emoji: string;
  label: string;
  count: number;
  userReacted?: boolean; // UI state
}

export interface StructuredDescription {
  problem: string;
  solution: string;
  features: string;
  outcome: string;
  corePrompt?: string; // Made optional for backward compatibility
}

export interface RepoDetails extends RepoMeta {
  longDescription: string;
  structuredDescription: StructuredDescription;
  videoUrl?: string;
  githubUrl?: string;
  comments: Comment[];
  screenshots: string[];
  // New fields for Gemini-generated content
  prompts: string[]; 
  architecture: string;
  codeSnippets: CodeSnippet[];
  reactions: Reaction[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string; // Optional URL to an avatar image
  joinedAt: number;
  role: 'member' | 'curator';
  profession?: string;
  vibeCodingStartedAt?: number;
}
