import { useState, useEffect, useRef, useCallback } from 'react'

// ── Helpers ───────────────────────────────────────────────────────────────
const rand = (min, max) => Math.random() * (max - min) + min
const randInt = (min, max) => Math.floor(rand(min, max))
const clamp = (v, min, max) => Math.min(Math.max(v, min), max)
const drift = (val, min, max, step = 2) =>
  clamp(val + rand(-step, step), min, max)

// ── Initial servers ───────────────────────────────────────────────────────
const INITIAL_SERVERS = [
  { id: 'srv-01', name: 'PROD-API-01',   region: 'ap-south-1', role: 'API Gateway',    status: 'online',   cpu: 42, mem: 68, disk: 55, uptime: 99.98, requests: 1842, lat: 12 },
  { id: 'srv-02', name: 'PROD-DB-01',    region: 'ap-south-1', role: 'Primary DB',     status: 'online',   cpu: 61, mem: 81, disk: 73, uptime: 99.95, requests: 432,  lat: 4  },
  { id: 'srv-03', name: 'PROD-CACHE-01', region: 'us-east-1',  role: 'Redis Cache',    status: 'online',   cpu: 18, mem: 45, disk: 22, uptime: 99.99, requests: 9821, lat: 2  },
  { id: 'srv-04', name: 'PROD-WEB-01',   region: 'us-east-1',  role: 'Web Frontend',   status: 'online',   cpu: 34, mem: 52, disk: 41, uptime: 99.97, requests: 5512, lat: 18 },
  { id: 'srv-05', name: 'PROD-WEB-02',   region: 'eu-west-1',  role: 'Web Frontend',   status: 'warning',  cpu: 88, mem: 76, disk: 69, uptime: 98.12, requests: 4987, lat: 28 },
  { id: 'srv-06', name: 'PROD-WORKER-01',region: 'eu-west-1',  role: 'Job Worker',     status: 'online',   cpu: 55, mem: 62, disk: 38, uptime: 99.91, requests: 287,  lat: 8  },
  { id: 'srv-07', name: 'STAG-API-01',   region: 'ap-south-1', role: 'Staging API',    status: 'online',   cpu: 12, mem: 31, disk: 28, uptime: 99.80, requests: 98,   lat: 15 },
  { id: 'srv-08', name: 'PROD-DB-02',    region: 'us-east-1',  role: 'Replica DB',     status: 'critical', cpu: 94, mem: 91, disk: 88, uptime: 94.50, requests: 198,  lat: 45 },
]

const INITIAL_SERVICES = [
  { id: 'svc-01', name: 'Authentication',  status: 'operational', latency: 18,  uptime: 99.99, rps: 1240 },
  { id: 'svc-02', name: 'Payment Gateway', status: 'operational', latency: 45,  uptime: 99.95, rps: 312  },
  { id: 'svc-03', name: 'Email Service',   status: 'degraded',    latency: 280, uptime: 98.20, rps: 88   },
  { id: 'svc-04', name: 'Search Engine',   status: 'operational', latency: 32,  uptime: 99.90, rps: 2180 },
  { id: 'svc-05', name: 'File Storage',    status: 'operational', latency: 65,  uptime: 99.88, rps: 445  },
  { id: 'svc-06', name: 'Push Notifs',     status: 'down',        latency: 0,   uptime: 95.40, rps: 0    },
  { id: 'svc-07', name: 'Analytics',       status: 'operational', latency: 120, uptime: 99.70, rps: 678  },
  { id: 'svc-08', name: 'CDN Edge',        status: 'operational', latency: 8,   uptime: 99.99, rps: 8920 },
]

const ALERT_TEMPLATES = [
  { severity: 'critical', msg: 'CPU spike detected on PROD-DB-02 (94%)' },
  { severity: 'warning',  msg: 'Memory usage above 90% on PROD-WEB-02' },
  { severity: 'critical', msg: 'Push notification service is DOWN' },
  { severity: 'info',     msg: 'Deployment completed: v2.14.1 → PROD-API-01' },
  { severity: 'warning',  msg: 'Latency degradation on Email Service (280ms)' },
  { severity: 'info',     msg: 'Auto-scaling triggered: +2 instances in eu-west-1' },
  { severity: 'warning',  msg: 'SSL certificate expiring in 14 days: api.nexus.io' },
  { severity: 'info',     msg: 'Backup completed: PROD-DB-01 snapshot saved' },
  { severity: 'critical', msg: 'Disk usage critical on PROD-DB-02 (88%)' },
  { severity: 'info',     msg: 'Health check passed: all 8 servers responding' },
]

const generateSparkline = (points = 30, base = 50, variance = 15) =>
  Array.from({ length: points }, (_, i) => ({
    t: i,
    v: clamp(base + rand(-variance, variance) + Math.sin(i / 5) * 5, 0, 100),
  }))

const generateNetworkHistory = (points = 60) =>
  Array.from({ length: points }, (_, i) => ({
    t: i,
    inbound:  rand(100, 800),
    outbound: rand(50, 500),
  }))

const generateReqHistory = (points = 30) =>
  Array.from({ length: points }, (_, i) => ({
    t: i,
    rps: rand(800, 2400),
    errors: rand(0, 40),
  }))

