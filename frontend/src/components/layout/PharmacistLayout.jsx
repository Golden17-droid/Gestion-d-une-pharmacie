import Sidebar from './Sidebar';
import Header from './Header';
import { SidebarProvider } from '../../context/SidebarContext';

export default function PharmacistLayout({ children }) {
    return (
        <SidebarProvider>
            <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-200">
                <Sidebar role="pharmacien" />
                <Header />
                <main className="md:pl-64 pt-16 min-h-screen transition-all duration-300">
                    <div className="p-4 md:p-8 max-w-7xl mx-auto">
                        {children}
                    </div>
                </main>
            </div>
        </SidebarProvider>
    );
}
