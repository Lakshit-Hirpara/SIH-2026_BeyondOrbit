import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import ConsolePage from './pages/ConsolePage';
import PipelinePage from './pages/PipelinePage';
import MetricsPage from './pages/MetricsPage';
import TechPage from './pages/TechPage';
import ApplicationsPage from './pages/ApplicationsPage';
import GovernancePage from './pages/GovernancePage';
import AboutPage from './pages/AboutPage';

function MainContent() {
  const { activePage } = useApp();

  const renderPage = () => {
    switch (activePage) {
      case 'home':
        return <HomePage />;
      case 'console':
        return <ConsolePage />;
      case 'pipeline':
        return <PipelinePage />;
      case 'metrics':
        return <MetricsPage />;
      case 'tech':
        return <TechPage />;
      case 'applications':
        return <ApplicationsPage />;
      case 'governance':
        return <GovernancePage />;
      case 'about':
        return <AboutPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-space-950 text-slate-100 relative selection:bg-signal-cyan/20 selection:text-signal-cyan space-grid">
      {/* Background ambient lighting */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute -top-40 left-1/3 w-[600px] h-[600px] bg-sky-950/20 rounded-full blur-[140px]"></div>
        <div className="absolute top-1/2 -right-40 w-[500px] h-[500px] bg-teal-950/15 rounded-full blur-[140px]"></div>
        <div className="absolute -bottom-40 -left-40 w-[600px] h-[600px] bg-indigo-950/20 rounded-full blur-[140px]"></div>
      </div>

      <Navbar />

      <main className="flex-1">
        {renderPage()}
      </main>

      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
