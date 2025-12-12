import { ReactNode } from 'react';
import { Plus, ArrowLeft, Palette } from 'lucide-react';

interface ChatContainerProps {
  children: ReactNode;
  onOpenCharacter: () => void;
  onOpenTheme: () => void;
  onBack: () => void;
  modelName?: string;
  characterName?: string;
  characterAvatar?: string;
  backgroundColor?: string;
  backgroundImage?: string;
}

export function ChatContainer({ 
  children, 
  onOpenCharacter,
  onOpenTheme,
  onBack,
  modelName,
  characterName = 'AI 助手',
  characterAvatar,
  backgroundColor = 'bg-gradient-to-br from-blue-50 to-indigo-50',
  backgroundImage
}: ChatContainerProps) {
  return (
    <div 
      className={`flex flex-col h-screen max-w-4xl mx-auto ${backgroundImage ? '' : backgroundColor}`}
      style={backgroundImage ? {
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      } : undefined}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 bg-white border-b shadow-sm">
        {/* Left: Back Button + Character Info */}
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            title="返回好友列表"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          
          <div className="w-10 h-10 rounded-full flex items-center justify-center overflow-hidden">
            {characterAvatar ? (
              <img
                src={characterAvatar}
                alt={characterName}
                className="w-10 h-10 rounded-full object-cover"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                  />
                </svg>
              </div>
            )}
          </div>
          
          <div>
            <h1 className="text-gray-900">{characterName}</h1>
            <p className="text-sm text-gray-500">
              {modelName ? modelName : '未配置模型'}
            </p>
          </div>
        </div>

        {/* Right: Add Character + Settings */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenTheme}
            className="p-2 rounded-lg hover:bg-blue-100 transition-colors group"
            title="美化界面"
          >
            <Palette className="w-6 h-6 text-blue-600" />
          </button>
          <button
            onClick={onOpenCharacter}
            className="p-2 rounded-lg hover:bg-purple-100 transition-colors group"
            title="编辑角色"
          >
            <Plus className="w-6 h-6 text-purple-600 group-hover:rotate-90 transition-transform duration-300" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      {children}
    </div>
  );
}