// ── Main hook ─────────────────────────────────────────────────────────────
export function useMonitorData() {
  const [servers, setServers] = useState(INITIAL_SERVERS)
  const [services, setServices] = useState(INITIAL_SERVICES)
  const [alerts, setAlerts] = useState(() =>
    ALERT_TEMPLATES.slice(0, 5).map((a, i) => ({
      ...a,
      id: `alert-${i}`,
      time: new Date(Date.now() - (5 - i) * 90000).toISOString(),
      ack: false,
    }))
  )
  const [sparklines, setSparklines] = useState({
    cpu:     generateSparkline(30, 55, 20),
    mem:     generateSparkline(30, 65, 10),
    network: generateSparkline(30, 400, 150),
    rps:     generateSparkline(30, 1500, 500),
  })
  const [networkHistory, setNetworkHistory] = useState(generateNetworkHistory)
  const [reqHistory, setReqHistory] = useState(generateReqHistory)
  const [globalMetrics, setGlobalMetrics] = useState({
    totalRequests: 0,
    errorRate: 1.2,
    p99Latency: 142,
    activeConnections: 3841,
    bytesIn: 0,
    bytesOut: 0,
  })
  const [clock, setClock] = useState(new Date())
  const tickRef = useRef(0)

  // Tick every second
  useEffect(() => {
    const interval = setInterval(() => {
      tickRef.current++
      const tick = tickRef.current
      setClock(new Date())

      // Update servers (every tick)
      setServers(prev => prev.map(s => {
        const newCpu = clamp(drift(s.cpu, 5, 98, 3), 0, 100)
        const newMem = clamp(drift(s.mem, 20, 95, 1.5), 0, 100)
        let newStatus = s.status
        if (newCpu > 90 || newMem > 90) newStatus = 'critical'
        else if (newCpu > 75 || newMem > 80) newStatus = 'warning'
        else if (s.status === 'critical' && newCpu < 85 && newMem < 85) newStatus = 'online'
        else if (s.status === 'warning' && newCpu < 75) newStatus = 'online'
        return {
          ...s,
          cpu: Math.round(newCpu * 10) / 10,
          mem: Math.round(newMem * 10) / 10,
          requests: Math.max(0, s.requests + randInt(-50, 80)),
          lat: Math.round(drift(s.lat, 1, 60, 3)),
          status: newStatus,
        }
      }))

      // Update services (every 2 ticks)
      if (tick % 2 === 0) {
        setServices(prev => prev.map(s => ({
          ...s,
          latency: s.status === 'down' ? 0 : Math.round(drift(s.latency, 5, 350, 8)),
          rps: s.status === 'down' ? 0 : Math.max(0, Math.round(drift(s.rps, 10, 10000, 80))),
        })))
      }

      // Update sparklines (every tick)
      setSparklines(prev => {
        const shift = arr => [...arr.slice(1), { t: arr[arr.length - 1].t + 1, v: clamp(drift(arr[arr.length - 1].v, 10, 95, 4), 0, 100) }]
        return {
          cpu:     shift(prev.cpu),
          mem:     shift(prev.mem),
          network: shift(prev.network),
          rps:     shift(prev.rps),
        }
      })

      // Update network history (every 2 ticks)
      if (tick % 2 === 0) {
        setNetworkHistory(prev => {
          const last = prev[prev.length - 1]
          return [...prev.slice(1), { t: last.t + 1, inbound: rand(100, 800), outbound: rand(50, 500) }]
        })
        setReqHistory(prev => {
          const last = prev[prev.length - 1]
          return [...prev.slice(1), { t: last.t + 1, rps: rand(800, 2400), errors: rand(0, 40) }]
        })
      }

      // Update global metrics
      setGlobalMetrics(prev => ({
        totalRequests: prev.totalRequests + randInt(80, 200),
        errorRate:     Math.round(drift(prev.errorRate, 0.1, 5, 0.1) * 10) / 10,
        p99Latency:    Math.round(drift(prev.p99Latency, 40, 400, 5)),
        activeConnections: Math.max(100, Math.round(drift(prev.activeConnections, 500, 8000, 80))),
        bytesIn:       prev.bytesIn + rand(5000, 50000),
        bytesOut:      prev.bytesOut + rand(3000, 30000),
      }))

      // Random new alert (every ~30 ticks)
      if (tick % 30 === 0) {
        const template = ALERT_TEMPLATES[randInt(0, ALERT_TEMPLATES.length)]
        setAlerts(prev => [{
          ...template,
          id: `alert-${Date.now()}`,
          time: new Date().toISOString(),
          ack: false,
        }, ...prev].slice(0, 50))
      }
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  const acknowledgeAlert = useCallback((id) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, ack: true } : a))
  }, [])

  const dismissAlert = useCallback((id) => {
    setAlerts(prev => prev.filter(a => a.id !== id))
  }, [])

  return {
    servers, services, alerts, sparklines,
    networkHistory, reqHistory, globalMetrics,
    clock, acknowledgeAlert, dismissAlert,
  }
}

export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes}B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)}MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)}GB`
}

export function formatUptime(val) {
  return `${val.toFixed(2)}%`
}
