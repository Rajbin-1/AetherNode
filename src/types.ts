export interface ModelCapability {
  chat: boolean;
  vision: boolean;
  tool_calling: boolean;
  json_mode: boolean;
  code_generation?: boolean;
  mathematical_reasoning?: boolean;
  image_understanding?: boolean;
  creative_writing?: boolean;
  chain_of_thought?: boolean;
  multilingual?: boolean;
  [key: string]: boolean | undefined;
}

export type ModelCategory =
  | 'all'
  | 'featured'
  | 'general'
  | 'coding'
  | 'reasoning'
  | 'multilingual'
  | 'vision'
  | 'creative'
  | 'agents'
  | 'ultra_light'
  | 'enterprise'
  | 'legacy';

export interface CategoryInfo {
  id: ModelCategory;
  name: string;
  description: string;
  iconName?: string;
  color?: string;
}

export interface HardwareTier {
  id: string;
  name: string;
  vram_range: string;
  max_params: string;
  recommended_for: string;
  example_hardware: string;
  detected?: boolean;
}

export interface ModelSpec {
  id: string;
  name: string;
  provider: string;
  generation: string;
  parameters: string;
  hf_repo_id: string;
  hf_filename: string;
  file_size_gb: number;
  quantization: string;
  recommended_vram_gb: number;
  min_ram_gb: number;
  max_context_length: number;
  default_context_length: number;
  context: number;
  license: string;
  runtimes: string[];
  hardware_tier: 'tier_edge' | 'tier_entry_gpu' | 'tier_mid_gpu' | 'tier_enthusiast' | 'tier_workstation';
  featured?: boolean;
  featured_badge?: string;
  categories: ModelCategory[];
  role_description?: string;
  capabilities?: ModelCapability;
  runtime_flags: {
    gpu_layers: number;
    threads: number;
    flash_attn: boolean;
  };
}

export interface NetworkInterfaceInfo {
  name: string;
  ip: string;
  interface_type?: 'loopback' | 'direct_ethernet' | 'lan' | 'hotspot' | 'public';
  type?: string;
  description: string;
  speed?: string;
  endpoint?: string;
}

export interface GatewayStatus {
  online: boolean;
  gatewayPort: number;
  enginePort: number;
  activeModelId: string | null;
  activeIp: string;
  activeBearerKey: string;
  concurrencyLimit: number;
  activeInferences: number;
  vramUsedGb: number;
  vramTotalGb: number;
}

export interface TunnelStatus {
  status: 'stopped' | 'downloading' | 'starting' | 'active' | 'error';
  active: boolean;
  public_url: string | null;
  public_api_url: string | null;
  error?: string | null;
  uptime_seconds?: number;
}

