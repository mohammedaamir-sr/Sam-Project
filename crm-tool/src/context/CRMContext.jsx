import { createContext, useContext, useState } from 'react';
import { contacts as initContacts, deals as initDeals, tasks as initTasks, activities } from '../data/dummy';

const CRMContext = createContext();

export function CRMProvider({ children }) {
  const [contacts, setContacts] = useState(initContacts);
  const [deals, setDeals] = useState(initDeals);
  const [tasks, setTasks] = useState(initTasks);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('crm_profile');
    return saved ? JSON.parse(saved) : {
      name: '',
      email: '',
      phone: '',
      role: '',
      timezone: 'Asia/Kolkata',
    };
  });

  const updateProfile = (data) => {
    const updated = { ...profile, ...data };
    setProfile(updated);
    localStorage.setItem('crm_profile', JSON.stringify(updated));
  };

  const addContact = (c) => setContacts(prev => [{ ...c, id: Date.now(), avatar: c.name.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase() }, ...prev]);
  const updateContact = (id, data) => setContacts(prev => prev.map(c => c.id === id ? { ...c, ...data } : c));
  const deleteContact = (id) => setContacts(prev => prev.filter(c => c.id !== id));

  const addDeal = (d) => setDeals(prev => [{ ...d, id: Date.now() }, ...prev]);
  const updateDeal = (id, data) => setDeals(prev => prev.map(d => d.id === id ? { ...d, ...data } : d));

  const toggleTask = (id) => setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const addTask = (t) => setTasks(prev => [{ ...t, id: Date.now(), done: false }, ...prev]);

  return (
    <CRMContext.Provider value={{ contacts, deals, tasks, activities, sidebarOpen, setSidebarOpen, profile, updateProfile, addContact, updateContact, deleteContact, addDeal, updateDeal, toggleTask, addTask }}>
      {children}
    </CRMContext.Provider>
  );
}

export const useCRM = () => useContext(CRMContext);
