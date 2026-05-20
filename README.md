# Sam Project

A comprehensive suite of three web applications for business management, built with React, Vite, and Tailwind CSS.

## 📋 Project Overview

This project contains three separate applications:

1. **Billing Tool** - Invoice and billing management system
2. **CRM Tool** - Customer relationship management system
3. **Monitor Tool** - System monitoring and analytics dashboard

## 🛠️ Prerequisites

Before running any of these applications, ensure you have installed:

- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js) or **yarn**

To verify installation:
```bash
node --version
npm --version
```

## 📦 Installation

### Install Dependencies for All Applications

```bash
cd ./billing-tool && npm install && cd ..
cd ./crm-tool && npm install && cd ..
cd ./monitor-tool && npm install && cd ..
```

Or use this shortcut:
```bash
for dir in billing-tool crm-tool monitor-tool; do cd $dir && npm install && cd ..; done
```

## 🚀 Running the Applications

Each application can be run independently. Navigate to the application directory and start the development server.

### Billing Tool

```bash
cd billing-tool
npm run dev
```

The app will be available at `http://localhost:5173` (or another port if 5173 is in use)

**Features:**
- Invoice management
- Client management
- Archive functionality
- Reports and analytics
- Billing settings

### CRM Tool

```bash
cd crm-tool
npm run dev
```

The app will be available at `http://localhost:5173` (or another port if 5173 is in use)

**Features:**
- Contact management
- Deal tracking
- Task management
- Team management
- Sales reports

### Monitor Tool

```bash
cd monitor-tool
npm run dev
```

The app will be available at `http://localhost:5173` (or another port if 5173 is in use)

**Features:**
- Server monitoring
- Network monitoring
- Services management
- Alerts and notifications
- Analytics dashboard

## 📁 Project Structure

```
Sam-Project/
├── billing-tool/          # Invoice & billing management
│   ├── src/
│   │   ├── components/    # Sidebar, UI components
│   │   ├── pages/         # Dashboard, Invoices, Archive, etc.
│   │   ├── context/       # Billing context & state
│   │   └── utils/         # PDF generation utilities
│   └── vite.config.js
│
├── crm-tool/             # Customer relationship management
│   ├── src/
│   │   ├── components/   # Sidebar, UI components
│   │   ├── pages/        # Dashboard, Contacts, Deals, etc.
│   │   ├── context/      # CRM context & state
│   │   └── data/         # Dummy data
│   └── vite.config.js
│
└── monitor-tool/         # System monitoring dashboard
    ├── src/
    │   ├── components/   # Sidebar, UI components
    │   ├── pages/        # Servers, Alerts, Analytics, etc.
    │   ├── hooks/        # Custom React hooks
    │   ├── data/         # Monitoring data
    │   └── utils/        # Utility functions
    └── vite.config.js
```

## 🛠️ Technology Stack

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **PostCSS** - CSS processing
- **JavaScript/JSX** - Programming language

## 📝 Available Scripts

Each application has the same npm scripts available:

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally

## 🎨 Styling

All applications use **Tailwind CSS** with custom configurations via `tailwind.config.js` and PostCSS configuration via `postcss.config.js`.

## 🐛 Troubleshooting

### Port Already in Use
If port 5173 is already in use, Vite will automatically use the next available port. Check the terminal output for the actual URL.

### Dependency Issues
If you encounter dependency issues:
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -r node_modules package-lock.json
npm install
```

### Build Issues
Ensure you're using a compatible Node version:
```bash
node --version  # Should be v14 or higher
```

## 📞 Support

For issues or questions about specific applications, navigate to the respective application directory for more detailed documentation.

---

**Happy coding! 🚀**
