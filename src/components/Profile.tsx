import { Settings, ChevronRight, Wallet, Coins } from 'lucide-react';
import { UserProfile } from './UserProfileDialog';

interface ProfileProps {
  onOpenSettings: () => void;
  onEditProfile: () => void;
  userProfile: UserProfile;
  balance: number;
}

export function Profile({ onOpenSettings, onEditProfile, userProfile, balance }: ProfileProps) {
  return (
    <div className="flex flex-col h-screen max-w-4xl mx-auto bg-gradient-to-br from-blue-50 to-purple-50">
      {/* Header */}
      <div className="px-6 py-4 bg-white border-b shadow-sm">
        <h1 className="text-gray-900">我</h1>
        <p className="text-sm text-gray-500">个人中心</p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* User Card - Clickable */}
        <button
          onClick={onEditProfile}
          className="w-full bg-white rounded-2xl shadow-sm p-6 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center overflow-hidden flex-shrink-0">
              {userProfile.avatar ? (
                <img
                  src={userProfile.avatar}
                  alt={userProfile.name}
                  className="w-16 h-16 rounded-full object-cover"
                />
              ) : (
                <svg
                  className="w-10 h-10 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              )}
            </div>
            <div className="flex-1 text-left">
              <h2 className="text-gray-900">{userProfile.name}</h2>
              <p className="text-sm text-gray-500 mt-1">点击编辑个人资料</p>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </div>
        </button>

        {/* Balance Card */}
        <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl shadow-sm p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Wallet className="w-6 h-6" />
              <h3>我的余额</h3>
            </div>
            <Coins className="w-6 h-6 opacity-75" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl">¥</span>
            <span className="text-4xl">{balance.toFixed(2)}</span>
          </div>
          <p className="text-sm opacity-90 mt-3">
            充足的余额让 AI 对话更流畅
          </p>
        </div>

        {/* Settings */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <button
            onClick={onOpenSettings}
            className="w-full flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors"
          >
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center flex-shrink-0">
              <Settings className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-gray-900">API 设置</p>
              <p className="text-sm text-gray-500">配置接口信息</p>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* App Info */}
        <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-sm p-6 text-white">
          <h3 className="mb-2">AI 聊天助手</h3>
          <p className="text-sm opacity-90 leading-relaxed">
            一个现代化的 AI 聊天应用，支持多角色管理、聊天历史记录和自定义 AI 设定。让 AI 成为你的智能伙伴！
          </p>
          <div className="mt-4 text-xs opacity-75">
            Version 1.0.0
          </div>
        </div>
      </div>
    </div>
  );
}
