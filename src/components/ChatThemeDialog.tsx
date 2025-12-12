import { useState } from 'react';
import { X, Upload, Code, Eye, Palette, Image as ImageIcon } from 'lucide-react';
import { ChatTheme, DEFAULT_USER_BUBBLE_CODE, DEFAULT_AI_BUBBLE_CODE } from '../lib/api';

interface ChatThemeDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (theme: ChatTheme) => void;
  currentTheme: ChatTheme;
}

export function ChatThemeDialog({
  isOpen,
  onClose,
  onSave,
  currentTheme,
}: ChatThemeDialogProps) {
  const [name, setName] = useState(currentTheme.name);
  const [backgroundImage, setBackgroundImage] = useState(currentTheme.backgroundImage || '');
  const [backgroundColor, setBackgroundColor] = useState(currentTheme.backgroundColor);
  const [userBubbleCode, setUserBubbleCode] = useState(currentTheme.userBubbleCode);
  const [aiBubbleCode, setAIBubbleCode] = useState(currentTheme.aiBubbleCode);
  const [activeTab, setActiveTab] = useState<'style' | 'code'>('style');

  if (!isOpen) return null;

  const handleBackgroundImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBackgroundImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleResetToDefault = () => {
    if (confirm('确定要重置为默认主题吗？这将清除所有自定义设置。')) {
      setName('默认主题');
      setBackgroundImage('');
      setBackgroundColor('bg-gradient-to-br from-blue-50 to-purple-50');
      setUserBubbleCode(DEFAULT_USER_BUBBLE_CODE);
      setAIBubbleCode(DEFAULT_AI_BUBBLE_CODE);
    }
  };

  const handleSave = () => {
    if (!name.trim()) {
      alert('请输入主题名称');
      return;
    }

    onSave({
      name: name.trim(),
      backgroundImage: backgroundImage || undefined,
      backgroundColor,
      userBubbleCode,
      aiBubbleCode,
    });
    onClose();
  };

  // 预设背景色选项
  const presetBackgrounds = [
    { name: '默认渐变', value: 'bg-gradient-to-br from-blue-50 to-purple-50' },
    { name: '清新绿', value: 'bg-gradient-to-br from-green-50 to-teal-50' },
    { name: '温暖橙', value: 'bg-gradient-to-br from-orange-50 to-pink-50' },
    { name: '简约灰', value: 'bg-gradient-to-br from-gray-50 to-slate-50' },
    { name: '深色', value: 'bg-gradient-to-br from-gray-800 to-gray-900' },
    { name: '纯白', value: 'bg-white' },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-gray-900">美化聊天界面</h2>
            <p className="text-sm text-gray-500 mt-1">自定义气泡样式、背景图等</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b bg-gray-50">
          <button
            onClick={() => setActiveTab('style')}
            className={`flex-1 px-6 py-3 flex items-center justify-center gap-2 transition-colors ${
              activeTab === 'style'
                ? 'bg-white border-b-2 border-purple-500 text-purple-600'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Palette className="w-5 h-5" />
            <span>样式设置</span>
          </button>
          <button
            onClick={() => setActiveTab('code')}
            className={`flex-1 px-6 py-3 flex items-center justify-center gap-2 transition-colors ${
              activeTab === 'code'
                ? 'bg-white border-b-2 border-purple-500 text-purple-600'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Code className="w-5 h-5" />
            <span>代码编辑</span>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'style' ? (
            <div className="space-y-6">
              {/* Theme Name */}
              <div>
                <label className="block text-sm text-gray-600 mb-2">主题名称</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="例如：清新绿色主题"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                />
              </div>

              {/* Background Image */}
              <div>
                <label className="block text-sm text-gray-600 mb-2">背景图片</label>
                <div className="space-y-3">
                  {backgroundImage && (
                    <div className="relative w-full h-32 rounded-lg overflow-hidden border-2 border-gray-200">
                      <img
                        src={backgroundImage}
                        alt="背景预览"
                        className="w-full h-full object-cover"
                      />
                      <button
                        onClick={() => setBackgroundImage('')}
                        className="absolute top-2 right-2 p-1 bg-black/50 hover:bg-black/70 rounded-full transition-colors"
                      >
                        <X className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  )}
                  <label className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                    <ImageIcon className="w-5 h-5 text-gray-500" />
                    <span className="text-sm text-gray-600">
                      {backgroundImage ? '更换背景图' : '上传背景图'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleBackgroundImageUpload}
                      className="hidden"
                    />
                  </label>
                  <p className="text-xs text-gray-500">
                    提示：背景图会覆盖背景色设置
                  </p>
                </div>
              </div>

              {/* Background Color */}
              <div>
                <label className="block text-sm text-gray-600 mb-2">背景颜色</label>
                <div className="grid grid-cols-3 gap-2">
                  {presetBackgrounds.map((preset) => (
                    <button
                      key={preset.value}
                      onClick={() => setBackgroundColor(preset.value)}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        backgroundColor === preset.value
                          ? 'border-purple-500 shadow-md'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className={`w-full h-16 rounded ${preset.value} mb-2`}></div>
                      <p className="text-xs text-gray-600 text-center">{preset.name}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Preview */}
              <div>
                <label className="block text-sm text-gray-600 mb-2 flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  实时预览
                </label>
                <div
                  className={`${backgroundColor} rounded-lg p-4 min-h-[200px] relative overflow-hidden`}
                  style={
                    backgroundImage
                      ? {
                          backgroundImage: `url(${backgroundImage})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                        }
                      : undefined
                  }
                >
                  {/* AI Bubble Preview */}
                  <div className="flex items-start gap-3 mb-4">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                    </div>
                    <div className="bg-white px-4 py-2.5 rounded-2xl rounded-bl-sm shadow-sm max-w-[70%]">
                      <p className="text-gray-800">你好！这是 AI 消息预览</p>
                    </div>
                  </div>
                  
                  {/* User Bubble Preview */}
                  <div className="flex items-start gap-3 mb-4 justify-end">
                    <div className="bg-gradient-to-r from-purple-500 to-pink-600 text-white px-4 py-2.5 rounded-2xl rounded-br-sm shadow-md max-w-[70%]">
                      <p>这是用户消息预览</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* User Bubble Code */}
              <div>
                <label className="block text-sm text-gray-600 mb-2">
                  用户消息气泡代码
                </label>
                <textarea
                  value={userBubbleCode}
                  onChange={(e) => setUserBubbleCode(e.target.value)}
                  rows={10}
                  className="w-full px-4 py-3 bg-gray-900 text-green-400 font-mono text-sm border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none"
                  placeholder="输入气泡 JSX 代码..."
                />
                <p className="text-xs text-gray-500 mt-2">
                  使用 {'{message}'} 作为消息内容的占位符
                </p>
              </div>

              {/* AI Bubble Code */}
              <div>
                <label className="block text-sm text-gray-600 mb-2">
                  AI 消息气泡代码
                </label>
                <textarea
                  value={aiBubbleCode}
                  onChange={(e) => setAIBubbleCode(e.target.value)}
                  rows={10}
                  className="w-full px-4 py-3 bg-gray-900 text-green-400 font-mono text-sm border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none"
                  placeholder="输入气泡 JSX 代码..."
                />
                <p className="text-xs text-gray-500 mt-2">
                  使用 {'{message}'} 和 {'{avatar}'} 作为占位符
                </p>
              </div>

              {/* Code Tips */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="text-blue-900 text-sm mb-2 flex items-center gap-2">
                  <Code className="w-4 h-4" />
                  代码编辑提示
                </h3>
                <ul className="text-xs text-blue-800 space-y-1">
                  <li>• 使用 Tailwind CSS 类名进行样式设置</li>
                  <li>• {'{message}'} 会被替换为实际的消息文本</li>
                  <li>• {'{avatar}'} 会被替换为头像元素（仅 AI 气泡）</li>
                  <li>• 可以修改颜色、圆角、阴影、边距等任何样式</li>
                  <li>• 保存前请确保代码语法正确</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 border-t bg-gray-50">
          <button
            onClick={handleResetToDefault}
            className="px-4 py-3 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
          >
            重置默认
          </button>
          <div className="flex-1"></div>
          <button
            onClick={onClose}
            className="px-4 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg hover:from-purple-600 hover:to-pink-700 transition-all shadow-md hover:shadow-lg"
          >
            保存主题
          </button>
        </div>
      </div>
    </div>
  );
}
