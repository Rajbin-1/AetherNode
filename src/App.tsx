import React, { useState, useEffect, useRef } from 'react';
import {
  Server,
  Network,
  Key,
  Download,
  Square,
  Cpu,
  HardDrive,
  Copy,
  Check,
  Terminal,
  Activity,
  ShieldCheck,
  ArrowRight,
  Wifi,
  Laptop,
  Layers,
  FileCode2,
  BookOpen,
  Sparkles,
  RefreshCw,
  Send,
  Search,
  CheckCircle2,
  Code2,
  Brain,
  Eye,
  Feather,
  Wrench,
  Globe,
  Zap,
  Building2,
  History,
  Star,
  MonitorSmartphone,
  SlidersHorizontal,
  ChevronRight,
  Plug,
  Radio,
  RotateCcw,
  X,
  ChevronDown,
  Gauge,
  Lock,
  FolderDown,
  Play,
  Trash2,
} from 'lucide-react';
import { CATEGORIES, HARDWARE_TIERS, INITIAL_INTERFACES, REGISTERED_MODELS } from './data';
import { ModelCategory, ModelSpec, NetworkInterfaceInfo, TunnelStatus } from './types';

// ─────────────────────────────────────────────────────────────────────────────
// Tiny motion-free animation wrapper (staggered fade-slide-up on mount)
// ─────────────────────────────────────────────────────────────────────────────
function AnimCard({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  key?: React.Key;
}) {
  return (
    <div
      className={`anim-fade-slide-up ${className}`}
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}
    >
      {children}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// StatusDot
// ─────────────────────────────────────────────────────────────────────────────
function StatusDot({ active, pulse = false }: { active: boolean; pulse?: boolean }) {
  return (
    <span
      className={`inline-block w-2 h-2 rounded-full flex-shrink-0 ${
        active ? 'bg-emerald-400' : 'bg-rose-500'
      } ${active && pulse ? 'animate-pulse' : ''}`}
    />
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CopyButton
// ─────────────────────────────────────────────────────────────────────────────
function CopyButton({
  text,
  fieldKey,
  copiedField,
  onCopy,
  label,
}: {
  text: string;
  fieldKey: string;
  copiedField: string | null;
  onCopy: (t: string, k: string) => void;
  label?: string;
}) {
  const copied = copiedField === fieldKey;
  return (
    <button
      onClick={() => onCopy(text, fieldKey)}
      className={`px-3 py-2.5 rounded-lg text-xs font-medium flex items-center space-x-1.5 transition-all duration-200 border ${
        copied
          ? 'bg-[#991B1B]/60 border-[#DC2626]/60 text-[#FECACA]'
          : 'bg-[#16181C] hover:bg-[#1D2025] border-[#2A2E35] text-slate-300 hover:text-white'
      }`}
    >
      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
      {label && <span>{copied ? 'Copied!' : label}</span>}
    </button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SectionCard
// ─────────────────────────────────────────────────────────────────────────────
function SectionCard({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border shadow-xl shadow-black/30 ${className}`}
      style={{ backgroundColor: 'var(--color-bg-card)', borderColor: 'var(--color-border)' }}
    >
      {children}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CardHeader
// ─────────────────────────────────────────────────────────────────────────────
function CardHeader({
  icon: Icon,
  iconColor,
  title,
  badge,
}: {
  icon: React.ElementType;
  iconColor: string;
  title: string;
  badge?: React.ReactNode;
}) {
  return (
    <div
      className="flex items-center justify-between px-5 pt-5 pb-4 border-b"
      style={{ borderColor: 'var(--color-border)' }}
    >
      <div className="flex items-center space-x-2.5">
        <div
          className={`p-1.5 rounded-lg border ${iconColor}`}
          style={{ backgroundColor: 'var(--color-bg-raised)', borderColor: 'var(--color-border)' }}
        >
          <Icon className="w-4 h-4" />
        </div>
        <h2 className="text-sm font-semibold tracking-wide text-white">{title}</h2>
      </div>
      {badge}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Category colour lookup
// ─────────────────────────────────────────────────────────────────────────────
const CATEGORY_COLORS: Record<string, string> = {
  featured:    'text-amber-400 bg-amber-950/60 border-amber-800/50',
  coding:      'text-blue-400 bg-blue-950/60 border-blue-800/50',
  general:     'text-indigo-400 bg-indigo-950/60 border-indigo-800/50',
  reasoning:   'text-purple-400 bg-purple-950/60 border-purple-800/50',
  vision:      'text-teal-400 bg-teal-950/60 border-teal-800/50',
  creative:    'text-pink-400 bg-pink-950/60 border-pink-800/50',
  agents:      'text-orange-400 bg-orange-950/60 border-orange-800/50',
  multilingual:'text-emerald-400 bg-emerald-950/60 border-emerald-800/50',
  ultra_light: 'text-yellow-400 bg-yellow-950/60 border-yellow-800/50',
  enterprise:  'text-cyan-400 bg-cyan-950/60 border-cyan-800/50',
  legacy:      'text-slate-400 bg-slate-800/60 border-slate-700/50',
  all:         'text-slate-300 bg-slate-800/60 border-slate-700/50',
};

const CATEGORY_ACCENT: Record<string, string> = {
  featured:    'border-amber-600/50 shadow-amber-900/20',
  coding:      'border-blue-600/50 shadow-blue-900/20',
  general:     'border-indigo-600/50 shadow-indigo-900/20',
  reasoning:   'border-purple-600/50 shadow-purple-900/20',
  vision:      'border-teal-600/50 shadow-teal-900/20',
  creative:    'border-pink-600/50 shadow-pink-900/20',
  agents:      'border-orange-600/50 shadow-orange-900/20',
  multilingual:'border-emerald-600/50 shadow-emerald-900/20',
  ultra_light: 'border-yellow-600/50 shadow-yellow-900/20',
  enterprise:  'border-cyan-600/50 shadow-cyan-900/20',
  legacy:      'border-slate-500/50 shadow-slate-900/20',
};

// ─────────────────────────────────────────────────────────────────────────────
// Main App
// ─────────────────────────────────────────────────────────────────────────────
export default function App() {
  const [activeTab, setActiveTab] = useState<'control' | 'api' | 'benchmark' | 'registry' | 'playground' | 'guide'>('control');
  const [downloadedModels, setDownloadedModels] = useState<any[]>([]);
  const [benchmarkResult, setBenchmarkResult] = useState<any>(null);
  const [isBenchmarking, setIsBenchmarking] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Gateway & Engine State
  const [isGatewayRunning, setIsGatewayRunning] = useState(true);
  const [isEngineRunning, setIsEngineRunning] = useState(false);
  const [activeModelId, setActiveModelId] = useState<string>(() => {
    if (typeof window === 'undefined') return 'qwen3-4b';
    return window.localStorage.getItem('aethernode-active-model-id') || 'qwen3-4b';
  });
  const [availableInterfaces, setAvailableInterfaces] = useState<NetworkInterfaceInfo[]>(INITIAL_INTERFACES);
  const [selectedInterface, setSelectedInterface] = useState<NetworkInterfaceInfo>(INITIAL_INTERFACES[0]);
  const [bearerKey, setBearerKey] = useState('sk-local-e7a8f9c1b2d4e6f8a0c2e4b6d8f0a2c4');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Cloudflare Public Quick-Tunnel state
  const [tunnelStatus, setTunnelStatus] = useState<TunnelStatus>({
    status: 'stopped',
    active: false,
    public_url: null,
    public_api_url: null,
    error: null,
  });
  const [isTunnelToggling, setIsTunnelToggling] = useState(false);

  // Model Registry filters & views
  const [selectedCategory, setSelectedCategory] = useState<ModelCategory>('featured');
  const [selectedHardwareTier, setSelectedHardwareTier] = useState<string>('all');
  const [registrySearch, setRegistrySearch] = useState<string>('');
  const [registryViewMode, setRegistryViewMode] = useState<'cards' | 'matrix' | 'json'>('cards');

  // Download & Execution state
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [progressStatus, setProgressStatus] = useState('Ready for initialization');
  const [logs, setLogs] = useState<Array<{ time: string; text: string; type: 'info' | 'warn' | 'success' | 'cmd' }>>([
    { time: '04:00:01', text: '[AetherNode] Connecting to local FastAPI Gateway (http://127.0.0.1:8000)...', type: 'info' },
  ]);

  // Playground state (kept for legacy compatibility)
  const [promptInput, setPromptInput] = useState('');
  const [streamOutput, setStreamOutput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [concurrencyActive, setConcurrencyActive] = useState(0);

  // ── Chat session state ────────────────────────────────────────────────────
  type ChatMessage = {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    model?: string;
    timestamp: string;
    durationMs?: number;
    tokenCount?: number;
    aborted?: boolean;
  };
  type ChatSession = {
    id: string;
    title: string;
    messages: ChatMessage[];
    createdAt: string;
    modelId: string;
  };

  const [chatSessions, setChatSessions] = useState<ChatSession[]>(() => {
    if (typeof window === 'undefined') {
      return [{
        id: 'session-1',
        title: 'New Chat',
        messages: [],
        createdAt: new Date().toISOString(),
        modelId: 'qwen3-4b',
      }];
    }

    try {
      const saved = window.localStorage.getItem('aethernode-chat-sessions');
      if (saved) {
        const parsed = JSON.parse(saved) as ChatSession[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fall back to defaults if storage is invalid.
    }

    return [{
      id: 'session-1',
      title: 'New Chat',
      messages: [],
      createdAt: new Date().toISOString(),
      modelId: 'qwen3-4b',
    }];
  });
  const [activeChatId, setActiveChatId] = useState<string>(() => {
    if (typeof window === 'undefined') return 'session-1';
    return window.localStorage.getItem('aethernode-active-chat-id') || 'session-1';
  });
  const [chatInput, setChatInput] = useState('');
  const [streamingContent, setStreamingContent] = useState('');
  const [chatTemperature, setChatTemperature] = useState(0.7);
  const [chatSystemPrompt, setChatSystemPrompt] = useState('You are a helpful, concise AI assistant running fully offline on local hardware via AetherNode.');
  const [showSystemPrompt, setShowSystemPrompt] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLTextAreaElement>(null);

  // Code tab state
  const [selectedFile, setSelectedFile] = useState<'registry' | 'downloader' | 'engine' | 'network' | 'proxy' | 'ui'>('proxy');

  const logContainerRef = useRef<HTMLDivElement>(null);
  const streamContainerRef = useRef<HTMLDivElement>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem('aethernode-chat-sessions', JSON.stringify(chatSessions));
    window.localStorage.setItem('aethernode-active-chat-id', activeChatId);
    window.localStorage.setItem('aethernode-active-model-id', activeModelId);
  }, [chatSessions, activeChatId, activeModelId]);

  const activeModel = REGISTERED_MODELS.find((m) => m.id === activeModelId) || REGISTERED_MODELS[0];
  const gatewayUrl = `http://${selectedInterface.ip}:8000/v1`;

  const addLog = (text: string, type: 'info' | 'warn' | 'success' | 'cmd' = 'info') => {
    const time = new Date().toTimeString().split(' ')[0];
    setLogs((prev) => [...prev, { time, text, type }]);
  };

  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  useEffect(() => {
    if (streamContainerRef.current) {
      streamContainerRef.current.scrollTop = streamContainerRef.current.scrollHeight;
    }
  }, [streamOutput]);

  // Initial mount: load API key, network interfaces, and poll status
  useEffect(() => {
    // 1. Fetch live API key
    fetch('/api/key')
      .then((res) => res.json())
      .then((data) => {
        if (data.api_key) {
          setBearerKey(data.api_key);
          addLog(`[Auth] Loaded active Bearer token from backend.`, 'info');
        }
      })
      .catch((err) => {
        console.warn('Could not fetch API key:', err);
      });

    // 2. Fetch live network interfaces
    fetch('/api/interfaces')
      .then((res) => res.json())
      .then((data) => {
        if (data.interfaces && Array.isArray(data.interfaces) && data.interfaces.length > 0) {
          setAvailableInterfaces(data.interfaces);
          setSelectedInterface(data.interfaces[0]);
          addLog(`[Network] Discovered ${data.interfaces.length} active network interfaces on host.`, 'success');
          data.interfaces.forEach((iface: NetworkInterfaceInfo) => {
            addLog(`[Network] NIC '${iface.name}' (${iface.type}): ${iface.ip}`, 'info');
          });
        }
      })
      .catch((err) => {
        console.warn('Could not fetch interfaces:', err);
      });

    // 3. Status poller
    const pollStatus = () => {
      fetch('/api/status')
        .then((res) => res.json())
        .then((data) => {
          setIsGatewayRunning(!!data.gateway_online);
          setIsEngineRunning(!!data.engine_active);
          if (data.loaded_model) {
            setActiveModelId(data.loaded_model);
          }
          if (data.active_api_key && data.active_api_key !== bearerKey) {
            setBearerKey(data.active_api_key);
          }
          if (data.download && data.download.in_progress) {
            setIsDownloading(true);
            setDownloadProgress(Math.floor(data.download.progress || 0));
            setProgressStatus(data.download.status || 'Downloading model...');
          } else {
            setIsDownloading(false);
            setDownloadProgress(0);
            setProgressStatus('Download idle.');
          }
          if (data.tunnel) {
            setTunnelStatus(data.tunnel);
          }
        })
        .catch(() => {
          setIsGatewayRunning(false);
        });
    };

    // 4. Initial downloaded models fetch
    fetch('/api/models/downloaded')
      .then((res) => res.json())
      .then((data) => {
        if (data.downloaded_models) setDownloadedModels(data.downloaded_models);
      })
      .catch(() => {});

    pollStatus();
    const interval = setInterval(pollStatus, 2500);

    return () => {
      clearInterval(interval);
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  const copyToClipboard = (text: string, fieldKey: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldKey);
    setTimeout(() => setCopiedField(null), 2000);
    addLog(`Copied to clipboard: ${fieldKey}`, 'info');
  };

  const toggleTunnel = async () => {
    setIsTunnelToggling(true);
    try {
      if (tunnelStatus.active || tunnelStatus.status === 'starting') {
        addLog('[Tunnel] Stopping Cloudflare Remote Tunnel...', 'info');
        const res = await fetch('/api/tunnel/stop', { method: 'POST' });
        const data = await res.json();
        setTunnelStatus(data);
        addLog('[Tunnel] Cloudflare tunnel stopped.', 'warn');
      } else {
        addLog('[Tunnel] Initializing Cloudflare Quick-Tunnel (cloudflared)...', 'info');
        const res = await fetch('/api/tunnel/start', { method: 'POST' });
        const data = await res.json();
        setTunnelStatus(data);
        if (data.public_url) {
          addLog(`[Tunnel] Live Remote URL: ${data.public_url}`, 'success');
        } else if (data.status === 'downloading') {
          addLog('[Tunnel] Downloading cloudflared executable...', 'info');
        } else if (data.error) {
          addLog(`[Tunnel Error] ${data.error}`, 'warn');
        }
      }
    } catch (err: any) {
      addLog(`[Tunnel Error] ${err.message}`, 'warn');
    } finally {
      setIsTunnelToggling(false);
    }
  };

  const triggerHotspotSettings = async () => {
    try {
      addLog('[Network] Opening Windows Mobile Hotspot settings...', 'info');
      const res = await fetch('/api/hotspot/open', { method: 'POST' });
      if (res.ok) {
        addLog('[Network] Windows Mobile Hotspot settings opened. Turn it On and refresh interfaces.', 'success');
      }
    } catch (err: any) {
      addLog(`[Network] Error opening hotspot settings: ${err.message}`, 'warn');
    }
  };

  const regenerateKey = async () => {
    try {
      const res = await fetch('/api/key/regenerate', { method: 'POST' });
      const data = await res.json();
      if (data.api_key) {
        setBearerKey(data.api_key);
        addLog(`Rotated Bearer token to: ${data.api_key}`, 'warn');
      }
    } catch (err: any) {
      addLog(`Failed to rotate key: ${err.message}`, 'warn');
    }
  };

  const fetchDownloadedModels = async () => {
    try {
      const res = await fetch('/api/models/downloaded');
      if (res.ok) {
        const data = await res.json();
        setDownloadedModels(data.downloaded_models || []);
      }
    } catch (e) {
      console.warn('Could not fetch downloaded models:', e);
    }
  };

  const isModelDownloaded = (modelId: string) => {
    return downloadedModels.some((dm) => dm.model_id === modelId);
  };

  const handleStopDownload = async () => {
    try {
      addLog('[Download] Aborting active model download...', 'warn');
      setProgressStatus('Cancelling download...');
      await fetch('/api/download/cancel', { method: 'POST' });
      addLog('[Download] Cancel request sent to backend.', 'warn');
      fetchDownloadedModels();
    } catch (err: any) {
      addLog(`[Download Cancel Error] ${err.message}`, 'warn');
    }
  };

  const handleDeleteModel = async (modelId: string) => {
    try {
      const res = await fetch(`/api/models/${modelId}`, { method: 'DELETE' });
      if (res.ok) {
        addLog(`[Library] Deleted model '${modelId}' from disk.`, 'info');
        fetchDownloadedModels();
      }
    } catch (err: any) {
      addLog(`[Delete Error] ${err.message}`, 'warn');
    }
  };

  const handleBootEngine = async (targetModelId?: string) => {
    const modelToBoot = targetModelId ? REGISTERED_MODELS.find(m => m.id === targetModelId) || activeModel : activeModel;
    if (targetModelId) {
      setActiveModelId(targetModelId);
    }
    try {
      addLog(`[Engine] Booting inference server for ${modelToBoot.name}...`, 'cmd');
      const startRes = await fetch('/api/engine/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model_id: modelToBoot.id, gpu_layers: 99 }),
      });

      const startData = await startRes.json();
      setIsEngineRunning(true);
      setProgressStatus(`Engine running: ${modelToBoot.name} (${startData.engine || 'llama-server'})`);
      addLog(`[Engine] Online for model '${modelToBoot.name}'! (${startData.engine || 'llama-server'})`, 'success');
      addLog(`[FastAPI Gateway] Ready at http://${selectedInterface.ip}:8000/v1/chat/completions`, 'success');
    } catch (err: any) {
      addLog(`[Engine Boot Error] ${err.message}`, 'warn');
    }
  };

  const handleRunBenchmark = async () => {
    setIsBenchmarking(true);
    addLog('[Benchmark] Starting hardware compute, RAM, VRAM, and disk benchmark...', 'cmd');
    try {
      const res = await fetch('/api/benchmark');
      if (res.ok) {
        const data = await res.json();
        setBenchmarkResult(data);
        addLog(`[Benchmark Complete] Hardware Capability Score: ${data.score}/100 (${data.tier?.name} Tier)`, 'success');
      }
    } catch (err: any) {
      addLog(`[Benchmark Error] ${err.message}`, 'warn');
    } finally {
      setIsBenchmarking(false);
    }
  };

  const handleDownloadAndRun = async (specificModelId?: string) => {
    if (isDownloading) return;
    const model = specificModelId ? REGISTERED_MODELS.find(m => m.id === specificModelId) || activeModel : activeModel;
    if (specificModelId) {
      setActiveModelId(specificModelId);
    }
    setIsDownloading(true);
    setDownloadProgress(0);
    setProgressStatus(`Requesting download for: ${model.name} (${model.hf_filename})...`);
    addLog(`[Download] Initiating Hugging Face download for ${model.name}...`, 'cmd');

    try {
      // 1. Request backend to start download
      const res = await fetch('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model_id: model.id }),
      });

      if (!res.ok && res.status !== 409) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Download request failed');
      }

      // 2. Attach SSE for live progress stream
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }

      const evtSource = new EventSource('/api/download/progress');
      eventSourceRef.current = evtSource;

      evtSource.onmessage = async (e) => {
        try {
          const payload = JSON.parse(e.data);
          const statusText = String(payload.status || '');
          const isCancelled = payload.cancelled === true || /cancel/i.test(statusText);

          if (payload.progress !== undefined) {
            setDownloadProgress(Math.floor(payload.progress));
          }
          if (statusText) {
            setProgressStatus(statusText);
          }
          if (payload.error) {
            addLog(`[Download Error] ${payload.error}`, 'warn');
            evtSource.close();
            eventSourceRef.current = null;
            setIsDownloading(false);
            return;
          }

          if (isCancelled) {
            setIsDownloading(false);
            setDownloadProgress(0);
            setProgressStatus('Download cancelled by user.');
            addLog('[Download] Active download stopped cleanly.', 'warn');
            return;
          }

          if (payload.progress >= 100) {
            evtSource.close();
            eventSourceRef.current = null;
            setProgressStatus('Download verified. Spawning engine...');
            addLog(`[Download] Model verified in ./models/${model.hf_filename}`, 'success');

            // 3. Boot engine
            addLog(`[Engine] Booting inference server for ${model.name}...`, 'cmd');
            const startRes = await fetch('/api/engine/start', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ model_id: model.id, gpu_layers: 99 }),
            });

            const startData = await startRes.json();
            setIsDownloading(false);
            setIsEngineRunning(true);
            setProgressStatus(`Engine running: ${model.name} (${startData.engine || 'llama-server'})`);
            addLog(`[Engine] Online for model '${model.name}'! (${startData.engine || 'llama-server'})`, 'success');
            addLog(`[FastAPI Gateway] Ready at http://${selectedInterface.ip}:8000/v1/chat/completions`, 'success');
          }
        } catch (err) {
          console.error('SSE parse error:', err);
        }
      };

      evtSource.onerror = () => {
        console.warn('SSE connection closed or error');
      };
    } catch (err: any) {
      setIsDownloading(false);
      setProgressStatus(`Error: ${err.message}`);
      addLog(`[Download Error] ${err.message}`, 'warn');
    }
  };

  const handleStopEngine = async () => {
    try {
      addLog('[AetherNode] Requesting engine shutdown...', 'cmd');
      const res = await fetch('/api/engine/stop', { method: 'POST' });
      await res.json();
      setIsEngineRunning(false);
      setProgressStatus('Engine halted. Gateway returning 503 until next model run.');
      addLog('[AetherNode] Engine halted cleanly. Process terminated.', 'warn');
    } catch (err: any) {
      addLog(`[Engine Stop Error] ${err.message}`, 'warn');
    }
  };

  const handleRunPlaygroundInference = async () => {
    if (!isEngineRunning) {
      addLog('[Gateway 503] Inference requested but local engine is stopped.', 'warn');
      return;
    }
    setIsGenerating(true);
    setStreamOutput('');
    setConcurrencyActive(1);
    addLog(`[POST /v1/chat/completions] Model: ${activeModel.id} | Bearer Auth`, 'cmd');

    try {
      const response = await fetch('/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${bearerKey}`,
        },
        body: JSON.stringify({
          model: activeModel.id,
          messages: [{ role: 'user', content: promptInput }],
          stream: true,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        let detail = errorText;
        try {
          const parsed = JSON.parse(errorText);
          detail = parsed.detail || parsed.error?.message || errorText;
        } catch {}
        addLog(`[Gateway ${response.status}] ${detail}`, 'warn');
        setStreamOutput(`[Error ${response.status}]: ${detail}`);
        setIsGenerating(false);
        setConcurrencyActive(0);
        return;
      }

      if (!response.body) {
        throw new Error('ReadableStream not supported by response body');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let accumulated = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const textChunk = decoder.decode(value, { stream: true });
        const lines = textChunk.split('\n');

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith('data:')) continue;
          if (trimmed === 'data: [DONE]') {
            break;
          }

          try {
            const dataStr = trimmed.slice(5).trim();
            const data = JSON.parse(dataStr);
            const delta = data.choices?.[0]?.delta?.content;
            if (delta) {
              accumulated += delta;
              setStreamOutput(accumulated);
            }
          } catch (e) {
            // Chunk might be raw text or partial json
          }
        }
      }

      setIsGenerating(false);
      setConcurrencyActive(0);
      addLog(`[Stream Complete] Tokens received from ${activeModel.name} | Concurrency slot released`, 'success');
    } catch (err: any) {
      setIsGenerating(false);
      setConcurrencyActive(0);
      setStreamOutput((prev) => prev + `\n[Stream Error]: ${err.message}`);
      addLog(`[Inference Error] ${err.message}`, 'warn');
    }
  };

  // Filter models for registry tab
  const filteredModels = REGISTERED_MODELS.filter((model) => {
    const matchesCategory =
      selectedCategory === 'all'
        ? true
        : selectedCategory === 'featured'
        ? !!model.featured
        : model.categories.includes(selectedCategory);

    const matchesTier =
      selectedHardwareTier === 'all' ? true : model.hardware_tier === selectedHardwareTier;

    const query = registrySearch.trim().toLowerCase();
    const matchesSearch =
      !query ||
      model.name.toLowerCase().includes(query) ||
      model.provider.toLowerCase().includes(query) ||
      model.parameters.toLowerCase().includes(query) ||
      (model.role_description && model.role_description.toLowerCase().includes(query)) ||
      model.categories.some((c) => c.toLowerCase().includes(query));

    return matchesCategory && matchesTier && matchesSearch;
  });

  const getCategoryIcon = (catId: ModelCategory) => {
    switch (catId) {
      case 'featured':    return Star;
      case 'coding':      return Code2;
      case 'general':     return Cpu;
      case 'reasoning':   return Brain;
      case 'vision':      return Eye;
      case 'creative':    return Feather;
      case 'agents':      return Wrench;
      case 'multilingual':return Globe;
      case 'ultra_light': return Zap;
      case 'enterprise':  return Building2;
      case 'legacy':      return History;
      default:            return Layers;
    }
  };

  const NAV_TABS = [
    { id: 'control',    label: 'Control',   icon: Activity },
    { id: 'api',        label: 'API',       icon: Key },
    { id: 'benchmark',  label: 'Benchmark', icon: Gauge },
    { id: 'registry',   label: 'Catalogue', icon: Layers },
    { id: 'playground', label: 'Chat',     icon: Brain },
    { id: 'guide',      label: 'Guide',    icon: BookOpen },
  ] as const;

  const dashboardStats = [
    {
      label: 'Gateway',
      value: isGatewayRunning ? 'Online' : 'Offline',
      detail: `${selectedInterface.ip}:8000`,
      color: isGatewayRunning ? 'text-emerald-400' : 'text-rose-400',
      icon: Wifi,
    },
    {
      label: 'Engine',
      value: isEngineRunning ? 'Running' : 'Idle',
      detail: isEngineRunning ? `${activeModel.name}` : 'Boot a model',
      color: isEngineRunning ? 'text-emerald-400' : 'text-slate-300',
      icon: Server,
    },
    {
      label: 'Models',
      value: `${downloadedModels.length}`,
      detail: 'Saved locally',
      color: 'text-blue-400',
      icon: FolderDown,
    },
    {
      label: 'Chat',
      value: `${chatSessions.reduce((sum, session) => sum + session.messages.length, 0)}`,
      detail: 'Messages stored',
      color: 'text-violet-400',
      icon: Brain,
    },
  ];

  // ── Chat helpers ──────────────────────────────────────────────────────────
  const activeChat = chatSessions.find(s => s.id === activeChatId) || chatSessions[0];

  const createNewChat = () => {
    const id = `session-${Date.now()}`;
    const newSession: ChatSession = {
      id,
      title: 'New Chat',
      messages: [],
      createdAt: new Date().toISOString(),
      modelId: activeModelId,
    };
    setChatSessions(prev => [newSession, ...prev]);
    setActiveChatId(id);
    setChatInput('');
    setStreamingContent('');
  };

  const deleteChat = (id: string) => {
    setChatSessions(prev => {
      const remaining = prev.filter(s => s.id !== id);
      if (remaining.length === 0) {
        const newId = `session-${Date.now()}`;
        const fresh: ChatSession = { id: newId, title: 'New Chat', messages: [], createdAt: new Date().toISOString(), modelId: activeModelId };
        setActiveChatId(newId);
        return [fresh];
      }
      if (activeChatId === id) setActiveChatId(remaining[0].id);
      return remaining;
    });
  };

  const stopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsGenerating(false);
  };

  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeChat?.messages, streamingContent]);

  const handleSendChat = async () => {
    const text = chatInput.trim();
    if (!text || isGenerating) return;
    if (!isEngineRunning) {
      addLog('[Chat] Engine not running. Boot a model in Control Center first.', 'warn');
      return;
    }

    const sessionModelId = activeChat?.modelId || activeModelId;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-u`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString(),
    };

    // Update session with user message + auto-title first message
    setChatSessions(prev => prev.map(s => {
      if (s.id !== activeChatId) return s;
      const updatedMessages = [...s.messages, userMsg];
      const title = s.title === 'New Chat' ? text.slice(0, 38) + (text.length > 38 ? '...' : '') : s.title;
      return { ...s, messages: updatedMessages, title, modelId: sessionModelId };
    }));
    setChatInput('');
    setIsGenerating(true);
    setStreamingContent('');
    setConcurrencyActive(1);

    const controller = new AbortController();
    abortControllerRef.current = controller;
    const startTime = Date.now();

    // Build message history for context
    const history = (activeChat?.messages || []).map(m => ({ role: m.role, content: m.content }));
    const messages = [
      ...(chatSystemPrompt ? [{ role: 'system', content: chatSystemPrompt }] : []),
      ...history,
      { role: 'user', content: text },
    ];

    let accumulated = '';
    let aborted = false;

    try {
      const response = await fetch('/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${bearerKey}` },
        body: JSON.stringify({ model: sessionModelId, messages, stream: true, temperature: chatTemperature }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errorText = await response.text();
        let detail = errorText;
        try { detail = JSON.parse(errorText).detail || detail; } catch {}
        throw new Error(`[${response.status}] ${detail}`);
      }

      const reader = response.body!.getReader();
      const decoder = new TextDecoder('utf-8');

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const textChunk = decoder.decode(value, { stream: true });
        for (const line of textChunk.split('\n')) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith('data:')) continue;
          if (trimmed === 'data: [DONE]') break;
          try {
            const delta = JSON.parse(trimmed.slice(5).trim()).choices?.[0]?.delta?.content;
            if (delta) { accumulated += delta; setStreamingContent(accumulated); }
          } catch {}
        }
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        aborted = true;
        addLog('[Chat] Generation stopped by user.', 'warn');
      } else {
        accumulated = accumulated || `[Error]: ${err.message}`;
        addLog(`[Chat Error] ${err.message}`, 'warn');
      }
    }

    const durationMs = Date.now() - startTime;
    const tokenCount = accumulated.split(/\s+/).filter(Boolean).length;
    const assistantMsg: ChatMessage = {
      id: `msg-${Date.now()}-a`,
      role: 'assistant',
      content: accumulated,
      model: activeModelId,
      timestamp: new Date().toLocaleTimeString(),
      durationMs,
      tokenCount,
      aborted,
    };

    setChatSessions(prev => prev.map(s =>
      s.id === activeChatId ? { ...s, messages: [...s.messages, assistantMsg] } : s
    ));
    setStreamingContent('');
    setIsGenerating(false);
    setConcurrencyActive(0);
    abortControllerRef.current = null;
  };

  const LOG_TYPE_STYLE: Record<string, string> = {
    cmd:     'text-violet-400 font-semibold',
    success: 'text-emerald-400',
    warn:    'text-amber-400',
    info:    'text-slate-300',
  };

  const LOG_TYPE_PREFIX: Record<string, string> = {
    cmd:     '❯',
    success: '✓',
    warn:    '⚠',
    info:    '·',
  };

  // ──────────────────────────────────────────────────────────────────────────
  // Code-file definitions
  // ──────────────────────────────────────────────────────────────────────────
  const CODE_FILES = [
    { id: 'proxy',      label: 'proxy.py',      sub: 'FastAPI Gateway' },
    { id: 'network',    label: 'network.py',    sub: 'NIC Discovery' },
    { id: 'downloader', label: 'downloader.py', sub: 'HF Hub Stream' },
    { id: 'engine',     label: 'engine.py',     sub: 'llama-server Hook' },
    { id: 'ui',         label: 'ui/app.py',     sub: 'Desktop GUI' },
    { id: 'registry',   label: 'registry.json', sub: 'Schema' },
  ] as const;

  type CodeToken = { t: 'kw' | 'fn' | 'str' | 'cm' | 'op' | 'ty' | 'num' | 'pl'; v: string };
  type CodeLine  = CodeToken[];

  function renderCodeLine(tokens: CodeToken[], idx: number) {
    return (
      <div key={idx} className="flex">
        <span className="select-none w-10 text-right pr-4 text-[#334155] flex-shrink-0 text-[10px] leading-6">
          {idx + 1}
        </span>
        <span className="leading-6">
          {tokens.map((tok, ti) => {
            const cls =
              tok.t === 'kw' ? 'text-violet-400' :
              tok.t === 'fn' ? 'text-blue-400' :
              tok.t === 'str' ? 'text-emerald-300' :
              tok.t === 'cm' ? 'text-slate-500 italic' :
              tok.t === 'op' ? 'text-cyan-400' :
              tok.t === 'ty' ? 'text-amber-300' :
              tok.t === 'num' ? 'text-orange-300' :
              'text-slate-200';
            return <span key={ti} className={cls}>{tok.v}</span>;
          })}
        </span>
      </div>
    );
  }

  const CODE_CONTENT: Record<string, React.ReactNode> = {
    proxy: (
      <div className="font-mono text-xs leading-6">
        {[
          [{ t: 'cm', v: '# AetherNode FastAPI Gateway & Reverse Proxy' }],
          [{ t: 'kw', v: 'from ' }, { t: 'pl', v: 'fastapi ' }, { t: 'kw', v: 'import ' }, { t: 'ty', v: 'FastAPI, Depends, Header, HTTPException, Request' }],
          [{ t: 'kw', v: 'from ' }, { t: 'pl', v: 'fastapi.responses ' }, { t: 'kw', v: 'import ' }, { t: 'ty', v: 'StreamingResponse' }],
          [{ t: 'kw', v: 'import ' }, { t: 'pl', v: 'httpx, asyncio, secrets' }],
          [],
          [{ t: 'pl', v: 'app ' }, { t: 'op', v: '= ' }, { t: 'fn', v: 'FastAPI' }, { t: 'op', v: '(' }, { t: 'pl', v: 'title' }, { t: 'op', v: '=' }, { t: 'str', v: '"AetherNode Gateway"' }, { t: 'op', v: ')' }],
          [{ t: 'pl', v: 'INFERENCE_SEMAPHORE ' }, { t: 'op', v: '= ' }, { t: 'pl', v: 'asyncio' }, { t: 'op', v: '.' }, { t: 'fn', v: 'Semaphore' }, { t: 'op', v: '(' }, { t: 'num', v: '2' }, { t: 'op', v: ')' }],
          [],
          [{ t: 'kw', v: 'def ' }, { t: 'fn', v: 'verify_token' }, { t: 'op', v: '(authorization: ' }, { t: 'ty', v: 'str ' }, { t: 'op', v: '= ' }, { t: 'fn', v: 'Header' }, { t: 'op', v: '(None)):' }],
          [{ t: 'pl', v: '    ' }, { t: 'kw', v: 'if ' }, { t: 'kw', v: 'not ' }, { t: 'pl', v: 'authorization ' }, { t: 'kw', v: 'or not ' }, { t: 'pl', v: 'authorization' }, { t: 'op', v: '.' }, { t: 'fn', v: 'startswith' }, { t: 'op', v: '(' }, { t: 'str', v: '"Bearer sk-local-"' }, { t: 'op', v: '):' }],
          [{ t: 'pl', v: '        ' }, { t: 'kw', v: 'raise ' }, { t: 'fn', v: 'HTTPException' }, { t: 'op', v: '(status_code=' }, { t: 'num', v: '401' }, { t: 'op', v: ', detail=' }, { t: 'str', v: '"Unauthorized"' }, { t: 'op', v: ')' }],
          [{ t: 'pl', v: '    ' }, { t: 'kw', v: 'return ' }, { t: 'pl', v: 'authorization' }],
          [],
          [{ t: 'op', v: '@' }, { t: 'pl', v: 'app' }, { t: 'op', v: '.' }, { t: 'fn', v: 'post' }, { t: 'op', v: '(' }, { t: 'str', v: '"/v1/chat/completions"' }, { t: 'op', v: ')' }],
          [{ t: 'kw', v: 'async def ' }, { t: 'fn', v: 'chat_proxy' }, { t: 'op', v: '(request: ' }, { t: 'ty', v: 'Request' }, { t: 'op', v: ', _: ' }, { t: 'ty', v: 'str ' }, { t: 'op', v: '= ' }, { t: 'fn', v: 'Depends' }, { t: 'op', v: '(' }, { t: 'fn', v: 'verify_token' }, { t: 'op', v: ')):' }],
          [{ t: 'pl', v: '    body ' }, { t: 'op', v: '= ' }, { t: 'kw', v: 'await ' }, { t: 'pl', v: 'request' }, { t: 'op', v: '.' }, { t: 'fn', v: 'json' }, { t: 'op', v: '()' }],
          [{ t: 'pl', v: '    ' }, { t: 'kw', v: 'await ' }, { t: 'pl', v: 'INFERENCE_SEMAPHORE' }, { t: 'op', v: '.' }, { t: 'fn', v: 'acquire' }, { t: 'op', v: '()' }],
          [{ t: 'pl', v: '    ' }, { t: 'kw', v: 'try:' }],
          [{ t: 'pl', v: '        client ' }, { t: 'op', v: '= ' }, { t: 'pl', v: 'httpx' }, { t: 'op', v: '.' }, { t: 'fn', v: 'AsyncClient' }, { t: 'op', v: '(timeout=' }, { t: 'num', v: '180.0' }, { t: 'op', v: ')' }],
          [{ t: 'pl', v: '        req ' }, { t: 'op', v: '= ' }, { t: 'pl', v: 'client' }, { t: 'op', v: '.' }, { t: 'fn', v: 'build_request' }, { t: 'op', v: '(' }, { t: 'str', v: '"POST"' }, { t: 'op', v: ', ' }, { t: 'str', v: '"http://127.0.0.1:8080/v1/chat/completions"' }, { t: 'op', v: ', json=body)' }],
          [{ t: 'pl', v: '        res ' }, { t: 'op', v: '= ' }, { t: 'kw', v: 'await ' }, { t: 'pl', v: 'client' }, { t: 'op', v: '.' }, { t: 'fn', v: 'send' }, { t: 'op', v: '(req, stream=' }, { t: 'kw', v: 'True' }, { t: 'op', v: ')' }],
          [{ t: 'pl', v: '        ' }, { t: 'kw', v: 'return ' }, { t: 'fn', v: 'StreamingResponse' }, { t: 'op', v: '(..., media_type=' }, { t: 'str', v: '"text/event-stream"' }, { t: 'op', v: ')' }],
          [{ t: 'pl', v: '    ' }, { t: 'kw', v: 'except ' }, { t: 'ty', v: 'Exception ' }, { t: 'kw', v: 'as ' }, { t: 'pl', v: 'e:' }],
          [{ t: 'pl', v: '        ' }, { t: 'fn', v: 'INFERENCE_SEMAPHORE' }, { t: 'op', v: '.' }, { t: 'fn', v: 'release' }, { t: 'op', v: '(); ' }, { t: 'kw', v: 'raise ' }, { t: 'fn', v: 'HTTPException' }, { t: 'op', v: '(' }, { t: 'num', v: '500' }, { t: 'op', v: ', detail=' }, { t: 'fn', v: 'str' }, { t: 'op', v: '(e))' }],
        ].map((line, i) => renderCodeLine(line as CodeToken[], i))}
      </div>
    ),
    network: (
      <div className="font-mono text-xs leading-6">
        {[
          [{ t: 'cm', v: '# AetherNode Network Discovery — RFC 3927 Link-Local Detection' }],
          [{ t: 'kw', v: 'import ' }, { t: 'pl', v: 'socket, ipaddress' }],
          [],
          [{ t: 'kw', v: 'class ' }, { t: 'ty', v: 'NetworkDiscovery' }, { t: 'op', v: ':' }],
          [{ t: 'pl', v: '    ' }, { t: 'op', v: '@' }, { t: 'kw', v: 'staticmethod' }],
          [{ t: 'pl', v: '    ' }, { t: 'kw', v: 'def ' }, { t: 'fn', v: 'get_interfaces' }, { t: 'op', v: '():' }],
          [{ t: 'pl', v: '        interfaces ' }, { t: 'op', v: '= []' }],
          [{ t: 'pl', v: '        ' }, { t: 'cm', v: '# Checks Link-Local (169.254.0.0/16 RFC 3927) for direct offline Ethernet cables' }],
          [{ t: 'pl', v: '        hostname ' }, { t: 'op', v: '= ' }, { t: 'pl', v: 'socket' }, { t: 'op', v: '.' }, { t: 'fn', v: 'gethostname' }, { t: 'op', v: '()' }],
          [{ t: 'pl', v: '        ' }, { t: 'kw', v: 'for ' }, { t: 'pl', v: 'ip ' }, { t: 'kw', v: 'in ' }, { t: 'pl', v: 'socket' }, { t: 'op', v: '.' }, { t: 'fn', v: 'gethostbyname_ex' }, { t: 'op', v: '(hostname)[' }, { t: 'num', v: '2' }, { t: 'op', v: ']:' }],
          [{ t: 'pl', v: '            obj ' }, { t: 'op', v: '= ' }, { t: 'pl', v: 'ipaddress' }, { t: 'op', v: '.' }, { t: 'fn', v: 'ip_address' }, { t: 'op', v: '(ip)' }],
          [{ t: 'pl', v: '            ' }, { t: 'kw', v: 'if ' }, { t: 'pl', v: 'obj' }, { t: 'op', v: '.' }, { t: 'pl', v: 'is_link_local' }, { t: 'op', v: ':' }],
          [{ t: 'pl', v: '                interfaces' }, { t: 'op', v: '.' }, { t: 'fn', v: 'append' }, { t: 'op', v: '({' }, { t: 'str', v: '"type"' }, { t: 'op', v: ': ' }, { t: 'str', v: '"direct_ethernet"' }, { t: 'op', v: ', ' }, { t: 'str', v: '"ip"' }, { t: 'op', v: ': ip})' }],
          [{ t: 'pl', v: '            ' }, { t: 'kw', v: 'elif ' }, { t: 'pl', v: 'obj' }, { t: 'op', v: '.' }, { t: 'pl', v: 'is_private' }, { t: 'op', v: ':' }],
          [{ t: 'pl', v: '                interfaces' }, { t: 'op', v: '.' }, { t: 'fn', v: 'append' }, { t: 'op', v: '({' }, { t: 'str', v: '"type"' }, { t: 'op', v: ': ' }, { t: 'str', v: '"lan"' }, { t: 'op', v: ', ' }, { t: 'str', v: '"ip"' }, { t: 'op', v: ': ip})' }],
          [{ t: 'pl', v: '        ' }, { t: 'kw', v: 'return ' }, { t: 'pl', v: 'interfaces' }],
        ].map((line, i) => renderCodeLine(line as CodeToken[], i))}
      </div>
    ),
    downloader: (
      <div className="font-mono text-xs leading-6">
        {[
          [{ t: 'cm', v: '# AetherNode Download Manager — Hugging Face Hub Streaming' }],
          [{ t: 'kw', v: 'from ' }, { t: 'pl', v: 'huggingface_hub ' }, { t: 'kw', v: 'import ' }, { t: 'fn', v: 'hf_hub_download' }],
          [{ t: 'kw', v: 'from ' }, { t: 'pl', v: 'pathlib ' }, { t: 'kw', v: 'import ' }, { t: 'ty', v: 'Path' }],
          [],
          [{ t: 'kw', v: 'def ' }, { t: 'fn', v: 'download_model' }, { t: 'op', v: '(model_id: ' }, { t: 'ty', v: 'str' }, { t: 'op', v: ', models_dir: ' }, { t: 'ty', v: 'Path ' }, { t: 'op', v: '= ' }, { t: 'fn', v: 'Path' }, { t: 'op', v: '(' }, { t: 'str', v: '"models"' }, { t: 'op', v: ')):' }],
          [{ t: 'pl', v: '    ' }, { t: 'cm', v: '# Resolves model from dynamic registry' }],
          [{ t: 'pl', v: '    ' }, { t: 'cm', v: '# Streams chunks with resume support and progress callback' }],
          [{ t: 'pl', v: '    ' }, { t: 'kw', v: 'return ' }, { t: 'fn', v: 'hf_hub_download' }, { t: 'op', v: '(' }],
          [{ t: 'pl', v: '        repo_id' }, { t: 'op', v: '=' }, { t: 'str', v: '"Qwen/Qwen3-4B-Instruct-GGUF"' }, { t: 'op', v: ',' }],
          [{ t: 'pl', v: '        filename' }, { t: 'op', v: '=' }, { t: 'str', v: '"qwen3-4b-instruct-q4_k_m.gguf"' }, { t: 'op', v: ',' }],
          [{ t: 'pl', v: '        local_dir' }, { t: 'op', v: '=' }, { t: 'fn', v: 'str' }, { t: 'op', v: '(models_dir),' }],
          [{ t: 'pl', v: '        resume_download' }, { t: 'op', v: '=' }, { t: 'kw', v: 'True' }],
          [{ t: 'op', v: '    )' }],
        ].map((line, i) => renderCodeLine(line as CodeToken[], i))}
      </div>
    ),
    engine: (
      <div className="font-mono text-xs leading-6">
        {[
          [{ t: 'cm', v: '# AetherNode Engine Manager — llama-server subprocess hook' }],
          [{ t: 'kw', v: 'import ' }, { t: 'pl', v: 'subprocess' }],
          [],
          [{ t: 'kw', v: 'def ' }, { t: 'fn', v: 'start_server' }, { t: 'op', v: '(model_path: ' }, { t: 'ty', v: 'str' }, { t: 'op', v: ', host: ' }, { t: 'ty', v: 'str ' }, { t: 'op', v: '= ' }, { t: 'str', v: '"0.0.0.0"' }, { t: 'op', v: ', port: ' }, { t: 'ty', v: 'int ' }, { t: 'op', v: '= ' }, { t: 'num', v: '8080' }, { t: 'op', v: '):' }],
          [{ t: 'pl', v: '    cmd ' }, { t: 'op', v: '= [' }],
          [{ t: 'pl', v: '        ' }, { t: 'str', v: '"llama-server"' }, { t: 'op', v: ',' }],
          [{ t: 'pl', v: '        ' }, { t: 'str', v: '"-m"' }, { t: 'op', v: ', model_path,' }],
          [{ t: 'pl', v: '        ' }, { t: 'str', v: '"--host"' }, { t: 'op', v: ', host,' }],
          [{ t: 'pl', v: '        ' }, { t: 'str', v: '"--port"' }, { t: 'op', v: ', ' }, { t: 'fn', v: 'str' }, { t: 'op', v: '(port),' }],
          [{ t: 'pl', v: '        ' }, { t: 'str', v: '"-ngl"' }, { t: 'op', v: ', ' }, { t: 'str', v: '"99"' }, { t: 'op', v: ',' }, { t: 'cm', v: '  # Full GPU offload' }],
          [{ t: 'pl', v: '        ' }, { t: 'str', v: '"-c"' }, { t: 'op', v: ', ' }, { t: 'str', v: '"16384"' }],
          [{ t: 'pl', v: '    ]' }],
          [{ t: 'kw', v: '    return ' }, { t: 'pl', v: 'subprocess' }, { t: 'op', v: '.' }, { t: 'fn', v: 'Popen' }, { t: 'op', v: '(cmd)' }],
        ].map((line, i) => renderCodeLine(line as CodeToken[], i))}
      </div>
    ),
    ui: (
      <div className="font-mono text-xs leading-6">
        {[
          [{ t: 'cm', v: '# AetherNode CustomTkinter Desktop UI' }],
          [{ t: 'kw', v: 'import ' }, { t: 'pl', v: 'customtkinter ' }, { t: 'kw', v: 'as ' }, { t: 'pl', v: 'ctk' }],
          [{ t: 'kw', v: 'from ' }, { t: 'pl', v: 'core.network ' }, { t: 'kw', v: 'import ' }, { t: 'ty', v: 'NetworkDiscovery' }],
          [{ t: 'kw', v: 'from ' }, { t: 'pl', v: 'core.engine ' }, { t: 'kw', v: 'import ' }, { t: 'ty', v: 'start_server, stop_server' }],
          [],
          [{ t: 'kw', v: 'class ' }, { t: 'ty', v: 'AetherNodeApp' }, { t: 'op', v: '(' }, { t: 'ty', v: 'ctk.CTk' }, { t: 'op', v: '):' }],
          [{ t: 'pl', v: '    ' }, { t: 'kw', v: 'def ' }, { t: 'fn', v: '__init__' }, { t: 'op', v: '(self):' }],
          [{ t: 'pl', v: '        ' }, { t: 'kw', v: 'super' }, { t: 'op', v: '().__init__()' }],
          [{ t: 'pl', v: '        self' }, { t: 'op', v: '.' }, { t: 'fn', v: 'title' }, { t: 'op', v: '(' }, { t: 'str', v: '"AetherNode — Offline Local AI Gateway"' }, { t: 'op', v: ')' }],
          [{ t: 'pl', v: '        self' }, { t: 'op', v: '.' }, { t: 'fn', v: 'geometry' }, { t: 'op', v: '(' }, { t: 'str', v: '"920x760"' }, { t: 'op', v: ')' }],
          [{ t: 'pl', v: '        ' }, { t: 'cm', v: '# Dynamic Model Registry Selector across 2026 generations' }],
          [{ t: 'pl', v: '        self' }, { t: 'op', v: '.' }, { t: 'fn', v: '_build_ui' }, { t: 'op', v: '()' }],
          [{ t: 'pl', v: '        self' }, { t: 'op', v: '.' }, { t: 'fn', v: '_start_background_gateway' }, { t: 'op', v: '()' }],
        ].map((line, i) => renderCodeLine(line as CodeToken[], i))}
      </div>
    ),
    registry: (
      <div className="font-mono text-xs leading-6">
        {[
          [{ t: 'op', v: '{' }],
          [{ t: 'pl', v: '  ' }, { t: 'str', v: '"$schema"' }, { t: 'op', v: ': ' }, { t: 'str', v: '"http://json-schema.org/draft-07/schema#"' }, { t: 'op', v: ',' }],
          [{ t: 'pl', v: '  ' }, { t: 'str', v: '"version"' }, { t: 'op', v: ': ' }, { t: 'str', v: '"2.0.0"' }, { t: 'op', v: ',' }],
          [{ t: 'pl', v: '  ' }, { t: 'str', v: '"registry_name"' }, { t: 'op', v: ': ' }, { t: 'str', v: '"AetherNode Dynamic Model Catalogue"' }, { t: 'op', v: ',' }],
          [{ t: 'pl', v: '  ' }, { t: 'str', v: '"categories"' }, { t: 'op', v: ': [' }],
          [{ t: 'pl', v: '    ' }, { t: 'str', v: '"coding"' }, { t: 'op', v: ', ' }, { t: 'str', v: '"general"' }, { t: 'op', v: ', ' }, { t: 'str', v: '"reasoning"' }, { t: 'op', v: ', ' }, { t: 'str', v: '"multilingual"' }, { t: 'op', v: ',' }],
          [{ t: 'pl', v: '    ' }, { t: 'str', v: '"vision"' }, { t: 'op', v: ', ' }, { t: 'str', v: '"creative"' }, { t: 'op', v: ', ' }, { t: 'str', v: '"agents"' }, { t: 'op', v: ', ' }, { t: 'str', v: '"ultra_light"' }, { t: 'op', v: ', ' }, { t: 'str', v: '"enterprise"' }],
          [{ t: 'pl', v: '  ],' }],
          [{ t: 'pl', v: '  ' }, { t: 'str', v: '"sample_model"' }, { t: 'op', v: ': {' }],
          [{ t: 'pl', v: '    ' }, { t: 'str', v: '"id"' }, { t: 'op', v: ': ' }, { t: 'str', v: '"qwen3-4b"' }, { t: 'op', v: ',' }],
          [{ t: 'pl', v: '    ' }, { t: 'str', v: '"name"' }, { t: 'op', v: ': ' }, { t: 'str', v: '"Qwen3 4B"' }, { t: 'op', v: ',' }],
          [{ t: 'pl', v: '    ' }, { t: 'str', v: '"provider"' }, { t: 'op', v: ': ' }, { t: 'str', v: '"Alibaba Cloud"' }, { t: 'op', v: ',' }],
          [{ t: 'pl', v: '    ' }, { t: 'str', v: '"parameters"' }, { t: 'op', v: ': ' }, { t: 'str', v: '"4B"' }, { t: 'op', v: ',' }],
          [{ t: 'pl', v: '    ' }, { t: 'str', v: '"categories"' }, { t: 'op', v: ': [' }, { t: 'str', v: '"general"' }, { t: 'op', v: ', ' }, { t: 'str', v: '"reasoning"' }, { t: 'op', v: ', ' }, { t: 'str', v: '"coding"' }, { t: 'op', v: '],' }],
          [{ t: 'pl', v: '    ' }, { t: 'str', v: '"vision"' }, { t: 'op', v: ': ' }, { t: 'kw', v: 'false' }, { t: 'op', v: ', ' }, { t: 'str', v: '"tool_calling"' }, { t: 'op', v: ': ' }, { t: 'kw', v: 'true' }, { t: 'op', v: ',' }],
          [{ t: 'pl', v: '    ' }, { t: 'str', v: '"context"' }, { t: 'op', v: ': ' }, { t: 'num', v: '131072' }, { t: 'op', v: ',' }],
          [{ t: 'pl', v: '    ' }, { t: 'str', v: '"license"' }, { t: 'op', v: ': ' }, { t: 'str', v: '"Apache-2.0"' }, { t: 'op', v: ',' }],
          [{ t: 'pl', v: '    ' }, { t: 'str', v: '"runtimes"' }, { t: 'op', v: ': [' }, { t: 'str', v: '"ollama"' }, { t: 'op', v: ', ' }, { t: 'str', v: '"llama.cpp"' }, { t: 'op', v: ']' }],
          [{ t: 'pl', v: '  }' }],
          [{ t: 'op', v: '}' }],
        ].map((line, i) => renderCodeLine(line as CodeToken[], i))}
      </div>
    ),
  };

  // ──────────────────────────────────────────────────────────────────────────
  // RENDER
  // ──────────────────────────────────────────────────────────────────────────
  return (
    <div
      id="aethernode-app"
      className="min-h-screen bg-[#0B0C0E] text-[#F3F4F6] flex flex-col"
      style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
    >
      {/* ───── Header ───── */}
      <header className="sticky top-0 z-30 glass border-b border-[#2A2E35] px-4 md:px-6 py-3">
        {/* Top row: logo + telemetry */}
        <div className="flex items-center justify-between gap-4 mb-2 md:mb-0">
          {/* Logo */}
          <div className="flex items-center space-x-3 flex-shrink-0">
            <div className="anim-logo-pop w-9 h-9 rounded-xl bg-gradient-to-br from-[#DC2626] to-[#991B1B] flex items-center justify-center shadow-lg shadow-[#DC2626]/30 text-white font-mono font-bold text-lg select-none">
              Æ
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-sm font-semibold tracking-tight text-white">AetherNode</h1>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#991B1B]/50 text-[#FCA5A5] font-mono border border-[#DC2626]/50">
                  v2.0-registry
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">Offline local AI gateway</p>
            </div>
          </div>

          {/* Status pills */}
          <div className="flex items-center gap-2 text-[11px] font-mono flex-wrap justify-end">
            <div className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-[#0a1120] border border-[#1e2d42]">
              <StatusDot active={isGatewayRunning} pulse />
              <span className="text-slate-400">
                Gateway <strong className="text-white">:8000</strong>
              </span>
            </div>
            <div className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-[#0a1120] border border-[#1e2d42]">
              <StatusDot active={isEngineRunning} />
              <span className="text-slate-400">
                Engine{' '}
                <strong className={isEngineRunning ? 'text-emerald-400' : 'text-rose-400'}>
                  {isEngineRunning ? ':8080 ▲' : 'Halted'}
                </strong>
              </span>
            </div>
            <div className="hidden lg:flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-[#0a1120] border border-[#1e2d42]">
              <Cpu className="w-3 h-3 text-blue-400" />
              <span className="text-slate-400">
                VRAM{' '}
                <strong className="text-white">
                  {isEngineRunning ? `${activeModel.recommended_vram_gb} GB` : '0.0 GB'}
                </strong>
              </span>
            </div>
          </div>
        </div>

        {/* Nav tabs row */}
        <nav className="flex items-center gap-1 mt-2 overflow-x-auto pb-0.5">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-200 ${
                  isActive
                    ? 'bg-[#DC2626] text-white shadow-lg shadow-[#DC2626]/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-[#162032]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* ───── Main content ───── */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 py-6 space-y-6">

        {/* ══════════════════════════════════════════════════════════════════
            TAB 1 — CONTROL CENTER
        ══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'control' && (
          <div className="space-y-5">

            <AnimCard delay={0}>
              <div className="dashboard-shell rounded-3xl border p-5 md:p-6">
                <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-2 rounded-full border border-red-500/40 bg-red-500/10 px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.18em] text-red-200">
                      <span className="h-2 w-2 rounded-full bg-red-400 shadow-[0_0_14px_rgba(248,113,113,0.9)]" />
                      System Overview
                    </div>
                    <div>
                      <h2 className="text-2xl md:text-[28px] font-semibold tracking-tight text-white">AetherNode Local AI Gateway</h2>
                      <p className="mt-2 max-w-2xl text-sm text-slate-400">
                        AetherNode is your offline local AI control hub: discover network interfaces, manage API access, boot GGUF models, run hardware benchmarks, and chat with local models without leaving your device.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="metric-pill">
                      <span>Host</span>
                      <strong>{selectedInterface.name}</strong>
                    </div>
                    <div className="metric-pill">
                      <span>Loaded</span>
                      <strong className="text-emerald-300">{activeModel.name}</strong>
                    </div>
                    <div className="metric-pill">
                      <span>Tier</span>
                      <strong className="text-amber-300">{activeModel.hardware_tier}</strong>
                    </div>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
                  {dashboardStats.map(({ label, value, detail, color, icon: Icon }) => (
                    <div key={label} className="metric-card rounded-2xl border p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-slate-400">{label}</span>
                        <div className="metric-icon">
                          <Icon className={`w-4 h-4 ${color}`} />
                        </div>
                      </div>
                      <div className="mt-4">
                        <div className={`text-xl font-semibold ${color}`}>{value}</div>
                        <div className="mt-1 text-[11px] text-slate-500">{detail}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </AnimCard>

            <AnimCard delay={0}>
              <div className="rounded-2xl border border-[#2A2E35] bg-[#101318] p-4 shadow-xl shadow-black/20">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-slate-500">Quick Actions</p>
                    <h2 className="mt-1 text-sm font-semibold text-white">Launch, inspect, and manage the local gateway in one place.</h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setActiveTab('registry')}
                      className="px-3 py-2 rounded-xl border border-[#2A2E35] bg-[#16181C] text-[11px] font-medium text-slate-300 hover:text-white"
                    >
                      Browse Catalogue
                    </button>
                    <button
                      onClick={() => handleDownloadAndRun()}
                      disabled={isDownloading}
                      className="px-3 py-2 rounded-xl bg-[#DC2626] text-[11px] font-semibold text-white shadow-lg shadow-[#DC2626]/20 disabled:opacity-60"
                    >
                      {isDownloading ? `Downloading (${downloadProgress}%)` : 'Download & Boot'}
                    </button>
                  </div>
                </div>
              </div>
            </AnimCard>

            <div className="space-y-5">
              <AnimCard delay={120}>
                <SectionCard>
                  <CardHeader
                    icon={Server}
                    iconColor="text-purple-400"
                    title="Engine Runner"
                    badge={
                      <span
                        className={`text-[11px] font-mono px-2.5 py-1 rounded-full border ${
                          isEngineRunning
                            ? 'bg-emerald-950/60 border-emerald-800/50 text-emerald-400'
                            : 'bg-rose-950/60 border-rose-800/50 text-rose-400'
                        }`}
                      >
                        {isEngineRunning ? '▲ Online :8080' : '■ Offline'}
                      </span>
                    }
                  />
                  <div className="p-5 space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <label className="font-medium text-slate-400">Model</label>
                        <button
                          onClick={() => setActiveTab('registry')}
                          className="text-[#FCA5A5] hover:text-white flex items-center space-x-1 transition-colors"
                        >
                          <span>Browse</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      </div>
                      <select
                        value={activeModelId}
                        onChange={(e) => setActiveModelId(e.target.value)}
                        disabled={isDownloading || isEngineRunning}
                        className="input-glow w-full bg-[#020617] border border-[#1e2d42] text-slate-200 text-xs rounded-xl px-3 py-2.5 focus:outline-none font-mono disabled:opacity-50 transition-all"
                      >
                        <optgroup label="★ Featured 2026 Models">
                          {REGISTERED_MODELS.filter((m) => m.featured).map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.featured_badge ? `${m.featured_badge} — ` : ''}{m.name} ({m.parameters}, {m.quantization}, {m.file_size_gb} GB)
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="All Models">
                          {REGISTERED_MODELS.filter((m) => !m.featured).map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name} ({m.parameters}, {m.quantization}, {m.file_size_gb} GB)
                            </option>
                          ))}
                        </optgroup>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2 bg-[#020617] p-3 rounded-xl border border-[#1e2d42]">
                      {[
                        { label: 'Provider', val: activeModel.provider, color: 'text-slate-200' },
                        { label: 'Quant', val: activeModel.quantization, color: 'text-slate-200' },
                        { label: 'VRAM', val: `${activeModel.recommended_vram_gb} GB`, color: 'text-[#FCA5A5]' },
                        { label: 'Context', val: `${(activeModel.max_context_length / 1024).toFixed(0)}k`, color: 'text-slate-200' },
                      ].map(({ label, val, color }) => (
                        <div key={label} className="rounded-lg border border-[#1e2d42] bg-[#0A0F17] p-2">
                          <span className="text-[9px] text-slate-600 block uppercase tracking-wider mb-0.5">{label}</span>
                          <span className={`font-mono text-[11px] font-semibold ${color}`}>{val}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center space-x-3 pt-1">
                      {!isEngineRunning ? (
                        <button
                          onClick={() => handleDownloadAndRun()}
                          disabled={isDownloading}
                          className={`flex-1 py-3 px-4 rounded-xl font-semibold text-xs flex items-center justify-center space-x-2 transition-all duration-200 ${
                            isDownloading
                              ? 'bg-[#991B1B]/60 text-[#FECACA] cursor-not-allowed'
                              : 'bg-[#DC2626] hover:bg-[#B91C1C] text-white shadow-lg shadow-[#DC2626]/20'
                          }`}
                        >
                          {isDownloading ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              <span>Downloading ({downloadProgress}%)...</span>
                            </>
                          ) : (
                            <>
                              <Download className="w-4 h-4" />
                              <span>Download & Boot</span>
                            </>
                          )}
                        </button>
                      ) : (
                        <button
                          onClick={handleStopEngine}
                          className="flex-1 py-3 px-4 rounded-xl font-semibold text-xs bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center space-x-2 transition-all shadow-lg shadow-rose-600/30"
                        >
                          <Square className="w-4 h-4 fill-white" />
                          <span>Stop llama-server</span>
                        </button>
                      )}
                      {isDownloading && (
                        <button
                          onClick={handleStopDownload}
                          className="px-4 py-3 bg-rose-950 hover:bg-rose-900 border border-rose-700 text-rose-300 rounded-xl text-xs font-semibold flex items-center space-x-1"
                        >
                          <X className="w-4 h-4" />
                          <span>Cancel</span>
                        </button>
                      )}
                    </div>
                  </div>
                </SectionCard>
              </AnimCard>

              <AnimCard delay={200}>
                <SectionCard>
                  <CardHeader
                    icon={FolderDown}
                    iconColor="text-emerald-400"
                    title="Saved Models"
                    badge={
                      <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-800/50 text-emerald-400 font-semibold">
                        {downloadedModels.length} Saved on Disk
                      </span>
                    }
                  />
                  <div className="p-5 space-y-3">
                    {downloadedModels.length === 0 ? (
                      <div className="text-center py-4 text-slate-500 text-xs italic">
                        No local GGUF models stored in ./models/ yet.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {downloadedModels.map((dm) => (
                          <div
                            key={dm.filename}
                            className="p-3 rounded-xl bg-[#020617] border border-[#1e2d42] flex items-center justify-between gap-3 text-xs"
                          >
                            <div className="space-y-0.5 overflow-hidden">
                              <div className="flex items-center space-x-2">
                                <span className="font-bold text-white truncate">{dm.name}</span>
                                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-950 text-blue-300">
                                  {dm.size_gb} GB
                                </span>
                              </div>
                              <p className="text-[10px] font-mono text-slate-500 truncate">{dm.filename}</p>
                            </div>
                            <div className="flex items-center space-x-2 flex-shrink-0">
                              {!isEngineRunning && dm.model_id && (
                                <button
                                  onClick={() => handleBootEngine(dm.model_id!)}
                                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[11px] flex items-center space-x-1"
                                >
                                  <Play className="w-3 h-3 fill-white" />
                                  <span>Boot</span>
                                </button>
                              )}
                              <button
                                onClick={() => dm.model_id && handleDeleteModel(dm.model_id)}
                                className="p-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900 border border-rose-800 text-rose-400"
                                title="Delete model from disk"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </SectionCard>
              </AnimCard>

              <AnimCard delay={240}>
                <SectionCard>
                  <CardHeader
                    icon={Terminal}
                    iconColor="text-emerald-400"
                    title="System Logs & Command Center"
                    badge={
                      <button
                        onClick={() => setLogs([])}
                        className="text-[11px] text-slate-500 hover:text-slate-300 transition-colors flex items-center space-x-1"
                      >
                        <X className="w-3 h-3" />
                        <span>Clear</span>
                      </button>
                    }
                  />
                  <div className="flex flex-col p-4 gap-4">
                    <div
                      ref={logContainerRef}
                      className="log-console flex-1 bg-[#020617] rounded-xl p-3 overflow-y-auto space-y-0.5 max-h-[420px] border border-[#0a1120]"
                    >
                      {logs.map((l, idx) => (
                        <div key={idx} className="flex items-start space-x-2 leading-6">
                          <span className="text-[#334155] flex-shrink-0 w-16 text-right">[{l.time}]</span>
                          <span className="text-slate-600 flex-shrink-0 text-[10px] mt-0.5">
                            {LOG_TYPE_PREFIX[l.type]}
                          </span>
                          <span className={`text-[11px] ${LOG_TYPE_STYLE[l.type]}`}>{l.text}</span>
                        </div>
                      ))}
                      {logs.length === 0 && (
                        <span className="text-slate-600 italic text-[11px]">Console cleared.</span>
                      )}
                    </div>

                  </div>
                </SectionCard>
              </AnimCard>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            TAB 2 — API MANAGEMENT
        ══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'api' && (
          <div className="space-y-6">
            <AnimCard delay={0}>
              <SectionCard>
                <div className="p-5 md:p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-semibold text-white">API Management</h2>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-950/60 border border-amber-800/50 text-amber-300">
                          Local + Wi-Fi Settings
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        Manage how local apps, browsers, and external clients connect to AetherNode over the local gateway, direct-link Ethernet, or Wi-Fi.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <div className="metric-pill">
                        <span>Gateway</span>
                        <strong>{gatewayUrl}</strong>
                      </div>
                      <div className="metric-pill">
                        <span>Key</span>
                        <strong className="text-amber-300">{bearerKey.slice(0, 12)}...</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </SectionCard>
            </AnimCard>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
              <AnimCard delay={80}>
                <SectionCard>
                  <CardHeader
                    icon={Network}
                    iconColor="text-blue-400"
                    title="Local Network & Wi-Fi Settings"
                    badge={
                      <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-800/50 text-emerald-400">
                        {selectedInterface.interface_type === 'direct_ethernet'
                          ? 'Direct Link'
                          : selectedInterface.interface_type === 'hotspot'
                          ? 'Hotspot (Router-Free)'
                          : 'Local Network'}
                      </span>
                    }
                  />
                  <div className="p-5 space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-medium text-slate-400">Detected interfaces</label>
                        <span className="text-[10px] text-slate-500 font-mono">Select active adapter</span>
                      </div>
                      <div className="space-y-2">
                        {availableInterfaces.map((iface) => {
                          const isSelected = selectedInterface.ip === iface.ip;
                          const isHotspot = iface.interface_type === 'hotspot' || iface.ip.startsWith('192.168.137.');
                          return (
                            <button
                              key={iface.ip}
                              onClick={() => setSelectedInterface(iface)}
                              className={`w-full text-left p-3 rounded-xl border transition-all duration-200 ${
                                isSelected
                                  ? 'bg-blue-950/40 border-blue-600/60 shadow-lg shadow-blue-900/20'
                                  : 'bg-[#020617]/50 border-[#1e2d42] hover:border-[#2d4060] hover:bg-[#0a1120]/60'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-3">
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="font-semibold text-slate-200">{iface.name}</span>
                                    {isHotspot && (
                                      <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-purple-950/80 border border-purple-800/60 text-purple-300">
                                        Hotspot / P2P
                                      </span>
                                    )}
                                    <span className="font-mono text-[10px] text-blue-400">[{iface.ip}]</span>
                                  </div>
                                  <p className="mt-1 text-[11px] text-slate-500">{iface.description}</p>
                                </div>
                                <div className="text-right">
                                  <div className="text-[10px] font-mono text-slate-600">{iface.speed || 'Detected'}</div>
                                  {isSelected && <Check className="ml-auto mt-1 w-4 h-4 text-blue-400" />}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#1e2d42] bg-[#020617] p-3">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">Active base URL</span>
                        <span className="font-mono text-emerald-400">{gatewayUrl}</span>
                      </div>
                      <div className="mt-3 flex items-center gap-2">
                        <input
                          type="text"
                          readOnly
                          value={gatewayUrl}
                          className="input-glow flex-1 bg-[#030915] border border-[#1e2d42] text-slate-200 text-xs font-mono rounded-lg px-3 py-2.5 focus:outline-none"
                        />
                        <CopyButton text={gatewayUrl} fieldKey="api-url" copiedField={copiedField} onCopy={copyToClipboard} label="Copy" />
                      </div>
                    </div>

                    {/* Router-Free Hotspot Sharing Action & Direct Link Card */}
                    <div className="rounded-xl border border-purple-900/50 bg-gradient-to-b from-purple-950/30 to-purple-950/10 p-4 space-y-3.5 text-[11px]">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 pb-1 border-b border-purple-900/30">
                        <div className="flex items-center gap-2 text-purple-200 font-semibold text-xs">
                          <Radio className="w-4 h-4 text-purple-400" />
                          <span>Router-Free Direct Sharing (Mobile Hotspot)</span>
                        </div>
                        <button
                          onClick={triggerHotspotSettings}
                          className="px-3 py-1.5 rounded-lg bg-purple-900/60 hover:bg-purple-800 text-purple-200 border border-purple-700/60 font-medium text-[11px] flex items-center space-x-1.5 transition-all shadow-sm self-start sm:self-auto"
                        >
                          <SlidersHorizontal className="w-3 h-3" />
                          <span>Configure Hotspot</span>
                        </button>
                      </div>

                      <p className="text-slate-400 leading-relaxed">
                        Share your local LLM with your phone or another device without needing an internet connection or Wi-Fi router.
                      </p>

                      {/* Hotspot Direct Link Box */}
                      <div className="p-3 bg-[#020617] border border-purple-900/40 rounded-xl space-y-2">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-purple-300 font-medium flex items-center gap-1.5">
                            <Wifi className="w-3.5 h-3.5 text-purple-400" />
                            Direct Hotspot Endpoint:
                          </span>
                          <span className="text-[10px] font-mono text-slate-500">Port 8000</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            readOnly
                            value={`http://${availableInterfaces.find(i => i.interface_type === 'hotspot' || i.ip.startsWith('192.168.137.'))?.ip || '192.168.137.1'}:8000/v1`}
                            className="input-glow flex-1 bg-[#050b18] border border-purple-900/50 text-purple-200 text-xs font-mono rounded-lg px-3 py-2.5 focus:outline-none"
                          />
                          <CopyButton
                            text={`http://${availableInterfaces.find(i => i.interface_type === 'hotspot' || i.ip.startsWith('192.168.137.'))?.ip || '192.168.137.1'}:8000/v1`}
                            fieldKey="hotspot-url"
                            copiedField={copiedField}
                            onCopy={copyToClipboard}
                            label="Copy Link"
                          />
                        </div>
                      </div>

                      <div className="text-[10px] text-slate-400 flex items-center justify-between">
                        <span>1. Click <strong>Configure Hotspot</strong> & turn On &rarr; 2. Connect phone &rarr; 3. Use URL above with your API key</span>
                      </div>
                    </div>
                  </div>
                </SectionCard>
              </AnimCard>

              <AnimCard delay={120}>
                <SectionCard>
                  <CardHeader
                    icon={Key}
                    iconColor="text-amber-400"
                    title="API Key Management"
                    badge={
                      <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-amber-950/60 border border-amber-800/50 text-amber-300">
                        Local Auth
                      </span>
                    }
                  />
                  <div className="p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-medium text-slate-400">Bearer token</label>
                      <button
                        onClick={regenerateKey}
                        className="text-[11px] text-[#FCA5A5] hover:text-white flex items-center space-x-1 transition-colors"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Generate new</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        readOnly
                        value={bearerKey}
                        className="input-glow flex-1 bg-[#020617] border border-[#1e2d42] text-amber-300 text-xs font-mono rounded-lg px-3 py-2.5 focus:outline-none"
                      />
                      <CopyButton text={bearerKey} fieldKey="key" copiedField={copiedField} onCopy={copyToClipboard} label="Copy" />
                    </div>

                    <div className="rounded-xl border border-[#1e2d42] bg-[#020617] p-3 text-[11px] text-slate-400 leading-relaxed">
                      This API key is used for all local chat and model requests. Regenerating it invalidates the previous token immediately, so update any external clients after rotation.
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-xl border border-[#1e2d42] bg-[#0b1320] p-3">
                        <div className="text-[9px] uppercase tracking-[0.14em] text-slate-500">Auth Mode</div>
                        <div className="mt-1 text-sm font-semibold text-white">Bearer</div>
                      </div>
                      <div className="rounded-xl border border-[#1e2d42] bg-[#0b1320] p-3">
                        <div className="text-[9px] uppercase tracking-[0.14em] text-slate-500">Transport</div>
                        <div className="mt-1 text-sm font-semibold text-white">HTTP / OpenAI-like</div>
                      </div>
                    </div>
                  </div>
                </SectionCard>
              </AnimCard>
            </div>

            {/* Cloudflare Quick-Tunnel Public Share Card */}
            <AnimCard delay={140}>
              <SectionCard>
                <CardHeader
                  icon={Globe}
                  iconColor="text-indigo-400"
                  title="Public Share & Remote Tunnel (Cloudflare)"
                  badge={
                    <span
                      className={`text-[11px] font-mono px-2.5 py-1 rounded-full border ${
                        tunnelStatus.active
                          ? 'bg-emerald-950/60 border-emerald-800/50 text-emerald-400'
                          : tunnelStatus.status === 'starting' || tunnelStatus.status === 'downloading'
                          ? 'bg-amber-950/60 border-amber-800/50 text-amber-300'
                          : 'bg-slate-900 border-slate-700 text-slate-400'
                      }`}
                    >
                      {tunnelStatus.active
                        ? 'Tunnel Active'
                        : tunnelStatus.status === 'downloading'
                        ? 'Downloading binary...'
                        : tunnelStatus.status === 'starting'
                        ? 'Connecting...'
                        : 'Offline'}
                    </span>
                  }
                />
                <div className="p-5 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-200">Instant Public HTTPS URL</h4>
                      <p className="mt-1 text-xs text-slate-400 max-w-xl">
                        Creates an encrypted Cloudflare quick-tunnel (<code className="text-indigo-300 font-mono text-[11px]">trycloudflare.com</code>) so you can access your local model from mobile apps, remote laptops, or external agents anywhere without port forwarding.
                      </p>
                    </div>

                    <button
                      onClick={toggleTunnel}
                      disabled={isTunnelToggling}
                      className={`px-4 py-2.5 rounded-xl font-medium text-xs flex items-center justify-center space-x-2 transition-all duration-200 shadow-md ${
                        tunnelStatus.active
                          ? 'bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border border-rose-800/50'
                          : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-900/30'
                      } ${isTunnelToggling ? 'opacity-60 cursor-not-allowed' : ''}`}
                    >
                      <Globe className={`w-4 h-4 ${tunnelStatus.active ? 'animate-pulse' : ''}`} />
                      <span>
                        {isTunnelToggling
                          ? 'Processing...'
                          : tunnelStatus.active
                          ? 'Stop Public Share'
                          : 'Enable Public Share'}
                      </span>
                    </button>
                  </div>

                  {tunnelStatus.active && tunnelStatus.public_api_url && (
                    <div className="rounded-xl border border-indigo-900/40 bg-indigo-950/20 p-4 space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-indigo-200 font-medium flex items-center gap-1.5">
                          <StatusDot active={true} pulse={true} />
                          Live Remote OpenAI Endpoint:
                        </span>
                        {tunnelStatus.uptime_seconds !== undefined && (
                          <span className="text-[10px] font-mono text-slate-500">
                            Uptime: {Math.floor(tunnelStatus.uptime_seconds)}s
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          readOnly
                          value={tunnelStatus.public_api_url}
                          className="input-glow flex-1 bg-[#020617] border border-indigo-900/60 text-indigo-200 text-xs font-mono rounded-lg px-3 py-2.5 focus:outline-none"
                        />
                        <CopyButton
                          text={tunnelStatus.public_api_url}
                          fieldKey="tunnel-url"
                          copiedField={copiedField}
                          onCopy={copyToClipboard}
                          label="Copy URL"
                        />
                      </div>

                      <p className="text-[11px] text-slate-400">
                        Use this HTTPS base URL along with your active Bearer token in any OpenAI-compatible client or mobile application.
                      </p>
                    </div>
                  )}

                  {tunnelStatus.error && (
                    <div className="p-3 rounded-xl border border-rose-900/60 bg-rose-950/20 text-rose-300 text-xs">
                      <strong>Tunnel Error:</strong> {tunnelStatus.error}
                    </div>
                  )}
                </div>
              </SectionCard>
            </AnimCard>

            <AnimCard delay={160}>
              <SectionCard>
                <CardHeader
                  icon={Terminal}
                  iconColor="text-emerald-400"
                  title="Commands & Quick Connect"
                  badge={
                    <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-800/50 text-emerald-400">
                      cURL / OpenAI
                    </span>
                  }
                />
                <div className="p-5 space-y-4">
                  <div className="p-3 bg-[#020617] border border-[#1e2d42] rounded-xl">
                    <div className="flex items-center justify-between text-[11px] mb-2">
                      <span className="font-semibold text-slate-300">Quick cURL</span>
                      <button
                        onClick={() => copyToClipboard(
                          `curl ${gatewayUrl}/chat/completions -H "Authorization: Bearer ${bearerKey}" -H "Content-Type: application/json" -d '{"model":"${activeModelId}","messages":[{"role":"user","content":"Ping"}]}'`,
                          'api-curl'
                        )}
                        className="text-blue-400 hover:text-blue-300 transition-colors"
                      >
                        {copiedField === 'api-curl' ? 'Copied!' : 'Copy'}
                      </button>
                    </div>
                    <pre className="text-[10px] font-mono text-slate-500 bg-[#0a1120] p-2.5 rounded-lg overflow-x-auto leading-5">
                      {`curl ${gatewayUrl}/chat/completions \\\n  -H "Authorization: Bearer ${bearerKey}" \\\n  -H "Content-Type: application/json" \\\n  -d '{"model":"${activeModelId}","messages":[{"role":"user","content":"Ping"}]}'`}
                    </pre>
                  </div>

                  <div className="p-3 bg-[#020617] border border-[#1e2d42] rounded-xl">
                    <div className="flex items-center justify-between text-[11px] mb-2">
                      <span className="font-semibold text-slate-300">OpenAI-style client</span>
                      <button
                        onClick={() => copyToClipboard(
                          `from openai import OpenAI\n\nclient = OpenAI(base_url="${gatewayUrl}", api_key="${bearerKey}")\n\nresponse = client.chat.completions.create(model="${activeModelId}", messages=[{"role": "user", "content": "Hello from AetherNode"}])\nprint(response.choices[0].message.content)`,
                          'api-python'
                        )}
                        className="text-blue-400 hover:text-blue-300 transition-colors"
                      >
                        {copiedField === 'api-python' ? 'Copied!' : 'Copy'}
                      </button>
                    </div>
                    <pre className="text-[10px] font-mono text-slate-500 bg-[#0a1120] p-2.5 rounded-lg overflow-x-auto leading-5">
                      {`from openai import OpenAI\n\nclient = OpenAI(base_url="${gatewayUrl}", api_key="${bearerKey}")\n\nresponse = client.chat.completions.create(\n    model="${activeModelId}",\n    messages=[{"role": "user", "content": "Hello from AetherNode"}]\n)\nprint(response.choices[0].message.content)`}
                    </pre>
                  </div>
                </div>
              </SectionCard>
            </AnimCard>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            TAB 3 — MODEL REGISTRY
        ══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'registry' && (
          <div className="space-y-5">
            {/* Header */}
            <AnimCard delay={0}>
              <SectionCard>
                <div className="p-5 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                      <div className="flex items-center space-x-2">
                        <h2 className="text-base font-semibold text-white">Model Catalogue</h2>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#991B1B]/40 border border-[#DC2626]/40 text-[#FECACA]">
                          2026 Releases
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Curated local models for coding, reasoning, vision, and edge deployment.
                      </p>
                    </div>

                    <div className="flex items-center bg-[#020617] p-1 rounded-xl border border-[#1e2d42] text-[11px] font-mono self-start">
                      {(['cards', 'matrix', 'json'] as const).map((mode) => (
                        <button
                          key={mode}
                          onClick={() => setRegistryViewMode(mode)}
                          className={`px-3 py-1.5 rounded-lg transition-all duration-200 capitalize ${
                            registryViewMode === mode
                              ? 'bg-[#DC2626] text-white font-semibold shadow-lg shadow-[#DC2626]/20'
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {mode === 'cards' ? 'Cards' : mode === 'matrix' ? 'Matrix' : 'JSON'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                    <div className="md:col-span-7 relative">
                      <Search className="w-3.5 h-3.5 text-slate-600 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Search by model name, provider, parameter size or task..."
                        value={registrySearch}
                        onChange={(e) => setRegistrySearch(e.target.value)}
                        className="input-glow w-full bg-[#020617] border border-[#1e2d42] text-slate-200 text-xs rounded-xl pl-9 pr-8 py-2.5 focus:outline-none transition-all"
                      />
                      {registrySearch && (
                        <button
                          onClick={() => setRegistrySearch('')}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                    <div className="md:col-span-5 flex items-center space-x-2">
                      <label className="text-[11px] text-slate-500 font-mono whitespace-nowrap flex items-center space-x-1">
                        <Gauge className="w-3 h-3" />
                        <span>HW Tier:</span>
                      </label>
                      <select
                        value={selectedHardwareTier}
                        onChange={(e) => setSelectedHardwareTier(e.target.value)}
                        className="input-glow flex-1 bg-[#020617] border border-[#1e2d42] text-slate-200 text-[11px] rounded-xl px-3 py-2.5 focus:outline-none font-mono transition-all"
                      >
                        {HARDWARE_TIERS.map((tier) => (
                          <option key={tier.id} value={tier.id}>
                            {tier.name} ({tier.max_params})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Category Pills */}
                  <div className="flex items-center space-x-1.5 overflow-x-auto pb-1">
                    {CATEGORIES.map((cat) => {
                      const Icon = getCategoryIcon(cat.id);
                      const isSelected = selectedCategory === cat.id;
                      const count =
                        cat.id === 'all'
                          ? REGISTERED_MODELS.length
                          : cat.id === 'featured'
                          ? REGISTERED_MODELS.filter((m) => m.featured).length
                          : REGISTERED_MODELS.filter((m) => m.categories.includes(cat.id)).length;
                      const colClass = CATEGORY_COLORS[cat.id] || CATEGORY_COLORS.all;
                      return (
                        <button
                          key={cat.id}
                          onClick={() => setSelectedCategory(cat.id)}
                          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-[11px] whitespace-nowrap transition-all duration-200 border ${
                            isSelected
                              ? `${colClass} font-semibold shadow-sm`
                              : 'bg-[#020617] border-[#1e2d42] text-slate-500 hover:text-slate-300 hover:border-[#2d4060]'
                          }`}
                        >
                          <Icon className="w-3 h-3" />
                          <span>{cat.name}</span>
                          <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-mono ${
                            isSelected ? 'bg-black/20 text-current' : 'bg-[#162032] text-slate-500'
                          }`}>
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </SectionCard>
            </AnimCard>

            {/* ── VIEW 1: CARDS ── */}
            {registryViewMode === 'cards' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono px-1">
                  <span>{filteredModels.length} models</span>
                  <span>Host: RTX 4060 (8GB)</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredModels.map((m, idx) => {
                    const isSelected = m.id === activeModelId;
                    const primaryCat = m.categories.find((c) => c !== 'all') || 'general';
                    const accentClass = CATEGORY_ACCENT[primaryCat] || '';
                    return (
                      <AnimCard key={m.id} delay={idx * 30}>
                        <div
                          className={`p-4 rounded-2xl border transition-all duration-200 flex flex-col h-full card-hover ${
                            isSelected
                              ? `bg-[#0f1b2d] border-blue-500/70 shadow-xl shadow-blue-900/20 ring-1 ring-blue-500/30`
                              : `bg-[#0f1b2d] border-[#1e2d42] hover:border-[#2d4060] shadow-xl shadow-black/20 ${accentClass}`
                          }`}
                        >
                          {/* Featured ribbon */}
                          {m.featured && (
                            <div className="flex items-center space-x-1 mb-2">
                              <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                              <span className="text-[10px] text-amber-400 font-mono font-semibold">
                                {m.featured_badge || 'Featured'}
                              </span>
                            </div>
                          )}

                          <div className="space-y-3 flex-1">
                            {/* Title row */}
                            <div className="flex items-start justify-between">
                              <div>
                                <h3 className="text-sm font-bold text-white leading-tight">{m.name}</h3>
                                <p className="text-[11px] font-mono text-slate-500 mt-0.5">
                                  {m.provider} · <span className="text-blue-400">{m.generation}</span>
                                </p>
                              </div>
                              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg bg-[#162032] text-slate-200 border border-[#1e2d42] flex-shrink-0 ml-2">
                                {m.parameters}
                              </span>
                            </div>

                            {m.role_description && (
                              <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{m.role_description}</p>
                            )}

                            {/* Specs */}
                            <div className="grid grid-cols-2 gap-1.5 bg-[#020617]/60 p-2.5 rounded-xl border border-[#1e2d42]/60">
                              {[
                                { l: 'QUANT',   v: m.quantization,                                      c: 'text-slate-200' },
                                { l: 'SIZE',    v: `${m.file_size_gb} GB`,                              c: 'text-slate-200' },
                                { l: 'VRAM',    v: `${m.recommended_vram_gb} GB`,                       c: 'text-blue-400' },
                                { l: 'CONTEXT', v: `${(m.max_context_length / 1024).toFixed(0)}k`,     c: 'text-slate-200' },
                              ].map(({ l, v, c }) => (
                                <div key={l}>
                                  <span className="text-[9px] text-slate-600 block uppercase tracking-wider">{l}</span>
                                  <span className={`font-mono text-[11px] font-semibold ${c}`}>{v}</span>
                                </div>
                              ))}
                            </div>

                            {/* Capability badges */}
                            <div className="flex flex-wrap gap-1">
                              {m.capabilities.vision && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-purple-950/60 border border-purple-800/40 text-purple-300 font-mono">vision</span>
                              )}
                              {m.capabilities.tool_calling && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-950/60 border border-emerald-800/40 text-emerald-300 font-mono">tools</span>
                              )}
                              {m.capabilities.code_generation && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-blue-950/60 border border-blue-800/40 text-blue-300 font-mono">coding</span>
                              )}
                              {m.capabilities.chain_of_thought && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-950/60 border border-amber-800/40 text-amber-300 font-mono">CoT</span>
                              )}
                              {m.capabilities.multilingual && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-teal-950/60 border border-teal-800/40 text-teal-300 font-mono">multilingual</span>
                              )}
                              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#162032] border border-[#1e2d42] text-slate-400 font-mono">
                                {m.license}
                              </span>
                            </div>
                          </div>

                          {/* Footer */}
                          <div className="mt-4 pt-3 border-t border-[#1e2d42] flex items-center justify-between">
                            <button
                              onClick={() => {
                                const snippet = JSON.stringify({ id: m.id, name: m.name, provider: m.provider, parameters: m.parameters, categories: m.categories.filter((c) => c !== 'all'), vision: !!m.capabilities.vision, tool_calling: !!m.capabilities.tool_calling, context: m.max_context_length, license: m.license, runtimes: m.runtimes }, null, 2);
                                copyToClipboard(snippet, `json-${m.id}`);
                              }}
                              className="text-[11px] text-slate-500 hover:text-slate-300 flex items-center space-x-1 font-mono transition-colors"
                            >
                              <Copy className="w-3 h-3" />
                              <span>{copiedField === `json-${m.id}` ? 'Copied' : 'Schema'}</span>
                            </button>
                            <button
                              onClick={() => {
                                setActiveModelId(m.id);
                                setActiveTab('control');
                                addLog(`Selected model: ${m.name} (${m.parameters}) into active engine runner.`, 'info');
                              }}
                              className={`text-xs px-4 py-1.5 rounded-lg font-semibold transition-all duration-200 ${
                                isSelected
                                  ? 'bg-emerald-600/80 text-white'
                                  : 'bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-900/30'
                              }`}
                            >
                              {isSelected ? '✓ Active' : 'Select'}
                            </button>
                          </div>
                        </div>
                      </AnimCard>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ── VIEW 2: MATRIX ── */}
            {registryViewMode === 'matrix' && (
              <AnimCard delay={0}>
                <SectionCard>
                  <div className="p-6 space-y-6">
                    <div>
                      <h3 className="text-sm font-mono font-bold tracking-wider uppercase text-blue-400">
                        AetherNode Capability Presentation Hierarchy
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">Models as functional capabilities, not raw parameter buckets.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {[
                        { icon: Code2, color: 'text-blue-400', title: 'CODING & TECHNICAL', sub: 'Autocomplete & Debugging', items: [
                          { name: 'Qwen2.5-Coder 3B Instruct', tag: '★ Recommended', tagColor: 'text-amber-400' },
                          { name: 'Qwen2.5-Coder 1.5B Instruct', tag: '⚡ Fast Autocomplete', tagColor: 'text-emerald-400' },
                          { name: 'Qwen3 4B Instruct (2026)', tag: 'General + Coding', tagColor: 'text-slate-400' },
                          { name: 'Granite 4.1 3B Instruct', tag: 'Coding & Tool Use', tagColor: 'text-slate-400' },
                          { name: 'DeepSeek-R1-Distill-Qwen 3B', tag: 'Reasoning Debugger', tagColor: 'text-purple-400' },
                        ]},
                        { icon: Cpu, color: 'text-indigo-400', title: 'GENERAL PURPOSE', sub: 'Everyday Assistant', items: [
                          { name: 'Qwen3 4B Instruct', tag: '★ Best All-Rounder', tagColor: 'text-amber-400' },
                          { name: 'Llama 3.2 3B Instruct', tag: 'Reliable Assistant', tagColor: 'text-slate-400' },
                          { name: 'Gemma 4 E4B (~4B eff)', tag: 'Compact Multimodal', tagColor: 'text-slate-400' },
                          { name: 'Qwen2.5 3B Instruct', tag: 'Proven Baseline', tagColor: 'text-slate-500' },
                          { name: 'Gemma 2 2B Instruct', tag: 'Lightweight Baseline', tagColor: 'text-slate-500' },
                        ]},
                        { icon: Brain, color: 'text-purple-400', title: 'REASONING & MATH', sub: 'Logic & Deduction', items: [
                          { name: 'Phi-4-mini 3.8B', tag: '★ Main Reasoning', tagColor: 'text-amber-400' },
                          { name: 'Phi-4-mini-reasoning 3.8B', tag: 'Dedicated Math Engine', tagColor: 'text-purple-400' },
                          { name: 'DeepSeek-R1-Distill-Qwen 3B', tag: 'Full CoT <think> Tokens', tagColor: 'text-slate-400' },
                          { name: 'Phi-3.5 Mini Instruct', tag: 'Legacy 128k Context', tagColor: 'text-slate-500' },
                        ]},
                        { icon: Eye, color: 'text-teal-400', title: 'VISION & TOOL AGENTS', sub: 'Multimodal & Tools', items: [
                          { name: 'Qwen3.5 4B Vision', tag: '★ Compact Multimodal', tagColor: 'text-amber-400' },
                          { name: 'Ministral 3 3B', tag: '★ Tool Use + Vision', tagColor: 'text-teal-400' },
                          { name: 'Granite 4.1 3B Instruct', tag: '★ Enterprise Tool Workflows', tagColor: 'text-emerald-400' },
                          { name: 'Gemma 4 E4B', tag: 'Multimodal Function Dispatch', tagColor: 'text-slate-400' },
                        ]},
                      ].map(({ icon: Icon, color, title, sub, items }) => (
                        <div key={title} className="p-4 bg-[#020617] rounded-xl border border-[#1e2d42] space-y-3">
                          <div className={`flex items-center justify-between ${color} font-bold text-xs border-b border-[#1e2d42] pb-2`}>
                            <div className="flex items-center space-x-2">
                              <Icon className="w-4 h-4" />
                              <span>{title}</span>
                            </div>
                            <span className="text-[10px] text-slate-500 font-normal">{sub}</span>
                          </div>
                          <div className="space-y-2">
                            {items.map(({ name, tag, tagColor }) => (
                              <div key={name} className="flex items-center justify-between">
                                <span className="text-xs text-slate-300 font-mono">{name}</span>
                                <span className={`text-[10px] font-mono ${tagColor}`}>{tag}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Hardware scaling */}
                    <div className="p-4 bg-[#020617] rounded-xl border border-[#1e2d42] space-y-3">
                      <div className="flex items-center justify-between text-xs text-amber-400 font-bold border-b border-[#1e2d42] pb-2">
                        <span>HARDWARE AUTO-DISCOVERY & SCALING TIERS</span>
                        <span className="text-slate-500 font-normal">Any model. Any hardware. Any runtime.</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 font-mono text-xs">
                        {[
                          { tier: '1B–2B', color: 'text-blue-400', hw: 'Edge / CPU / Pi', models: 'Llama 3.2 1B, Qwen3 1.7B, Qwen3 0.6B', active: false },
                          { tier: '3B–4B', color: 'text-emerald-400', hw: 'RTX 4060 (8GB)', models: 'Qwen3 4B, Phi-4-mini, Gemma 4, Ministral 3', active: true },
                          { tier: '7B–14B', color: 'text-purple-400', hw: 'RTX 4080 (16GB)', models: 'Qwen2.5 7B, Qwen2.5 14B, Phi-4 14B', active: false },
                          { tier: '32B', color: 'text-pink-400', hw: 'RTX 4090 (24GB)', models: 'Qwen2.5 32B (GPT-4 tier reasoning)', active: false },
                          { tier: '70B+', color: 'text-amber-400', hw: 'Mac Studio / Multi-GPU', models: 'Llama 3.3 70B Instruct', active: false },
                        ].map(({ tier, color, hw, models, active }) => (
                          <div
                            key={tier}
                            className={`p-3 rounded-xl border space-y-1.5 ${
                              active ? 'bg-blue-950/30 border-blue-600/40' : 'bg-[#0a1120] border-[#1e2d42]'
                            }`}
                          >
                            <span className={`${color} font-bold block`}>{tier} TIER{active ? ' (HOST)' : ''}</span>
                            <span className="text-slate-200 font-semibold block text-[11px]">{hw}</span>
                            <p className="text-[10px] text-slate-500">{models}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </SectionCard>
              </AnimCard>
            )}

            {/* ── VIEW 3: JSON ── */}
            {registryViewMode === 'json' && (
              <AnimCard delay={0}>
                <SectionCard>
                  <CardHeader
                    icon={FileCode2}
                    iconColor="text-blue-400"
                    title="models_registry.json — Live Schema Payload"
                    badge={
                      <button
                        onClick={() => {
                          const fullRegistry = {
                            version: '2.0.0',
                            registry_name: 'AetherNode Dynamic Model Catalogue',
                            models: REGISTERED_MODELS.map((m) => ({
                              id: m.id, name: m.name, provider: m.provider, parameters: m.parameters,
                              categories: m.categories.filter((c) => c !== 'all'),
                              vision: !!m.capabilities.vision, tool_calling: !!m.capabilities.tool_calling,
                              context: m.max_context_length, license: m.license, runtimes: m.runtimes,
                            })),
                          };
                          copyToClipboard(JSON.stringify(fullRegistry, null, 2), 'full-registry-json');
                        }}
                        className="text-[11px] px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-mono flex items-center space-x-1.5 transition-all"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{copiedField === 'full-registry-json' ? 'Copied!' : 'Copy Full Registry'}</span>
                      </button>
                    }
                  />
                  <div className="p-5">
                    <p className="text-xs text-slate-500 mb-3">
                      Decoupled dynamic schema — refresh model catalogue, HF endpoints, and quantization files without app rebuilds.
                    </p>
                    <pre className="p-4 bg-[#020617] rounded-xl text-xs font-mono text-slate-300 max-h-[550px] overflow-y-auto border border-[#0a1120] leading-relaxed">
                      {JSON.stringify({
                        version: '2.0.0',
                        registry_name: 'AetherNode Dynamic Model Catalogue',
                        total_models: REGISTERED_MODELS.length,
                        sample_entries: REGISTERED_MODELS.slice(0, 8).map((m) => ({
                          id: m.id, name: m.name, provider: m.provider, parameters: m.parameters,
                          categories: m.categories.filter((c) => c !== 'all'),
                          vision: !!m.capabilities.vision, tool_calling: !!m.capabilities.tool_calling,
                          context: m.max_context_length, license: m.license, runtimes: m.runtimes, hardware_tier: m.hardware_tier,
                        })),
                      }, null, 2)}
                    </pre>
                  </div>
                </SectionCard>
              </AnimCard>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            TAB 3 — AI CHAT (Full ChatGPT-style interface)
        ══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'playground' && (
          <div className="flex gap-4" style={{ height: 'calc(100vh - 160px)', minHeight: '560px' }}>

            {/* ── Sidebar: Chat Sessions ───────────────────────────────── */}
            <div className="w-60 flex-shrink-0 flex flex-col gap-2">
              <button
                onClick={createNewChat}
                className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-lg shadow-blue-900/30 transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>New Chat</span>
              </button>

              <div className="flex-1 overflow-y-auto space-y-1 pr-0.5">
                {chatSessions.map(session => (
                  <div
                    key={session.id}
                    onClick={() => { setActiveChatId(session.id); setStreamingContent(''); }}
                    className={`group relative flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-pointer text-xs transition-all ${
                      session.id === activeChatId
                        ? 'bg-[#162032] border border-blue-700/50 text-white'
                        : 'text-slate-400 hover:bg-[#0f1b2d] hover:text-white border border-transparent'
                    }`}
                  >
                    <Brain className="w-3.5 h-3.5 flex-shrink-0 text-blue-400" />
                    <div className="flex-1 min-w-0">
                      <p className="truncate font-medium">{session.title}</p>
                      <p className="text-[10px] text-slate-500 font-mono">
                        {session.messages.length} msg{session.messages.length !== 1 ? 's' : ''} · {new Date(session.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      onClick={e => { e.stopPropagation(); deleteChat(session.id); }}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-rose-900/40 text-rose-400 transition-all flex-shrink-0"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Engine status in sidebar */}
              <div className="p-3 rounded-xl bg-[#0f1b2d] border border-[#1e2d42] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Engine</span>
                  <StatusDot active={isEngineRunning} pulse={isEngineRunning} />
                </div>
                <p className="text-[11px] font-semibold text-white truncate">{REGISTERED_MODELS.find(m => m.id === activeModelId)?.name || activeModelId}</p>
                {!isEngineRunning && (
                  <button
                    onClick={() => setActiveTab('control')}
                    className="w-full text-[10px] py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 border border-blue-700/40 transition-all"
                  >
                    Boot a Model →
                  </button>
                )}
              </div>
            </div>

            {/* ── Main Chat Area ───────────────────────────────────────── */}
            <div className="flex-1 flex flex-col min-w-0 rounded-2xl border border-[#1e2d42] bg-[#0f1b2d] overflow-hidden">

              {/* Header bar */}
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#1e2d42] flex-shrink-0">
                <div className="flex items-center space-x-3">
                  <div className="p-1.5 rounded-lg bg-[#162032] border border-[#1e2d42] text-blue-400">
                    <Brain className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-white">{activeChat?.title || 'New Chat'}</h2>
                    <p className="text-[10px] text-slate-500 font-mono">
                      {REGISTERED_MODELS.find(m => m.id === activeModelId)?.name || activeModelId} · {activeChat?.messages.length || 0} messages
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {/* System prompt toggle */}
                  <button
                    onClick={() => setShowSystemPrompt(v => !v)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all flex items-center space-x-1.5 ${
                      showSystemPrompt ? 'bg-indigo-900/40 border-indigo-700/50 text-indigo-300' : 'bg-[#162032] border-[#1e2d42] text-slate-400 hover:text-white'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>System</span>
                  </button>
                  <div className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-[#162032] border border-[#1e2d42]">
                    <Brain className="w-3 h-3 text-violet-400" />
                    <span className="text-[11px] text-slate-400">Model:</span>
                    <select
                      value={activeChat?.modelId || activeModelId}
                      onChange={(e) => {
                        const nextModelId = e.target.value;
                        setActiveModelId(nextModelId);
                        setChatSessions(prev => prev.map(s => s.id === activeChatId ? { ...s, modelId: nextModelId } : s));
                      }}
                      className="bg-transparent text-[11px] text-slate-200 focus:outline-none font-mono"
                    >
                      {REGISTERED_MODELS.map((model) => (
                        <option key={model.id} value={model.id} className="bg-[#162032] text-slate-200">
                          {model.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  {/* Temperature */}
                  <div className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-[#162032] border border-[#1e2d42]">
                    <Zap className="w-3 h-3 text-amber-400" />
                    <span className="text-[11px] text-slate-400">Temp:</span>
                    <input
                      type="range" min="0" max="2" step="0.05"
                      value={chatTemperature}
                      onChange={e => setChatTemperature(parseFloat(e.target.value))}
                      className="w-16 h-1 accent-blue-500"
                    />
                    <span className="text-[11px] text-blue-400 font-mono w-6">{chatTemperature.toFixed(1)}</span>
                  </div>
                  {/* Clear current chat */}
                  <button
                    onClick={() => setChatSessions(prev => prev.map(s => s.id === activeChatId ? { ...s, messages: [], title: 'New Chat' } : s))}
                    className="p-2 rounded-lg bg-[#162032] border border-[#1e2d42] text-slate-400 hover:text-rose-400 hover:border-rose-800 transition-all"
                    title="Clear chat"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* System prompt panel */}
              {showSystemPrompt && (
                <div className="px-5 py-3 border-b border-[#1e2d42] bg-indigo-950/20 flex-shrink-0">
                  <label className="text-[10px] text-indigo-400 font-mono uppercase tracking-wider block mb-1.5">System Prompt</label>
                  <textarea
                    rows={2}
                    value={chatSystemPrompt}
                    onChange={e => setChatSystemPrompt(e.target.value)}
                    className="w-full bg-[#020617] border border-indigo-800/40 text-slate-200 text-xs rounded-xl p-2.5 focus:outline-none resize-none"
                    placeholder="Set AI persona, constraints, or context..."
                  />
                </div>
              )}

              {/* Messages area */}
              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
                {(!activeChat?.messages.length && !streamingContent) && (
                  <div className="flex flex-col items-center justify-center h-full text-center space-y-3">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-900/60 to-indigo-900/60 border border-blue-700/30 flex items-center justify-center">
                      <Brain className="w-7 h-7 text-blue-400" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        {isEngineRunning ? 'Start a conversation' : 'Engine not running'}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">
                        {isEngineRunning
                          ? `${REGISTERED_MODELS.find(m => m.id === activeModelId)?.name || activeModelId} is ready to chat`
                          : 'Go to Control Center to boot a model first'}
                      </p>
                    </div>
                    {!isEngineRunning && (
                      <button onClick={() => setActiveTab('control')} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-all">
                        Open Control Center
                      </button>
                    )}
                  </div>
                )}

                {activeChat?.messages.map((msg) => (
                  <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {msg.role === 'assistant' && (
                      <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-blue-700 to-indigo-700 flex items-center justify-center flex-shrink-0 mt-0.5 shadow-lg shadow-blue-900/30">
                        <Brain className="w-3.5 h-3.5 text-white" />
                      </div>
                    )}
                    <div className={`max-w-[72%] space-y-1 ${
                      msg.role === 'user' ? 'items-end' : 'items-start'
                    } flex flex-col`}>
                      <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-blue-600 text-white rounded-tr-sm'
                          : msg.aborted
                          ? 'bg-[#1a1a2e] border border-amber-800/40 text-slate-200 rounded-tl-sm'
                          : 'bg-[#162032] border border-[#1e2d42] text-slate-200 rounded-tl-sm'
                      }`}>
                        {msg.content || <span className="italic text-slate-400">Empty response</span>}
                        {msg.aborted && <span className="block text-[10px] text-amber-400 mt-1.5 font-mono">⚠ Generation stopped</span>}
                      </div>
                      <div className={`flex items-center gap-2 text-[10px] text-slate-500 font-mono px-1 ${
                        msg.role === 'user' ? 'justify-end' : 'justify-start'
                      }`}>
                        <span>{msg.timestamp}</span>
                        {msg.model && <span className="text-blue-500">· {REGISTERED_MODELS.find(m => m.id === msg.model)?.name || msg.model}</span>}
                        {msg.durationMs != null && <span>· {(msg.durationMs / 1000).toFixed(1)}s</span>}
                        {msg.tokenCount != null && <span>· ~{msg.tokenCount} tokens</span>}
                        {msg.role === 'assistant' && (
                          <button
                            onClick={() => navigator.clipboard.writeText(msg.content)}
                            className="hover:text-white transition-colors"
                            title="Copy"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                    {msg.role === 'user' && (
                      <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-slate-700 to-slate-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-[10px] font-bold text-white">U</span>
                      </div>
                    )}
                  </div>
                ))}

                {/* Streaming assistant reply */}
                {isGenerating && streamingContent !== undefined && (
                  <div className="flex gap-3 justify-start">
                    <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-blue-700 to-indigo-700 flex items-center justify-center flex-shrink-0 mt-0.5 shadow-lg shadow-blue-900/30 animate-pulse">
                      <Brain className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div className="max-w-[72%]">
                      <div className="rounded-2xl rounded-tl-sm px-4 py-3 bg-[#162032] border border-[#1e2d42] text-sm text-slate-200 leading-relaxed">
                        {streamingContent || <span className="flex items-center gap-1.5 text-slate-400 italic"><RefreshCw className="w-3 h-3 animate-spin" /> Thinking...</span>}
                        {streamingContent && <span className="inline-block w-0.5 h-4 bg-blue-400 animate-pulse ml-0.5 align-middle" />}
                      </div>
                    </div>
                  </div>
                )}

                {isGenerating && !streamingContent && (
                  <div className="flex gap-3 justify-start">
                    <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-blue-700 to-indigo-700 flex items-center justify-center flex-shrink-0 animate-pulse">
                      <Brain className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div className="rounded-2xl rounded-tl-sm px-4 py-3 bg-[#162032] border border-[#1e2d42]">
                      <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </div>
                )}

                <div ref={chatBottomRef} />
              </div>

              {/* Input bar */}
              <div className="px-4 py-3 border-t border-[#1e2d42] flex-shrink-0">
                {!isEngineRunning && (
                  <div className="mb-2 px-3 py-2 rounded-xl bg-amber-950/30 border border-amber-800/40 flex items-center space-x-2">
                    <Server className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                    <span className="text-[11px] text-amber-400">Engine offline — <button onClick={() => setActiveTab('control')} className="underline hover:text-amber-300">boot a model</button> in Control Center</span>
                  </div>
                )}
                <div className="flex items-end gap-2">
                  <textarea
                    ref={chatInputRef}
                    rows={1}
                    value={chatInput}
                    onChange={e => { setChatInput(e.target.value); e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 140) + 'px'; }}
                    onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendChat(); } }}
                    disabled={isGenerating || !isEngineRunning}
                    placeholder={isEngineRunning ? 'Message AI… (Enter to send, Shift+Enter for newline)' : 'Boot a model to start chatting…'}
                    className="flex-1 bg-[#020617] border border-[#1e2d42] focus:border-blue-600/50 text-slate-200 text-sm rounded-xl px-4 py-3 focus:outline-none transition-all resize-none overflow-hidden disabled:opacity-50"
                    style={{ minHeight: '48px', maxHeight: '140px' }}
                  />
                  {isGenerating ? (
                    <button
                      onClick={stopGeneration}
                      className="flex-shrink-0 w-11 h-11 rounded-xl bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center shadow-lg shadow-rose-900/40 transition-all"
                      title="Stop generation"
                    >
                      <Square className="w-4 h-4 fill-white" />
                    </button>
                  ) : (
                    <button
                      onClick={handleSendChat}
                      disabled={!chatInput.trim() || !isEngineRunning}
                      className="flex-shrink-0 w-11 h-11 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:bg-[#162032] disabled:text-slate-600 text-white flex items-center justify-center shadow-lg shadow-blue-900/30 transition-all"
                      title="Send"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <p className="text-[10px] text-slate-600 mt-1.5 px-1 font-mono">
                  {activeModelId} · temp {chatTemperature.toFixed(2)} · {isEngineRunning ? 'Online' : 'Offline'} · {concurrencyActive}/2 active
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            TAB 4 — HARDWARE BENCHMARK & TESTER
        ══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'benchmark' && (
          <div className="space-y-6">
            <AnimCard delay={0}>
              <SectionCard>
                <div className="p-6 space-y-5">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1e2d42] pb-5">
                    <div>
                      <div className="flex items-center space-x-2">
                        <h2 className="text-base font-semibold text-white">Hardware Capability Tester & Benchmark</h2>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-900/60 border border-blue-700/40 text-blue-300">
                          Automated Diagnostic
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Runs CPU compute tests, probes system RAM, inspects GPU VRAM (NVIDIA), and measures disk R/W speed to calculate your PC's capability score (0–100).
                      </p>
                    </div>
                    <button
                      onClick={handleRunBenchmark}
                      disabled={isBenchmarking}
                      className={`px-5 py-3 rounded-xl text-xs font-semibold flex items-center space-x-2 transition-all duration-200 ${
                        isBenchmarking
                          ? 'bg-blue-800/60 text-blue-300 cursor-not-allowed'
                          : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-600/30'
                      }`}
                    >
                      {isBenchmarking ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Gauge className="w-4 h-4" />}
                      <span>{isBenchmarking ? 'Running Hardware Probes...' : 'Run Capability Benchmark'}</span>
                    </button>
                  </div>

                  {benchmarkResult ? (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                      {/* Gauge & Score */}
                      <div className="lg:col-span-5 space-y-4">
                        <div className="p-6 rounded-2xl bg-[#020617] border border-[#1e2d42] flex flex-col items-center justify-center text-center">
                          <div className="text-4xl font-bold font-mono text-white mb-1">{benchmarkResult.score}</div>
                          <div className="text-[10px] text-slate-500 font-mono mb-3">/ 100 HARDWARE SCORE</div>
                          <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-800/40 inline-block">
                            {benchmarkResult.tier?.name} Tier ({benchmarkResult.tier?.label})
                          </span>
                        </div>

                        {/* Metric breakdown */}
                        <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                          <div className="p-3 bg-[#020617] border border-[#1e2d42] rounded-xl space-y-1">
                            <span className="text-[10px] text-slate-500 block">CPU THREADS</span>
                            <span className="text-white font-bold text-sm">{benchmarkResult.metrics?.cpu?.threads} Threads</span>
                          </div>
                          <div className="p-3 bg-[#020617] border border-[#1e2d42] rounded-xl space-y-1">
                            <span className="text-[10px] text-slate-500 block">SYSTEM RAM</span>
                            <span className="text-blue-400 font-bold text-sm">{benchmarkResult.metrics?.ram?.available_gb} GB Free / {benchmarkResult.metrics?.ram?.total_gb} GB</span>
                          </div>
                          <div className="p-3 bg-[#020617] border border-[#1e2d42] rounded-xl space-y-1">
                            <span className="text-[10px] text-slate-500 block">NVIDIA VRAM</span>
                            <span className="text-emerald-400 font-bold text-sm">
                              {benchmarkResult.metrics?.vram?.vram_gb > 0 ? `${benchmarkResult.metrics.vram.vram_gb} GB` : 'CPU Mode'}
                            </span>
                          </div>
                          <div className="p-3 bg-[#020617] border border-[#1e2d42] rounded-xl space-y-1">
                            <span className="text-[10px] text-slate-500 block">DISK READ SPEED</span>
                            <span className="text-purple-400 font-bold text-sm">{benchmarkResult.metrics?.disk?.read_mb_s} MB/s</span>
                          </div>
                        </div>
                      </div>

                      {/* Tiered Model Recommendations */}
                      <div className="lg:col-span-7 space-y-4">
                        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                          Recommendations
                        </h3>

                        <div className="space-y-3">
                          {[
                            { badge: '⚡ Very Easy / Lowest Load', color: 'border-blue-600/50 bg-blue-950/30', modelId: benchmarkResult.recommendations?.easy },
                            { badge: '★ Optimal Recommended', color: 'border-emerald-600/50 bg-emerald-950/30', modelId: benchmarkResult.recommendations?.recommended },
                            { badge: '🔥 Maximum Capability Limit', color: 'border-amber-600/50 bg-amber-950/30', modelId: benchmarkResult.recommendations?.maximum },
                          ].map(({ badge, color, modelId }) => {
                            const modelSpec = REGISTERED_MODELS.find((m) => m.id === modelId);
                            if (!modelSpec) return null;
                            const downloaded = isModelDownloaded(modelSpec.id);
                            return (
                              <div key={modelId} className={`p-4 rounded-xl border ${color} space-y-2`}>
                                <div className="flex items-center justify-between">
                                  <span className="text-[11px] font-mono font-bold text-white">{badge}</span>
                                  {downloaded && (
                                    <span className="text-[10px] font-mono text-emerald-400 font-semibold flex items-center space-x-1">
                                      <CheckCircle2 className="w-3 h-3" />
                                      <span>Downloaded</span>
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center justify-between">
                                  <div>
                                    <h4 className="text-sm font-bold text-white">{modelSpec.name}</h4>
                                    <p className="text-[11px] text-slate-400">{modelSpec.provider} · {modelSpec.parameters} · {modelSpec.file_size_gb} GB</p>
                                  </div>
                                  {!isEngineRunning && (
                                    <button
                                      onClick={() => {
                                        setActiveModelId(modelSpec.id);
                                        setActiveTab('control');
                                        if (downloaded) {
                                          handleBootEngine(modelSpec.id);
                                        } else {
                                          handleDownloadAndRun(modelSpec.id);
                                        }
                                      }}
                                      className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center space-x-1"
                                    >
                                      <span>{downloaded ? 'Boot' : 'Download'}</span>
                                      <ArrowRight className="w-3 h-3" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-12 space-y-3">
                      <Gauge className="w-12 h-12 text-slate-600 mx-auto animate-pulse" />
                      <p className="text-slate-400 text-xs">Click "Run Capability Benchmark" above to test your hardware specs and get precise recommendations.</p>
                    </div>
                  )}
                </div>
              </SectionCard>
            </AnimCard>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            TAB 5 — OFFLINE P2P GUIDE
        ══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'guide' && (
          <div className="space-y-5">
            <AnimCard delay={0}>
              <SectionCard>
                <div className="p-6">
                  <h2 className="text-lg font-bold text-white">Zero-Internet Direct Cable Connection Guide</h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Link your GPU workstation to your developer laptop with 100% offline gigabit speed via RFC 3927.
                  </p>
                </div>
              </SectionCard>
            </AnimCard>

            {/* Topology Diagram */}
            <AnimCard delay={60}>
              <div className="p-5 rounded-2xl bg-[#0a1120] border border-[#1e2d42] flex flex-col md:flex-row items-center justify-center gap-4 md:gap-0">
                {/* Host Box */}
                <div className="p-4 bg-blue-950/50 border border-blue-700/50 rounded-2xl text-center shadow-xl shadow-blue-900/20 min-w-[160px]">
                  <div className="flex justify-center mb-2">
                    <div className="p-2 rounded-xl bg-blue-600/30 border border-blue-500/30">
                      <Server className="w-6 h-6 text-blue-300" />
                    </div>
                  </div>
                  <span className="text-white font-bold text-sm block">AetherNode Host</span>
                  <span className="text-[11px] text-blue-300">GPU Rig / Desktop</span>
                  <span className="text-[11px] text-emerald-400 block mt-1 font-mono">169.254.88.10:8000</span>
                </div>

                {/* Cable Line */}
                <div className="flex flex-col md:flex-row items-center mx-4 md:mx-6">
                  <div className="hidden md:block h-[2px] w-16 topo-line bg-blue-800/50 rounded-full" />
                  <div className="md:hidden w-[2px] h-10 topo-line bg-blue-800/50 rounded-full" />
                  <div className="mx-3 text-center">
                    <div className="text-[10px] font-mono font-bold text-blue-400 uppercase tracking-wider whitespace-nowrap">
                      RJ-45 Patch Cable
                    </div>
                    <div className="text-[10px] text-slate-600 whitespace-nowrap">Auto-MDIX · Zero Router · 1 Gbps</div>
                  </div>
                  <div className="hidden md:block h-[2px] w-16 topo-line bg-blue-800/50 rounded-full" />
                  <div className="md:hidden w-[2px] h-10 topo-line bg-blue-800/50 rounded-full" />
                </div>

                {/* Client Box */}
                <div className="p-4 bg-[#162032] border border-[#2d4060] rounded-2xl text-center min-w-[160px]">
                  <div className="flex justify-center mb-2">
                    <div className="p-2 rounded-xl bg-[#1e2d42] border border-[#2d4060]">
                      <Laptop className="w-6 h-6 text-slate-400" />
                    </div>
                  </div>
                  <span className="text-white font-bold text-sm block">Secondary Laptop</span>
                  <span className="text-[11px] text-slate-400">Client / Developer</span>
                  <span className="text-[11px] text-amber-400 block mt-1 font-mono">169.254.x.x (DHCP-less)</span>
                </div>
              </div>
            </AnimCard>

            {/* Steps */}
            <div className="space-y-4">
              {[
                {
                  n: 1,
                  title: 'Plug the Physical RJ-45 Ethernet Cable',
                  body: (
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Connect any regular Ethernet cable directly between the two machines. Modern NICs use{' '}
                      <strong className="text-slate-200">Auto-MDIX</strong> — no crossover cable needed. Within 5–10 seconds, both OSes self-assign a link-local address in the{' '}
                      <code className="text-blue-300 font-mono bg-blue-950/30 px-1.5 py-0.5 rounded">169.254.0.0/16</code> subnet per RFC 3927.
                    </p>
                  ),
                },
                {
                  n: 2,
                  title: 'Copy the Host Base URL & Bearer Key',
                  body: (
                    <div className="space-y-2">
                      <p className="text-xs text-slate-400 leading-relaxed">
                        From the AetherNode Control Center, select the interface matching{' '}
                        <code className="text-blue-300 font-mono bg-blue-950/30 px-1.5 py-0.5 rounded">169.254.x.x</code>. Copy the Base URL and Bearer token:
                      </p>
                      <div className="font-mono text-[11px] bg-[#020617] p-3 rounded-xl border border-[#1e2d42] space-y-1">
                        <div>Base URL: <span className="text-emerald-400">http://169.254.88.10:8000/v1</span></div>
                        <div>API Key: <span className="text-amber-400">sk-local-...</span></div>
                      </div>
                    </div>
                  ),
                },
                {
                  n: 3,
                  title: 'Initiate Inferences from the Secondary Laptop',
                  body: (
                    <div className="space-y-2">
                      <p className="text-xs text-slate-400">
                        Drop the endpoint into standard Python or tools like LibreChat, OpenWebUI, Continue.dev, or Cursor:
                      </p>
                      <div className="bg-[#020617] rounded-xl border border-[#1e2d42] overflow-hidden">
                        <div className="flex items-center justify-between px-4 py-2 border-b border-[#1e2d42]">
                          <span className="text-[10px] font-mono text-slate-500">Python client</span>
                          <CopyButton
                            text={`from openai import OpenAI\n\nclient = OpenAI(\n    base_url="http://169.254.88.10:8000/v1",\n    api_key="sk-local-YOUR_KEY"\n)\n\nstream = client.chat.completions.create(\n    model="qwen3-4b",\n    messages=[{"role": "user", "content": "Explain offline P2P routing."}],\n    stream=True\n)\n\nfor chunk in stream:\n    print(chunk.choices[0].delta.content or "", end="")`}
                            fieldKey="guide-code"
                            copiedField={copiedField}
                            onCopy={copyToClipboard}
                          />
                        </div>
                        <div className="p-4 font-mono text-xs leading-6">
                          {[
                            [{ t: 'kw', v: 'from ' }, { t: 'pl', v: 'openai ' }, { t: 'kw', v: 'import ' }, { t: 'ty', v: 'OpenAI' }],
                            [],
                            [{ t: 'pl', v: 'client ' }, { t: 'op', v: '= ' }, { t: 'fn', v: 'OpenAI' }, { t: 'op', v: '(' }],
                            [{ t: 'pl', v: '    base_url' }, { t: 'op', v: '=' }, { t: 'str', v: '"http://169.254.88.10:8000/v1"' }, { t: 'op', v: ',' }],
                            [{ t: 'pl', v: '    api_key' }, { t: 'op', v: '=' }, { t: 'str', v: '"sk-local-YOUR_KEY"' }],
                            [{ t: 'op', v: ')' }],
                            [],
                            [{ t: 'pl', v: 'stream ' }, { t: 'op', v: '= ' }, { t: 'pl', v: 'client.chat.completions' }, { t: 'op', v: '.' }, { t: 'fn', v: 'create' }, { t: 'op', v: '(' }],
                            [{ t: 'pl', v: '    model' }, { t: 'op', v: '=' }, { t: 'str', v: '"qwen3-4b"' }, { t: 'op', v: ',' }],
                            [{ t: 'pl', v: '    messages' }, { t: 'op', v: '=[{' }, { t: 'str', v: '"role"' }, { t: 'op', v: ': ' }, { t: 'str', v: '"user"' }, { t: 'op', v: ', ' }, { t: 'str', v: '"content"' }, { t: 'op', v: ': ' }, { t: 'str', v: '"Explain offline P2P routing."' }, { t: 'op', v: '}],' }],
                            [{ t: 'pl', v: '    stream' }, { t: 'op', v: '=' }, { t: 'kw', v: 'True' }],
                            [{ t: 'op', v: ')' }],
                            [],
                            [{ t: 'kw', v: 'for ' }, { t: 'pl', v: 'chunk ' }, { t: 'kw', v: 'in ' }, { t: 'pl', v: 'stream' }, { t: 'op', v: ':' }],
                            [{ t: 'pl', v: '    ' }, { t: 'fn', v: 'print' }, { t: 'op', v: '(chunk.choices[' }, { t: 'num', v: '0' }, { t: 'op', v: '].delta.content ' }, { t: 'kw', v: 'or ' }, { t: 'str', v: '""' }, { t: 'op', v: ', end=' }, { t: 'str', v: '""' }, { t: 'op', v: ')' }],
                          ].map((line, i) => renderCodeLine(line as CodeToken[], i))}
                        </div>
                      </div>
                    </div>
                  ),
                },
              ].map(({ n, title, body }, idx) => (
                <AnimCard key={n} delay={idx * 80}>
                  <SectionCard>
                    <div className="p-5 space-y-3">
                      <h3 className="text-sm font-bold text-white flex items-center space-x-3">
                        <span className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold flex-shrink-0 shadow-lg shadow-blue-600/30">
                          {n}
                        </span>
                        <span>{title}</span>
                      </h3>
                      <div className="pl-10">{body}</div>
                    </div>
                  </SectionCard>
                </AnimCard>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#1e2d42] py-3 px-6 text-center">
        <p className="text-[11px] text-slate-600 font-mono">
          AetherNode v2.0-registry · 100% offline · Zero telemetry · FastAPI + llama-server + RFC 3927
        </p>
      </footer>
    </div>
  );
}
