import { useState } from 'react';
import { Heart, MessageCircle, Share2, Camera, MoreVertical, Trash2, Send, Plus } from 'lucide-react';
import { MomentPost, MomentComment } from '../lib/api';
import { CharacterConfig } from './CharacterDialog';
import { UserProfile } from './UserProfileDialog';

interface MomentsProps {
  moments: MomentPost[];
  userProfile: UserProfile;
  allCharacters: CharacterConfig[];
  onLike: (momentId: string, userId: string) => void;
  onComment: (momentId: string, comment: MomentComment) => void;
  onShare: (momentId: string) => void;
  onDelete: (momentId: string) => void;
  onDeleteComment: (momentId: string, commentId: string) => void;
  onRequestAIComment: (momentId: string, characterIndex: number) => Promise<void>;
  onCreateMoment: (content: string, images: string[]) => void;
}

export function Moments({
  moments,
  userProfile,
  allCharacters,
  onLike,
  onComment,
  onShare,
  onDelete,
  onDeleteComment,
  onRequestAIComment,
  onCreateMoment,
}: MomentsProps) {
  const [commentingOn, setCommentingOn] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [showMenu, setShowMenu] = useState<string | null>(null);
  const [aiCommentLoading, setAICommentLoading] = useState<string | null>(null);
  const [selectedAI, setSelectedAI] = useState<number>(0);

  const formatTimestamp = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;
    
    return date.toLocaleDateString('zh-CN');
  };

  const handleToggleLike = (momentId: string) => {
    onLike(momentId, 'user');
  };

  const handleSubmitComment = (momentId: string) => {
    if (!commentText.trim()) return;

    const comment: MomentComment = {
      id: Date.now().toString(),
      authorId: 'user',
      authorName: userProfile.name,
      authorAvatar: userProfile.avatar,
      content: commentText.trim(),
      timestamp: new Date(),
    };

    onComment(momentId, comment);
    setCommentText('');
    setCommentingOn(null);
  };

  const handleRequestAIComment = async (momentId: string) => {
    setAICommentLoading(momentId);
    try {
      await onRequestAIComment(momentId, selectedAI);
    } finally {
      setAICommentLoading(null);
    }
  };

  const getUserAvatar = (avatar: string) => {
    if (avatar) {
      return (
        <img
          src={avatar}
          alt="Avatar"
          className="w-full h-full object-cover"
        />
      );
    }
    return (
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
          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
        />
      </svg>
    );
  };

  return (
    <div className="flex flex-col h-screen max-w-2xl mx-auto bg-gray-50">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 bg-white border-b shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 to-orange-500 flex items-center justify-center">
            <Camera className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-gray-900">朋友圈</h1>
            <p className="text-sm text-gray-500">AI 好友们的动态</p>
          </div>
        </div>
        <button
          onClick={onCreateMoment}
          className="p-2 rounded-lg hover:bg-pink-100 transition-colors group"
          title="发布动态"
        >
          <Plus className="w-6 h-6 text-pink-600 group-hover:rotate-90 transition-transform duration-300" />
        </button>
      </div>

      {/* Moments Feed */}
      <div className="flex-1 overflow-y-auto">
        {moments.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <Camera className="w-16 h-16 mb-4" />
            <p>还没有动态</p>
            <p className="text-sm mt-2">快去和 AI 好友聊天吧，他们会发朋友圈哦~</p>
          </div>
        ) : (
          <div className="space-y-4 p-4">
            {moments.map((moment) => {
              const isUserPost = moment.authorId === 'user';
              const hasLiked = moment.likes.includes('user');

              return (
                <div key={moment.id} className="bg-white rounded-2xl shadow-sm p-4">
                  {/* Post Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center overflow-hidden flex-shrink-0">
                        {getUserAvatar(moment.authorAvatar)}
                      </div>
                      <div>
                        <p className="text-gray-900">{moment.authorName}</p>
                        <p className="text-xs text-gray-500">{formatTimestamp(moment.timestamp)}</p>
                      </div>
                    </div>
                    <div className="relative">
                      <button
                        onClick={() => setShowMenu(showMenu === moment.id ? null : moment.id)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <MoreVertical className="w-5 h-5 text-gray-500" />
                      </button>
                      {showMenu === moment.id && (
                        <div className="absolute right-0 mt-1 bg-white rounded-lg shadow-lg border py-1 z-10 min-w-[120px]">
                          <button
                            onClick={() => {
                              onDelete(moment.id);
                              setShowMenu(null);
                            }}
                            className="w-full px-4 py-2 text-left text-red-600 hover:bg-red-50 flex items-center gap-2"
                          >
                            <Trash2 className="w-4 h-4" />
                            删除动态
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Post Content */}
                  <div className="mb-3">
                    <p className="text-gray-800 whitespace-pre-wrap">{moment.content}</p>
                  </div>

                  {/* Post Images */}
                  {moment.images && moment.images.length > 0 && (
                    <div className={`grid gap-2 mb-3 ${
                      moment.images.length === 1 ? 'grid-cols-1' :
                      moment.images.length === 2 ? 'grid-cols-2' :
                      'grid-cols-3'
                    }`}>
                      {moment.images.map((img, idx) => (
                        <img
                          key={idx}
                          src={img}
                          alt=""
                          className="w-full h-32 object-cover rounded-lg"
                        />
                      ))}
                    </div>
                  )}

                  {/* Action Bar */}
                  <div className="flex items-center gap-4 pt-3 border-t">
                    <button
                      onClick={() => handleToggleLike(moment.id)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                        hasLiked
                          ? 'text-pink-600 bg-pink-50'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      <Heart
                        className={`w-5 h-5 ${hasLiked ? 'fill-current' : ''}`}
                      />
                      <span className="text-sm">{moment.likes.length || ''}</span>
                    </button>

                    <button
                      onClick={() => setCommentingOn(commentingOn === moment.id ? null : moment.id)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
                    >
                      <MessageCircle className="w-5 h-5" />
                      <span className="text-sm">{moment.comments.length || ''}</span>
                    </button>

                    <button
                      onClick={() => onShare(moment.id)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
                    >
                      <Share2 className="w-5 h-5" />
                      <span className="text-sm">{moment.shares || ''}</span>
                    </button>
                  </div>

                  {/* Comments Section */}
                  {moment.comments.length > 0 && (
                    <div className="mt-3 pt-3 border-t space-y-2">
                      {moment.comments.map((comment) => (
                        <div key={comment.id} className="flex items-start gap-2 group">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center overflow-hidden flex-shrink-0">
                            {getUserAvatar(comment.authorAvatar)}
                          </div>
                          <div className="flex-1 bg-gray-50 rounded-lg p-2">
                            <div className="flex items-center justify-between">
                              <p className="text-sm text-gray-900">{comment.authorName}</p>
                              <button
                                onClick={() => onDeleteComment(moment.id, comment.id)}
                                className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-gray-200 rounded"
                              >
                                <Trash2 className="w-3 h-3 text-red-500" />
                              </button>
                            </div>
                            <p className="text-sm text-gray-700 mt-1">{comment.content}</p>
                            <p className="text-xs text-gray-500 mt-1">
                              {formatTimestamp(comment.timestamp)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Comment Input */}
                  {commentingOn === moment.id && (
                    <div className="mt-3 pt-3 border-t">
                      <div className="flex gap-2 mb-2">
                        <input
                          type="text"
                          value={commentText}
                          onChange={(e) => setCommentText(e.target.value)}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              handleSubmitComment(moment.id);
                            }
                          }}
                          placeholder="写评论..."
                          className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        />
                        <button
                          onClick={() => handleSubmitComment(moment.id)}
                          disabled={!commentText.trim()}
                          className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg hover:from-purple-600 hover:to-pink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Send className="w-5 h-5" />
                        </button>
                      </div>

                      {/* AI Comment Button */}
                      <div className="flex items-center gap-2">
                        <select
                          value={selectedAI}
                          onChange={(e) => setSelectedAI(Number(e.target.value))}
                          className="text-sm px-3 py-1 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        >
                          {allCharacters.map((char, idx) => (
                            <option key={idx} value={idx}>
                              {char.name}
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={() => handleRequestAIComment(moment.id)}
                          disabled={aiCommentLoading === moment.id}
                          className="text-sm px-3 py-1 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {aiCommentLoading === moment.id ? '生成中...' : '让 AI 评论'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}