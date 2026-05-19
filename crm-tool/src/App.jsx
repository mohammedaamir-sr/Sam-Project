import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { CRMProvider } from './context/CRMContext';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Contacts from './pages/Contacts';
import Deals from './pages/Deals';
import Tasks from './pages/Tasks';
import Reports from './pages/Reports';
import Team from './pages/Team';
import Settings from './pages/Settings';
import { useCRM } from './context/CRMContext';

function Layout() {
  const { sidebarOpen } = useCRM();
  return (
    <div className="flex min-h-screen bg-surface-DEFAULT">
      <Sidebar />
      <main className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
        <div className="p-6 max-w-7xl mx-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/contacts" element={<Contacts />} />
            <Route path="/deals" element={<Deals />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/team" element={<Team />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <CRMProvider>
        <Layout />
      </CRMProvider>
    </BrowserRouter>
  );
}
