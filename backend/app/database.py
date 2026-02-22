from sqlalchemy import create_engine, Column, Integer, String, Boolean, DateTime, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
import datetime
import os

DB_URL = os.getenv("DATABASE_URL", "sqlite:///./app/pi_monitor.db")

Base = declarative_base()

class Device(Base):
    __tablename__ = "devices"
    id = Column(Integer, primary_key=True, index=True)
    mac = Column(String, unique=True, index=True)
    ip = Column(String)
    name = Column(String)
    vendor = Column(String)
    blocked = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class DNSQuery(Base):
    __tablename__ = "dns_queries"
    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    domain = Column(String, index=True)
    client_ip = Column(String, index=True)
    status = Column(String) # 'Allowed' or 'Blocked'
    type = Column(String) # 'A', 'AAAA', etc.

class Blocklist(Base):
    __tablename__ = "blocklist"
    id = Column(Integer, primary_key=True, index=True)
    domain = Column(String, unique=True, index=True)
    enabled = Column(Boolean, default=True)

engine = create_engine(DB_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def init_db():
    Base.metadata.create_all(bind=engine)
    
    # Add some default blocklist items if empty
    db = SessionLocal()
    if db.query(Blocklist).count() == 0:
        defaults = ["doubleclick.net", "googleadservices.com", "analytics.google.com"]
        for d in defaults:
            db.add(Blocklist(domain=d))
        db.commit()
    db.close()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
