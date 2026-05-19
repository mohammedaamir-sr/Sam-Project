import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { BillingProvider } from './context/BillingContext'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Invoices from './pages/Invoices'
import InvoiceEditor from './pages/InvoiceEditor'
import Clients from './pages/Clients'
import Reports from './pages/Reports'
import Archive from './pages/Archive'
import Settings from './pages/Settings'

export default function App() {
  return (
    <BrowserRouter>
      <BillingProvider>
        <div className="flex min-h-screen bg-ink noise">
          <Sidebar />
          <main className="flex-1 ml-60 min-h-screen transition-all duration-300" id="main-content">
            <Routes>
              <Route path="/"               element={<Dashboard />} />
              <Route path="/invoices"       element={<Invoices />} />
              <Route path="/invoices/:id"   element={<InvoiceEditor />} />
              <Route path="/clients"        element={<Clients />} />
              <Route path="/reports"        element={<Reports />} />
              <Route path="/archive"        element={<Archive />} />
              <Route path="/settings"       element={<Settings />} />
            </Routes>
          </main>
        </div>
      </BillingProvider>
    </BrowserRouter>
  )
}
