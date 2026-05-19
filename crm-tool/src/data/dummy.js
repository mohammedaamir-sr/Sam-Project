export const contacts = [
  { id: 1, name: 'Priya Sharma', email: 'priya@techwave.in', phone: '+91 98765 43210', company: 'TechWave Pvt Ltd', role: 'CTO', status: 'customer', avatar: 'PS', value: 240000, deals: 3, lastContact: '2026-05-10', tags: ['enterprise', 'tech'], location: 'Bengaluru' },
  { id: 2, name: 'Arjun Mehta', email: 'arjun@finstack.io', phone: '+91 87654 32109', company: 'FinStack', role: 'CEO', status: 'lead', avatar: 'AM', value: 185000, deals: 1, lastContact: '2026-05-14', tags: ['fintech', 'startup'], location: 'Mumbai' },
  { id: 3, name: 'Sneha Iyer', email: 'sneha@greenops.com', phone: '+91 76543 21098', company: 'GreenOps', role: 'VP Sales', status: 'prospect', avatar: 'SI', value: 95000, deals: 2, lastContact: '2026-05-08', tags: ['sustainability'], location: 'Chennai' },
  { id: 4, name: 'Rahul Verma', email: 'rahul@cloudnine.ai', phone: '+91 65432 10987', company: 'CloudNine AI', role: 'Product Head', status: 'customer', avatar: 'RV', value: 320000, deals: 5, lastContact: '2026-05-16', tags: ['ai', 'enterprise'], location: 'Hyderabad' },
  { id: 5, name: 'Meera Nair', email: 'meera@logixco.in', phone: '+91 54321 09876', company: 'LogiXCo', role: 'Founder', status: 'lead', avatar: 'MN', value: 60000, deals: 1, lastContact: '2026-05-12', tags: ['logistics', 'startup'], location: 'Pune' },
  { id: 6, name: 'Kiran Patel', email: 'kiran@retail360.com', phone: '+91 43210 98765', company: 'Retail360', role: 'CMO', status: 'churned', avatar: 'KP', value: 140000, deals: 2, lastContact: '2026-04-20', tags: ['retail'], location: 'Ahmedabad' },
  { id: 7, name: 'Divya Krishnan', email: 'divya@meditech.co', phone: '+91 32109 87654', company: 'MediTech', role: 'Director', status: 'prospect', avatar: 'DK', value: 275000, deals: 2, lastContact: '2026-05-15', tags: ['healthcare', 'enterprise'], location: 'Delhi' },
  { id: 8, name: 'Rohan Das', email: 'rohan@eduplus.org', phone: '+91 21098 76543', company: 'EduPlus', role: 'COO', status: 'customer', avatar: 'RD', value: 88000, deals: 3, lastContact: '2026-05-11', tags: ['edtech'], location: 'Kolkata' },
];

export const deals = [
  { id: 1, title: 'TechWave Enterprise License', contact: 'Priya Sharma', company: 'TechWave Pvt Ltd', value: 180000, stage: 'Closed Won', probability: 100, closeDate: '2026-05-01', owner: 'Anita R.' },
  { id: 2, title: 'FinStack Starter Pack', contact: 'Arjun Mehta', company: 'FinStack', value: 45000, stage: 'Proposal', probability: 60, closeDate: '2026-06-15', owner: 'Dev K.' },
  { id: 3, title: 'CloudNine AI Suite Pro', contact: 'Rahul Verma', company: 'CloudNine AI', value: 220000, stage: 'Negotiation', probability: 80, closeDate: '2026-05-30', owner: 'Anita R.' },
  { id: 4, title: 'GreenOps Analytics Module', contact: 'Sneha Iyer', company: 'GreenOps', value: 75000, stage: 'Discovery', probability: 30, closeDate: '2026-07-10', owner: 'Raj M.' },
  { id: 5, title: 'MediTech Data Platform', contact: 'Divya Krishnan', company: 'MediTech', value: 275000, stage: 'Proposal', probability: 55, closeDate: '2026-06-30', owner: 'Dev K.' },
  { id: 6, title: 'LogiXCo Tracking Suite', contact: 'Meera Nair', company: 'LogiXCo', value: 60000, stage: 'Discovery', probability: 25, closeDate: '2026-07-20', owner: 'Raj M.' },
  { id: 7, title: 'EduPlus Learning Hub', contact: 'Rohan Das', company: 'EduPlus', value: 55000, stage: 'Closed Won', probability: 100, closeDate: '2026-04-28', owner: 'Anita R.' },
  { id: 8, title: 'Retail360 Omnichannel', contact: 'Kiran Patel', company: 'Retail360', value: 140000, stage: 'Closed Lost', probability: 0, closeDate: '2026-04-10', owner: 'Dev K.' },
];

