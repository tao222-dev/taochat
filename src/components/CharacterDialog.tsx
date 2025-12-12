import { useState, useEffect, useRef } from 'react';
import { X, Upload, User, Check } from 'lucide-react';

interface CharacterDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (character: CharacterConfig) => void;
  currentCharacter: CharacterConfig;
}

export interface CharacterConfig {
  name: string;
  avatar: string; // Base64 or URL
  systemPrompt: string;
}

export function CharacterDialog({ isOpen, onClose, onSave, currentCharacter }: CharacterDialogProps) {
  const [name, setName] = useState(currentCharacter.name);
  const [avatar, setAvatar] = useState(currentCharacter.avatar);
  const [systemPrompt, setSystemPrompt] = useState(currentCharacter.systemPrompt);
  const [success, setSuccess] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setName(currentCharacter.name);
      setAvatar(currentCharacter.avatar);
      setSystemPrompt(currentCharacter.systemPrompt);
      setSuccess('');
    }
  }, [isOpen, currentCharacter]);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // 检查文件类型
      if (!file.type.startsWith('image/')) {
        alert('请选择图片文件');
        return;
      }

      // 检查文件大小（限制为 2MB）
      if (file.size > 2 * 1024 * 1024) {
        alert('图片大小不能超过 2MB');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (!name.trim()) {
      alert('请输入 AI 名称');
      return;
    }

    onSave({
      name: name.trim(),
      avatar,
      systemPrompt: systemPrompt.trim(),
    });

    setSuccess('角色设定已保存！');
    setTimeout(() => {
      onClose();
    }, 1000);
  };

  const handleRemoveAvatar = () => {
    setAvatar('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* 背景遮罩 */}
      <div
        className="fixed inset-0 bg-black/50 z-50 animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* 对话框 */}
      <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-2xl shadow-2xl z-50 animate-in zoom-in-95 fade-in duration-200 max-h-[90vh] overflow-y-auto">
        {/* 头部 */}
        <div className="flex items-center justify-between px-6 py-4 border-b sticky top-0 bg-white rounded-t-2xl">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-purple-600" />
            <h2>AI 角色设定</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* 内容 */}
        <div className="px-6 py-4 space-y-6">
          {/* 头像上传 */}
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              {avatar ? (
                <div className="relative group">
                  <img
                    src={avatar}
                    alt="AI Avatar"
                    className="w-24 h-24 rounded-full object-cover border-4 border-purple-200"
                  />
                  <button
                    onClick={handleRemoveAvatar}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                  <svg
                    className="w-12 h-12 text-white"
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

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
              id="avatar-upload"
            />
            <label
              htmlFor="avatar-upload"
              className="flex items-center gap-2 px-4 py-2 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 cursor-pointer transition-colors"
            >
              <Upload className="w-4 h-4" />
              {avatar ? '更换头像' : '上传头像'}
            </label>
            <p className="text-xs text-gray-500 text-center">
              支持 JPG、PNG、GIF 格式，大小不超过 2MB
            </p>
          </div>

          {/* AI 名称 */}
          <div>
            <label className="block text-sm text-gray-700 mb-2">
              AI 名称
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例如：小助手、ChatBot、小爱同学"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              maxLength={20}
            />
            <p className="text-xs text-gray-500 mt-1">
              {name.length}/20 字符
            </p>
          </div>

          {/* 系统提示词 */}
          <div>
            <label className="block text-sm text-gray-700 mb-2">
              角色设定（System Prompt）
            </label>
            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder="例如：你是一个友好、专业的 AI 助手，擅长解答各类问题..."
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-purple-500"
              maxLength={500}
            />
            <p className="text-xs text-gray-500 mt-1">
              {systemPrompt.length}/500 字符 · 设定 AI 的性格和行为方式
            </p>
          </div>

          {/* 成功提示 */}
          {success && (
            <div className="px-4 py-2 bg-green-50 text-green-600 rounded-lg text-sm flex items-center gap-2">
              <Check className="w-4 h-4" />
              {success}
            </div>
          )}
        </div>

        {/* 底部按钮 */}
        <div className="flex gap-3 px-6 py-4 border-t sticky bottom-0 bg-white rounded-b-2xl">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2 bg-gradient-to-br from-purple-500 to-pink-600 text-white rounded-lg hover:from-purple-600 hover:to-pink-700 transition-colors"
          >
            保存设定
          </button>
        </div>
      </div>
    </>
  );
}
