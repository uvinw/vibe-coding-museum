
import { RepoMeta, UploadPayload, RepoDetails, Comment, CodeSnippet, Reaction, StructuredDescription, ProjectOverview } from '../types';

// Base URL for the API - using proxy to avoid CORS issues in local dev
const API_BASE = '/api';

// Mock data as fallback
const MOCK_REPOS: RepoMeta[] = [
  {
    id: 'artifact-001',
    name: 'Cyberpunk Weather Station',
    description: 'A neon-drenched weather dashboard powered by Gemini 2.0 Flash. Features real-time rain animations.',
    ai_studio_url: 'https://aistudio.google.com/app/prompts/123',
    timestamp: Date.now() - 86400000 * 2,
    author: 'NeonArchitect',
    contributors: ['VibeMaster', 'CSS_Wizard'],
    tags: ['Visualization', 'Animation'],
    techStack: ['React', 'Canvas API', 'Tailwind CSS'],
    apisUsed: ['Gemini 2.0 Flash', 'OpenWeatherMap']
  },
  {
    id: 'artifact-002',
    name: 'V0.dev Clone',
    description: 'A functional prototype of a generative UI builder. Recursively generates its own components.',
    ai_studio_url: 'https://aistudio.google.com/app/prompts/456',
    timestamp: Date.now() - 86400000 * 5,
    author: 'MetaCoder',
    tags: ['Tooling', 'Generative UI', 'Recursion'],
    techStack: ['React', 'Lucide React', 'TypeScript'],
    apisUsed: ['Gemini Pro Vision']
  },
  {
    id: 'artifact-003',
    name: 'Retro Synthwave Player',
    description: 'Audio visualization component utilizing WebAudio API, styled with pure CSS scanlines.',
    ai_studio_url: 'https://aistudio.google.com/app/prompts/789',
    timestamp: Date.now() - 86400000 * 12,
    author: 'AnalogDreamer',
    contributors: ['BeatMaker'],
    tags: ['Audio', 'Retro', 'Canvas'],
    techStack: ['Vanilla JS', 'CSS3', 'WebAudio API'],
    apisUsed: []
  },
  {
    id: 'artifact-004',
    name: '3D Asset Browser',
    description: 'Three.js integration for viewing GLTF models in a gallery setting.',
    ai_studio_url: 'https://aistudio.google.com/',
    timestamp: Date.now() - 86400000 * 20,
    author: 'PolygonWizard',
    tags: ['3D', 'Interactive'],
    techStack: ['React', 'Three.js', 'React Three Fiber'],
    apisUsed: ['Poly Haven API']
  }
];

// In-memory storage for the current session (Demo Mode)
let localRepos: RepoMeta[] = [...MOCK_REPOS];
const localScreenshots: Record<string, string[]> = {};

export const getRepoList = async (): Promise<{ data: RepoMeta[], isOffline: boolean }> => {
  console.log('\n' + '='.repeat(80));
  console.log('🌐 [RepoService] GET REPO LIST - Fetching all repositories');
  console.log('='.repeat(80));
  console.log(`📍 API Endpoint: ${API_BASE}/repos/`);
  
  try {
    console.log('🔄 Making fetch request...');
    const res = await fetch(`${API_BASE}/repos/`);
    console.log(`📡 Response status: ${res.status} ${res.statusText}`);
    
    if (!res.ok) {
      console.error(`❌ API error: ${res.status}`);
      throw new Error(`API error: ${res.status}`);
    }
    
    const data = await res.json();
    console.log('✅ Successfully fetched data from backend');
    console.log(`📊 Response structure:`, Object.keys(data));
    
    if (data.repo_ids) {
      console.log(`📦 Found ${data.repo_ids.length} repo IDs:`, data.repo_ids);
    } else if (Array.isArray(data)) {
      console.log(`📦 Received array of ${data.length} repos`);
    } else {
      console.log(`⚠️  Unexpected response structure:`, data);
    }
    
    console.log('='.repeat(80) + '\n');
    return { data, isOffline: false };
  } catch (e) {
    console.warn(`❌ [RepoService] Backend unavailable. Error:`, e);
    console.warn(`🔄 Serving local curated collection (${localRepos.length} repos)`);
    console.log('='.repeat(80) + '\n');
    return { data: localRepos, isOffline: true };
  }
};

export const getRepoMeta = async (repoId: string): Promise<RepoMeta> => {
  try {
    const res = await fetch(`${API_BASE}/repos/${repoId}/meta`);
    if (!res.ok) throw new Error('Meta unavailable');
    return await res.json();
  } catch (e) {
    const mock = localRepos.find(r => r.id === repoId);
    return mock || {
      id: repoId,
      name: `Artifact ${repoId}`,
      description: 'Metadata unavailable for this artifact.',
      ai_studio_url: 'https://google.com',
      timestamp: Date.now(),
      author: 'Unknown Curator',
      tags: [],
      techStack: [],
      apisUsed: []
    };
  }
};

