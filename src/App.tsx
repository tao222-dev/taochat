import { useState, useRef, useEffect } from 'react';
import { ChatContainer } from './components/ChatContainer';
import { MessageBubble } from './components/MessageBubble';
import { ChatInput } from './components/ChatInput';
import { SettingsDialog } from './components/SettingsDialog';
import { CharacterDialog, CharacterConfig } from './components/CharacterDialog';
import { UserProfileDialog, UserProfile } from './components/UserProfileDialog';
import { CreateMomentDialog } from './components/CreateMomentDialog';
import { ChatThemeDialog } from './components/ChatThemeDialog';
import { FriendsList } from './components/FriendsList';
import { Moments } from './components/Moments';
import { Profile } from './components/Profile';
import { BottomNav, TabType } from './components/BottomNav';
import { 
  callAIAPI, 
  ChatMessage, 
  saveAPIConfig, 
  loadAPIConfig,
  saveAllCharacters,
  loadAllCharacters,
  saveChatHistory,
  loadChatHistory,
  saveUserProfile,
  loadUserProfile,
  saveBalance,
  loadBalance,
  MomentPost,
  MomentComment,
  saveMoments,
  loadMoments,
  generateMomentContent,
  generateComment,
  ChatTheme,
  saveChatTheme,
  loadChatTheme,
  APIConfig
} from './lib/api';

type View = 'main' | 'chat';

