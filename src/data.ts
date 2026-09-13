import { CategoryInfo, HardwareTier, ModelSpec, NetworkInterfaceInfo } from './types';

export const INITIAL_INTERFACES: NetworkInterfaceInfo[] = [
  {
    name: 'eth0 (Direct Link-Local)',
    ip: '169.254.88.10',
    interface_type: 'direct_ethernet',
    description: 'Direct P2P Link (No router or switch needed — Auto-IP RFC 3927)',
    speed: '1.0 Gbps Full-Duplex',
  },
  {
    name: 'wlan0 (Local Subnet)',
    ip: '192.168.1.145',
    interface_type: 'lan',
    description: 'Local Wi-Fi Switch / Offline LAN Subnet',
    speed: '433 Mbps',
  },
  {
    name: 'lo (Loopback)',
    ip: '127.0.0.1',
    interface_type: 'loopback',
    description: 'Localhost IPC (Current device only)',
    speed: 'Virtual Host Bus',
  },
];

export const CATEGORIES: CategoryInfo[] = [
  { id: 'all', name: 'All Models', description: 'Browse entire AetherNode dynamic catalogue' },
  { id: 'featured', name: '★ Featured', description: 'Curated 2026 flagship recommendations for instant node deployment' },
  { id: 'coding', name: 'Coding & Technical', description: 'Lightweight workhorses, code autocompletion, refactoring & debugging' },
  { id: 'general', name: 'General Purpose', description: 'Daily conversational assistants with broad knowledge and fast responses' },
  { id: 'reasoning', name: 'Reasoning & Math', description: 'Chain-of-thought, logical deduction, formal proofs & synthetic reasoning' },
  { id: 'vision', name: 'Vision / Multimodal', description: 'Visual question answering, OCR, chart parsing & document extraction' },
  { id: 'creative', name: 'Creative & Writing', description: 'Expressive prose, fiction storytelling, persona roleplay & uncensored dialogue' },
  { id: 'agents', name: 'Tool Calling / Agents', description: 'Strict JSON schemas, multi-step tool use, function execution & autonomous agents' },
  { id: 'multilingual', name: 'Multilingual', description: 'Deep cross-lingual representations across 30+ languages' },
  { id: 'ultra_light', name: 'Ultra-Light / Edge', description: 'Sub-2B models optimized for low-spec CPUs, Raspberry Pi & high-velocity routing' },
  { id: 'enterprise', name: 'Enterprise / Structured', description: 'Audited licenses, strict schema enforcement, RAG & corporate workflows' },
  { id: 'legacy', name: 'Legacy / Compatibility', description: 'Stable previous-generation baselines for compatibility verification' },
];

export const HARDWARE_TIERS: HardwareTier[] = [
  {
    id: 'all',
    name: 'All Hardware Tiers',
    vram_range: 'Any VRAM',
    max_params: 'All Sizes',
    recommended_for: 'Full model library exploration',
    example_hardware: 'Any detected hardware',
  },
  {
    id: 'tier_edge',
    name: 'Edge / CPU / Raspberry Pi',
    vram_range: 'CPU / < 4GB VRAM',
    max_params: '0.5B – 2B',
    recommended_for: 'Ultra-fast autocomplete, zero-GPU setups, edge gateways',
    example_hardware: 'Raspberry Pi 5, Intel i5/i7 CPU, N100, 4GB RAM',
  },
  {
    id: 'tier_entry_gpu',
    name: 'RTX 4060 / 8GB VRAM (Active)',
    vram_range: '6GB – 8GB VRAM',
    max_params: '3B – 7B',
    recommended_for: 'Main consumer desktop nodes, full GPU offload for 3B-4B 2026 models',
    example_hardware: 'RTX 4060 8GB, RTX 3060 12GB, Apple M1/M2 16GB',
    detected: true,
  },
  {
    id: 'tier_mid_gpu',
    name: 'RTX 4080 / 16GB VRAM',
    vram_range: '12GB – 16GB VRAM',
    max_params: '7B – 14B',
    recommended_for: 'Mid-range workstation nodes, heavy reasoning & long context',
    example_hardware: 'RTX 4080 16GB, RTX 4070 Ti Super 16GB, Apple M2 Pro 32GB',
  },
  {
    id: 'tier_enthusiast',
    name: 'RTX 4090 / 24GB VRAM',
    vram_range: '24GB VRAM',
    max_params: '14B – 32B',
    recommended_for: 'Enthusiast nodes, GPT-4 grade local 32B models with 32k context',
    example_hardware: 'RTX 4090 24GB, RTX 3090 24GB, Apple M3 Max 36GB-64GB',
  },
  {
    id: 'tier_workstation',
    name: 'Mac Studio / Multi-GPU (70B+)',
    vram_range: '48GB – 128GB+ Unified',
    max_params: '70B – 120B+',
    recommended_for: 'High-throughput cluster node, frontier open-weight models',
    example_hardware: 'Mac Studio M2/M3 Ultra 128GB, Dual RTX 4090, 4x RTX 3090',
  },
];