export const getRepoScreenshots = async (repoId: string): Promise<string[]> => {
  try {
    const res = await fetch(`${API_BASE}/repos/${repoId}/screenshots`);
    if (!res.ok) throw new Error('Screenshots unavailable');
    const data = await res.json();
    return Array.isArray(data) ? data : (data.urls || []);
  } catch (e) {
    if (localScreenshots[repoId]) {
      return localScreenshots[repoId];
    }
    const seed = repoId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return [
      `https://picsum.photos/seed/${seed}/800/450`,
      `https://picsum.photos/seed/${seed + 100}/800/450`,
      `https://picsum.photos/seed/${seed + 200}/800/450`,
    ];
  }
};

export const getRepoFile = async (repoId: string, filePath: string): Promise<string> => {
    try {
        const res = await fetch(`${API_BASE}/repos/${repoId}/file?path=${encodeURIComponent(filePath)}`);
        if (!res.ok) throw new Error('File unavailable');
        return await res.text();
    } catch(e) {
        return "// Code content unavailable in offline mode.\n// Please ensure the backend server is running to view source files.";
    }
}

export const uploadRepo = async (payload: UploadPayload): Promise<{ repo_id: string }> => {
  console.log('\n' + '='.repeat(80));
  console.log('🚀 [RepoService] UPLOAD REPO - Starting upload process');
  console.log('='.repeat(80));
  console.log('📦 Payload details:');
  console.log(`   - Name: ${payload.name}`);
  console.log(`   - AI Studio URL: ${payload.aiStudioUrl}`);
  console.log(`   - Zip file: ${payload.zipFile.name} (${payload.zipFile.size} bytes)`);
  console.log(`   - Screenshots: ${payload.screenshots.length} files`);
  console.log(`   - Contributors: ${payload.contributors.join(', ') || '(none)'}`);
  
  const formData = new FormData();
  
  // IMPORTANT: Match backend API expectations!
  // Backend expects: repo_zip, url, title, technologies, screenshots
  console.log('\n📝 Building FormData with correct field names...');
  
  // The zip file - backend expects 'repo_zip'
  formData.append('repo_zip', payload.zipFile);
  console.log('   ✅ Added repo_zip');
  
  // Screenshots - backend expects 'screenshots' (multiple files)
  payload.screenshots.forEach((file, idx) => {
    formData.append('screenshots', file);
    console.log(`   ✅ Added screenshot ${idx + 1}: ${file.name}`);
  });
  
  // The URL - backend expects 'url'
  formData.append('url', payload.aiStudioUrl);
  console.log(`   ✅ Added url: ${payload.aiStudioUrl}`);
  
  // The title - backend expects 'title'
  formData.append('title', payload.name);
  console.log(`   ✅ Added title: ${payload.name}`);
  
  // Technologies - backend expects comma-separated string 'technologies'
  // For now, send empty string - LLM will detect technologies
  formData.append('technologies', '');
  console.log('   ✅ Added technologies: (empty - will be detected by LLM)');
  
  // Note: contributors are not used by backend yet, but we can keep them for future
  // payload.contributors.forEach(c => formData.append('contributors', c));

  try {
    console.log('\n🌐 Sending POST request to backend...');
    console.log(`📍 Endpoint: ${API_BASE}/repos/`);
    
    const res = await fetch(`${API_BASE}/repos/`, {
      method: 'POST',
      body: formData,
    });
    
    console.log(`📡 Response status: ${res.status} ${res.statusText}`);
    
    if (!res.ok) {
      const errText = await res.text();
      console.error('❌ Backend returned error:');
      console.error(`   Status: ${res.status}`);
      console.error(`   Error: ${errText}`);
      throw new Error(errText || 'Upload failed');
    }
    
    const result = await res.json();
    console.log('✅ Upload successful!');
    console.log(`   Repo ID: ${result.repo_id}`);
    console.log(`   Message: ${result.message || '(no message)'}`);
    console.log('='.repeat(80) + '\n');
    
    return result;
  } catch (e) {
    console.error('❌ [RepoService] Upload failed!');
    console.error('📝 Error details:', e);
    console.warn('🔄 Falling back to local simulation mode...');
    console.log('='.repeat(80) + '\n');
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const newId = `artifact-${Date.now()}`;
    const newRepo: RepoMeta = {
      id: newId,
      name: payload.name,
      description: 'A newly donated artifact from the current session. (Local Preview)',
      ai_studio_url: payload.aiStudioUrl,
      timestamp: Date.now(),
      author: 'You',
      contributors: payload.contributors,
      tags: ['New Arrival', 'Community', 'Draft'],
      techStack: ['HTML', 'CSS', 'JavaScript'], // Default inferred
      apisUsed: ['Gemini API'] // Default inferred
    };

    const imageUrls = payload.screenshots.map(file => URL.createObjectURL(file));
    localRepos.unshift(newRepo);
    localScreenshots[newId] = imageUrls;

    console.log('✅ Local simulation complete');
    console.log(`   Simulated repo ID: ${newId}`);

    return { repo_id: newId };
  }
};

