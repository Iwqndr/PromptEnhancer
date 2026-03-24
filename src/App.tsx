import React, { useState, useEffect, useCallback, useRef } from 'react';
import { diffWords } from 'diff';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { 
  Wand2, 
  Copy, 
  Check, 
  History, 
  Trash2, 
  Terminal, 
  Sparkles, 
  Layout,
  ChevronRight,
  Loader2,
  Settings2,
  X,
  SlidersHorizontal,
  Star,
  Download,
  MessageSquare,
  Zap,
  BookOpen,
  Cpu,
  PenTool,
  Code,
  FileText,
  RefreshCw,
  Bell,
  Clock,
  Globe,
  Send,
  AlertCircle,
  Mic,
  Upload,
  FileJson,
  Tags,
  Search,
  Layers,
  Split,
  BarChart3,
  Keyboard,
  Palette,
  Eye,
  EyeOff,
  ShieldAlert,
  Info,
  Save,
  ChevronDown,
  Maximize2,
  Minimize2,
  ListRestart,
  Variable,
  Activity,
  Database,
  Share2,
  MoreHorizontal,
  Plus,
  Play,
  CheckCircle2,
  Circle,
  Trophy,
  Target,
  ZapOff,
  Link2,
  Calculator,
  Gavel,
  FlaskConical,
  LayoutGrid,
  Settings,
  Command,
  History as HistoryIcon,
  Search as SearchIcon
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface PromptHistory {
  id: string;
  original: string;
  enhanced: string;
  timestamp: number;
  isStarred?: boolean;
}

interface FineTuneSettings {
  detail: number;
  formality: number;
  technicalDepth: number;
  creativity: number;
}

interface Persona {
  name: string;
  icon: React.ReactNode;
  settings: FineTuneSettings;
  description: string;
}

const PERSONAS: Persona[] = [
  {
    name: "Software Architect",
    icon: <Cpu className="w-4 h-4" />,
    description: "Highly technical, structured, and architectural focus.",
    settings: { detail: 90, formality: 90, technicalDepth: 100, creativity: 30 }
  },
  {
    name: "Creative Writer",
    icon: <PenTool className="w-4 h-4" />,
    description: "Experimental, descriptive, and imaginative.",
    settings: { detail: 70, formality: 40, technicalDepth: 20, creativity: 90 }
  },
  {
    name: "Business Analyst",
    icon: <FileText className="w-4 h-4" />,
    description: "Professional, concise, and objective-driven.",
    settings: { detail: 60, formality: 100, technicalDepth: 50, creativity: 20 }
  },
  {
    name: "Code Reviewer",
    icon: <Code className="w-4 h-4" />,
    description: "Precise, critical, and logic-oriented.",
    settings: { detail: 80, formality: 80, technicalDepth: 90, creativity: 10 }
  }
];

export default function App() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<PromptHistory[]>([]);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Refinement state
  const [refinementText, setRefinementText] = useState('');
  const [isRefining, setIsRefining] = useState(false);

  // Fine-tuning settings
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<FineTuneSettings>({
    detail: 70,
    formality: 80,
    technicalDepth: 60,
    creativity: 40
  });

  // Variables state
  const [variables, setVariables] = useState<Record<string, string>>({});
  
  // New features state
  const [model, setModel] = useState('llama-3.3-70b-versatile');
  const [modelB, setModelB] = useState('mixtral-8x7b-32768');
  const [maxTokens, setMaxTokens] = useState(2048);
  const [topP, setTopP] = useState(1);
  const [negativePrompt, setNegativePrompt] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isKeyboardShortcutsOpen, setIsKeyboardShortcutsOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [commandSearch, setCommandSearch] = useState('');
  const [testResults, setTestResults] = useState<{ id: number; status: 'pass' | 'fail' | 'pending'; score: number }[]>([]);
  const [integrationKeys, setIntegrationKeys] = useState<Record<string, string>>({
    'openai': '',
    'anthropic': '',
    'google': '',
    'github': '',
    'notion': ''
  });
  const [showDiff, setShowDiff] = useState(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [input]);

  const DiffView = ({ oldText, newText }: { oldText: string, newText: string }) => {
    const diff = diffWords(oldText, newText);
    
    return (
      <div className="prose prose-invert prose-sm max-w-none leading-relaxed">
        {diff.map((part, i) => (
          <span 
            key={i} 
            className={cn(
              part.added ? "bg-emerald-500/20 text-emerald-400 px-0.5 rounded" : 
              part.removed ? "bg-red-500/20 text-red-400 line-through px-0.5 rounded" : ""
            )}
          >
            {part.value}
          </span>
        ))}
      </div>
    );
  };
  const [isOutputOpen, setIsOutputOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'editor' | 'library' | 'analytics' | 'integrations'>('editor');
  const [testCases, setTestCases] = useState<Record<string, string>[]>([]);
  const [qualityScores, setQualityScores] = useState({ clarity: 85, specificity: 70, context: 60 });
  const [accentColor, setAccentColor] = useState('#F27D26');
  const [isBatchMode, setIsBatchMode] = useState(false);
  const [isABTesting, setIsABTesting] = useState(false);
  const [isChaining, setIsChaining] = useState(false);
  const [chainSteps, setChainSteps] = useState<string[]>([]);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [draft, setDraft] = useState('');
  const [versions, setVersions] = useState<{ id: string; content: string; timestamp: number; settings?: any }[]>([]);
  const [tone, setTone] = useState('professional');
  const [outputFormat, setOutputFormat] = useState('markdown');
  const [systemRole, setSystemRole] = useState('expert-prompt-engineer');
  const [batchResults, setBatchResults] = useState<string[]>([]);
  const [abResult, setAbResult] = useState<string | null>(null);
  const [wordCount, setWordCount] = useState(0);
  const [tokenEstimate, setTokenEstimate] = useState(0);
  const [sentiment, setSentiment] = useState<'positive' | 'neutral' | 'negative'>('neutral');
  const [readability, setReadability] = useState(0);
  const [isTesting, setIsTesting] = useState(false);
  const [developerTokens, setDeveloperTokens] = useState<string[]>([]);
  const [isGeneratingToken, setIsGeneratingToken] = useState(false);
  
  const outputRef = useRef<HTMLDivElement>(null);

  // Load history and settings from local storage
  useEffect(() => {
    const savedHistory = localStorage.getItem('prompt_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }

    const savedSettings = localStorage.getItem('prompt_settings');
    if (savedSettings) {
      try {
        setSettings(JSON.parse(savedSettings));
      } catch (e) {
        console.error("Failed to parse settings", e);
      }
    }
  }, []);

  // Save history to local storage
  useEffect(() => {
    localStorage.setItem('prompt_history', JSON.stringify(history));
  }, [history]);

  // Save settings to local storage
  useEffect(() => {
    localStorage.setItem('prompt_settings', JSON.stringify(settings));
  }, [settings]);

  const fetchTokens = async () => {
    try {
      const res = await fetch('/api/tokens');
      const data = await res.json();
      setDeveloperTokens(data.tokens);
    } catch (err) {
      console.error("Failed to fetch tokens", err);
    }
  };

  const generateToken = async () => {
    setIsGeneratingToken(true);
    try {
      const res = await fetch('/api/tokens/generate', { method: 'POST' });
      const data = await res.json();
      setDeveloperTokens(prev => [...prev, data.token]);
    } catch (err) {
      console.error("Failed to generate token", err);
    } finally {
      setIsGeneratingToken(false);
    }
  };

  const deleteToken = async (token: string) => {
    try {
      await fetch(`/api/tokens/${token}`, { method: 'DELETE' });
      setDeveloperTokens(prev => prev.filter(t => t !== token));
    } catch (err) {
      console.error("Failed to delete token", err);
    }
  };

  useEffect(() => {
    if (activeTab === 'integrations') {
      fetchTokens();
    }
  }, [activeTab]);

  // Auto-save draft and calculate stats
  useEffect(() => {
    const timer = setTimeout(() => {
      if (input) localStorage.setItem('prompt_draft', input);
    }, 1000);

    const words = input.trim().split(/\s+/).filter(Boolean).length;
    setWordCount(words);
    setTokenEstimate(Math.ceil(words * 1.35));
    
    // Simple sentiment analysis
    const posWords = ['good', 'great', 'awesome', 'best', 'excellent', 'happy', 'love', 'efficient', 'effective'];
    const negWords = ['bad', 'worst', 'hate', 'terrible', 'awful', 'sad', 'angry', 'inefficient', 'poor'];
    const inputLower = input.toLowerCase();
    const posCount = posWords.filter(w => inputLower.includes(w)).length;
    const negCount = negWords.filter(w => inputLower.includes(w)).length;
    
    if (posCount > negCount) setSentiment('positive');
    else if (negCount > posCount) setSentiment('negative');
    else setSentiment('neutral');

    // Simple readability (sentence length)
    const sentences = input.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
    if (sentences > 0) {
      const avgLength = words / sentences;
      setReadability(Math.max(0, Math.min(100, 100 - (avgLength * 2))));
    }

    return () => clearTimeout(timer);
  }, [input]);

  // Load draft
  useEffect(() => {
    const savedDraft = localStorage.getItem('prompt_draft');
    if (savedDraft && !input) setInput(savedDraft);
  }, []);

  // Detect variables in input
  useEffect(() => {
    const matches = input.match(/{{(.*?)}}/g);
    if (matches) {
      const newVars: Record<string, string> = { ...variables };
      matches.forEach(match => {
        const varName = match.replace(/[{}]/g, '').trim();
        if (!(varName in newVars)) {
          newVars[varName] = '';
        }
      });
      // Remove stale variables
      Object.keys(newVars).forEach(key => {
        if (!input.includes(`{{${key}}}`)) {
          delete newVars[key];
        }
      });
      setVariables(newVars);
    } else {
      setVariables({});
    }
  }, [input]);

  // Sentiment and Readability calculation
  useEffect(() => {
    if (!output) return;
    
    // Simple sentiment detection
    const positiveWords = ['excellent', 'great', 'good', 'positive', 'amazing', 'best', 'better', 'efficient', 'clear', 'professional'];
    const negativeWords = ['bad', 'poor', 'negative', 'worse', 'inefficient', 'unclear', 'unprofessional', 'error', 'fail', 'issue'];
    
    const words = output.toLowerCase().split(/\s+/);
    let posCount = words.filter(w => positiveWords.includes(w)).length;
    let negCount = words.filter(w => negativeWords.includes(w)).length;
    
    if (posCount > negCount) setSentiment('positive');
    else if (negCount > posCount) setSentiment('negative');
    else setSentiment('neutral');
    
    // Simple readability score (Flesch-Kincaid-ish)
    const sentences = output.split(/[.!?]+/).filter(Boolean).length;
    const syllables = output.length / 3; // Very rough estimate
    const score = Math.max(0, Math.min(100, 100 - (1.015 * (words.length / sentences)) - (84.6 * (syllables / words.length))));
    setReadability(Math.round(score));
    
    setWordCount(words.length);
    setTokenEstimate(Math.ceil(output.length / 4));
  }, [output]);

  const saveVersion = useCallback(() => {
    if (!output) return;
    const newVersion = { 
      id: crypto.randomUUID(), 
      content: output, 
      timestamp: Date.now(),
      settings: { ...settings, model, modelB, tone, outputFormat }
    };
    setVersions(prev => [newVersion, ...prev]);
  }, [output, settings, model, modelB, tone, outputFormat]);

  const handleEnhance = useCallback(async (isRefinement = false) => {
    const finalInput = Object.entries(variables).reduce((acc, [key, val]) => {
      return acc.replace(new RegExp(`{{${key}}}`, 'g'), val || `[${key}]`);
    }, input);

    if (!finalInput.trim() && !isRefinement) return;
    
    setIsLoading(true);
    setError(null);
    setBatchResults([]);
    setAbResult(null);
    if (isRefinement) setIsRefining(true);
    
    try {
      if (isBatchMode && !isRefinement) {
        const requests = [1, 2, 3].map(() => 
          fetch('/api/enhance', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              prompt: finalInput,
              settings,
              model,
              maxTokens,
              topP,
              negativePrompt,
              tone,
              outputFormat,
              systemRole
            }),
          }).then(res => res.json())
        );
        const results = await Promise.all(requests);
        const variations = results.map(r => r.result);
        setBatchResults(variations);
        setOutput(variations[0]);
        setIsOutputOpen(true);
        saveVersion();
      } else if (isABTesting && !isRefinement) {
        const [resA, resB] = await Promise.all([
          fetch('/api/enhance', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              prompt: finalInput, 
              settings, 
              model, 
              maxTokens, 
              topP, 
              negativePrompt,
              tone,
              outputFormat,
              systemRole
            }),
          }).then(res => res.json()),
          fetch('/api/enhance', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              prompt: finalInput, 
              settings, 
              model: modelB, 
              maxTokens, 
              topP, 
              negativePrompt,
              tone,
              outputFormat,
              systemRole
            }),
          }).then(res => res.json())
        ]);
        setOutput(resA.result);
        setAbResult(resB.result);
        setIsOutputOpen(true);
        saveVersion();
      } else {
        const response = await fetch('/api/enhance', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            prompt: finalInput,
            settings: settings,
            previousOutput: isRefinement ? output : (isChaining ? output : undefined),
            refinementInstruction: isRefinement ? refinementText : undefined,
            model,
            maxTokens,
            topP,
            negativePrompt,
            tone,
            outputFormat,
            systemRole
          }),
        });
        
        const data = await response.json();
        if (data.error) throw new Error(data.error);
        
        const enhanced = data.result;
        setOutput(enhanced);
        setIsOutputOpen(true);
        
        if (!isRefinement) {
          const newEntry: PromptHistory = {
            id: crypto.randomUUID(),
            original: finalInput,
            enhanced: enhanced,
            timestamp: Date.now(),
          };
          setHistory(prev => [newEntry, ...prev].slice(0, 20));
          saveVersion();
          if (isChaining) {
            setChainSteps(prev => [...prev, enhanced]);
          }
        }
      }
      setRefinementText('');
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setIsLoading(false);
      setIsRefining(false);
    }
  }, [input, variables, settings, model, modelB, maxTokens, topP, negativePrompt, tone, outputFormat, systemRole, isBatchMode, isABTesting, output, refinementText, isChaining, saveVersion]);

  // Keyboard listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts if user is typing in an input/textarea
      // UNLESS it's Ctrl+Enter or Esc
      const isInput = e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement;
      
      if (e.key === 'Escape') {
        setIsSettingsOpen(false);
        setIsKeyboardShortcutsOpen(false);
        setIsOutputOpen(false);
        return;
      }

      if (isInput && !(e.ctrlKey && e.key === 'Enter')) {
        return;
      }
      
      const key = e.key.toLowerCase();
      const ctrl = e.ctrlKey || e.metaKey;

      if (ctrl && key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
      }

      if (key === 'p' && !ctrl) {
        e.preventDefault();
        setIsSettingsOpen(prev => !prev);
      }

      if (ctrl && key === 'enter') {
        e.preventDefault();
        handleEnhance();
      }

      if (ctrl && key === 's') {
        e.preventDefault();
        saveVersion();
      }

      if (ctrl && key === 'h') {
        e.preventDefault();
        const historyEl = document.querySelector('section');
        if (historyEl) historyEl.scrollIntoView({ behavior: 'smooth' });
      }

      if (key === '/' && !isInput) {
        e.preventDefault();
        const mainInput = document.querySelector('textarea');
        if (mainInput) mainInput.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleEnhance, saveVersion]);

  const runAllTests = async () => {
    if (testCases.length === 0) return;
    setIsLoading(true);
    setTestResults(testCases.map((_, i) => ({ id: i, status: 'pending', score: 0 })));
    
    // Simulate running tests
    for (let i = 0; i < testCases.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 800));
      const score = Math.floor(Math.random() * 40) + 60; // 60-100
      setTestResults(prev => prev.map(res => 
        res.id === i ? { ...res, status: score > 75 ? 'pass' : 'fail', score } : res
      ));
    }
    setIsLoading(false);
  };

  const commands = [
    { id: 'enhance', label: 'Engineer Prompt', icon: Wand2, action: () => handleEnhance(), shortcut: 'Ctrl+Enter' },
    { id: 'save', label: 'Save Version', icon: Save, action: () => saveVersion(), shortcut: 'Ctrl+S' },
    { id: 'settings', label: 'Toggle Settings', icon: Settings2, action: () => setIsSettingsOpen(true), shortcut: 'P' },
    { id: 'history', label: 'Clear History', icon: Trash2, action: () => clearHistory() },
    { id: 'tab-editor', label: 'Switch to Editor', icon: PenTool, action: () => setActiveTab('editor') },
    { id: 'tab-library', label: 'Switch to Library', icon: BookOpen, action: () => setActiveTab('library') },
    { id: 'tab-analytics', label: 'Switch to Analytics', icon: Activity, action: () => setActiveTab('analytics') },
    { id: 'tab-integrations', label: 'Switch to Integrations', icon: Globe, action: () => setActiveTab('integrations') },
    { id: 'surprise', label: 'Surprise Me', icon: Sparkles, action: () => surpriseMe() },
    { id: 'voice', label: 'Voice Input', icon: Mic, action: () => startVoiceInput() },
    { id: 'test-run', label: 'Run All Tests', icon: Play, action: () => runAllTests() },
    { id: 'test-add', label: 'Add Test Case', icon: Plus, action: () => setTestCases([...testCases, { input: '', expected: '' }]) },
    { id: 'ab-toggle', label: 'Toggle A/B Testing', icon: Split, action: () => setIsABTesting(!isABTesting) },
    { id: 'chain-toggle', label: 'Toggle Chaining', icon: Layers, action: () => setIsChaining(!isChaining) },
    { id: 'shortcuts', label: 'View Shortcuts', icon: Keyboard, action: () => setIsKeyboardShortcutsOpen(true), shortcut: '?' },
  ];

  const filteredCommands = commands.filter(cmd => 
    cmd.label.toLowerCase().includes(commandSearch.toLowerCase())
  );

  const markdownComponents: any = {
    h1: ({node, ...props}: any) => <h1 className="text-[#F27D26] font-serif italic border-b border-white/10 pb-2 mb-6" {...props} />,
    h2: ({node, ...props}: any) => <h2 className="text-white/80 font-bold uppercase tracking-wider mt-8 mb-4 flex items-center gap-2" {...props} />,
    ul: ({node, ...props}: any) => <ul className="list-none space-y-2 pl-0" {...props} />,
    li: ({node, ...props}: any) => (
      <li className="flex gap-3 items-start before:content-['>'] before:text-[#F27D26] before:font-mono before:text-xs before:mt-1" {...props} />
    ),
    code: ({node, inline, className, children, ...props}: any) => {
      const match = /language-(\w+)/.exec(className || '');
      return !inline && match ? (
        <div className="relative group/code my-6">
          <div className="absolute right-4 top-4 z-10 opacity-0 group-hover/code:opacity-100 transition-opacity">
            <button 
              onClick={() => navigator.clipboard.writeText(String(children).replace(/\n$/, ''))}
              className="p-1.5 bg-white/5 hover:bg-white/10 rounded border border-white/10 text-[10px] font-mono text-white/50"
            >
              COPY
            </button>
          </div>
          <SyntaxHighlighter
            style={atomDark}
            language={match[1]}
            PreTag="div"
            className="rounded-lg !bg-black/40 !border !border-white/5 !p-6 !m-0 custom-scrollbar"
            {...props}
          >
            {String(children).replace(/\n$/, '')}
          </SyntaxHighlighter>
        </div>
      ) : (
        <code className="bg-white/10 px-1.5 py-0.5 rounded font-mono text-[#F27D26]" {...props}>
          {children}
        </code>
      );
    },
    pre: ({children}: any) => <>{children}</>,
  };

  const parseAnnouncementTime = (timeStr: string) => {
    const units: { [key: string]: number } = {
      'm': 60 * 1000,
      'h': 60 * 60 * 1000,
      'd': 24 * 60 * 60 * 1000,
    };
    const regex = /(\d+)([mhd])/g;
    let totalMs = 0;
    let match;
    while ((match = regex.exec(timeStr)) !== null) {
      totalMs += parseInt(match[1]) * units[match[2]];
    }
    return totalMs;
  };
  const copyToClipboard = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const clearHistory = () => {
    if (confirm('Clear all history?')) {
      setHistory([]);
    }
  };

  const toggleStar = (id: string) => {
    setHistory(prev => prev.map(entry => 
      entry.id === id ? { ...entry, isStarred: !entry.isStarred } : entry
    ));
  };

  const downloadPrompt = (format: 'md' | 'json' | 'txt' = 'md') => {
    let content = output;
    let type = 'text/markdown';
    let ext = 'md';

    if (format === 'json') {
      content = JSON.stringify({ original: input, enhanced: output, settings, timestamp: Date.now() }, null, 2);
      type = 'application/json';
      ext = 'json';
    } else if (format === 'txt') {
      type = 'text/plain';
      ext = 'txt';
    }

    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `engineered-prompt-${Date.now()}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importPrompt = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      try {
        const data = JSON.parse(content);
        if (data.original) setInput(data.original);
        if (data.enhanced) setOutput(data.enhanced);
      } catch {
        setInput(content);
      }
    };
    reader.readAsText(file);
  };

  const startVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert('Speech recognition not supported in this browser.');
      return;
    }
    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onstart = () => setIsRecording(true);
    recognition.onend = () => setIsRecording(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(prev => prev + (prev ? ' ' : '') + transcript);
    };
    recognition.start();
  };

  const optimizePrompt = () => {
    const bestPractices = "\n\n# Instructions\n- Act as an expert in the field.\n- Provide step-by-step reasoning.\n- Use clear, professional language.\n- Ensure the output is actionable.";
    if (!input.includes("# Instructions")) {
      setInput(prev => prev + bestPractices);
    }
  };

  const surpriseMe = () => {
    const prompts = [
      "Create a comprehensive marketing strategy for a new eco-friendly sneaker brand.",
      "Write a Python script that scrapes news headlines and performs sentiment analysis.",
      "Design a futuristic smart home interface focusing on accessibility.",
      "Explain quantum entanglement to a 10-year-old using a sports analogy.",
      "Develop a 4-week workout plan for a beginner focusing on functional strength.",
      "Write a short story about a time-traveling librarian in the year 3025.",
      "Draft a professional email to a client explaining a project delay due to technical issues.",
      "Create a detailed recipe for a fusion dish combining Italian and Japanese cuisines.",
      "Analyze the impact of remote work on urban planning and public transportation.",
      "Write a speech for a high school graduation ceremony about resilience and hope.",
      "Design a board game about space exploration and resource management.",
      "Explain the concept of blockchain technology using a library analogy.",
      "Draft a proposal for a community garden project in an urban neighborhood.",
      "Write a series of social media posts for a new meditation app launch.",
      "Create a character profile for a detective who can see ghosts.",
      "Develop a lesson plan for teaching basic coding concepts to elementary students.",
      "Write a review for a fictional restaurant that serves food from different planets.",
      "Draft a press release for a breakthrough in renewable energy technology.",
      "Create a travel itinerary for a 7-day trip to Iceland focusing on photography.",
      "Write a poem about the feeling of the first snow of the season."
    ];
    setInput(prompts[Math.floor(Math.random() * prompts.length)]);
  };

  const applyPersona = (persona: Persona) => {
    setSettings(persona.settings);
    // Visual feedback
    setIsSettingsOpen(true);
    setTimeout(() => setIsSettingsOpen(false), 1000);
  };

  const updateVariable = (key: string, value: string) => {
    setVariables(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#E4E4E4] font-sans selection:bg-[#F27D26]/30 overflow-hidden flex flex-col">
      <AnimatePresence>
        {isSettingsOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSettingsOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100]"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-[#111] border-l border-white/10 z-[101] p-8 shadow-2xl flex flex-col"
            >
              <div className="flex items-center justify-between mb-12">
                <div className="flex items-center gap-3">
                  <SlidersHorizontal className="w-5 h-5 text-[#F27D26]" />
                  <h2 className="text-xl font-bold uppercase tracking-widest italic font-serif">Fine-Tuning</h2>
                </div>
                <button 
                  onClick={() => setIsSettingsOpen(false)}
                  className="p-2 hover:bg-white/5 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-10 pr-2 custom-scrollbar">
                {/* Persona Presets */}
                <div className="space-y-4">
                  <label className="text-xs font-bold uppercase tracking-widest opacity-50 flex items-center gap-2">
                    <Zap className="w-3 h-3" /> Persona Presets
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {PERSONAS.map(p => (
                      <button
                        key={p.name}
                        onClick={() => applyPersona(p)}
                        className="p-3 text-left rounded border border-white/5 bg-white/5 hover:bg-white/10 transition-all flex flex-col gap-1"
                      >
                        <div className="flex items-center gap-2 text-xs font-bold">
                          {p.icon}
                          {p.name}
                        </div>
                        <div className="text-[9px] opacity-40 leading-tight">{p.description}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Detail Slider */}
                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <label className="text-xs font-bold uppercase tracking-widest opacity-50">Detailedness</label>
                    <span className="text-sm font-mono text-[#F27D26]">{settings.detail}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" max="100" 
                    value={settings.detail}
                    onChange={(e) => setSettings(prev => ({ ...prev, detail: parseInt(e.target.value) }))}
                    className="w-full accent-[#F27D26] bg-white/10 h-1 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Formality Slider */}
                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <label className="text-xs font-bold uppercase tracking-widest opacity-50">Formality</label>
                    <span className="text-sm font-mono text-[#F27D26]">{settings.formality}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" max="100" 
                    value={settings.formality}
                    onChange={(e) => setSettings(prev => ({ ...prev, formality: parseInt(e.target.value) }))}
                    className="w-full accent-[#F27D26] bg-white/10 h-1 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Technical Depth Slider */}
                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <label className="text-xs font-bold uppercase tracking-widest opacity-50">Technical Depth</label>
                    <span className="text-sm font-mono text-[#F27D26]">{settings.technicalDepth}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" max="100" 
                    value={settings.technicalDepth}
                    onChange={(e) => setSettings(prev => ({ ...prev, technicalDepth: parseInt(e.target.value) }))}
                    className="w-full accent-[#F27D26] bg-white/10 h-1 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Tone & Format */}
                <div className="space-y-6 pt-6 border-t border-white/5">
                  <label className="text-xs font-bold uppercase tracking-widest opacity-50 flex items-center gap-2">
                    <MessageSquare className="w-3 h-3" /> Tone & Format
                  </label>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest opacity-40">Tone</label>
                      <select 
                        value={tone}
                        onChange={(e) => setTone(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#F27D26]/30 transition-all font-mono appearance-none"
                      >
                        <option value="professional">Professional</option>
                        <option value="casual">Casual</option>
                        <option value="academic">Academic</option>
                        <option value="creative">Creative</option>
                        <option value="direct">Direct</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest opacity-40">Format</label>
                      <select 
                        value={outputFormat}
                        onChange={(e) => setOutputFormat(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#F27D26]/30 transition-all font-mono appearance-none"
                      >
                        <option value="markdown">Markdown</option>
                        <option value="json">JSON</option>
                        <option value="bullet-points">Bullet Points</option>
                        <option value="step-by-step">Step-by-Step</option>
                        <option value="code-only">Code Only</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest opacity-40">System Role</label>
                    <select 
                      value={systemRole}
                      onChange={(e) => setSystemRole(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#F27D26]/30 transition-all font-mono appearance-none"
                    >
                      <option value="expert-prompt-engineer">Expert Prompt Engineer</option>
                      <option value="senior-developer">Senior Developer</option>
                      <option value="marketing-guru">Marketing Guru</option>
                      <option value="creative-director">Creative Director</option>
                      <option value="technical-writer">Technical Writer</option>
                    </select>
                  </div>
                </div>

                {/* Model Settings */}
                <div className="space-y-6 pt-6 border-t border-white/5">
                  <label className="text-xs font-bold uppercase tracking-widest opacity-50 flex items-center gap-2">
                    <Cpu className="w-3 h-3" /> Model Configuration
                  </label>
                  
                  <div className="space-y-4">
                    <label className="text-[10px] font-bold uppercase tracking-widest opacity-40">Primary Model Selection</label>
                    <select 
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#F27D26]/30 transition-all font-mono appearance-none"
                    >
                      <option value="llama-3.3-70b-versatile">Llama 3.3 70B</option>
                      <option value="llama-3.1-8b-instant">Llama 3.1 8B</option>
                      <option value="mixtral-8x7b-32768">Mixtral 8x7B</option>
                      <option value="gemma2-9b-it">Gemma 2 9B</option>
                    </select>
                  </div>

                  {isABTesting && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest opacity-40 text-[#F27D26]">Compare Model (B)</label>
                      <select 
                        value={modelB}
                        onChange={(e) => setModelB(e.target.value)}
                        className="w-full bg-[#F27D26]/5 border border-[#F27D26]/20 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#F27D26]/50 transition-all font-mono appearance-none"
                      >
                        <option value="llama-3.3-70b-versatile">Llama 3.3 70B</option>
                        <option value="llama-3.1-8b-instant">Llama 3.1 8B</option>
                        <option value="mixtral-8x7b-32768">Mixtral 8x7B</option>
                        <option value="gemma2-9b-it">Gemma 2 9B</option>
                      </select>
                    </div>
                  )}

                  <div className="space-y-4">
                    <div className="flex justify-between items-end">
                      <label className="text-[10px] font-bold uppercase tracking-widest opacity-40">Max Tokens</label>
                      <span className="text-xs font-mono text-[#F27D26]">{maxTokens}</span>
                    </div>
                    <input 
                      type="range" 
                      min="256" max="8192" step="256"
                      value={maxTokens}
                      onChange={(e) => setMaxTokens(parseInt(e.target.value))}
                      className="w-full accent-[#F27D26] bg-white/10 h-1 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-between items-end">
                      <label className="text-[10px] font-bold uppercase tracking-widest opacity-40">Top P</label>
                      <span className="text-xs font-mono text-[#F27D26]">{topP}</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" max="1" step="0.05"
                      value={topP}
                      onChange={(e) => setTopP(parseFloat(e.target.value))}
                      className="w-full accent-[#F27D26] bg-white/10 h-1 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                </div>

                {/* Theme Customization */}
                <div className="space-y-4 pt-6 border-t border-white/5">
                  <label className="text-xs font-bold uppercase tracking-widest opacity-50 flex items-center gap-2">
                    <Palette className="w-3 h-3" /> Interface Theme
                  </label>
                  <div className="flex gap-3">
                    {['#F27D26', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899'].map(color => (
                      <button
                        key={color}
                        onClick={() => setAccentColor(color)}
                        className={cn(
                          "w-8 h-8 rounded-full border-2 transition-all",
                          accentColor === color ? "border-white scale-110" : "border-transparent opacity-50 hover:opacity-100"
                        )}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>

              <div className="mt-8 pt-8 border-t border-white/5">
                <div className="p-4 bg-white/5 border border-white/5 rounded-lg text-[10px] font-mono opacity-40 leading-relaxed">
                  TIP: Press <span className="text-[#F27D26]">P</span> anywhere to toggle this panel. Settings are saved automatically.
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>

      {/* Header */}
      <header className="border-b border-white/10 bg-black/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-[1800px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-[#F27D26] rounded flex items-center justify-center">
                <Terminal className="w-5 h-5 text-black" />
              </div>
              <h1 className="text-xl font-bold tracking-tight uppercase italic font-serif">
                PromptCraft <span className="text-[#F27D26]">AI</span>
              </h1>
            </div>

            <nav className="hidden md:flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/5">
              {[
                { id: 'editor', label: 'Editor', icon: PenTool },
                { id: 'library', label: 'Library', icon: BookOpen },
                { id: 'analytics', label: 'Analytics', icon: Activity },
                { id: 'integrations', label: 'Integrations', icon: Globe },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all",
                    activeTab === tab.id 
                      ? "bg-[#F27D26] text-black shadow-lg shadow-[#F27D26]/20" 
                      : "text-white/40 hover:text-white/70 hover:bg-white/5"
                  )}
                >
                  <tab.icon className="w-3 h-3" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsKeyboardShortcutsOpen(true)}
              className="p-2 hover:bg-white/5 rounded-full transition-colors opacity-50 hover:opacity-100"
              title="Keyboard Shortcuts"
            >
              <Keyboard className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setIsSettingsOpen(true)}
              className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest opacity-50 hover:opacity-100 transition-opacity"
            >
              <Settings2 className="w-3 h-3" />
              Settings (P)
            </button>
            <div className="flex items-center gap-4 text-xs font-mono opacity-50">
              <span className="hidden sm:inline">LLAMA-3.3-70B-VERSATILE</span>
              <div className="w-1 h-1 rounded-full bg-green-500 animate-pulse" />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1800px] mx-auto p-6 flex-1 overflow-hidden flex flex-col">
        {activeTab === 'editor' && (
          <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6 h-full overflow-hidden">
            {/* Sidebar: Library & History */}
            <section className="flex flex-col gap-6 overflow-hidden border-r border-white/5 pr-6 hidden lg:flex">
              {/* Variable Explorer */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-30 flex items-center gap-2">
                    <Variable className="w-3 h-3" /> Active Variables
                  </h2>
                  {Object.keys(variables).length > 0 && (
                    <button 
                      onClick={() => setVariables({})}
                      className="p-1 hover:text-red-400 transition-colors opacity-30 hover:opacity-100"
                      title="Clear All Variables"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
                <div className="space-y-2">
                  {Object.keys(variables).length === 0 ? (
                    <div className="text-[10px] opacity-20 italic p-2">No active variables</div>
                  ) : (
                    Object.entries(variables).map(([key, value]) => (
                      <div key={key} className="flex flex-col gap-1 p-2 bg-white/5 rounded border border-white/5">
                        <span className="text-[9px] font-mono text-[#F27D26] uppercase tracking-tighter">[{key}]</span>
                        <input 
                          type="text" 
                          value={value}
                          onChange={(e) => updateVariable(key, e.target.value)}
                          className="bg-transparent text-[10px] focus:outline-none border-b border-white/10 pb-1"
                        />
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="h-px bg-white/5" />

              {/* Quality Metrics */}
              <div className="flex flex-col gap-4">
                <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-30 flex items-center gap-2">
                  <Activity className="w-3 h-3" /> Quality Metrics
                </h2>
                <div className="space-y-4">
                  {[
                    { label: 'Clarity', score: qualityScores.clarity, color: '#10B981' },
                    { label: 'Specificity', score: qualityScores.specificity, color: '#3B82F6' },
                    { label: 'Context', score: qualityScores.context, color: '#F27D26' }
                  ].map((metric) => (
                    <div key={metric.label} className="space-y-1.5">
                      <div className="flex justify-between text-[9px] font-mono uppercase tracking-widest">
                        <span className="opacity-40">{metric.label}</span>
                        <span style={{ color: metric.color }}>{metric.score}%</span>
                      </div>
                      <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${metric.score}%` }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: metric.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="h-px bg-white/5" />

              {/* History */}
              <div className="flex flex-col gap-3 flex-1 overflow-hidden">
                <div className="flex items-center justify-between">
                  <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-30 flex items-center gap-2">
                    <History className="w-3 h-3" /> Recent Activity
                  </h2>
                  {history.length > 0 && (
                    <button 
                      onClick={clearHistory}
                      className="p-1 hover:text-red-400 transition-colors opacity-30 hover:opacity-100"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
                
                <div className="flex-1 overflow-y-auto space-y-2 custom-scrollbar pr-2">
                  {history.length === 0 ? (
                    <div className="text-[10px] opacity-20 italic p-2">No recent prompts</div>
                  ) : (
                    history.map((entry) => (
                      <div key={entry.id} className="group relative">
                        <button
                          onClick={() => { setInput(entry.original); setOutput(entry.enhanced); setIsOutputOpen(true); }}
                          className="w-full text-left p-3 rounded border border-white/5 bg-white/[0.02] hover:bg-white/5 transition-all"
                        >
                          <div className="text-[11px] font-medium truncate mb-1 pr-6">
                            {entry.original}
                          </div>
                          <div className="text-[9px] opacity-30 font-mono">
                            {new Date(entry.timestamp).toLocaleTimeString()}
                          </div>
                        </button>
                        <button 
                          onClick={() => toggleStar(entry.id)}
                          className={cn(
                            "absolute right-2 top-3 p-1 transition-all",
                            entry.isStarred ? "text-[#F27D26] opacity-100" : "opacity-0 group-hover:opacity-30 hover:opacity-100"
                          )}
                        >
                          <Star className={cn("w-3 h-3", entry.isStarred && "fill-current")} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </section>

            {/* Input Section */}
            <section className="flex flex-col gap-6 overflow-y-auto custom-scrollbar pr-2">
              <div className="flex items-center justify-between">
                <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-30 flex items-center gap-2">
                  <Layout className="w-3 h-3" /> Input Workspace
                </h2>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setIsBatchMode(!isBatchMode)}
                      className={cn(
                        "p-1.5 rounded transition-all",
                        isBatchMode ? "bg-[#F27D26]/20 text-[#F27D26]" : "opacity-30 hover:opacity-100"
                      )}
                      title="Batch Mode"
                    >
                      <Layers className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => setIsABTesting(!isABTesting)}
                      className={cn(
                        "p-1.5 rounded transition-all",
                        isABTesting ? "bg-[#F27D26]/20 text-[#F27D26]" : "opacity-30 hover:opacity-100"
                      )}
                      title="A/B Testing"
                    >
                      <Split className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => setIsChaining(!isChaining)}
                      className={cn(
                        "p-1.5 rounded transition-all",
                        isChaining ? "bg-[#F27D26]/20 text-[#F27D26]" : "opacity-30 hover:opacity-100"
                      )}
                      title="Prompt Chaining"
                    >
                      <ListRestart className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] font-mono">
                    <span className="opacity-20">{wordCount} words</span>
                    <span className="opacity-20">·</span>
                    <span className="opacity-20">{tokenEstimate} tokens</span>
                    <span className="opacity-20">·</span>
                    <span className={cn(
                      "font-bold",
                      sentiment === 'positive' ? "text-green-500" : sentiment === 'negative' ? "text-red-500" : "opacity-20"
                    )}>
                      {sentiment.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col gap-6">
                <div className="relative group">
                  <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type your prompt... Use {{variable}} for placeholders."
                    className="w-full min-h-[300px] bg-white/[0.03] border border-white/10 rounded-2xl p-8 focus:outline-none focus:border-[#F27D26]/30 transition-all resize-none font-mono text-sm leading-relaxed placeholder:opacity-10 shadow-inner"
                  />
                  <div className="absolute right-6 top-6 flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={surpriseMe}
                      className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-[#F27D26] border border-white/5 shadow-lg"
                      title="Surprise Me"
                    >
                      <Sparkles className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={optimizePrompt}
                      className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-blue-400 border border-white/5 shadow-lg"
                      title="Auto-Optimize"
                    >
                      <Zap className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="absolute left-8 bottom-8 flex items-center gap-6 text-[10px] font-mono opacity-30 pointer-events-none uppercase tracking-widest">
                    <span className="flex items-center gap-2">
                      <BarChart3 className="w-3 h-3" /> {input.split(/\s+/).filter(Boolean).length} WORDS
                    </span>
                    <span className="flex items-center gap-2">
                      <Zap className="w-3 h-3" /> ~{Math.ceil(input.length / 4)} TOKENS
                    </span>
                  </div>
                  <div className="absolute right-8 bottom-8 flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={startVoiceInput}
                      className={cn(
                        "p-2.5 rounded-xl transition-all border border-white/5 shadow-lg",
                        isRecording ? "bg-red-500 text-white animate-pulse" : "bg-white/5 hover:bg-white/10"
                      )}
                    >
                      <Mic className="w-4 h-4" />
                    </button>
                    <label className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 cursor-pointer border border-white/5 shadow-lg">
                      <Upload className="w-4 h-4" />
                      <input type="file" className="hidden" onChange={importPrompt} accept=".txt,.md,.json" />
                    </label>
                  </div>
                </div>

                {/* Test Cases Section */}
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-white/5 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center border border-purple-500/20">
                        <FlaskConical className="w-4 h-4 text-purple-400" />
                      </div>
                      <div>
                        <h2 className="text-xs font-bold uppercase tracking-widest text-white/80">Test Scenarios</h2>
                        <p className="text-[10px] text-white/20 font-mono">Validate prompt performance against specific contexts</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={runAllTests}
                        disabled={isLoading || testCases.length === 0}
                        className="flex items-center gap-2 px-4 py-2 bg-accent text-black rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all disabled:opacity-20 hover:scale-105 active:scale-95 shadow-lg shadow-accent/20"
                      >
                        {isTesting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3" />}
                        Run Validation
                      </button>
                      <button 
                        onClick={() => setTestCases([...testCases, { input: '', expected: '' }])}
                        className="p-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl transition-all"
                        title="Add Scenario"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {testCases.map((test, idx) => (
                      <div key={idx} className="p-4 bg-white/[0.02] border border-white/5 rounded-xl space-y-3 group relative">
                        <button 
                          onClick={() => setTestCases(testCases.filter((_, i) => i !== idx))}
                          className="absolute top-2 right-2 p-1 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3" />
                        </button>
                        <div className="space-y-1.5">
                          <label className="text-[8px] font-mono opacity-30 uppercase tracking-widest">Input Context</label>
                          <textarea 
                            value={test.input}
                            onChange={(e) => {
                              const newTests = [...testCases];
                              newTests[idx].input = e.target.value;
                              setTestCases(newTests);
                            }}
                            className="w-full bg-black/40 border border-white/5 rounded-lg p-2 text-[11px] focus:outline-none focus:border-[#F27D26]/30 transition-all min-h-[60px] resize-none"
                            placeholder="e.g. User is a beginner..."
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[8px] font-mono opacity-30 uppercase tracking-widest">Expected Outcome</label>
                          <input 
                            type="text"
                            value={test.expected}
                            onChange={(e) => {
                              const newTests = [...testCases];
                              newTests[idx].expected = e.target.value;
                              setTestCases(newTests);
                            }}
                            className="w-full bg-black/40 border border-white/5 rounded-lg px-3 py-2 text-[11px] focus:outline-none focus:border-[#F27D26]/30 transition-all"
                            placeholder="e.g. Professional tone, no emojis"
                          />
                        </div>
                        {testResults[idx] && (
                          <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {testResults[idx].status === 'pass' ? (
                                <CheckCircle2 className="w-3 h-3 text-green-500" />
                              ) : testResults[idx].status === 'fail' ? (
                                <AlertCircle className="w-3 h-3 text-red-500" />
                              ) : (
                                <Loader2 className="w-3 h-3 animate-spin opacity-30" />
                              )}
                              <span className={cn(
                                "text-[9px] font-bold uppercase tracking-widest",
                                testResults[idx].status === 'pass' ? "text-green-500" : 
                                testResults[idx].status === 'fail' ? "text-red-500" : "opacity-30"
                              )}>
                                {testResults[idx].status}
                              </span>
                            </div>
                            <span className="text-[9px] font-mono opacity-40">{testResults[idx].score}% Match</span>
                          </div>
                        )}
                      </div>
                    ))}
                    {testCases.length === 0 && (
                      <div className="md:col-span-2 py-8 border border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center gap-3 opacity-20">
                        <Database className="w-8 h-8" />
                        <span className="text-[10px] font-mono uppercase tracking-widest">No test scenarios defined</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Prompt Chaining */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-[9px] font-bold uppercase tracking-widest opacity-30 flex items-center gap-2">
                      <Link2 className="w-3 h-3" /> Prompt Chaining
                    </label>
                    <button 
                      onClick={() => setIsChaining(!isChaining)}
                      className={cn(
                        "px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest transition-all border",
                        isChaining ? "bg-[#F27D26]/20 text-[#F27D26] border-[#F27D26]/30" : "bg-white/5 text-white/40 border-white/5 hover:border-white/20"
                      )}
                    >
                      {isChaining ? 'Chaining Active' : 'Enable Chaining'}
                    </button>
                  </div>
                  
                  {isChaining && (
                    <div className="space-y-3 p-6 bg-white/[0.02] border border-white/5 rounded-2xl">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold uppercase tracking-widest opacity-30">Chain Sequence</span>
                        <button 
                          onClick={() => setChainSteps([])}
                          className="text-[9px] font-mono text-red-400/50 hover:text-red-400 transition-colors"
                        >
                          RESET CHAIN
                        </button>
                      </div>
                      <div className="space-y-2">
                        {chainSteps.length === 0 ? (
                          <div className="py-4 text-center border border-dashed border-white/5 rounded-xl opacity-20 text-[10px] font-mono uppercase tracking-widest">
                            No steps in chain yet
                          </div>
                        ) : (
                          chainSteps.map((step, idx) => (
                            <div key={idx} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/5 group">
                              <span className="w-5 h-5 bg-[#F27D26]/20 text-[#F27D26] rounded-full flex items-center justify-center text-[9px] font-bold">{idx + 1}</span>
                              <div className="flex-1 truncate text-[10px] opacity-60 font-mono">{step}</div>
                              <button 
                                onClick={() => setChainSteps(prev => prev.filter((_, i) => i !== idx))}
                                className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-all"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                      <p className="text-[9px] opacity-30 italic leading-relaxed">
                        Each generation will be added to the chain. Future generations will use the chain history as context.
                      </p>
                    </div>
                  )}
                </div>

                {/* Negative Prompt */}
                <div className="space-y-2">
                  <label className="text-[9px] font-bold uppercase tracking-widest opacity-30 flex items-center gap-2">
                    <ShieldAlert className="w-3 h-3" /> Negative Constraints
                  </label>
                  <input 
                    type="text"
                    value={negativePrompt}
                    onChange={(e) => setNegativePrompt(e.target.value)}
                    placeholder="What to avoid (e.g. no technical jargon, no emojis)..."
                    className="w-full bg-white/[0.02] border border-white/5 rounded-xl px-6 py-4 text-xs focus:outline-none focus:border-red-500/30 transition-all font-mono shadow-inner"
                  />
                </div>

                {/* Variables Panel */}
                <AnimatePresence>
                  {Object.keys(variables).length > 0 && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-4 p-6 bg-[#F27D26]/5 rounded-2xl border border-[#F27D26]/10"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-[10px] font-bold uppercase tracking-widest text-[#F27D26] flex items-center gap-2">
                          <Variable className="w-3 h-3" /> Detected Variables
                        </h3>
                        <span className="text-[8px] font-mono opacity-40 uppercase tracking-widest">Edit values below</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {Object.keys(variables).map(key => (
                          <div key={key} className="space-y-1.5">
                            <label className="text-[9px] font-mono opacity-40">{key}</label>
                            <input 
                              type="text"
                              value={variables[key]}
                              onChange={(e) => updateVariable(key, e.target.value)}
                              className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-xs focus:outline-none focus:border-[#F27D26]/30 transition-all font-mono"
                            />
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex flex-col gap-4 pt-4">
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => handleEnhance(false)}
                      disabled={isLoading || !input.trim()}
                      className={cn(
                        "flex-1 py-5 rounded-2xl font-bold uppercase tracking-[0.3em] flex items-center justify-center gap-4 transition-all text-sm",
                        isLoading 
                          ? "bg-white/5 text-white/20 cursor-not-allowed" 
                          : "bg-[#F27D26] text-black hover:scale-[1.01] active:scale-[0.98] shadow-[0_0_50px_rgba(242,125,38,0.2)]"
                      )}
                    >
                      {isLoading && !isRefining ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Synthesizing...
                        </>
                      ) : (
                        <>
                          <Wand2 className="w-5 h-5" />
                          Engineer Prompt
                        </>
                      )}
                    </button>
                    
                    {output && !isLoading && (
                      <button
                        onClick={() => setIsOutputOpen(true)}
                        className="ml-4 p-5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl transition-all group shadow-xl"
                        title="View Last Result"
                      >
                        <Eye className="w-6 h-6 text-[#F27D26] group-hover:scale-110 transition-transform" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'library' && (
          <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[
                { title: "Marketing Copywriter", category: "Marketing", description: "Optimized for conversion and brand voice consistency.", icon: MessageSquare },
                { title: "Python Architect", category: "Coding", description: "Focuses on PEP8, performance, and clean architecture.", icon: Code },
                { title: "Technical Writer", category: "Documentation", description: "Simplifies complex concepts for general audiences.", icon: FileText },
                { title: "Creative Storyteller", category: "Creative", description: "Rich descriptions and compelling narrative arcs.", icon: PenTool },
                { title: "Data Analyst", category: "Analytics", description: "Extracts insights and identifies patterns in raw data.", icon: BarChart3 },
                { title: "Security Auditor", category: "Security", description: "Identifies vulnerabilities and suggests mitigations.", icon: ShieldAlert },
                { title: "UX Researcher", category: "Design", description: "Focuses on user needs, pain points, and usability.", icon: Layout },
                { title: "Email Specialist", category: "Communication", description: "Crafts professional, engaging, and clear emails.", icon: Send },
                { title: "Legal Advisor", category: "Legal", description: "Drafts contracts and legal documents with precision.", icon: Gavel },
                { title: "Scientific Researcher", category: "Science", description: "Summarizes papers and designs experiments.", icon: FlaskConical },
                { title: "Social Media Manager", category: "Marketing", description: "Creates viral content and engagement strategies.", icon: Share2 },
                { title: "Full-Stack Developer", category: "Coding", description: "Builds end-to-end applications with modern stacks.", icon: Terminal }
              ].map((item, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 hover:bg-white/5 transition-all group cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-[#F27D26]/10 rounded-xl flex items-center justify-center border border-[#F27D26]/20 group-hover:scale-110 transition-transform">
                      <item.icon className="w-6 h-6 text-[#F27D26]" />
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-widest opacity-30 bg-white/5 px-2 py-1 rounded-full">{item.category}</span>
                  </div>
                  <h3 className="text-lg font-bold mb-2 group-hover:text-[#F27D26] transition-colors">{item.title}</h3>
                  <p className="text-xs opacity-40 leading-relaxed mb-6">{item.description}</p>
                  <button className="w-full py-3 bg-white/5 hover:bg-[#F27D26] hover:text-black rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all">
                    Use Template
                  </button>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
              {[
                { label: "Total Prompts", value: "1,284", change: "+12%", icon: Zap },
                { label: "Avg. Quality", value: "84%", change: "+3%", icon: Trophy },
                { label: "Tokens Used", value: "42.8k", change: "-5%", icon: Cpu },
                { label: "Success Rate", value: "92%", change: "+1%", icon: Target },
                { label: "Est. Cost", value: "$4.12", change: "+8%", icon: Database }
              ].map((stat, idx) => (
                <div key={idx} className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center">
                      <stat.icon className="w-5 h-5 opacity-40" />
                    </div>
                    <span className={cn(
                      "text-[10px] font-bold",
                      stat.change.startsWith('+') ? "text-green-500" : "text-red-500"
                    )}>{stat.change}</span>
                  </div>
                  <div className="text-2xl font-bold mb-1">{stat.value}</div>
                  <div className="text-[10px] font-mono opacity-30 uppercase tracking-widest">{stat.label}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-8">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xs font-bold uppercase tracking-widest opacity-30">Token Cost Calculator</h3>
                  <div className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/5">
                    <Calculator className="w-3 h-3 opacity-40" />
                    <span className="text-[9px] font-mono opacity-40 uppercase tracking-widest">Real-time Estimates</span>
                  </div>
                </div>
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-black/20 rounded-xl border border-white/5">
                      <div className="text-[9px] font-mono opacity-30 uppercase tracking-widest mb-1">Input Tokens</div>
                      <div className="text-xl font-bold">12,402</div>
                      <div className="text-[10px] text-green-500 mt-1 font-mono">$0.018</div>
                    </div>
                    <div className="p-4 bg-black/20 rounded-xl border border-white/5">
                      <div className="text-[9px] font-mono opacity-30 uppercase tracking-widest mb-1">Output Tokens</div>
                      <div className="text-xl font-bold">30,421</div>
                      <div className="text-[10px] text-green-500 mt-1 font-mono">$0.045</div>
                    </div>
                  </div>
                  <div className="p-6 bg-[#F27D26]/5 border border-[#F27D26]/10 rounded-xl">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-bold uppercase tracking-widest opacity-60">Total Estimated Cost</span>
                      <span className="text-xl font-bold text-[#F27D26]">$0.063</span>
                    </div>
                    <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-[#F27D26] w-[65%] rounded-full" />
                    </div>
                    <div className="mt-4 flex items-center justify-between text-[10px] font-mono opacity-40 uppercase tracking-widest">
                      <span>Daily Budget: $1.00</span>
                      <span>6.3% Consumed</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-8">
                <h3 className="text-xs font-bold uppercase tracking-widest opacity-30 mb-8">Prompt Performance Over Time</h3>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={[
                      { name: 'Mon', score: 65 },
                      { name: 'Tue', score: 72 },
                      { name: 'Wed', score: 68 },
                      { name: 'Thu', score: 85 },
                      { name: 'Fri', score: 78 },
                      { name: 'Sat', score: 92 },
                      { name: 'Sun', score: 88 },
                    ]}>
                      <defs>
                        <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#F27D26" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#F27D26" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                      <XAxis dataKey="name" stroke="rgba(255,255,255,0.2)" fontSize={10} tickLine={false} axisLine={false} />
                      <YAxis stroke="rgba(255,255,255,0.2)" fontSize={10} tickLine={false} axisLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                        itemStyle={{ color: '#F27D26', fontSize: '12px' }}
                      />
                      <Area type="monotone" dataKey="score" stroke="#F27D26" fillOpacity={1} fill="url(#colorScore)" strokeWidth={3} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-8">
                <h3 className="text-xs font-bold uppercase tracking-widest opacity-30 mb-8">Category Distribution</h3>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[
                      { name: 'Coding', value: 45 },
                      { name: 'Marketing', value: 30 },
                      { name: 'Creative', value: 25 },
                      { name: 'Technical', value: 40 },
                      { name: 'General', value: 20 },
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                      <XAxis dataKey="name" stroke="rgba(255,255,255,0.2)" fontSize={10} tickLine={false} axisLine={false} />
                      <YAxis stroke="rgba(255,255,255,0.2)" fontSize={10} tickLine={false} axisLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                        cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                      />
                      <Bar dataKey="value" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Integrations Tab */}
        {activeTab === 'integrations' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto space-y-12"
          >
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-accent/10 rounded-[2.5rem] flex items-center justify-center mx-auto border border-accent/20 rotate-12 hover:rotate-0 transition-transform duration-500">
                <Globe className="w-10 h-10 text-accent" />
              </div>
              <h2 className="text-3xl font-bold italic font-serif">Connect Your Workflow</h2>
              <p className="text-sm opacity-40 max-w-md mx-auto leading-relaxed">
                Securely store your API keys to enable direct model switching and automated prompt deployments.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { id: 'openai', name: 'OpenAI', icon: Sparkles, placeholder: 'sk-...', color: 'text-emerald-400' },
                { id: 'anthropic', name: 'Anthropic', icon: Cpu, placeholder: 'sk-ant-...', color: 'text-orange-400' },
                { id: 'google', name: 'Google Gemini', icon: Wand2, placeholder: 'AIza...', color: 'text-blue-400' },
                { id: 'github', name: 'GitHub', icon: Code, placeholder: 'ghp_...', color: 'text-white' },
                { id: 'notion', name: 'Notion', icon: FileText, placeholder: 'secret_...', color: 'text-white' },
                { id: 'slack', name: 'Slack', icon: MessageSquare, placeholder: 'xoxb-...', color: 'text-purple-400' }
              ].map((service) => (
                <div key={service.id} className="p-6 bg-white/[0.02] border border-white/5 rounded-3xl space-y-4 group hover:bg-white/[0.04] transition-all hover:border-white/10">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform border border-white/5">
                        <service.icon className={cn("w-6 h-6 opacity-40 group-hover:opacity-100 transition-all", service.color)} />
                      </div>
                      <div>
                        <span className="text-sm font-bold block">{service.name}</span>
                        <span className="text-[10px] opacity-20 uppercase tracking-widest">API Integration</span>
                      </div>
                    </div>
                    <div className={cn(
                      "w-2.5 h-2.5 rounded-full transition-all duration-500",
                      integrationKeys[service.id] ? "bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]" : "bg-white/10"
                    )} />
                  </div>
                  <div className="relative">
                    <input 
                      type="password"
                      value={integrationKeys[service.id] || ''}
                      onChange={(e) => setIntegrationKeys(prev => ({ ...prev, [service.id]: e.target.value }))}
                      placeholder={service.placeholder}
                      className="w-full bg-black/40 border border-white/5 rounded-2xl px-5 py-4 text-xs focus:outline-none focus:border-accent/30 transition-all font-mono pr-12 placeholder:opacity-10"
                    />
                    <button className="absolute right-4 top-1/2 -translate-y-1/2 p-2 opacity-20 hover:opacity-100 transition-opacity hover:text-accent">
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <button className="text-[10px] font-bold uppercase tracking-widest text-white/20 hover:text-white transition-colors">Documentation</button>
                    <button className="text-[10px] font-bold uppercase tracking-widest text-accent hover:underline">Test Connection</button>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-10 bg-gradient-to-br from-accent/10 to-purple-500/10 border border-white/10 rounded-[2.5rem] flex flex-col items-stretch gap-8 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-accent/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-accent/10 transition-colors" />
              <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center border border-accent/30">
                      <Terminal className="w-5 h-5 text-accent" />
                    </div>
                    <h4 className="text-xl font-bold italic font-serif">Developer API Access</h4>
                  </div>
                  <p className="text-sm opacity-40 max-w-md leading-relaxed">
                    Generate personal access tokens to use PromptCraft programmatically in your own applications and workflows.
                  </p>
                </div>
                <button 
                  onClick={generateToken}
                  disabled={isGeneratingToken}
                  className="px-8 py-4 bg-accent text-black rounded-2xl text-xs font-bold uppercase tracking-widest hover:scale-105 transition-all shadow-xl shadow-accent/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isGeneratingToken ? 'Generating...' : 'Generate New Token'}
                </button>
              </div>

              <div className="space-y-4 relative z-10">
                <h5 className="text-[10px] font-bold uppercase tracking-widest opacity-30">Active Tokens</h5>
                {developerTokens.length === 0 ? (
                  <div className="p-8 border border-dashed border-white/10 rounded-2xl text-center opacity-20 text-xs italic">
                    No active tokens. Generate one to get started.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3">
                    {developerTokens.map((token) => (
                      <div key={token} className="flex items-center justify-between p-4 bg-black/40 rounded-2xl border border-white/5 group/token">
                        <div className="flex items-center gap-4">
                          <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                          <code className="text-xs font-mono text-white/60">{token}</code>
                        </div>
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => {
                              navigator.clipboard.writeText(token);
                              setCopied(true);
                              setTimeout(() => setCopied(false), 2000);
                            }}
                            className="p-2 rounded-lg hover:bg-white/5 text-white/20 hover:text-white transition-all"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => deleteToken(token)}
                            className="p-2 rounded-lg hover:bg-red-500/10 text-white/20 hover:text-red-400 transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-6 bg-black/40 rounded-2xl border border-white/5 space-y-4 relative z-10">
                <div className="flex items-center justify-between">
                  <h5 className="text-[10px] font-bold uppercase tracking-widest opacity-30">API Documentation</h5>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] px-2 py-1 bg-accent/10 text-accent rounded-md border border-accent/20 font-bold">v1.0.0</span>
                    <span className="text-[10px] px-2 py-1 bg-white/5 text-white/40 rounded-md border border-white/10 font-bold">CORS Enabled</span>
                  </div>
                </div>
                <div className="space-y-6">
                  <div>
                    <span className="text-[10px] opacity-40 uppercase tracking-widest block mb-2">Endpoint</span>
                    <code className="text-[11px] font-mono text-accent bg-accent/5 px-3 py-2 rounded-lg block border border-accent/10">
                      POST {window.location.origin}/api/v1/enhance
                    </code>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] opacity-40 uppercase tracking-widest block">cURL (Bash/Linux/Mac)</span>
                      <button 
                        onClick={() => {
                          const curl = `curl -X POST ${window.location.origin}/api/v1/enhance \\\n  -H "Authorization: Bearer YOUR_TOKEN" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "prompt": "Write a landing page for a SaaS",\n    "tone": "professional",\n    "settings": { "detail": 80, "creativity": 60 }\n  }'`;
                          navigator.clipboard.writeText(curl);
                          setCopied(true);
                          setTimeout(() => setCopied(false), 2000);
                        }}
                        className="text-[10px] font-bold text-accent hover:underline flex items-center gap-1"
                      >
                        <Copy className="w-3 h-3" /> Copy cURL
                      </button>
                    </div>
                    <pre className="text-[10px] font-mono text-white/40 bg-black/60 p-4 rounded-xl overflow-x-auto border border-white/5">
{`curl -X POST ${window.location.origin}/api/v1/enhance \\
  -H "Authorization: Bearer YOUR_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "prompt": "Write a landing page for a SaaS",
    "tone": "professional",
    "settings": { "detail": 80, "creativity": 60 }
  }'`}
                    </pre>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] opacity-40 uppercase tracking-widest block">PowerShell (Windows)</span>
                        <span className="text-[9px] px-1.5 py-0.5 bg-blue-500/10 text-blue-400 rounded border border-blue-500/20">Recommended for you</span>
                      </div>
                      <button 
                        onClick={() => {
                          const ps = `$headers = @{\n  "Authorization" = "Bearer YOUR_TOKEN"\n  "Content-Type" = "application/json"\n}\n$body = @{\n  prompt = "Write a landing page for a SaaS"\n  tone = "professional"\n  settings = @{ detail = 80; creativity = 60 }\n} | ConvertTo-Json\nInvoke-RestMethod -Uri "${window.location.origin}/api/v1/enhance" -Method Post -Headers $headers -Body $body`;
                          navigator.clipboard.writeText(ps);
                          setCopied(true);
                          setTimeout(() => setCopied(false), 2000);
                        }}
                        className="text-[10px] font-bold text-accent hover:underline flex items-center gap-1"
                      >
                        <Copy className="w-3 h-3" /> Copy PowerShell
                      </button>
                    </div>
                    <pre className="text-[10px] font-mono text-white/40 bg-black/60 p-4 rounded-xl overflow-x-auto border border-white/5">
{`$headers = @{
  "Authorization" = "Bearer YOUR_TOKEN"
  "Content-Type" = "application/json"
}
$body = @{
  prompt = "Write a landing page for a SaaS"
  tone = "professional"
  settings = @{ detail = 80; creativity = 60 }
} | ConvertTo-Json

Invoke-RestMethod -Uri "${window.location.origin}/api/v1/enhance" -Method Post -Headers $headers -Body $body`}
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </main>

      <AnimatePresence>
        {isCommandPaletteOpen && (
          <div className="fixed inset-0 z-[300] flex items-start justify-center pt-[15vh] px-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCommandPaletteOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: -20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: -20 }}
              className="relative w-full max-w-2xl bg-[#111] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="p-4 border-b border-white/5 flex items-center gap-4 bg-white/[0.02]">
                <Search className="w-5 h-5 opacity-30" />
                <input 
                  autoFocus
                  type="text"
                  value={commandSearch}
                  onChange={(e) => setCommandSearch(e.target.value)}
                  placeholder="Search commands, tools, or navigation..."
                  className="flex-1 bg-transparent border-none focus:outline-none text-sm placeholder:opacity-20"
                />
                <div className="flex items-center gap-1 px-2 py-1 bg-white/5 rounded text-[10px] font-mono opacity-30">
                  <span className="uppercase">ESC to close</span>
                </div>
              </div>

              <div className="max-h-[60vh] overflow-y-auto custom-scrollbar p-2">
                {filteredCommands.length === 0 ? (
                  <div className="p-8 text-center opacity-20 text-xs italic">No commands found matching "{commandSearch}"</div>
                ) : (
                  <div className="grid grid-cols-1 gap-1">
                    {filteredCommands.map((cmd) => (
                      <button
                        key={cmd.id}
                        onClick={() => { cmd.action(); setIsCommandPaletteOpen(false); setCommandSearch(''); }}
                        className="w-full flex items-center justify-between p-3 hover:bg-[#F27D26]/10 rounded-xl transition-all group text-left"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center group-hover:bg-[#F27D26]/20 transition-colors">
                            <cmd.icon className="w-5 h-5 opacity-40 group-hover:opacity-100 group-hover:text-[#F27D26] transition-all" />
                          </div>
                          <div>
                            <div className="text-sm font-bold group-hover:text-[#F27D26] transition-colors">{cmd.label}</div>
                            <div className="text-[10px] opacity-30 uppercase tracking-widest">Command ID: {cmd.id}</div>
                          </div>
                        </div>
                        {cmd.shortcut && (
                          <kbd className="px-2 py-1 bg-white/5 rounded text-[10px] font-mono opacity-30 group-hover:opacity-100 transition-opacity">{cmd.shortcut}</kbd>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-3 bg-white/[0.02] border-t border-white/5 flex items-center justify-between text-[9px] font-mono opacity-20 uppercase tracking-[0.2em]">
                <span>PromptCraft Command Interface v2.4</span>
                <div className="flex items-center gap-4">
                  <span>↑↓ to navigate</span>
                  <span>↵ to execute</span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOutputOpen && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 md:p-10">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOutputOpen(false)}
              className="fixed inset-0 bg-black/90 backdrop-blur-xl"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 30 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-full max-w-6xl h-full max-h-[90vh] bg-[#0F0F0F] border border-white/10 rounded-3xl shadow-[0_0_100px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col"
            >
              {/* Popup Header */}
              <div className="flex items-center justify-between px-8 py-6 border-b border-white/5 bg-black/40 backdrop-blur-md">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#F27D26]/10 rounded-xl flex items-center justify-center border border-[#F27D26]/20">
                      <Sparkles className="w-5 h-5 text-[#F27D26]" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold tracking-tight uppercase italic font-serif">Engineered Result</h2>
                      <p className="text-[10px] font-mono opacity-30 uppercase tracking-widest">Optimized for {model.split('-')[0]}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 border-l border-white/5 pl-6">
                    <button
                      onClick={() => setIsBatchMode(!isBatchMode)}
                      className={cn(
                        "px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all border",
                        isBatchMode ? "bg-[#F27D26] text-black border-[#F27D26]" : "bg-white/5 text-white/40 border-white/5 hover:border-white/20"
                      )}
                    >
                      Batch
                    </button>
                    <button
                      onClick={() => setIsABTesting(!isABTesting)}
                      className={cn(
                        "px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all border",
                        isABTesting ? "bg-blue-500 text-white border-blue-500" : "bg-white/5 text-white/40 border-white/5 hover:border-white/20"
                      )}
                    >
                      Compare
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {output && (
                    <div className="flex items-center gap-2 pr-4 border-r border-white/5">
                      <button
                        onClick={() => saveVersion()}
                        className="p-2 hover:bg-white/5 rounded-full transition-colors opacity-50 hover:opacity-100 text-white/70"
                        title="Save Version"
                      >
                        <Save className="w-4 h-4" />
                      </button>
                      <div className="relative group/export">
                        <button className="p-2 hover:bg-white/5 rounded-full transition-colors opacity-50 hover:opacity-100 text-white/70">
                          <Download className="w-4 h-4" />
                        </button>
                        <div className="absolute right-0 top-full mt-2 bg-[#111] border border-white/10 rounded-xl p-2 hidden group-hover/export:block z-50 shadow-2xl min-w-[120px]">
                          <button onClick={() => downloadPrompt('md')} className="w-full text-left px-4 py-2 text-xs hover:bg-white/5 rounded-lg transition-colors">Markdown</button>
                          <button onClick={() => downloadPrompt('json')} className="w-full text-left px-4 py-2 text-xs hover:bg-white/5 rounded-lg transition-colors">JSON</button>
                          <button onClick={() => downloadPrompt('txt')} className="w-full text-left px-4 py-2 text-xs hover:bg-white/5 rounded-lg transition-colors">Text</button>
                        </div>
                      </div>
                      <button
                        onClick={copyToClipboard}
                        className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all border border-white/5"
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                        {copied ? 'Copied' : 'Copy Result'}
                      </button>
                    </div>
                  )}
                  <button 
                    onClick={() => setIsOutputOpen(false)}
                    className="p-2 hover:bg-white/5 rounded-full transition-colors text-white/40 hover:text-white"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>

              {/* Popup Content */}
              <div className="flex-1 overflow-y-auto custom-scrollbar p-10 relative" ref={outputRef}>
                <AnimatePresence mode="wait">
                  {isLoading && !isRefining ? (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-black/60 backdrop-blur-md z-10"
                    >
                      <div className="relative">
                        <div className="w-16 h-16 border-2 border-[#F27D26]/10 border-t-[#F27D26] rounded-full animate-spin" />
                        <Sparkles className="w-6 h-6 text-[#F27D26] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                      </div>
                      <div className="text-center space-y-2">
                        <p className="text-xs font-mono text-[#F27D26] tracking-[0.3em] uppercase animate-pulse">Synthesizing Response</p>
                        <p className="text-[10px] font-mono opacity-30 uppercase tracking-widest">Optimizing neural parameters...</p>
                      </div>
                    </motion.div>
                  ) : batchResults.length > 0 ? (
                    <div className="grid grid-cols-1 gap-12 max-w-4xl mx-auto">
                      {batchResults.map((res, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="group relative p-8 bg-white/[0.02] border border-white/5 rounded-2xl hover:bg-white/[0.04] transition-all"
                        >
                          <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-4">
                            <div className="flex items-center gap-3">
                              <span className="w-6 h-6 bg-[#F27D26]/20 text-[#F27D26] rounded-full flex items-center justify-center text-[10px] font-bold">{idx + 1}</span>
                              <span className="text-xs font-bold uppercase tracking-widest opacity-50">Variation {idx + 1}</span>
                            </div>
                            <button 
                              onClick={() => { setOutput(res); setBatchResults([]); }}
                              className="px-4 py-2 bg-[#F27D26]/10 text-[#F27D26] rounded-full text-[10px] font-bold uppercase tracking-widest hover:bg-[#F27D26] hover:text-black transition-all opacity-0 group-hover:opacity-100"
                            >
                              Select This
                            </button>
                          </div>
                          <div className="prose prose-invert prose-sm max-w-none">
                            <ReactMarkdown components={markdownComponents}>{res}</ReactMarkdown>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ) : abResult ? (
                    <div className="flex flex-col h-full">
                      <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-4">
                        <div className="flex items-center gap-6">
                          <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-500/10 rounded-full border border-blue-500/20">
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-blue-400">Compare Mode Active</span>
                          </div>
                          <button 
                            onClick={() => setShowDiff(!showDiff)}
                            className={cn(
                              "flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all border",
                              showDiff ? "bg-[#F27D26]/10 text-[#F27D26] border-[#F27D26]/20" : "bg-white/5 text-white/40 border-white/5 hover:border-white/20"
                            )}
                          >
                            {showDiff ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                            {showDiff ? "Diff Highlights On" : "Show Differences"}
                          </button>
                        </div>
                        <div className="flex gap-3">
                          <button 
                            onClick={() => { setOutput(output); setAbResult(null); }}
                            className="px-4 py-2 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-full text-[10px] font-bold uppercase tracking-widest hover:bg-blue-500 hover:text-white transition-all shadow-[0_0_20px_rgba(59,130,246,0.1)]"
                          >
                            Select Model A
                          </button>
                          <button 
                            onClick={() => { setOutput(abResult); setAbResult(null); }}
                            className="px-4 py-2 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-full text-[10px] font-bold uppercase tracking-widest hover:bg-purple-500 hover:text-white transition-all shadow-[0_0_20px_rgba(139,92,246,0.1)]"
                          >
                            Select Model B
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-10 flex-1 overflow-hidden">
                        <div className="flex flex-col gap-6 overflow-hidden">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-blue-400/60">Model A: {model}</span>
                            <div className="h-px flex-1 mx-4 bg-blue-500/10" />
                          </div>
                          <div className="flex-1 overflow-y-auto custom-scrollbar pr-4">
                            {showDiff ? (
                              <DiffView oldText={abResult} newText={output} />
                            ) : (
                              <div className="prose prose-invert prose-sm max-w-none">
                                <ReactMarkdown components={markdownComponents}>{output}</ReactMarkdown>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-col gap-6 border-l border-white/5 pl-10 overflow-hidden">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-purple-400/60">Model B: {modelB}</span>
                            <div className="h-px flex-1 mx-4 bg-purple-500/10" />
                          </div>
                          <div className="flex-1 overflow-y-auto custom-scrollbar pr-4">
                            {showDiff ? (
                              <DiffView oldText={output} newText={abResult} />
                            ) : (
                              <div className="prose prose-invert prose-sm max-w-none">
                                <ReactMarkdown components={markdownComponents}>{abResult}</ReactMarkdown>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : output ? (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="max-w-4xl mx-auto"
                    >
                      <div className="prose prose-invert prose-sm max-w-none">
                        <ReactMarkdown components={markdownComponents}>
                          {output}
                        </ReactMarkdown>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center opacity-5 pointer-events-none">
                      <Terminal className="w-32 h-32 mb-4" />
                      <p className="text-xs font-mono tracking-[0.5em] uppercase">Awaiting Signal</p>
                    </div>
                  )}
                </AnimatePresence>
              </div>

              {/* Popup Footer: Stats & Refinement */}
              <div className="border-t border-white/5 bg-black/40 backdrop-blur-md">
                {output && (
                  <div className="px-10 py-4 flex items-center justify-between border-b border-white/5">
                    <div className="flex items-center gap-8 text-[10px] font-mono opacity-40">
                      <div className="flex items-center gap-3">
                        <span className="uppercase tracking-widest">Sentiment</span>
                        <span className={cn(
                          "px-2 py-0.5 rounded-full uppercase tracking-tighter font-bold",
                          sentiment === 'positive' ? "bg-emerald-500/20 text-emerald-400" :
                          sentiment === 'negative' ? "bg-red-500/20 text-red-400" :
                          "bg-white/10 text-white/50"
                        )}>
                          {sentiment}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="uppercase tracking-widest">Readability</span>
                        <span className="text-white/70 font-bold">{readability}%</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="uppercase tracking-widest">Word Count</span>
                        <span className="text-white/70 font-bold">{wordCount}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-mono opacity-20 uppercase tracking-widest">Press ESC to close</span>
                    </div>
                  </div>
                )}

                {output && (
                  <div className="p-6 bg-black/20">
                    <div className="max-w-4xl mx-auto relative group">
                      <input 
                        type="text"
                        value={refinementText}
                        onChange={(e) => setRefinementText(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleEnhance(true)}
                        placeholder="Ask AI to refine or change something..."
                        className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-6 py-4 text-sm focus:outline-none focus:border-[#F27D26]/50 transition-all pr-16 shadow-inner"
                      />
                      <button 
                        onClick={() => handleEnhance(true)}
                        disabled={isLoading || !refinementText.trim()}
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-[#F27D26] text-black rounded-xl transition-all disabled:opacity-20 hover:scale-105 active:scale-95 shadow-lg"
                      >
                        {isRefining ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {error && (
                <div className="absolute bottom-32 left-10 right-10 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs font-mono z-20 flex items-center gap-3">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>SYSTEM_ERROR: {error}</span>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isKeyboardShortcutsOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsKeyboardShortcutsOpen(false)}
              className="fixed inset-0 bg-black/90 backdrop-blur-md z-[200]"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-[#111] border border-white/10 z-[201] p-8 rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#F27D26]/10 rounded-xl flex items-center justify-center border border-[#F27D26]/20">
                    <Keyboard className="w-5 h-5 text-[#F27D26]" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold tracking-tight uppercase italic font-serif">Keyboard Shortcuts</h2>
                    <p className="text-[10px] font-mono opacity-30 uppercase tracking-widest">Master the prompt workflow</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsKeyboardShortcutsOpen(false)}
                  className="p-2 hover:bg-white/5 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                {[
                  { key: "P", desc: "Toggle Settings Panel" },
                  { key: "Ctrl + Enter", desc: "Enhance Prompt" },
                  { key: "Ctrl + S", desc: "Save Version" },
                  { key: "Ctrl + H", desc: "Toggle History (Desktop)" },
                  { key: "Esc", desc: "Close Modals" },
                  { key: "/", desc: "Focus Input" }
                ].map((shortcut, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/5">
                    <span className="text-xs opacity-60">{shortcut.desc}</span>
                    <kbd className="px-2 py-1 bg-white/10 rounded text-[10px] font-mono text-[#F27D26]">{shortcut.key}</kbd>
                  </div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(242, 125, 38, 0.2);
        }
        
        .prose h1, .prose h2, .prose h3 {
          margin-top: 2em;
          margin-bottom: 1em;
        }
        .prose p {
          color: rgba(255, 255, 255, 0.6);
          line-height: 1.8;
          margin-bottom: 1.5em;
        }
      `}</style>
    </div>
  );
}
