import { MessageCircle, Camera, User } from 'lucide-react';

export type TabType = 'moments' | 'friends' | 'profile';

interface BottomNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  const tabs = [
    {
      id: 'friends' as TabType,
      label: 'AI 好友',
      icon: MessageCircle,
    },
    {
      id: 'moments' as TabType,
      label: '朋友圈',
      icon: Camera,
    },
    {
      id: 'profile' as TabType,
      label: '我',
      icon: User,
    },
  ];

  return (
    <div className="bg-white border-t shadow-lg">
      <div className="flex items-center justify-around max-w-4xl mx-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex-1 flex flex-col items-center gap-1 py-2 transition-all ${
                isActive ? 'text-purple-600' : 'text-gray-500'
              }`}
            >
              <Icon
                className={`w-6 h-6 transition-all ${
                  isActive ? 'scale-110' : 'scale-100'
                }`}
              />
              <span className="text-xs">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}