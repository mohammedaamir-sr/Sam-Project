import { createContext, useContext } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useMonitorData } from './hooks/useMonitorData'
import Sidebar from './components/Sidebar'
import Overview   from './pages/Overview'
import Servers    from './pages/Servers'
import Services   from './pages/Services'
import Network    from './pages/Network'
import Alerts     from './pages/Alerts'
import Analytics  from './pages/Analytics'
import Settings   from './pages/Settings'

export const MonitorContext = createContext(null)

function Layout() {
  const data = useMonitorData()
  const unackAlerts = data.alerts.filter(a => !a.ack).length

  return (
    <MonitorContext.Provider value={data}>
      <div className="flex min-h-screen bg-bg grid-bg scanlines flicker">
        {/* Scan line effect */}
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          <div className="w-full h-px bg-gradient-to-r from-transparent via-cyan/20 to-transparent animate-scan opacity-30" />
        </div>

        <Sidebar alertCount={unackAlerts} clock={data.clock} />

        <main className="flex-1 ml-56 min-h-screen overflow-y-auto">
          <Routes>
            <Route path="/"          element={<Overview />} />
            <Route path="/servers"   element={<Servers />} />
            <Route path="/services"  element={<Services />} />
            <Route path="/network"   element={<Network />} />
            <Route path="/alerts"    element={<Alerts />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/settings"  element={<Settings />} />
          </Routes>
        </main>
      </div>
    </MonitorContext.Provider>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  )
}
