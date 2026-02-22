export interface Device {
  id?: number;
  mac: string;
  ip: string;
  name: string;
  vendor: string;
  blocked: boolean;
  status?: 'online' | 'offline';
}

export interface TrafficQuery {
  id?: number;
  timestamp: string;
  domain: string;
  client_ip: string;
  status: string;
  type?: string;
}
