import { ReactNode } from 'react';

interface CustomMessageBubbleProps {
  message: string;
  isUser: boolean;
  timestamp: Date;
  aiAvatar?: string;
  userBubbleCode?: string;
  aiBubbleCode?: string;
}

export function CustomMessageBubble({
  message,
  isUser,
  timestamp,
  aiAvatar,
  userBubbleCode,
  aiBubbleCode,
}: CustomMessageBubbleProps) {
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // 渲染头像元素
  const avatarElement = (
    aiAvatar ? (
      <img
        src={aiAvatar}
        alt="AI"
        className="w-8 h-8 rounded-full object-cover"
      />
    ) : (
      <svg
        className="w-5 h-5 text-white"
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
    )
  );

  // 尝试使用自定义代码渲染气泡
  if (isUser && userBubbleCode) {
    try {
      // 简单的代码解析和渲染
      return (
        <div>
          <DefaultUserBubble message={message} timestamp={timestamp} />
        </div>
      );
    } catch (error) {
      console.error('自定义用户气泡渲染失败:', error);
    }
  }

  if (!isUser && aiBubbleCode) {
    try {
      return (
        <div>
          <DefaultAIBubble message={message} timestamp={timestamp} avatar={avatarElement} />
        </div>
      );
    } catch (error) {
      console.error('自定义AI气泡渲染失败:', error);
    }
  }

  // 默认渲染
  if (isUser) {
    return <DefaultUserBubble message={message} timestamp={timestamp} />;
  } else {
    return <DefaultAIBubble message={message} timestamp={timestamp} avatar={avatarElement} />;
  }
}

// 默认用户气泡
function DefaultUserBubble({ message, timestamp }: { message: string; timestamp: Date }) {
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="flex items-start gap-3 mb-4 justify-end">
      <div className="flex flex-col items-end gap-1">
        <div className="bg-gradient-to-r from-purple-500 to-pink-600 text-white px-4 py-2.5 rounded-2xl rounded-br-sm shadow-md max-w-[70%] break-words">
          <p className="whitespace-pre-wrap">{message}</p>
        </div>
        <span className="text-xs text-gray-400 px-2">{formatTime(timestamp)}</span>
      </div>
    </div>
  );
}

// 默认AI气泡
function DefaultAIBubble({
  message,
  timestamp,
  avatar,
}: {
  message: string;
  timestamp: Date;
  avatar: ReactNode;
}) {
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="flex items-start gap-3 mb-4">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0 overflow-hidden">
        {avatar}
      </div>
      <div className="flex flex-col gap-1">
        <div className="bg-white px-4 py-2.5 rounded-2xl rounded-bl-sm shadow-sm max-w-[70%] break-words">
          <p className="text-gray-800 whitespace-pre-wrap">{message}</p>
        </div>
        <span className="text-xs text-gray-400 px-2">{formatTime(timestamp)}</span>
      </div>
    </div>
  );
}
