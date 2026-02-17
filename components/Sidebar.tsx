import React from 'react';
import { History, Settings, Zap, Crown, LogOut } from 'lucide-react';
import { PlanTier, SUBSCRIPTION_PLANS, UserProfile } from '../types';
import Logo from './Logo';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userPlan: PlanTier;
  usageCount: number;
  onOpenPricing: () => void;
  user: UserProfile;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, userPlan, usageCount, onOpenPricing, user, onLogout }) => {
  const menuItems = [
    { id: 'create', label: 'Studio', icon: <Zap size={20} /> },
    { id: 'gallery', label: 'Gallery', icon: <History size={20} /> },
    { id: 'settings', label: 'Settings', icon: <Settings size={20} /> },
  ];

  const plan = SUBSCRIPTION_PLANS[userPlan];
  const isUnlimited = plan.limit === Infinity;
  const percentage = isUnlimited ? 0 : Math.min((usageCount / plan.limit) * 100, 100);

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-full fixed left-0 top-0 z-10">
      <div className="p-6">
        <Logo size="md" />
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
              activeTab === item.id
                ? 'bg-blue-600/10 text-blue-400 border border-blue-600/20'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
            }`}
          >
            {item.icon}
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800 space-y-4">
        {/* Subscription Status */}
        <div className="bg-slate-950 rounded-lg p-4 border border-slate-800">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-white uppercase">{plan.name}</span>
            {userPlan === PlanTier.ENTERPRISE && <Crown size={12} className="text-yellow-500" />}
          </div>
          
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mb-2">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${percentage > 90 ? 'bg-red-500' : 'bg-blue-500'}`} 
              style={{ width: isUnlimited ? '100%' : `${percentage}%` }}
            ></div>
          </div>
          
          <div className="flex justify-between text-[10px] text-slate-500 mb-3">
             <span>Used: {usageCount}</span>
             <span>Limit: {isUnlimited ? '∞' : plan.limit}</span>
          </div>

          <button 
            onClick={onOpenPricing}
            className="w-full py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white text-xs font-bold rounded transition-all shadow-lg"
          >
            Upgrade Plan
          </button>
        </div>

        {/* User Profile & Logout */}
        <div className="flex items-center justify-between pt-2">
           <div className="flex items-center space-x-2">
              <img src={user.avatar} alt="User" className="w-8 h-8 rounded-full border border-slate-600" />
              <div className="flex flex-col">
                <span className="text-xs font-bold text-white max-w-[90px] truncate">{user.name}</span>
                <span className="text-[10px] text-slate-500 max-w-[90px] truncate">{user.email}</span>
              </div>
           </div>
           <button onClick={onLogout} className="text-slate-500 hover:text-white transition-colors" title="Log out">
             <LogOut size={16} />
           </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;