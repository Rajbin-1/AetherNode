# AetherNode — Universal Offline AI Gateway & Sharing Platform

AetherNode is a lightweight, zero-cloud desktop gateway and web platform that wraps local inference engines (`llama-server`, GGUF models), auto-discovers network adapters (LAN, loopback, direct P2P link-local Ethernet, router-free Mobile Hotspot), enables remote Cloudflare HTTPS tunnels, generates secure local Bearer tokens, and routes standard OpenAI-compatible requests to any device.

---

## ⚡ 1-Click Launch

### On Windows:
Double-click `start_aethernode.bat` (or run `python main.py`).

### On macOS / Linux:
Run `./start_aethernode.sh` (or `python3 main.py`).

The launcher will verify dependencies, start the unified FastAPI gateway on port **8000**, and automatically open your web dashboard in your default browser at **http://localhost:8000**.

---

## 🌟 Core Sharing Features

### 1. Direct Router-Free Mobile Hotspot (P2P Wi-Fi)
Share your local LLM with your phone or a nearby laptop with **zero internet** and **no Wi-Fi router**:
1. In the **API Management** tab, click **Configure Hotspot** (opens Windows Mobile Hotspot settings) and turn it **On**.
2. Connect your phone or secondary device to your PC's hotspot network.
3. Query the endpoint directly: `http://192.168.137.1:8000/v1` with your Bearer API key.

### 2. Instant Remote Public Sharing (Cloudflare Quick-Tunnel)
Access your local models from anywhere in the world:
1. In the **API Management** tab, click **Enable Public Share**.
2. AetherNode automatically manages the tunnel and displays your live HTTPS URL (e.g. `https://<subdomain>.trycloudflare.com/v1`).
3. Connect mobile apps, remote laptops, or external agents securely without port forwarding.

### 3. Direct Link-Local Ethernet Cable (No Switch / Router)
Connect an Ethernet cable directly between two computers:
1. Plug a standard RJ-45 cable between the host and client laptop.
2. Both machines will negotiate link-local IPs in the `169.254.0.0/16` subnet within seconds.
3. Access `http://169.254.x.x:8000/v1` with maximum gigabit bandwidth and lowest latency.

---

## 📁 Package Directory Structure

```text
aethernode/
├── start_aethernode.bat       # 1-Click Windows Launcher
├── start_aethernode.sh        # 1-Click Linux / macOS Launcher
├── main.py                    # Root entrypoint (FastAPI Gateway + Auto-Dashboard)
├── models_registry.json       # Dynamic hardware-adaptive Model Registry
├── active_api_key.txt         # Auto-generated high-entropy Bearer token
├── README.md                  # Complete operational manual
│
├── bin/                       # Local binaries (llama-server, cloudflared, runtime DLLs)
│   ├── llama-server.exe       # Pre-compiled high-performance llama.cpp engine
│   ├── cloudflared.exe        # Cloudflare quick-tunnel binary
│   └── *.dll                  # Required CPU/GPU vector math & runtime libraries
│
├── core/
│   ├── downloader.py          # HuggingFace Hub GGUF streaming downloader with resume
│   ├── engine.py              # llama-server process manager (-ngl 99, 0.0.0.0:8080)
│   ├── network.py             # Multi-NIC discovery (Hotspot, LAN, Link-Local, Loopback)
│   ├── proxy.py               # FastAPI gateway (Port 8000), Bearer auth, concurrency queue
│   ├── tunnel.py              # Cloudflare quick-tunnel lifecycle manager
│   └── benchmark.py           # Hardware benchmark & model recommender
│
├── dist/                      # Pre-compiled modern production dashboard (React/Vite)
│   ├── index.html
│   └── assets/
│
└── models/                    # Local storage directory for downloaded .gguf models
```

---

## 🔌 Using with OpenAI Clients

Use any standard OpenAI SDK, cURL, or third-party frontend (LibreChat, OpenWebUI, Continue.dev, Cursor, Obsidian):

```python
from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:8000/v1",  # or your Hotspot/LAN/Tunnel URL
    api_key="sk-local-YOUR_KEY_HERE"
)

response = client.chat.completions.create(
    model="qwen2.5-1.5b",
    messages=[
        {"role": "user", "content": "Hello from AetherNode!"}
    ],
    stream=True
)

for chunk in response:
    content = chunk.choices[0].delta.content or ""
    print(content, end="", flush=True)
print()
```
