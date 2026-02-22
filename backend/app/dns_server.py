import socket
import threading
from dnslib import DNSRecord, QTYPE, RR, A
from .database import SessionLocal, DNSQuery, Blocklist, Device

class DNSProxy:
    def __init__(self, upstream_dns="1.1.1.1", port=53):
        self.upstream_dns = upstream_dns
        self.port = port
        self.running = False

    def is_blocked(self, domain, client_ip):
        db = SessionLocal()
        try:
            # Check global blocklist
            blocked = db.query(Blocklist).filter(Blocklist.domain == domain, Blocklist.enabled == True).first()
            if blocked:
                return True
            
            # Check if client device has "Kill Switch" enabled
            device = db.query(Device).filter(Device.ip == client_ip).first()
            if device and device.blocked:
                return True
                
            return False
        finally:
            db.close()

    def log_query(self, domain, client_ip, status, qtype):
        db = SessionLocal()
        try:
            query = DNSQuery(
                domain=domain,
                client_ip=client_ip,
                status=status,
                type=QTYPE.get(qtype)
            )
            db.add(query)
            db.commit()
        finally:
            db.close()

    def handle_request(self, data, addr):
        try:
            request = DNSRecord.parse(data)
            qname = str(request.q.qname).strip(".")
            qtype = request.q.qtype
            client_ip = addr[0]

            if self.is_blocked(qname, client_ip):
                reply = request.reply()
                reply.add_answer(RR(qname, QTYPE.A, rdata=A("0.0.0.0"), ttl=60))
                self.log_query(qname, client_ip, "Blocked", qtype)
                return reply.pack()

            # Forward to upstream
            sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            sock.settimeout(2.0)
            try:
                sock.sendto(data, (self.upstream_dns, 53))
                reply_data, _ = sock.recvfrom(2048)
                self.log_query(qname, client_ip, "Allowed", qtype)
                return reply_data
            except socket.timeout:
                return None
            finally:
                sock.close()
        except Exception as e:
            print(f"DNS Error: {e}")
            return None

    def start(self):
        self.running = True
        self.server_sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        self.server_sock.bind(("0.0.0.0", self.port))
        print(f"DNS Server started on port {self.port}...")

        while self.running:
            try:
                data, addr = self.server_sock.recvfrom(1024)
                reply = self.handle_request(data, addr)
                if reply:
                    self.server_sock.sendto(reply, addr)
            except Exception as e:
                if self.running:
                    print(f"Server loop error: {e}")

    def stop(self):
        self.running = False
        if hasattr(self, 'server_sock'):
            self.server_sock.close()

def start_dns_background():
    proxy = DNSProxy()
    thread = threading.Thread(target=proxy.start, daemon=True)
    thread.start()
    return proxy