export const activities = [
  { id: 1, type: 'call', contact: 'Rahul Verma', note: 'Discussed pricing tiers for AI Suite', time: '2 hours ago', icon: 'phone' },
  { id: 2, type: 'email', contact: 'Divya Krishnan', note: 'Sent proposal for Data Platform Q2', time: '4 hours ago', icon: 'mail' },
  { id: 3, type: 'meeting', contact: 'Arjun Mehta', note: 'Product demo completed — positive response', time: 'Yesterday', icon: 'video' },
  { id: 4, type: 'note', contact: 'Sneha Iyer', note: 'Budget approved internally, awaiting sign-off', time: 'Yesterday', icon: 'edit' },
  { id: 5, type: 'call', contact: 'Meera Nair', note: 'Intro call — schedule follow-up in 2 weeks', time: '2 days ago', icon: 'phone' },
  { id: 6, type: 'email', contact: 'Priya Sharma', note: 'Renewal reminder sent for enterprise license', time: '3 days ago', icon: 'mail' },
];

export const tasks = [
  { id: 1, title: 'Send proposal to MediTech', contact: 'Divya Krishnan', due: '2026-05-18', priority: 'high', done: false },
  { id: 2, title: 'Follow up on CloudNine negotiation', contact: 'Rahul Verma', due: '2026-05-19', priority: 'high', done: false },
  { id: 3, title: 'Schedule demo for LogiXCo', contact: 'Meera Nair', due: '2026-05-21', priority: 'medium', done: false },
  { id: 4, title: 'Onboarding call for EduPlus', contact: 'Rohan Das', due: '2026-05-20', priority: 'medium', done: true },
  { id: 5, title: 'Contract review — FinStack', contact: 'Arjun Mehta', due: '2026-05-22', priority: 'low', done: false },
  { id: 6, title: 'Quarterly check-in with TechWave', contact: 'Priya Sharma', due: '2026-05-25', priority: 'low', done: false },
];

export const revenueData = [
  { month: 'Dec', revenue: 320000, target: 350000 },
  { month: 'Jan', revenue: 410000, target: 400000 },
  { month: 'Feb', revenue: 380000, target: 420000 },
  { month: 'Mar', revenue: 520000, target: 450000 },
  { month: 'Apr', revenue: 490000, target: 480000 },
  { month: 'May', revenue: 310000, target: 500000 },
];

export const pipelineData = [
  { stage: 'Discovery', count: 2, value: 135000 },
  { stage: 'Proposal', count: 2, value: 320000 },
  { stage: 'Negotiation', count: 1, value: 220000 },
  { stage: 'Closed Won', count: 2, value: 235000 },
];

export const teamMembers = [
  { id: 1, name: 'Anita Rao', role: 'Senior AE', avatar: 'AR', deals: 12, revenue: 1240000, quota: 85, email: 'anita@nexuscrm.io' },
  { id: 2, name: 'Dev Kumar', role: 'Account Executive', avatar: 'DK', deals: 9, revenue: 890000, quota: 72, email: 'dev@nexuscrm.io' },
  { id: 3, name: 'Raj Malhotra', role: 'SDR', avatar: 'RM', deals: 5, revenue: 430000, quota: 60, email: 'raj@nexuscrm.io' },
  { id: 4, name: 'Preethi Lal', role: 'Sales Manager', avatar: 'PL', deals: 18, revenue: 2100000, quota: 95, email: 'preethi@nexuscrm.io' },
];
