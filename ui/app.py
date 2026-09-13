"""
AetherNode Desktop Application
Desktop-first GUI wrapper built with CustomTkinter (with standard Tkinter fallback).
Connects the Model Registry, Download Manager, Engine Hook, Network Discovery, and FastAPI Proxy.
"""

import os
import sys
import threading
import time
from pathlib import Path
from typing import List

# Setup path resolution for internal modules
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from core.downloader import download_model, load_registry, MODELS_DIR
from core.engine import is_server_running, start_server, stop_server
from core.network import NetworkDiscovery, NetworkInterface
from core.proxy import ACTIVE_API_KEY, GATEWAY_PORT, run_gateway

# GUI Framework Selection (CustomTkinter preferred, Tkinter fallback)
USE_CUSTOM_TKINTER = False
try:
    import customtkinter as ctk
    ctk.set_appearance_mode("dark")
    ctk.set_default_color_theme("blue")
    USE_CUSTOM_TKINTER = True
    BaseWindow = ctk.CTk
except ImportError:
    import tkinter as tk
    from tkinter import ttk, messagebox
    BaseWindow = tk.Tk


class AetherNodeApp(BaseWindow):
    def __init__(self):
        super().__init__()
        self.title("AetherNode — Offline Local AI Gateway")
        self.geometry("860x720")
        self.minsize(780, 620)

        # State tracking
        self.registry_data = load_registry()
        self.models_list = self.registry_data.get("models", [])
        self.active_interface: NetworkInterface = NetworkDiscovery.get_preferred_p2p_interface()
        self.is_downloading = False

        self._build_ui()
        self._start_background_gateway()

    def _build_ui(self):
        if USE_CUSTOM_TKINTER:
            self._build_custom_tkinter_ui()
        else:
            self._build_standard_tkinter_ui()

    def _build_custom_tkinter_ui(self):
        """Builds high-contrast, modern dark UI using CustomTkinter."""
        import customtkinter as ctk

        # Main Scrollable / Frame Container
        self.main_frame = ctk.CTkFrame(self, corner_radius=12)
        self.main_frame.pack(fill="both", expand=True, padx=20, pady=20)

        # Header
        header_frame = ctk.CTkFrame(self.main_frame, fg_color="transparent")
        header_frame.pack(fill="x", padx=15, pady=(15, 10))

        title_lbl = ctk.CTkLabel(
            header_frame,
            text="AETHERNODE GATEWAY",
            font=ctk.CTkFont(family="Consolas", size=22, weight="bold"),
            text_color="#60A5FA",
        )
        title_lbl.pack(side="left")

        self.status_badge = ctk.CTkLabel(
            header_frame,
            text="● ENGINE OFFLINE",
            font=ctk.CTkFont(size=12, weight="bold"),
            text_color="#EF4444",
        )
        self.status_badge.pack(side="right")

        # Section 1: Network & Security Credentials
        cred_card = ctk.CTkFrame(self.main_frame, corner_radius=8, fg_color="#1E293B")
        cred_card.pack(fill="x", padx=15, pady=10)

        ctk.CTkLabel(
            cred_card,
            text="ACTIVE CONNECTION & SECURITY CREDENTIALS",
            font=ctk.CTkFont(size=11, weight="bold"),
            text_color="#94A3B8",
        ).pack(anchor="w", padx=15, pady=(10, 5))

        # Interface Selector Dropdown
        iface_row = ctk.CTkFrame(cred_card, fg_color="transparent")
        iface_row.pack(fill="x", padx=15, pady=4)
        ctk.CTkLabel(iface_row, text="Target Network Link:", width=160, anchor="w").pack(side="left")

        interfaces = NetworkDiscovery.get_all_interfaces()
        self.iface_names = [f"{i.name} ({i.ip}) — {i.interface_type.upper()}" for i in interfaces]
        self.iface_dropdown = ctk.CTkOptionMenu(
            iface_row,
            values=self.iface_names,
            command=self._on_interface_changed,
            width=420,
        )
        self.iface_dropdown.pack(side="left", padx=5)

        # Endpoint Entry
        ep_row = ctk.CTkFrame(cred_card, fg_color="transparent")
        ep_row.pack(fill="x", padx=15, pady=4)
        ctk.CTkLabel(ep_row, text="OpenAI Base URL:", width=160, anchor="w").pack(side="left")

        self.endpoint_entry = ctk.CTkEntry(ep_row, width=420)
        self.endpoint_entry.insert(0, f"http://{self.active_interface.ip}:{GATEWAY_PORT}/v1")
        self.endpoint_entry.configure(state="readonly")
        self.endpoint_entry.pack(side="left", padx=5)

        copy_ep_btn = ctk.CTkButton(ep_row, text="Copy", width=70, command=self._copy_endpoint)
        copy_ep_btn.pack(side="left", padx=5)

        # API Key Entry
        key_row = ctk.CTkFrame(cred_card, fg_color="transparent")
        key_row.pack(fill="x", padx=15, pady=(4, 15))
        ctk.CTkLabel(key_row, text="Bearer API Key:", width=160, anchor="w").pack(side="left")

        self.key_entry = ctk.CTkEntry(key_row, width=420)
        self.key_entry.insert(0, ACTIVE_API_KEY)
        self.key_entry.configure(state="readonly")
        self.key_entry.pack(side="left", padx=5)

        copy_key_btn = ctk.CTkButton(key_row, text="Copy", width=70, command=self._copy_key)
        copy_key_btn.pack(side="left", padx=5)

        # Section 2: Model Registry & Execution
        model_card = ctk.CTkFrame(self.main_frame, corner_radius=8, fg_color="#1E293B")
        model_card.pack(fill="x", padx=15, pady=10)

        ctk.CTkLabel(
            model_card,
            text="MODEL REGISTRY & LOCAL ENGINE CONTROLS",
            font=ctk.CTkFont(size=11, weight="bold"),
            text_color="#94A3B8",
        ).pack(anchor="w", padx=15, pady=(10, 5))

        model_row = ctk.CTkFrame(model_card, fg_color="transparent")
        model_row.pack(fill="x", padx=15, pady=6)

        model_labels = [f"{m['name']} ({m['parameters']}, {m['file_size_gb']} GB)" for m in self.models_list]
        self.model_dropdown = ctk.CTkOptionMenu(
            model_row,
            values=model_labels,
            command=self._on_model_selected,
            width=360,
        )
        self.model_dropdown.pack(side="left", padx=15)

        self.btn_action = ctk.CTkButton(
            model_row,
            text="Download & Run Model",
            fg_color="#2563EB",
            hover_color="#1D4ED8",
            width=200,
            command=self._on_download_and_run,
        )
        self.btn_action.pack(side="left", padx=10)

        self.btn_stop = ctk.CTkButton(
            model_row,
            text="Stop Engine",
            fg_color="#DC2626",
            hover_color="#B91C1C",
            width=120,
            command=self._on_stop_engine,
            state="disabled",
        )
        self.btn_stop.pack(side="left", padx=5)

        # Progress Bar & Info
        prog_row = ctk.CTkFrame(model_card, fg_color="transparent")
        prog_row.pack(fill="x", padx=15, pady=(5, 12))

        self.prog_bar = ctk.CTkProgressBar(prog_row)
        self.prog_bar.set(0.0)
        self.prog_bar.pack(fill="x", pady=4)

        self.lbl_progress_status = ctk.CTkLabel(
            prog_row,
            text="Ready. Select a model and initiate gateway execution.",
            font=ctk.CTkFont(size=12),
            text_color="#94A3B8",
        )
        self.lbl_progress_status.pack(anchor="w")

        # Section 3: Live Gateway & Subprocess Logs
        log_card = ctk.CTkFrame(self.main_frame, corner_radius=8, fg_color="#0F172A")
        log_card.pack(fill="both", expand=True, padx=15, pady=(10, 15))

        ctk.CTkLabel(
            log_card,
            text="SYSTEM CONSOLE & LIVE INFERENCE LOGS",
            font=ctk.CTkFont(size=11, weight="bold"),
            text_color="#64748B",
        ).pack(anchor="w", padx=15, pady=(8, 4))

        self.log_text = ctk.CTkTextbox(
            log_card,
            font=ctk.CTkFont(family="Consolas", size=11),
            text_color="#E2E8F0",
            fg_color="#020617",
        )
        self.log_text.pack(fill="both", expand=True, padx=10, pady=(0, 10))

    def _build_standard_tkinter_ui(self):
        """Standard Tkinter fallback if CustomTkinter is not installed."""
        from tkinter import ttk

        main_frame = ttk.Frame(self, padding=15)
        main_frame.pack(fill="both", expand=True)

        ttk.Label(main_frame, text="AetherNode Gateway", font=("Helvetica", 16, "bold")).pack(anchor="w")
        self.status_badge = ttk.Label(main_frame, text="Status: Offline", foreground="red")
        self.status_badge.pack(anchor="e")

        # Endpoint
        ttk.Label(main_frame, text="OpenAI Endpoint:").pack(anchor="w", pady=(10, 2))
        self.endpoint_entry = ttk.Entry(main_frame, width=70)
        self.endpoint_entry.insert(0, f"http://{self.active_interface.ip}:{GATEWAY_PORT}/v1")
        self.endpoint_entry.pack(fill="x", pady=2)

        # Key
        ttk.Label(main_frame, text="Bearer API Key:").pack(anchor="w", pady=(5, 2))
        self.key_entry = ttk.Entry(main_frame, width=70)
        self.key_entry.insert(0, ACTIVE_API_KEY)
        self.key_entry.pack(fill="x", pady=2)

        # Action Buttons
        btn_frame = ttk.Frame(main_frame)
        btn_frame.pack(fill="x", pady=15)

        self.btn_action = ttk.Button(btn_frame, text="Download & Run Model", command=self._on_download_and_run)
        self.btn_action.pack(side="left", padx=5)

        self.btn_stop = ttk.Button(btn_frame, text="Stop Engine", command=self._on_stop_engine, state="disabled")
        self.btn_stop.pack(side="left", padx=5)

        # Logs
        ttk.Label(main_frame, text="Console Logs:").pack(anchor="w", pady=(5, 2))
        self.log_text = tk.Text(main_frame, height=15, bg="#1e1e1e", fg="#ffffff", font=("Consolas", 10))
        self.log_text.pack(fill="both", expand=True)

    def log(self, message: str):
        """Appends formatted message to the UI log console."""
        timestamp = time.strftime("%H:%M:%S")
        formatted = f"[{timestamp}] {message}\n"

        def _append():
            if USE_CUSTOM_TKINTER:
                self.log_text.insert("end", formatted)
                self.log_text.see("end")
            else:
                self.log_text.insert(tk.END, formatted)
                self.log_text.see(tk.END)

        self.after(0, _append)

    def _start_background_gateway(self):
        """Runs the FastAPI proxy server on port 8000 in a daemon thread."""
        t = threading.Thread(target=run_gateway, daemon=True)
        t.start()
        self.log(f"FastAPI Gateway initialized on 0.0.0.0:{GATEWAY_PORT}")
        self.log(f"Preferred link: {self.active_interface.name} ({self.active_interface.ip})")

    def _on_interface_changed(self, choice: str):
        """Updates the displayed endpoint when the user switches network interfaces."""
        interfaces = NetworkDiscovery.get_all_interfaces()
        for i in interfaces:
            if i.ip in choice:
                self.active_interface = i
                endpoint = f"http://{i.ip}:{GATEWAY_PORT}/v1"
                self.endpoint_entry.configure(state="normal")
                self.endpoint_entry.delete(0, "end")
                self.endpoint_entry.insert(0, endpoint)
                self.endpoint_entry.configure(state="readonly")
                self.log(f"Switched endpoint binding target to: {i.description} ({endpoint})")
                break

    def _on_model_selected(self, choice: str):
        self.log(f"Selected model profile: {choice}")

    def _get_selected_model_id(self) -> str:
        if USE_CUSTOM_TKINTER:
            choice = self.model_dropdown.get()
        else:
            choice = self.models_list[0]["name"]
        for m in self.models_list:
            if m["name"] in choice:
                return m["id"]
        return self.models_list[0]["id"]

    def _copy_endpoint(self):
        self.clipboard_clear()
        self.clipboard_append(self.endpoint_entry.get())
        self.log("Copied endpoint URL to clipboard.")

    def _copy_key(self):
        self.clipboard_clear()
        self.clipboard_append(self.key_entry.get())
        self.log("Copied Bearer API Key to clipboard.")

    def _on_download_and_run(self):
        """Orchestrates model downloading and engine launching on a background worker thread."""
        if self.is_downloading:
            return

        model_id = self._get_selected_model_id()
        self.is_downloading = True
        self.btn_action.configure(state="disabled")

        def worker():
            try:
                self.log(f"Checking local storage for model: {model_id}...")

                def progress_cb(pct: float, msg: str):
                    if USE_CUSTOM_TKINTER:
                        self.prog_bar.set(pct / 100.0)
                        self.lbl_progress_status.configure(text=f"[{pct:.1f}%] {msg}")
                    self.log(f"Progress: {pct:.1f}% - {msg}")

                # 1. Download
                path = download_model(model_id, progress_callback=progress_cb)
                self.log(f"Model ready at: {path}")

                # 2. Boot Engine
                self.log(f"Booting llama-server with full GPU offload (-ngl 99)...")
                start_server(model_id)

                self.after(0, self._set_engine_running_ui)
                self.log("llama-server running on port 8080! Gateway proxy routing active.")

            except Exception as e:
                self.log(f"ERROR: {str(e)}")
                self.after(0, self._set_engine_stopped_ui)
            finally:
                self.is_downloading = False
                self.after(0, lambda: self.btn_action.configure(state="normal"))

        threading.Thread(target=worker, daemon=True).start()

    def _on_stop_engine(self):
        stop_server()
        self._set_engine_stopped_ui()
        self.log("Engine halted. Gateway returning 503 until new model is started.")

    def _set_engine_running_ui(self):
        if USE_CUSTOM_TKINTER:
            self.status_badge.configure(text="● ENGINE RUNNING (8080)", text_color="#10B981")
            self.btn_stop.configure(state="normal")
            self.lbl_progress_status.configure(text="Engine active and serving requests.")
        else:
            self.status_badge.config(text="Status: Online (8080)", foreground="green")
            self.btn_stop.config(state="normal")

    def _set_engine_stopped_ui(self):
        if USE_CUSTOM_TKINTER:
            self.status_badge.configure(text="● ENGINE OFFLINE", text_color="#EF4444")
            self.btn_stop.configure(state="disabled")
            self.lbl_progress_status.configure(text="Halted. Gateway idle.")
        else:
            self.status_badge.config(text="Status: Offline", foreground="red")
            self.btn_stop.config(state="disabled")


if __name__ == "__main__":
    app = AetherNodeApp()
    app.mainloop()