export const REGISTERED_MODELS: ModelSpec[] = [
  {
    "id": "qwen2.5-7b-instruct",
    "name": "Qwen 2.5 7B Instruct",
    "provider": "Alibaba Cloud",
    "generation": "2025/2026",
    "featured": true,
    "featured_badge": "⭐ Best General Flagship",
    "parameters": "7.6B",
    "hf_repo_id": "bartowski/Qwen2.5-7B-Instruct-GGUF",
    "hf_filename": "Qwen2.5-7B-Instruct-Q4_K_M.gguf",
    "file_size_gb": 4.36,
    "quantization": "Q4_K_M",
    "recommended_vram_gb": 6.0,
    "min_ram_gb": 8.0,
    "hardware_tier": "tier_entry_gpu",
    "max_context_length": 32768,
    "default_context_length": 8192,
    "context": 32768,
    "license": "Apache-2.0",
    "runtimes": [
      "llama.cpp",
      "ollama"
    ],
    "categories": [
      "featured",
      "general",
      "coding",
      "multilingual",
      "creative",
      "agents"
    ],
    "capabilities": {
      "chat": true,
      "vision": false,
      "tool_calling": true,
      "json_mode": true,
      "code_generation": true,
      "reasoning": true,
      "multilingual": true
    },
    "role_description": "Flagship 7B all-rounder with native tool calling, coding depth, and multilingual mastery.",
    "runtime_flags": {
      "gpu_layers": 99,
      "threads": 8,
      "flash_attn": true
    }
  },
  {
    "id": "deepseek-r1-distill-qwen-7b",
    "name": "DeepSeek-R1-Distill-Qwen 7B",
    "provider": "DeepSeek",
    "generation": "2025/2026",
    "featured": true,
    "featured_badge": "⭐ Frontier Reasoning (CoT)",
    "parameters": "7.6B",
    "hf_repo_id": "bartowski/DeepSeek-R1-Distill-Qwen-7B-GGUF",
    "hf_filename": "DeepSeek-R1-Distill-Qwen-7B-Q4_K_M.gguf",
    "file_size_gb": 4.36,
    "quantization": "Q4_K_M",
    "recommended_vram_gb": 6.0,
    "min_ram_gb": 8.0,
    "hardware_tier": "tier_entry_gpu",
    "max_context_length": 32768,
    "default_context_length": 8192,
    "context": 32768,
    "license": "MIT",
    "runtimes": [
      "llama.cpp",
      "ollama"
    ],
    "categories": [
      "featured",
      "reasoning",
      "coding",
      "enterprise"
    ],
    "capabilities": {
      "chat": true,
      "vision": false,
      "tool_calling": true,
      "json_mode": true,
      "code_generation": true,
      "mathematical_reasoning": true,
      "chain_of_thought": true
    },
    "role_description": "Breakthrough chain-of-thought synthetic reasoning and mathematical deduction model.",
    "runtime_flags": {
      "gpu_layers": 99,
      "threads": 8,
      "flash_attn": true
    }
  },
  {
    "id": "phi-4-mini",
    "name": "Phi-4-mini 3.8B",
    "provider": "Microsoft",
    "generation": "2025/2026",
    "featured": true,
    "featured_badge": "⭐ High-Density Reasoning",
    "parameters": "3.8B",
    "hf_repo_id": "unsloth/Phi-4-mini-instruct-GGUF",
    "hf_filename": "Phi-4-mini-instruct-Q4_K_M.gguf",
    "file_size_gb": 2.32,
    "quantization": "Q4_K_M",
    "recommended_vram_gb": 4.0,
    "min_ram_gb": 6.0,
    "hardware_tier": "tier_entry_gpu",
    "max_context_length": 16384,
    "default_context_length": 8192,
    "context": 16384,
    "license": "MIT",
    "runtimes": [
      "llama.cpp",
      "ollama"
    ],
    "categories": [
      "featured",
      "reasoning",
      "coding",
      "enterprise"
    ],
    "capabilities": {
      "chat": true,
      "vision": false,
      "tool_calling": true,
      "json_mode": true,
      "code_generation": true,
      "mathematical_reasoning": true
    },
    "role_description": "Microsoft's high-efficiency synthetic reasoning and logic architecture.",
    "runtime_flags": {
      "gpu_layers": 99,
      "threads": 8,
      "flash_attn": true
    }
  },
  {
    "id": "qwen2-vl-2b",
    "name": "Qwen2-VL 2B Vision",
    "provider": "Alibaba Cloud",
    "generation": "2025/2026",
    "featured": true,
    "featured_badge": "⭐ Compact Multimodal",
    "parameters": "2.2B",
    "hf_repo_id": "bartowski/Qwen2-VL-2B-Instruct-GGUF",
    "hf_filename": "Qwen2-VL-2B-Instruct-Q4_K_M.gguf",
    "file_size_gb": 0.92,
    "quantization": "Q4_K_M",
    "recommended_vram_gb": 3.0,
    "min_ram_gb": 4.0,
    "hardware_tier": "tier_edge",
    "max_context_length": 32768,
    "default_context_length": 8192,
    "context": 32768,
    "license": "Apache-2.0",
    "runtimes": [
      "llama.cpp",
      "ollama"
    ],
    "categories": [
      "featured",
      "vision",
      "general",
      "agents"
    ],
    "capabilities": {
      "chat": true,
      "vision": true,
      "tool_calling": true,
      "json_mode": true,
      "image_understanding": true
    },
    "role_description": "Visual document parser, chart extractor, and multimodal image understanding model.",
    "runtime_flags": {
      "gpu_layers": 99,
      "threads": 6,
      "flash_attn": true
    }
  },
  {
    "id": "llama-3.2-3b",
    "name": "Llama 3.2 3B Instruct",
    "provider": "Meta",
    "generation": "2025/2026",
    "featured": true,
    "featured_badge": "⭐ High-Speed All-Rounder",
    "parameters": "3.2B",
    "hf_repo_id": "bartowski/Llama-3.2-3B-Instruct-GGUF",
    "hf_filename": "Llama-3.2-3B-Instruct-Q4_K_M.gguf",
    "file_size_gb": 1.88,
    "quantization": "Q4_K_M",
    "recommended_vram_gb": 3.5,
    "min_ram_gb": 6.0,
    "hardware_tier": "tier_entry_gpu",
    "max_context_length": 131072,
    "default_context_length": 8192,
    "context": 131072,
    "license": "Llama 3.2 Community",
    "runtimes": [
      "llama.cpp",
      "ollama"
    ],
    "categories": [
      "featured",
      "general",
      "creative",
      "multilingual",
      "agents"
    ],
    "capabilities": {
      "chat": true,
      "vision": false,
      "tool_calling": true,
      "json_mode": true,
      "creative_writing": true,
      "multilingual": true
    },
    "role_description": "Meta's flagship compact model with 128k context and high instruction obedience.",
    "runtime_flags": {
      "gpu_layers": 99,
      "threads": 8,
      "flash_attn": true
    }
  },
  {
    "id": "qwen2.5-coder-7b",
    "name": "Qwen 2.5 Coder 7B",
    "provider": "Alibaba Cloud",
    "generation": "2025/2026",
    "featured": true,
    "featured_badge": "⭐ Flagship Code Generation",
    "parameters": "7.6B",
    "hf_repo_id": "bartowski/Qwen2.5-Coder-7B-Instruct-GGUF",
    "hf_filename": "Qwen2.5-Coder-7B-Instruct-Q4_K_M.gguf",
    "file_size_gb": 4.36,
    "quantization": "Q4_K_M",
    "recommended_vram_gb": 6.0,
    "min_ram_gb": 8.0,
    "hardware_tier": "tier_entry_gpu",
    "max_context_length": 32768,
    "default_context_length": 16384,
    "context": 32768,
    "license": "Apache-2.0",
    "runtimes": [
      "llama.cpp",
      "ollama"
    ],
    "categories": [
      "featured",
      "coding",
      "agents",
      "enterprise"
    ],
    "capabilities": {
      "chat": true,
      "vision": false,
      "tool_calling": true,
      "json_mode": true,
      "code_generation": true
    },
    "role_description": "Top-ranked open-weights coding assistant for full-repository refactoring and debugging.",
    "runtime_flags": {
      "gpu_layers": 99,
      "threads": 8,
      "flash_attn": true
    }
  },
  {
    "id": "qwen2.5-3b",
    "name": "Qwen2.5 3B Instruct",
    "provider": "Alibaba Cloud",
    "generation": "2025",
    "parameters": "3.1B",
    "hf_repo_id": "Qwen/Qwen2.5-3B-Instruct-GGUF",
    "hf_filename": "qwen2.5-3b-instruct-q4_k_m.gguf",
    "file_size_gb": 1.96,
    "quantization": "Q4_K_M",
    "recommended_vram_gb": 3.2,
    "min_ram_gb": 6.0,
    "hardware_tier": "tier_entry_gpu",
    "max_context_length": 32768,
    "default_context_length": 8192,
    "context": 32768,
    "license": "Apache-2.0",
    "runtimes": [
      "llama.cpp",
      "ollama"
    ],
    "categories": [
      "general",
      "multilingual",
      "creative"
    ],
    "role_description": "Fast and versatile compact assistant for day-to-day queries and structured formatting.",
    "runtime_flags": {
      "gpu_layers": 99,
      "threads": 8,
      "flash_attn": true
    }
  },
  {
    "id": "qwen2.5-1.5b",
    "name": "Qwen2.5 1.5B Instruct",
    "provider": "Alibaba Cloud",
    "generation": "2025",
    "parameters": "1.5B",
    "hf_repo_id": "Qwen/Qwen2.5-1.5B-Instruct-GGUF",
    "hf_filename": "qwen2.5-1.5b-instruct-q4_k_m.gguf",
    "file_size_gb": 1.04,
    "quantization": "Q4_K_M",
    "recommended_vram_gb": 1.8,
    "min_ram_gb": 3.0,
    "hardware_tier": "tier_edge",
    "max_context_length": 32768,
    "default_context_length": 8192,
    "context": 32768,
    "license": "Apache-2.0",
    "runtimes": [
      "llama.cpp",
      "ollama"
    ],
    "categories": [
      "general",
      "ultra_light",
      "multilingual"
    ],
    "role_description": "Ultra-lightweight multilingual chat model with 32k context and rapid token generation.",
    "runtime_flags": {
      "gpu_layers": 99,
      "threads": 6,
      "flash_attn": true
    }
  },
  {
    "id": "qwen2.5-0.5b",
    "name": "Qwen2.5 0.5B Instruct",
    "provider": "Alibaba Cloud",
    "generation": "2025",
    "parameters": "0.5B",
    "hf_repo_id": "Qwen/Qwen2.5-0.5B-Instruct-GGUF",
    "hf_filename": "qwen2.5-0.5b-instruct-q4_k_m.gguf",
    "file_size_gb": 0.46,
    "quantization": "Q4_K_M",
    "recommended_vram_gb": 0.8,
    "min_ram_gb": 1.5,
    "hardware_tier": "tier_edge",
    "max_context_length": 32768,
    "default_context_length": 4096,
    "context": 32768,
    "license": "Apache-2.0",
    "runtimes": [
      "llama.cpp",
      "ollama"
    ],
    "categories": [
      "ultra_light"
    ],
    "role_description": "Sub-500MB RAM classifier and request router for edge micro-nodes.",
    "runtime_flags": {
      "gpu_layers": 99,
      "threads": 4,
      "flash_attn": true
    }
  },
  {
    "id": "llama-3.2-1b",
    "name": "Llama 3.2 1B Instruct",
    "provider": "Meta",
    "generation": "2025/2026",
    "parameters": "1.2B",
    "hf_repo_id": "bartowski/Llama-3.2-1B-Instruct-GGUF",
    "hf_filename": "Llama-3.2-1B-Instruct-Q4_K_M.gguf",
    "file_size_gb": 0.75,
    "quantization": "Q4_K_M",
    "recommended_vram_gb": 1.5,
    "min_ram_gb": 2.0,
    "hardware_tier": "tier_edge",
    "max_context_length": 131072,
    "default_context_length": 4096,
    "context": 131072,
    "license": "Llama 3.2 Community",
    "runtimes": [
      "llama.cpp",
      "ollama"
    ],
    "categories": [
      "ultra_light",
      "general"
    ],
    "role_description": "High-throughput edge router for filtering, fast classification, and rapid summarization.",
    "runtime_flags": {
      "gpu_layers": 99,
      "threads": 6,
      "flash_attn": true
    }
  },
  {
    "id": "qwen2.5-coder-3b",
    "name": "Qwen2.5-Coder 3B Instruct",
    "provider": "Alibaba Cloud",
    "generation": "2025",
    "parameters": "3.1B",
    "hf_repo_id": "Qwen/Qwen2.5-Coder-3B-Instruct-GGUF",
    "hf_filename": "qwen2.5-coder-3b-instruct-q4_k_m.gguf",
    "file_size_gb": 1.96,
    "quantization": "Q4_K_M",
    "recommended_vram_gb": 3.2,
    "min_ram_gb": 6.0,
    "hardware_tier": "tier_entry_gpu",
    "max_context_length": 32768,
    "default_context_length": 8192,
    "context": 32768,
    "license": "Apache-2.0",
    "runtimes": [
      "llama.cpp",
      "ollama"
    ],
    "categories": [
      "coding",
      "agents"
    ],
    "capabilities": {
      "chat": true,
      "vision": false,
      "tool_calling": true,
      "json_mode": true,
      "code_generation": true
    },
    "role_description": "Balanced coding copilot for routine script generation, unit testing, and syntax fixes.",
    "runtime_flags": {
      "gpu_layers": 99,
      "threads": 8,
      "flash_attn": true
    }
  },
  {
    "id": "qwen2.5-coder-1.5b",
    "name": "Qwen2.5-Coder 1.5B Instruct",
    "provider": "Alibaba Cloud",
    "generation": "2025",
    "parameters": "1.5B",
    "hf_repo_id": "Qwen/Qwen2.5-Coder-1.5B-Instruct-GGUF",
    "hf_filename": "qwen2.5-coder-1.5b-instruct-q4_k_m.gguf",
    "file_size_gb": 1.04,
    "quantization": "Q4_K_M",
    "recommended_vram_gb": 1.8,
    "min_ram_gb": 3.0,
    "hardware_tier": "tier_edge",
    "max_context_length": 32768,
    "default_context_length": 8192,
    "context": 32768,
    "license": "Apache-2.0",
    "runtimes": [
      "llama.cpp",
      "ollama"
    ],
    "categories": [
      "coding",
      "ultra_light"
    ],
    "capabilities": {
      "chat": true,
      "vision": false,
      "tool_calling": true,
      "json_mode": true,
      "code_generation": true
    },
    "role_description": "Ultra-fast inline code autocomplete copilot designed for low-latency keystroke completions.",
    "runtime_flags": {
      "gpu_layers": 99,
      "threads": 6,
      "flash_attn": true
    }
  },
  {
    "id": "deepseek-r1-distill-qwen-1.5b",
    "name": "DeepSeek-R1-Distill-Qwen 1.5B",
    "provider": "DeepSeek",
    "generation": "2025",
    "parameters": "1.8B",
    "hf_repo_id": "bartowski/DeepSeek-R1-Distill-Qwen-1.5B-GGUF",
    "hf_filename": "DeepSeek-R1-Distill-Qwen-1.5B-Q4_K_M.gguf",
    "file_size_gb": 1.04,
    "quantization": "Q4_K_M",
    "recommended_vram_gb": 2.0,
    "min_ram_gb": 4.0,
    "hardware_tier": "tier_edge",
    "max_context_length": 131072,
    "default_context_length": 8192,
    "context": 131072,
    "license": "MIT",
    "runtimes": [
      "llama.cpp",
      "ollama"
    ],
    "categories": [
      "reasoning",
      "coding",
      "ultra_light"
    ],
    "capabilities": {
      "chat": true,
      "vision": false,
      "tool_calling": true,
      "json_mode": true,
      "mathematical_reasoning": true,
      "chain_of_thought": true
    },
    "role_description": "Compact distilled reasoning model capable of chain-of-thought problem solving on CPUs.",
    "runtime_flags": {
      "gpu_layers": 99,
      "threads": 6,
      "flash_attn": true
    }
  },
  {
    "id": "hermes-3-3b",
    "name": "Hermes 3 3B (Llama 3.2)",
    "provider": "Nous Research",
    "generation": "2025",
    "parameters": "3.2B",
    "hf_repo_id": "NousResearch/Hermes-3-Llama-3.2-3B-GGUF",
    "hf_filename": "Hermes-3-Llama-3.2-3B.Q4_K_M.gguf",
    "file_size_gb": 1.88,
    "quantization": "Q4_K_M",
    "recommended_vram_gb": 3.5,
    "min_ram_gb": 6.0,
    "hardware_tier": "tier_entry_gpu",
    "max_context_length": 131072,
    "default_context_length": 8192,
    "context": 131072,
    "license": "Llama 3.2 Community",
    "runtimes": [
      "llama.cpp",
      "ollama"
    ],
    "categories": [
      "creative",
      "agents",
      "general"
    ],
    "capabilities": {
      "chat": true,
      "vision": false,
      "tool_calling": true,
      "json_mode": true,
      "creative_writing": true
    },
    "role_description": "Uncensored instruction model designed for agentic tool use and expressive creative prose.",
    "runtime_flags": {
      "gpu_layers": 99,
      "threads": 8,
      "flash_attn": true
    }
  },
  {
    "id": "falcon-3-3b",
    "name": "Falcon 3 3B Instruct",
    "provider": "TII UAE",
    "generation": "2025",
    "parameters": "3.0B",
    "hf_repo_id": "bartowski/Falcon3-3B-Instruct-GGUF",
    "hf_filename": "Falcon3-3B-Instruct-Q4_K_M.gguf",
    "file_size_gb": 1.87,
    "quantization": "Q4_K_M",
    "recommended_vram_gb": 3.2,
    "min_ram_gb": 6.0,
    "hardware_tier": "tier_entry_gpu",
    "max_context_length": 32768,
    "default_context_length": 8192,
    "context": 32768,
    "license": "TII Falcon LLM License",
    "runtimes": [
      "llama.cpp",
      "ollama"
    ],
    "categories": [
      "general",
      "creative"
    ],
    "role_description": "Clean English conversational model fine-tuned for high alignment and dialogue quality.",
    "runtime_flags": {
      "gpu_layers": 99,
      "threads": 8,
      "flash_attn": true
    }
  },
  {
    "id": "granite-3.1-2b",
    "name": "Granite 3.1 2B Instruct",
    "provider": "IBM",
    "generation": "2025",
    "parameters": "2.5B",
    "hf_repo_id": "bartowski/granite-3.1-2b-instruct-GGUF",
    "hf_filename": "granite-3.1-2b-instruct-Q4_K_M.gguf",
    "file_size_gb": 1.44,
    "quantization": "Q4_K_M",
    "recommended_vram_gb": 2.5,
    "min_ram_gb": 4.0,
    "hardware_tier": "tier_edge",
    "max_context_length": 131072,
    "default_context_length": 8192,
    "context": 131072,
    "license": "Apache-2.0",
    "runtimes": [
      "llama.cpp",
      "ollama"
    ],
    "categories": [
      "enterprise",
      "legacy"
    ],
    "capabilities": {
      "chat": true,
      "vision": false,
      "tool_calling": true,
      "json_mode": true
    },
    "role_description": "IBM enterprise baseline with audited data lineage and enterprise compliance.",
    "runtime_flags": {
      "gpu_layers": 99,
      "threads": 6,
      "flash_attn": true
    }
  },
  {
    "id": "smollm2-1.7b",
    "name": "SmolLM2 1.7B Instruct",
    "provider": "Hugging Face",
    "generation": "2025",
    "parameters": "1.7B",
    "hf_repo_id": "bartowski/SmolLM2-1.7B-Instruct-GGUF",
    "hf_filename": "SmolLM2-1.7B-Instruct-Q4_K_M.gguf",
    "file_size_gb": 0.98,
    "quantization": "Q4_K_M",
    "recommended_vram_gb": 1.8,
    "min_ram_gb": 3.0,
    "hardware_tier": "tier_edge",
    "max_context_length": 8192,
    "default_context_length": 4096,
    "context": 8192,
    "license": "Apache-2.0",
    "runtimes": [
      "llama.cpp",
      "ollama"
    ],
    "categories": [
      "ultra_light",
      "general"
    ],
    "role_description": "High-efficiency educational and local mobile assistant running fast on low-power devices.",
    "runtime_flags": {
      "gpu_layers": 99,
      "threads": 6,
      "flash_attn": true
    }
  },
  {
    "id": "smollm2-360m",
    "name": "SmolLM2 360M Instruct",
    "provider": "Hugging Face",
    "generation": "2025",
    "parameters": "0.36B",
    "hf_repo_id": "bartowski/SmolLM2-360M-Instruct-GGUF",
    "hf_filename": "SmolLM2-360M-Instruct-Q4_K_M.gguf",
    "file_size_gb": 0.25,
    "quantization": "Q4_K_M",
    "recommended_vram_gb": 0.5,
    "min_ram_gb": 1.0,
    "hardware_tier": "tier_edge",
    "max_context_length": 8192,
    "default_context_length": 2048,
    "context": 8192,
    "license": "Apache-2.0",
    "runtimes": [
      "llama.cpp",
      "ollama"
    ],
    "categories": [
      "ultra_light"
    ],
    "role_description": "Ultra-tiny 260MB model for ultra-low power Raspberry Pi microcontrollers.",
    "runtime_flags": {
      "gpu_layers": 99,
      "threads": 4,
      "flash_attn": true
    }
  },
  {
    "id": "gemma-2-2b",
    "name": "Gemma 2 2B Instruct",
    "provider": "Google",
    "generation": "2025",
    "parameters": "2.6B",
    "hf_repo_id": "bartowski/gemma-2-2b-it-GGUF",
    "hf_filename": "gemma-2-2b-it-Q4_K_M.gguf",
    "file_size_gb": 1.59,
    "quantization": "Q4_K_M",
    "recommended_vram_gb": 2.8,
    "min_ram_gb": 4.0,
    "hardware_tier": "tier_edge",
    "max_context_length": 8192,
    "default_context_length": 4096,
    "context": 8192,
    "license": "Gemma Open",
    "runtimes": [
      "llama.cpp",
      "ollama"
    ],
    "categories": [
      "general",
      "legacy"
    ],
    "role_description": "Stable compact model from Google with clean conversational prose.",
    "runtime_flags": {
      "gpu_layers": 99,
      "threads": 6,
      "flash_attn": true
    }
  },
  {
    "id": "gemma-2-9b",
    "name": "Gemma 2 9B Instruct",
    "provider": "Google",
    "generation": "2025",
    "parameters": "9.2B",
    "hf_repo_id": "bartowski/gemma-2-9b-it-GGUF",
    "hf_filename": "gemma-2-9b-it-Q4_K_M.gguf",
    "file_size_gb": 5.37,
    "quantization": "Q4_K_M",
    "recommended_vram_gb": 8.0,
    "min_ram_gb": 12.0,
    "hardware_tier": "tier_entry_gpu",
    "max_context_length": 8192,
    "default_context_length": 4096,
    "context": 8192,
    "license": "Gemma Open",
    "runtimes": [
      "llama.cpp",
      "ollama"
    ],
    "categories": [
      "general",
      "reasoning",
      "coding"
    ],
    "role_description": "High-scoring 9B model from Google with deep knowledge and analytical reasoning.",
    "runtime_flags": {
      "gpu_layers": 99,
      "threads": 8,
      "flash_attn": true
    }
  },
  {
    "id": "phi-3.5-mini",
    "name": "Phi-3.5-mini Instruct",
    "provider": "Microsoft",
    "generation": "2025",
    "parameters": "3.8B",
    "hf_repo_id": "bartowski/Phi-3.5-mini-instruct-GGUF",
    "hf_filename": "Phi-3.5-mini-instruct-Q4_K_M.gguf",
    "file_size_gb": 2.23,
    "quantization": "Q4_K_M",
    "recommended_vram_gb": 3.8,
    "min_ram_gb": 6.0,
    "hardware_tier": "tier_entry_gpu",
    "max_context_length": 131072,
    "default_context_length": 8192,
    "context": 131072,
    "license": "MIT",
    "runtimes": [
      "llama.cpp",
      "ollama"
    ],
    "categories": [
      "reasoning",
      "general",
      "legacy"
    ],
    "capabilities": {
      "chat": true,
      "vision": false,
      "tool_calling": true,
      "json_mode": true,
      "mathematical_reasoning": true
    },
    "role_description": "128k context reasoning model fine-tuned on synthetic logic datasets.",
    "runtime_flags": {
      "gpu_layers": 99,
      "threads": 8,
      "flash_attn": true
    }
  },
  {
    "id": "qwen2.5-14b-instruct",
    "name": "Qwen 2.5 14B Instruct",
    "provider": "Alibaba Cloud",
    "generation": "2025/2026",
    "parameters": "14.7B",
    "hf_repo_id": "bartowski/Qwen2.5-14B-Instruct-GGUF",
    "hf_filename": "Qwen2.5-14B-Instruct-Q4_K_M.gguf",
    "file_size_gb": 8.37,
    "quantization": "Q4_K_M",
    "recommended_vram_gb": 12.0,
    "min_ram_gb": 16.0,
    "hardware_tier": "tier_mid_gpu",
    "max_context_length": 32768,
    "default_context_length": 16384,
    "context": 32768,
    "license": "Apache-2.0",
    "runtimes": [
      "llama.cpp",
      "ollama"
    ],
    "categories": [
      "general",
      "coding",
      "reasoning"
    ],
    "capabilities": {
      "chat": true,
      "vision": false,
      "tool_calling": true,
      "json_mode": true,
      "code_generation": true,
      "mathematical_reasoning": true
    },
    "role_description": "High-capability 14B model for 12-16GB VRAM hosts (RTX 4080 / Apple Silicon 32GB).",
    "runtime_flags": {
      "gpu_layers": 99,
      "threads": 8,
      "flash_attn": true
    }
  },
  {
    "id": "qwen2.5-32b-instruct",
    "name": "Qwen 2.5 32B Instruct",
    "provider": "Alibaba Cloud",
    "generation": "2025/2026",
    "parameters": "32.5B",
    "hf_repo_id": "bartowski/Qwen2.5-32B-Instruct-GGUF",
    "hf_filename": "Qwen2.5-32B-Instruct-Q4_K_M.gguf",
    "file_size_gb": 18.49,
    "quantization": "Q4_K_M",
    "recommended_vram_gb": 22.0,
    "min_ram_gb": 32.0,
    "hardware_tier": "tier_enthusiast",
    "max_context_length": 32768,
    "default_context_length": 16384,
    "context": 32768,
    "license": "Apache-2.0",
    "runtimes": [
      "llama.cpp",
      "ollama"
    ],
    "categories": [
      "general",
      "coding",
      "reasoning",
      "enterprise"
    ],
    "capabilities": {
      "chat": true,
      "vision": false,
      "tool_calling": true,
      "json_mode": true,
      "code_generation": true,
      "mathematical_reasoning": true
    },
    "role_description": "Workstation powerhouse fitting in a single 24GB RTX 4090/3090, near frontier-class performance.",
    "runtime_flags": {
      "gpu_layers": 99,
      "threads": 12,
      "flash_attn": true
    }
  },
  {
    "id": "llama-3.3-70b-instruct",
    "name": "Llama 3.3 70B Instruct",
    "provider": "Meta",
    "generation": "2025/2026",
    "parameters": "70.6B",
    "hf_repo_id": "bartowski/Llama-3.3-70B-Instruct-GGUF",
    "hf_filename": "Llama-3.3-70B-Instruct-Q4_K_M.gguf",
    "file_size_gb": 39.6,
    "quantization": "Q4_K_M",
    "recommended_vram_gb": 48.0,
    "min_ram_gb": 64.0,
    "hardware_tier": "tier_workstation",
    "max_context_length": 131072,
    "default_context_length": 16384,
    "context": 131072,
    "license": "Llama 3.3 Community",
    "runtimes": [
      "llama.cpp",
      "ollama"
    ],
    "categories": [
      "general",
      "coding",
      "reasoning",
      "enterprise"
    ],
    "capabilities": {
      "chat": true,
      "vision": false,
      "tool_calling": true,
      "json_mode": true,
      "code_generation": true,
      "mathematical_reasoning": true,
      "creative_writing": true
    },
    "role_description": "Cluster & Studio-tier 70B flagship for Mac Studio M2/M3 Ultra (64GB/128GB) or Dual-GPU nodes.",
    "runtime_flags": {
      "gpu_layers": 99,
      "threads": 16,
      "flash_attn": true
    }
  }
];
