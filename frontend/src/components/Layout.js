import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FileText, Home, Upload, LogOut, Menu, Layers } from 'lucide-react';
import { useState } from 'react';
import { Button } from './ui/button';

const Layout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const navItems = [
    { path: '/', icon: Home, label: 'Dashboard' },
    { path: '/categories', icon: Layers, label: 'Kategoriler' },
    { path: '/files', icon: FileText, label: 'Dosyalar' },
    { path: '/bulk-upload', icon: Upload, label: 'Toplu Yükleme' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="navbar" data-testid="navbar">
        <div className="flex items-center gap-4">
          <button
            className="lg:hidden"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <Menu size={24} />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
              <FileText className="text-white" size={20} />
            </div>
            <span className="text-xl font-bold">İcra Takip</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-gray-600" data-testid="user-info">{user.full_name}</span>
          <Button variant="ghost" onClick={handleLogout} data-testid="logout-button">
            <LogOut size={20} />
          </Button>
        </div>
      </nav>

      <div className="flex">
        <aside className={`sidebar ${sidebarOpen ? 'block' : 'hidden'} lg:block`} data-testid="sidebar">
          <nav>
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`sidebar-link ${isActive(item.path) ? 'active' : ''}`}
                data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
                onClick={() => setSidebarOpen(false)}
              >
                <item.icon size={20} />
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </aside>

        <main className="flex-1">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;