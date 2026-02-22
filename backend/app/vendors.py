VENDORS = {
    "00:01:42": "Cisco",
    "00:0c:29": "VMware",
    "00:50:56": "VMware",
    "08:00:27": "Oracle/VirtualBox",
    "b8:27:eb": "Raspberry Pi",
    "dc:a6:32": "Raspberry Pi",
    "e4:5f:01": "Raspberry Pi",
    "00:11:32": "Synology",
    "00:1a:11": "Google",
    "00:25:90": "Supermicro",
    "d0:50:99": "ASRock",
    "00:e0:4c": "Realtek",
    "ac:87:a3": "Apple",
    "b8:27:eb": "Raspberry Pi Foundation",
    "dc:a6:32": "Raspberry Pi Trading Ltd",
    "e4:5f:01": "Raspberry Pi Trading Ltd"
}

def get_vendor_from_mac(mac: str) -> str:
    """Very basic OUI lookup."""
    prefix = mac.lower()[:8]
    return VENDORS.get(prefix, "Unknown")