export const deleteAllRepos = async (): Promise<void> => {
  console.log('\n' + '='.repeat(80));
  console.log('🗑️  [RepoService] DELETE ALL REPOS - Starting operation');
  console.log('='.repeat(80));
  console.log(`📍 API Endpoint: ${API_BASE}/repos/`);
  console.log(`📊 Local repos before delete: ${localRepos.length}`);
  console.log(`📊 Local screenshots before delete: ${Object.keys(localScreenshots).length}`);
  
  try {
    console.log('🌐 Attempting to call backend DELETE endpoint...');
    const res = await fetch(`${API_BASE}/repos/`, {
      method: 'DELETE',
    });
    
    console.log(`📡 Backend response status: ${res.status}`);
    
    if (!res.ok) {
      const errorText = await res.text();
      console.error(`❌ Backend DELETE failed: ${res.status} - ${errorText}`);
      throw new Error(`Delete failed: ${res.status}`);
    }
    
    const result = await res.json();
    console.log('✅ Backend DELETE successful!');
    console.log('📊 Backend response:', JSON.stringify(result, null, 2));
    console.log(`   - Deleted ${result.deleted_count || 0} blobs`);
    console.log(`   - From ${result.repo_ids?.length || 0} repos`);
    if (result.errors && result.errors.length > 0) {
      console.warn(`⚠️  Backend reported ${result.errors.length} errors`);
      result.errors.forEach((err: string, idx: number) => {
        console.warn(`   ${idx + 1}. ${err}`);
      });
    }
  } catch (e) {
    console.warn('⚠️  [RepoService] Delete endpoint unreachable or failed.');
    console.warn('📝 Error details:', e);
    console.warn('🔄 Continuing with local cleanup only...');
  }
  
  // Always clear local repos regardless of backend
  console.log('🧹 Clearing local repositories...');
  const localRepoCount = localRepos.length;
  const localScreenshotCount = Object.keys(localScreenshots).length;
  
  localRepos = [];
  console.log(`✅ Cleared ${localRepoCount} local repos`);
  
  // Clear local screenshots too
  Object.keys(localScreenshots).forEach(key => delete localScreenshots[key]);
  console.log(`✅ Cleared ${localScreenshotCount} local screenshot caches`);
  
  console.log('✅ DELETE ALL REPOS operation complete!');
  console.log('='.repeat(80) + '\n');
};

