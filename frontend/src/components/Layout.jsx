import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Truck, 
  Users, 
  Route, 
  Wrench, 
  DollarSign, 
  BarChart2, 
  LogOut, 
  User
} from 'lucide-react';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['fleet_manager', 'driver', 'safety_officer', 'financial_analyst'] },
    { name: 'Vehicles', path: '/vehicles', icon: Truck, roles: ['fleet_manager', 'driver', 'safety_officer', 'financial_analyst'] },
    { name: 'Drivers', path: '/drivers', icon: Users, roles: ['fleet_manager', 'driver', 'safety_officer', 'financial_analyst'] },
    { name: 'Trips', path: '/trips', icon: Route, roles: ['fleet_manager', 'driver', 'safety_officer', 'financial_analyst'] },
    { name: 'Maintenance', path: '/maintenance', icon: Wrench, roles: ['fleet_manager', 'driver', 'safety_officer', 'financial_analyst'] },
    { name: 'Expenses', path: '/expenses', icon: DollarSign, roles: ['fleet_manager', 'driver', 'safety_officer', 'financial_analyst'] },
    { name: 'Reports & ROI', path: '/reports', icon: BarChart2, roles: ['fleet_manager', 'driver', 'safety_officer', 'financial_analyst'] },
  ];

  const getRoleLabel = (role) => {
    switch (role) {
      case 'fleet_manager': return 'Fleet Manager';
      case 'driver': return 'Driver';
      case 'safety_officer': return 'Safety Officer';
      case 'financial_analyst': return 'Financial Analyst';
      default: return role;
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'fleet_manager': return 'bg-brand-primary/10 text-brand-primary border-brand-primary/20';
      case 'driver': return 'bg-brand-secondary/10 text-brand-secondary border-brand-secondary/20';
      case 'safety_officer': return 'bg-brand-success/10 text-brand-success border-brand-success/20';
      case 'financial_analyst': return 'bg-brand-warning/10 text-brand-warning border-brand-warning/20';
      default: return 'bg-dark-border text-dark-text';
    }
  };

  return (
    <div className="flex min-h-screen bg-transparent">
      {/* Sidebar */}
      <aside className="w-64 border-r border-dark-border bg-dark-card/65 backdrop-blur-md flex flex-col fixed h-screen z-10">
        <div className="p-6 border-b border-dark-border flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center font-bold text-white shadow-md shadow-brand-primary/20">
            TO
          </div>
          <div>
            <h1 className="font-bold text-lg text-dark-text leading-tight">TransitOps</h1>
            <span className="text-[10px] text-dark-muted font-medium tracking-widest uppercase">Ops Control</span>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  isActive 
                    ? 'bg-brand-primary/10 text-brand-primary border-l-2 border-brand-primary shadow-sm shadow-brand-primary/5' 
                    : 'text-dark-muted hover:text-dark-text hover:bg-dark-accent/40'
                }`}
              >
                <Icon size={18} className={isActive ? 'text-brand-primary' : 'text-dark-muted group-hover:text-dark-text'} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Info & Logout */}
        <div className="p-4 border-t border-dark-border bg-dark-card/30">
          <div className="flex items-center gap-3 px-2 py-2 rounded-lg bg-dark-bg/40 border border-dark-border mb-3">
            <div className="h-8 w-8 rounded-full bg-dark-accent flex items-center justify-center text-dark-text">
              <User size={16} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-dark-text truncate">{user?.name}</p>
              <span className={`inline-block px-1.5 py-0.5 mt-1 text-[9px] font-semibold border rounded-full capitalize ${getRoleColor(user?.role)}`}>
                {getRoleLabel(user?.role)}
              </span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold text-brand-danger bg-brand-danger/10 hover:bg-brand-danger/25 border border-brand-danger/10 transition-colors"
          >
            <LogOut size={14} />
            <span>Logout Session</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 pl-64 flex flex-col min-h-screen">
        <header className="h-16 border-b border-dark-border bg-dark-card/20 backdrop-blur-sm flex items-center justify-end px-8 sticky top-0 z-2">
          <div className="text-xs font-medium text-dark-muted flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-brand-success animate-pulse"></span>
            Ops System Status: Online
          </div>
        </header>
        <main className="flex-1 p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
export { Layout };
