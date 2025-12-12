import { Plus, Trash2, MessageCircle } from 'lucide-react';
import { CharacterConfig } from './CharacterDialog';

interface FriendsListProps {
  friends: CharacterConfig[];
  onSelectFriend: (friend: CharacterConfig, index: number) => void;
  onAddFriend: () => void;
  onDeleteFriend: (index: number) => void;
}

export function FriendsList({ 
  friends, 
  onSelectFriend, 
  onAddFriend, 
  onDeleteFriend
}: FriendsListProps) {
  return (
    <div className="flex flex-col h-screen max-w-4xl mx-auto bg-gradient-to-br from-purple-50 to-pink-50">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 bg-white border-b shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
            <MessageCircle className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-gray-900">AI 好友</h1>
            <p className="text-sm text-gray-500">选择一个 AI 开始聊天</p>
          </div>
        </div>
        <button
          onClick={onAddFriend}
          className="p-2 rounded-lg hover:bg-purple-100 transition-colors group"
          title="添加好友"
        >
          <Plus className="w-6 h-6 text-purple-600 group-hover:rotate-90 transition-transform duration-300" />
        </button>
      </div>

      {/* Friends List */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-2xl mx-auto space-y-3">
          {/* Friends */}
          {friends.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 mx-auto rounded-full bg-gray-100 flex items-center justify-center mb-4">
                <MessageCircle className="w-10 h-10 text-gray-400" />
              </div>
              <p className="text-gray-500">还没有 AI 好友</p>
              <p className="text-sm text-gray-400 mt-1">点击右上角 + 号创建第一个 AI 好友</p>
            </div>
          ) : (
            friends.map((friend, index) => (
              <div
                key={index}
                className="w-full flex items-center gap-4 p-4 bg-white rounded-2xl shadow-sm hover:shadow-md transition-all group relative"
              >
                <button
                  onClick={() => onSelectFriend(friend, index)}
                  className="flex items-center gap-4 flex-1"
                >
                  {/* Avatar */}
                  <div className="w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {friend.avatar ? (
                      <img
                        src={friend.avatar}
                        alt={friend.name}
                        className="w-14 h-14 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                        <svg
                          className="w-8 h-8 text-white"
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

                  {/* Info */}
                  <div className="flex-1 text-left">
                    <h3 className="text-gray-900 group-hover:text-blue-600 transition-colors">
                      {friend.name}
                    </h3>
                    <p className="text-sm text-gray-500 line-clamp-1">
                      {friend.systemPrompt || '暂无角色设定'}
                    </p>
                  </div>
                </button>

                {/* Delete Button */}
                <button
                  onClick={() => onDeleteFriend(index)}
                  className="p-2 rounded-lg hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100"
                  title="删除"
                >
                  <Trash2 className="w-5 h-5 text-red-500" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>


    </div>
  );
}