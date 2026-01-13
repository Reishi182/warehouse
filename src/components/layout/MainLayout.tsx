import { ReactNode } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

interface MainLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
}

export default function MainLayout({ children, title, subtitle }: MainLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      {/* RightPanel removed - activity now shown in Dashboard */}
      <div className="md:pl-20">
        <Header title={title} subtitle={subtitle} />
        <main className="p-6 pb-24 md:pb-6">
          {children}
        </main>
      </div>
    </div>
  );
}

