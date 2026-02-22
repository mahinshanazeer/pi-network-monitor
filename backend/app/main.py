from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import uvicorn
from typing import List, Dict

from .discovery import scan_network
from .vendors import get_vendor_from_mac
from .database import init_db, get_db, DNSQuery, Device, Blocklist
from .dns_server import start_dns_background

app = FastAPI(title="Pi-Network Management API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    init_db()
    start_dns_background()

@app.get("/")
async def root():
    return {"message": "Pi-Network Management API is running"}

@app.get("/health")
async def health():
    return {"status": "healthy"}

@app.get("/devices")
async def get_devices(db: Session = Depends(get_db)):
    """Scan the network and sync discovered devices with the DB."""
    raw_devices = scan_network()
    
    for d in raw_devices:
        mac = d['mac']
        db_device = db.query(Device).filter(Device.mac == mac).first()
        
        if not db_device:
            new_device = Device(
                mac=mac,
                ip=d['ip'],
                vendor=get_vendor_from_mac(mac),
                name=f"Device-{mac[-5:].replace(':', '')}",
                blocked=False
            )
            db.add(new_device)
        else:
            db_device.ip = d['ip']
    
    db.commit()
    return db.query(Device).all()

@app.get("/devices/{mac}/traffic")
async def get_device_traffic(mac: str, limit: int = 50, db: Session = Depends(get_db)):
    """Fetch recent DNS traffic for a specific device from local logs."""
    device = db.query(Device).filter(Device.mac == mac).first()
    if not device:
        return []
    
    queries = db.query(DNSQuery).filter(DNSQuery.client_ip == device.ip).order_by(DNSQuery.timestamp.desc()).limit(limit).all()
    return queries

@app.post("/devices/{mac}/block")
async def toggle_block(mac: str, block: bool, db: Session = Depends(get_db)):
    """Toggle DNS kill-switch for a device."""
    device = db.query(Device).filter(Device.mac == mac).first()
    if not device:
        raise HTTPException(status_code=404, detail="Device not found")
    
    device.blocked = block
    db.commit()
    return {"mac": mac, "blocked": block}

@app.get("/traffic")
async def get_all_traffic(limit: int = 100, db: Session = Depends(get_db)):
    """Fetch all recent network queries."""
    return db.query(DNSQuery).order_by(DNSQuery.timestamp.desc()).limit(limit).all()

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
