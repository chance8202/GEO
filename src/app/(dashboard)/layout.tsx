import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-background">
            <Sidebar />
            <div className="pl-72 transition-all duration-300">
                <Header />
                <main className="p-6 max-w-7xl">
                    {children}
                </main>
            </div>
        </div>
    );
}