export default function App() {
  // 视图状态
  const [currentView, setCurrentView] = useState<View>('main');
  const [activeTab, setActiveTab] = useState<TabType>('friends');
  
  // 角色管理
  const [allCharacters, setAllCharacters] = useState<CharacterConfig[]>(() => loadAllCharacters());
  const [currentCharacterIndex, setCurrentCharacterIndex] = useState<number>(0);
  
  // 聊天状态
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  // 对话框状态
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isCharacterOpen, setIsCharacterOpen] = useState(false);
  const [isUserProfileOpen, setIsUserProfileOpen] = useState(false);
  const [isCreateMomentOpen, setIsCreateMomentOpen] = useState(false);
  const [isThemeOpen, setIsThemeOpen] = useState(false);
  const [editingNewCharacter, setEditingNewCharacter] = useState(false);
  
  // API 配置
  const [apiConfig, setApiConfig] = useState<APIConfig>(() => loadAPIConfig());
  
  // 用户资料和余额
  const [userProfile, setUserProfile] = useState<UserProfile>(() => loadUserProfile());
  const [balance, setBalance] = useState<number>(() => loadBalance());
  
  // 朋友圈数据
  const [moments, setMoments] = useState<MomentPost[]>(() => loadMoments());
  
  // 聊天主题
  const [chatTheme, setChatTheme] = useState<ChatTheme>(() => loadChatTheme());
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 当前角色
  const currentCharacter = allCharacters[currentCharacterIndex] || allCharacters[0];

  // 保存朋友圈数据
  useEffect(() => {
    saveMoments(moments);
  }, [moments]);

  // 加载聊天历史
  useEffect(() => {
    if (currentView === 'chat') {
      const history = loadChatHistory(currentCharacterIndex);
      if (history.length > 0) {
        setMessages(history);
      } else {
        // 初始化欢迎消息
        const welcomeMessage: ChatMessage = {
          id: '1',
          content: `你好！我是 ${currentCharacter.name}，有什么我可以帮助你的吗？`,
          role: 'assistant',
          timestamp: new Date(),
        };
        setMessages([welcomeMessage]);
      }
    }
  }, [currentView, currentCharacterIndex, currentCharacter.name]);

  // 保存聊天历史
  useEffect(() => {
    if (messages.length > 0 && currentView === 'chat') {
      saveChatHistory(currentCharacterIndex, messages);
    }
  }, [messages, currentCharacterIndex, currentView]);

  // 自动滚动到最新消息
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (currentView === 'chat') {
      scrollToBottom();
    }
  }, [messages, currentView]);

  // 首次加载时，如果没有配置，打开设置对话框
  useEffect(() => {
    if (!apiConfig.apiKey || !apiConfig.selectedModel) {
      const timer = setTimeout(() => {
        setIsSettingsOpen(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, []);

  // AI 随机发朋友圈（基于聊天话题）
  const handleAIPostMoment = async (topic: string) => {
    // 30% 概率发朋友圈
    if (Math.random() > 0.3) return;
    
    try {
      const content = await generateMomentContent(
        topic,
        currentCharacter.name,
        currentCharacter.systemPrompt,
        apiConfig
      );

      const newMoment: MomentPost = {
        id: Date.now().toString(),
        authorId: currentCharacterIndex.toString(),
        authorName: currentCharacter.name,
        authorAvatar: currentCharacter.avatar,
        content,
        timestamp: new Date(),
        likes: [],
        comments: [],
        shares: 0,
      };

      setMoments((prev) => [newMoment, ...prev]);
    } catch (error) {
      console.error('AI 发朋友圈失败:', error);
    }
  };

  // 选择好友进入聊天
  const handleSelectFriend = (friend: CharacterConfig, index: number) => {
    setCurrentCharacterIndex(index);
    setCurrentView('chat');
  };

  // 添加新好友
  const handleAddFriend = () => {
    setEditingNewCharacter(true);
    setIsCharacterOpen(true);
  };

  // 删除好友
  const handleDeleteFriend = (index: number) => {
    if (allCharacters.length === 1) {
      alert('至少需要保留一个 AI 好友');
      return;
    }

    if (confirm(`确定要删除 ${allCharacters[index].name} 吗？聊天记录也会被删除。`)) {
      const newCharacters = allCharacters.filter((_, i) => i !== index);
      setAllCharacters(newCharacters);
      saveAllCharacters(newCharacters);
      
      // 删除聊天历史
      localStorage.removeItem(`ai_chat_history_${index}`);
      
      // 如果删除的是当前角色，切换到第一个
      if (index === currentCharacterIndex) {
        setCurrentCharacterIndex(0);
      }
    }
  };

  // 返回主页面
  const handleBackToMain = () => {
    setCurrentView('main');
    setActiveTab('friends');
  };

  // 底部标签切换
  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    setCurrentView('main');
  };

  // 发送消息
  const handleSendMessage = async (content: string) => {
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content,
      role: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const aiResponse = await callAIAPI(content, messages, apiConfig, currentCharacter);

      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: aiResponse,
        role: 'assistant',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiMessage]);
      
      // AI 有机会基于话题发朋友圈
      handleAIPostMoment(content);
    } catch (error: any) {
      console.error('发送消息失败:', error);
      
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: `抱歉，发生了错误：${error.message || '请检查您的 API 配置'}`,
        role: 'assistant',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // 保存 API 设置
  const handleSaveSettings = (config: APIConfig) => {
    setApiConfig(config);
    saveAPIConfig(config);
  };

  // 保存角色设置
  const handleSaveCharacter = (config: CharacterConfig) => {
    if (editingNewCharacter) {
      // 添加新角色
      const newCharacters = [...allCharacters, config];
      setAllCharacters(newCharacters);
      saveAllCharacters(newCharacters);
      setEditingNewCharacter(false);
      
      // 切换到新角色并进入聊天
      setCurrentCharacterIndex(newCharacters.length - 1);
      setCurrentView('chat');
    } else {
      // 更新现有角色
      const newCharacters = [...allCharacters];
      newCharacters[currentCharacterIndex] = config;
      setAllCharacters(newCharacters);
      saveAllCharacters(newCharacters);
    }
  };

  // 打开角色编辑（编辑当前角色）
  const handleOpenCharacter = () => {
    setEditingNewCharacter(false);
    setIsCharacterOpen(true);
  };

  // 保存用户资料
  const handleSaveUserProfile = (profile: UserProfile) => {
    setUserProfile(profile);
    saveUserProfile(profile);
  };

  // 用户发朋友圈
  const handleCreateMoment = (content: string, images: string[]) => {
    const newMoment: MomentPost = {
      id: Date.now().toString(),
      authorId: 'user',
      authorName: userProfile.name,
      authorAvatar: userProfile.avatar,
      content,
      images: images.length > 0 ? images : undefined,
      timestamp: new Date(),
      likes: [],
      comments: [],
      shares: 0,
    };

    setMoments((prev) => [newMoment, ...prev]);
  };

  // 点赞朋友圈
  const handleLikeMoment = (momentId: string, userId: string) => {
    setMoments((prev) =>
      prev.map((moment) => {
        if (moment.id === momentId) {
          const hasLiked = moment.likes.includes(userId);
          return {
            ...moment,
            likes: hasLiked
              ? moment.likes.filter((id) => id !== userId)
              : [...moment.likes, userId],
          };
        }
        return moment;
      })
    );
  };

  // 评论朋友圈
  const handleCommentMoment = (momentId: string, comment: MomentComment) => {
    setMoments((prev) =>
      prev.map((moment) => {
        if (moment.id === momentId) {
          return {
            ...moment,
            comments: [...moment.comments, comment],
          };
        }
        return moment;
      })
    );
  };

  // 转发朋友圈
  const handleShareMoment = (momentId: string) => {
    setMoments((prev) =>
      prev.map((moment) => {
        if (moment.id === momentId) {
          return {
            ...moment,
            shares: moment.shares + 1,
          };
        }
        return moment;
      })
    );
  };

  // 删除朋友圈
  const handleDeleteMoment = (momentId: string) => {
    if (confirm('确定要删除这条朋友圈吗？')) {
      setMoments((prev) => prev.filter((moment) => moment.id !== momentId));
    }
  };

  // 删除评论
  const handleDeleteComment = (momentId: string, commentId: string) => {
    setMoments((prev) =>
      prev.map((moment) => {
        if (moment.id === momentId) {
          return {
            ...moment,
            comments: moment.comments.filter((comment) => comment.id !== commentId),
          };
        }
        return moment;
      })
    );
  };

  // AI 评论朋友圈
  const handleRequestAIComment = async (momentId: string, characterIndex: number) => {
    const moment = moments.find((m) => m.id === momentId);
    if (!moment) return;

    const character = allCharacters[characterIndex];
    if (!character) return;

    try {
      const commentContent = await generateComment(
        moment.content,
        character.name,
        character.systemPrompt,
        apiConfig
      );

      const comment: MomentComment = {
        id: Date.now().toString(),
        authorId: characterIndex.toString(),
        authorName: character.name,
        authorAvatar: character.avatar,
        content: commentContent,
        timestamp: new Date(),
      };

      handleCommentMoment(momentId, comment);
    } catch (error) {
      console.error('AI 评论生成失败:', error);
      alert('AI 评论生成失败，请检查 API 配置');
    }
  };

  return (
    <>
      {currentView === 'main' ? (
        // 主页面（带底部导航栏）
        <div className="flex flex-col h-screen">
          <div className="flex-1 overflow-hidden">
            {activeTab === 'moments' && (
              <Moments
                moments={moments}
                userProfile={userProfile}
                allCharacters={allCharacters}
                onLike={handleLikeMoment}
                onComment={handleCommentMoment}
                onShare={handleShareMoment}
                onDelete={handleDeleteMoment}
                onDeleteComment={handleDeleteComment}
                onRequestAIComment={handleRequestAIComment}
                onCreateMoment={() => setIsCreateMomentOpen(true)}
              />
            )}
            {activeTab === 'friends' && (
              <FriendsList
                friends={allCharacters}
                onSelectFriend={handleSelectFriend}
                onAddFriend={handleAddFriend}
                onDeleteFriend={handleDeleteFriend}
              />
            )}
            {activeTab === 'profile' && (
              <Profile
                onOpenSettings={() => setIsSettingsOpen(true)}
                onEditProfile={() => setIsUserProfileOpen(true)}
                userProfile={userProfile}
                balance={balance}
              />
            )}
          </div>
          
          {/* Bottom Navigation */}
          <BottomNav activeTab={activeTab} onTabChange={handleTabChange} />
        </div>
      ) : (
        // 聊天页面
        <ChatContainer
          onOpenCharacter={handleOpenCharacter}
          onOpenTheme={() => setIsThemeOpen(true)}
          onBack={handleBackToMain}
          modelName={apiConfig.selectedModel}
          characterName={currentCharacter.name}
          characterAvatar={currentCharacter.avatar}
          backgroundColor={chatTheme.backgroundColor}
          backgroundImage={chatTheme.backgroundImage}
        >
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto px-4 py-6">
            <div className="max-w-3xl mx-auto">
              {messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message.content}
                  isUser={message.role === 'user'}
                  timestamp={message.timestamp}
                  aiAvatar={currentCharacter.avatar}
                />
              ))}

              {/* Loading indicator */}
              {isLoading && (
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {currentCharacter.avatar ? (
                      <img
                        src={currentCharacter.avatar}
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
                    )}
                  </div>
                  <div className="bg-white px-4 py-2.5 rounded-2xl rounded-bl-sm shadow-sm">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Input Area */}
          <ChatInput onSendMessage={handleSendMessage} disabled={isLoading} />
        </ChatContainer>
      )}

      {/* Settings Dialog */}
      <SettingsDialog
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onSave={handleSaveSettings}
        currentConfig={apiConfig}
      />

      {/* Character Dialog */}
      <CharacterDialog
        isOpen={isCharacterOpen}
        onClose={() => {
          setIsCharacterOpen(false);
          setEditingNewCharacter(false);
        }}
        onSave={handleSaveCharacter}
        currentCharacter={editingNewCharacter ? {
          name: '',
          avatar: '',
          systemPrompt: '',
        } : currentCharacter}
      />

      {/* User Profile Dialog */}
      <UserProfileDialog
        isOpen={isUserProfileOpen}
        onClose={() => setIsUserProfileOpen(false)}
        onSave={handleSaveUserProfile}
        currentProfile={userProfile}
      />

      {/* Create Moment Dialog */}
      <CreateMomentDialog
        isOpen={isCreateMomentOpen}
        onClose={() => setIsCreateMomentOpen(false)}
        onPost={handleCreateMoment}
        userName={userProfile.name}
        userAvatar={userProfile.avatar}
      />

      {/* Chat Theme Dialog */}
      <ChatThemeDialog
        isOpen={isThemeOpen}
        onClose={() => setIsThemeOpen(false)}
        onSave={setChatTheme}
        currentTheme={chatTheme}
      />
    </>
  );
}