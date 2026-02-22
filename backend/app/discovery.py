from scapy.all import ARP, Ether, srp
import socket
import psutil

def get_local_ip_range():
    """Determine the local IP range (e.g., 192.168.1.0/24)."""
    interfaces = psutil.net_if_addrs()
    for interface_name, interface_addresses in interfaces.items():
        for address in interface_addresses:
            if address.family == socket.AF_INET and not address.address.startswith("127."):
                # Basic subnet assumption: /24 for home networks
                parts = address.address.split(".")
                return f"{parts[0]}.{parts[1]}.{parts[2]}.0/24"
    return "192.168.1.0/24"

def scan_network(ip_range=None):
    """Perform an ARP scan to find active devices."""
    if not ip_range:
        ip_range = get_local_ip_range()
    
    print(f"Scanning range: {ip_range}")
    
    # Create ARP request packet
    arp = ARP(pdst=ip_range)
    ether = Ether(dst="ff:ff:ff:ff:ff:ff")
    packet = ether/arp

    result = srp(packet, timeout=3, verbose=False)[0]

    devices = []
    for sent, received in result:
        devices.append({
            'ip': received.psrc,
            'mac': received.hwsrc,
            'vendor': 'Unknown' # We will implement OUI lookup later
        })
    
    return devices
