import { useState, useEffect } from 'react';
import { Settings, X, RefreshCw, Check } from 'lucide-react';

interface SettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (config: APIConfig) => void;
  currentConfig: APIConfig;
}

export interface APIConfig {
  apiKey: string;
  apiUrl: string;
  selectedModel: string;
  availableModels: string[];
}

export function SettingsDialog({ isOpen, onClose, onSave, currentConfig }: SettingsDialogProps) {
  const [apiKey, setApiKey] = useState(currentConfig.apiKey);
  const [apiUrl, setApiUrl] = useState(currentConfig.apiUrl);
  const [selectedModel, setSelectedModel] = useState(currentConfig.selectedModel);
  const [availableModels, setAvailableModels] = useState<string[]>(currentConfig.availableModels);
  const [isLoadingModels, setIsLoadingModels] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (isOpen) {
      setApiKey(currentConfig.apiKey);
      setApiUrl(currentConfig.apiUrl);
      setSelectedModel(currentConfig.selectedModel);
      setAvailableModels(currentConfig.availableModels);
      setError('');
      setSuccess('');
    }
  }, [isOpen, currentConfig]);

  const handleFetchModels = async () => {
    if (!apiKey || !apiUrl) {
      setError('请先填写 API Key 和 API URL');
      return;
    }

    setIsLoadingModels(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`${apiUrl}/models`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('获取模型列表失败，请检查 API Key 和 URL 是否正确');
      }

      const data = await response.json();
      
      // 兼容不同的 API 响应格式
      let models: string[] = [];
      if (data.data && Array.isArray(data.data)) {
        // OpenAI 格式
        models = data.data.map((model: any) => model.id);
      } else if (Array.isArray(data.models)) {
        // 其他格式
        models = data.models;
      } else if (Array.isArray(data)) {
        models = data;
      }

      if (models.length === 0) {
        throw new Error('未找到可用的模型');
      }

      setAvailableModels(models);
      setSelectedModel(models[0]);
      setSuccess(`成功获取 ${models.length} 个模型！`);
    } catch (err: any) {
      setError(err.message || '获取模型列表失败');
      console.error('获取模型失败:', err);
    } finally {
      setIsLoadingModels(false);
    }
  };

  const handleSave = () => {
    if (!apiKey || !apiUrl) {
      setError('请填写 API Key 和 API URL');
      return;
    }

    if (availableModels.length === 0) {
      setError('请先拉取模型列表');
      return;
    }

    onSave({
      apiKey,
      apiUrl,
      selectedModel,
      availableModels,
    });

    setSuccess('设置已保存！');
    setTimeout(() => {
      onClose();
    }, 1000);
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
      <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-2xl shadow-2xl z-50 animate-in zoom-in-95 fade-in duration-200">
        {/* 头部 */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-600" />
            <h2>API 设置</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* 内容 */}
        <div className="px-6 py-4 space-y-4">
          {/* API URL */}
          <div>
            <label className="block text-sm text-gray-700 mb-2">
              API URL
            </label>
            <input
              type="text"
              value={apiUrl}
              onChange={(e) => setApiUrl(e.target.value)}
              placeholder="https://api.openai.com/v1"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              例如：https://api.openai.com/v1
            </p>
          </div>

          {/* API Key */}
          <div>
            <label className="block text-sm text-gray-700 mb-2">
              API Key
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* 拉取模型按钮 */}
          <button
            onClick={handleFetchModels}
            disabled={isLoadingModels}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isLoadingModels ? 'animate-spin' : ''}`} />
            {isLoadingModels ? '正在获取模型...' : '拉取可用模型'}
          </button>

          {/* 模型选择 */}
          {availableModels.length > 0 && (
            <div>
              <label className="block text-sm text-gray-700 mb-2">
                选择模型
              </label>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {availableModels.map((model) => (
                  <option key={model} value={model}>
                    {model}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">
                共 {availableModels.length} 个可用模型
              </p>
            </div>
          )}

          {/* 错误提示 */}
          {error && (
            <div className="px-4 py-2 bg-red-50 text-red-600 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* 成功提示 */}
          {success && (
            <div className="px-4 py-2 bg-green-50 text-green-600 rounded-lg text-sm flex items-center gap-2">
              <Check className="w-4 h-4" />
              {success}
            </div>
          )}
        </div>

        {/* 底部按钮 */}
        <div className="flex gap-3 px-6 py-4 border-t">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-lg hover:from-blue-600 hover:to-indigo-700 transition-colors"
          >
            保存设置
          </button>
        </div>
      </div>
    </>
  );
}
