import sqlite3
import os
from typing import List, Dict

PIHOLE_FTL_DB = os.getenv("PIHOLE_FTL_DB", "/etc/pihole/pihole-FTL.db")
GRAVITY_DB = os.getenv("GRAVITY_DB", "/etc/pihole/gravity.db")

def get_recent_queries(mac: str = None, limit: int = 100) -> List[Dict]:
    """Fetch recent DNS queries from Pi-hole long-term database."""
    if not os.path.exists(PIHOLE_FTL_DB):
        print(f"Pi-hole FTL database not found at {PIHOLE_FTL_DB}")
        return []

    try:
        conn = sqlite3.connect(PIHOLE_FTL_DB)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()

        query = """
            SELECT timestamp, domain, client, status
            FROM queries
            WHERE 1=1
        """
        params = []
        if mac:
            # Note: Pi-hole stores clients by IP usually, but we can try to join
            # This depends on Pi-hole's schema for clients
            query += " AND client = ?"
            params.append(mac)
        
        query += " ORDER BY timestamp DESC LIMIT ?"
        params.append(limit)

        cursor.execute(query, params)
        rows = cursor.fetchall()
        
        results = []
        for row in rows:
            results.append({
                "timestamp": row["timestamp"],
                "domain": row["domain"],
                "client": row["client"],
                "status": row["status"]
            })
        
        conn.close()
        return results
    except Exception as e:
        print(f"Error reading Pi-hole database: {e}")
        return []

def get_blocked_status() -> Dict:
    """Check if DNS blocking is currently enabled."""
    # This might require checking the Pi-hole API or FTL status
    return {"enabled": True} # Placeholder

def block_client(mac: str):
    """Block a client by adding it to a 'Blocked' group in gravity.db."""
    # Implementation of client-group management
    pass

def unblock_client(mac: str):
    """Unblock a client by removing it from the 'Blocked' group."""
    pass