// Helper to generate consistent mock details since backend doesn't store these yet
export const getRepoDetails = async (repoId: string): Promise<RepoDetails> => {
  const meta = await getRepoMeta(repoId);
  const screenshots = await getRepoScreenshots(repoId);

  // Fallback if meta was fetched from backend which lacks these fields in this prototype phase
  const techStack = meta.techStack?.length ? meta.techStack : ['React', 'Tailwind CSS'];
  const apisUsed = meta.apisUsed?.length ? meta.apisUsed : ['Gemini 2.0 Flash'];

  const seed = repoId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);

  // Simulate Gemini-extracted content
  const mockPrompts = [
    "Build a dashboard that visualizes weather data using a cyberpunk aesthetic. Use neon colors (pink, blue, purple) against a dark background. Implement a rain effect using HTML5 Canvas overlaid on the UI.",
    "Create a recursive component builder similar to v0.dev. The user should be able to describe a UI element, and the system should generate the React code and render it in real-time.",
    "I need an audio visualizer that looks like an 80s CRT monitor. Use scanlines, chromatic aberration, and a synthwave color palette. Hook it up to the microphone input.",
    "Create a 3D gallery where users can walk around using WASD keys and look at 3D models on pedestals. Use Three.js and implement collision detection."
  ];

  const mockArchitectures = [
    "The application follows a component-based architecture. The `WeatherCard` component fetches data from the API and passes it to the `Visualizer` component, which manages the Canvas rendering context for the rain particles.",
    "This project uses a recursive tree structure to represent the UI. A central `StateProvider` manages the JSON definition of the UI, while a `Renderer` component traverses the tree and dynamically resolves React components.",
    "The architecture separates the Audio Context logic into a custom hook `useAudioAnalyzer`. This hook exposes frequency data to the `CRTMonitor` component, which applies CSS filters for the visual effects.",
    "A standard Three.js scene graph setup. The `SceneManager` handles the camera and lighting, while individual `ModelLoader` instances asynchronously fetch GLTF assets. Physics are handled by a simple bounding-box system."
  ];

  const mockDescriptions: StructuredDescription[] = [
    {
      problem: "Standard weather applications are purely functional and often visually uninspiring, failing to engage users emotionally.",
      solution: "A high-fidelity, immersive dashboard that leverages WebGL and intense neon aesthetics to transform the mundane task of checking the weather into a visual experience.",
      features: "Real-time particle rain simulation using HTML5 Canvas, dynamic neon lighting effects based on temperature, and responsive grid layout for mobile and desktop.",
      outcome: "The prototype demonstrated a 40% increase in user session time compared to standard widgets, proving that 'vibe' significantly impacts user retention."
    },
    {
      problem: "Developers spend too much time writing boilerplate code for standard UI components, slowing down the prototyping phase.",
      solution: "An AI-powered recursive component builder that generates React code instantly from natural language descriptions, rendering it in real-time.",
      features: "Natural language to UI generation, recursive component nesting, live code preview, and one-click export to CodeSandbox.",
      outcome: "Reduced initial prototyping time by approximately 60% for simple CRUD interfaces and landing pages."
    },
    {
      problem: "Digital audio interfaces often feel sterile and disconnected from the warmth of analog equipment.",
      solution: "A retro-styled visualizer that mimics the imperfections and aesthetic of 80s CRT monitors to bring warmth and nostalgia to digital audio.",
      features: "Chromatic aberration shaders, scanline overlays, frequency analysis mapped to visual distortion, and microphone input support.",
      outcome: "Created a highly shareable visual component that was forked over 50 times in the first week of release."
    }
  ];

  const mockSnippets: CodeSnippet[] = [
    {
      title: "Canvas Rain Effect",
      language: "typescript",
      code: `class RainDrop {
  constructor(width, height) {
    this.x = Math.random() * width;
    this.y = Math.random() * height;
    this.speed = Math.random() * 5 + 2;
  }

  update() {
    this.y += this.speed;
    if (this.y > height) this.y = 0;
  }
}`
    },
    {
      title: "API Integration Hook",
      language: "typescript",
      code: `const useGemini = (prompt) => {
  const [response, setResponse] = useState(null);
  
  useEffect(() => {
    if (!prompt) return;
    const ai = new GoogleGenAI(API_KEY);
    // ... generation logic
  }, [prompt]);
  
  return response;
}`
    }
  ];
  
  const mockReactions: Reaction[] = [
      { emoji: '🔥', label: 'Lit', count: Math.floor(Math.random() * 50) + 10 },
      { emoji: '🤯', label: 'Mind-blowing', count: Math.floor(Math.random() * 30) + 5 },
      { emoji: '✨', label: 'Aesthetic', count: Math.floor(Math.random() * 80) + 20 },
      { emoji: '🧱', label: 'Solid', count: Math.floor(Math.random() * 15) + 2 },
  ];

  // Use real AI-generated project overview if available, otherwise fall back to mock data
  const descIndex = seed % mockDescriptions.length;
  const mockStructuredDescription = mockDescriptions[descIndex] || mockDescriptions[0];
  
  // If we have real AI-generated overview, use it; otherwise use mock
  const structuredDescription: StructuredDescription = meta.projectOverview ? {
    problem: meta.projectOverview.problem,
    solution: meta.projectOverview.solution,
    features: meta.projectOverview.features,
    outcome: meta.projectOverview.outcome,
    corePrompt: meta.projectOverview.corePrompt
  } : mockStructuredDescription;

  // Get the core prompt from either real data or mock
  const corePrompt = meta.projectOverview?.corePrompt || mockPrompts[seed % mockPrompts.length];

  return {
    ...meta,
    techStack,
    apisUsed,
    screenshots,
    longDescription: meta.description || "A groundbreaking artifact demonstrating the capabilities of modern AI-assisted development.",
    structuredDescription,
    githubUrl: "https://github.com/google-gemini/vibe-coding-museum",
    comments: [
        {
          id: 'c1',
          author: 'DesignLover99',
          text: 'The aesthetics on this are absolutely unreal. How did you handle the glassmorphism performance?',
          timestamp: Date.now() - 1000000,
          replies: [
             {
               id: 'c1-r1',
               author: 'NeonArchitect',
               text: 'Thanks! Used a lot of backdrop-filter and careful layer management in CSS.',
               timestamp: Date.now() - 800000,
               replies: []
             }
          ]
        },
        {
          id: 'c2',
          author: 'CodeWizard',
          text: 'Checked the source, that recursion pattern in the component builder is clever.',
          timestamp: Date.now() - 5000000,
          replies: []
        }
    ],
    prompts: [corePrompt],
    architecture: mockArchitectures[seed % mockArchitectures.length],
    codeSnippets: mockSnippets,
    reactions: mockReactions
  };
};
