"""
AetherNode Dynamic Network Discovery
Detects all active network interfaces (LAN, Direct Ethernet Link-Local, Loopback)
without requiring users to run ipconfig/ifconfig.
"""

import ipaddress
import socket
from typing import Dict, List, Optional


class NetworkInterface:
    """Represents a detected network interface and its connection properties."""

    def __init__(self, name: str, ip: str, interface_type: str, description: str):
        self.name = name
        self.ip = ip
        self.interface_type = interface_type  # 'loopback', 'direct_ethernet', 'lan', 'unknown'
        self.description = description

    def get_endpoint_url(self, port: int = 8000) -> str:
        """Returns the full HTTP OpenAI gateway base URL for this interface."""
        return f"http://{self.ip}:{port}"

    def to_dict(self) -> dict:
        return {
            "name": self.name,
            "ip": self.ip,
            "type": self.interface_type,
            "description": self.description,
            "endpoint": self.get_endpoint_url(),
        }


class NetworkDiscovery:
    """
    Automated network adapter detection engine.
    Scans physical and virtual interfaces using socket address tables and psutil when available.
    """

    @staticmethod
    def classify_ip(ip_str: str, iface_name: str = "") -> tuple[str, str]:
        """Classifies IP addresses into operational network profiles."""
        try:
            ip = ipaddress.ip_address(ip_str)
        except ValueError:
            return "unknown", "Invalid address format"

        name_lower = iface_name.lower()

        # Windows Mobile Hotspot default subnet (192.168.137.0/24) or Wi-Fi Direct virtual adapter
        if ip_str.startswith("192.168.137.") or "hotspot" in name_lower or "wi-fi direct" in name_lower or "local area connection*" in name_lower:
            return "hotspot", "Local Mobile Hotspot (Router-Free P2P Wi-Fi)"
        elif ip.is_loopback:
            return "loopback", "Localhost (Same-device only)"
        elif ip.is_link_local:
            # 169.254.0.0/16 - RFC 3927 APIPA (Automatic Private IP Addressing)
            return "direct_ethernet", "Direct P2P Link (No router needed - Ethernet / Ad-hoc Wi-Fi)"
        elif ip.is_private:
            return "lan", "Local Subnet (Wi-Fi / Office LAN switch)"
        else:
            return "public", "Public / WAN IP"

    @classmethod
    def get_all_interfaces(cls) -> List[NetworkInterface]:
        """
        Discovers all available IPv4 network interfaces on the current host.
        Uses psutil if installed, with a reliable standard library fallback.
        """
        interfaces: List[NetworkInterface] = []
        found_ips = set()

        # 1. Always include loopback
        interfaces.append(
            NetworkInterface(
                name="Loopback",
                ip="127.0.0.1",
                interface_type="loopback",
                description="Localhost (Current device only)",
            )
        )
        found_ips.add("127.0.0.1")

        # 2. Try psutil for detailed NIC names and addresses
        try:
            import psutil  # type: ignore

            addrs = psutil.net_if_addrs()
            stats = psutil.net_if_stats()

            for iface_name, iface_addrs in addrs.items():
                is_up = stats[iface_name].isup if iface_name in stats else True
                if not is_up:
                    continue

                for addr in iface_addrs:
                    if addr.family == socket.AF_INET and addr.address:
                        ip = addr.address
                        if ip not in found_ips:
                            if_type, desc = cls.classify_ip(ip, iface_name)
                            interfaces.append(
                                NetworkInterface(
                                    name=iface_name,
                                    ip=ip,
                                    interface_type=if_type,
                                    description=f"{iface_name}: {desc}",
                                )
                            )
                            found_ips.add(ip)
        except ImportError:
            pass

        # 3. Standard library socket probe as fallback
        try:
            # Broadcast probe to discover default routing interface without WAN access
            s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            s.settimeout(0.2)
            # Connecting to a private IP doesn't transmit packets over the wire, but binds local socket
            s.connect(("10.255.255.255", 1))
            primary_ip = s.getsockname()[0]
            s.close()

            if primary_ip not in found_ips:
                if_type, desc = cls.classify_ip(primary_ip)
                interfaces.append(
                    NetworkInterface(
                        name="Primary Network Adapter",
                        ip=primary_ip,
                        interface_type=if_type,
                        description=f"Primary Route: {desc}",
                    )
                )
                found_ips.add(primary_ip)
        except Exception:
            pass

        # 4. Hostname address lookup
        try:
            hostname = socket.gethostname()
            host_ips = socket.gethostbyname_ex(hostname)[2]
            for ip in host_ips:
                if ip not in found_ips:
                    if_type, desc = cls.classify_ip(ip)
                    interfaces.append(
                        NetworkInterface(
                            name=f"Host Interface ({hostname})",
                            ip=ip,
                            interface_type=if_type,
                            description=desc,
                        )
                    )
                    found_ips.add(ip)
        except Exception:
            pass

        return interfaces

    @classmethod
    def get_preferred_p2p_interface(cls) -> Optional[NetworkInterface]:
        """
        Returns the best interface for direct offline bridging.
        Prefers Hotspot first, then Direct Ethernet (169.254.x.x), then LAN (192.168.x.x), then loopback.
        """
        interfaces = cls.get_all_interfaces()
        
        # Priority 1: Mobile Hotspot (192.168.137.x)
        for iface in interfaces:
            if iface.interface_type == "hotspot":
                return iface

        # Priority 2: Direct link-local ethernet
        for iface in interfaces:
            if iface.interface_type == "direct_ethernet":
                return iface

        # Priority 3: Standard private LAN
        for iface in interfaces:
            if iface.interface_type == "lan":
                return iface

        # Priority 4: Loopback fallback
        return interfaces[0] if interfaces else None

    @staticmethod
    def open_hotspot_settings() -> bool:
        """Opens the native OS mobile hotspot / tethering settings page."""
        import subprocess
        import sys
        try:
            if sys.platform == "win32":
                subprocess.Popen(["cmd.exe", "/c", "start", "ms-settings:network-mobilehotspot"], shell=True)
                return True
            elif sys.platform == "darwin":
                subprocess.Popen(["open", "x-apple.systempreferences:com.apple.preference.internet"])
                return True
            elif sys.platform.startswith("linux"):
                subprocess.Popen(["gnome-control-center", "wifi"])
                return True
        except Exception as e:
            print(f"[AetherNode Network] Could not open hotspot settings: {e}")
        return False


if __name__ == "__main__":
    print("=== AetherNode Network Discovery ===")
    discovered = NetworkDiscovery.get_all_interfaces()
    for iface in discovered:
        print(f"[{iface.interface_type.upper()}] {iface.name}")
        print(f"  IP: {iface.ip}")
        print(f"  Endpoint: {iface.get_endpoint_url(8000)}")
        print(f"  Notes: {iface.description}\n")

    preferred = NetworkDiscovery.get_preferred_p2p_interface()
    if preferred:
        print(f"Recommended Offline Bridging Endpoint: {preferred.get_endpoint_url(8000)}")
