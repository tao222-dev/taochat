// AI API 调用函数

export interface ChatMessage {
  id: string;
  content: string;
  role: 'user' | 'assistant' | 'system';
  timestamp: Date;
}

export interface APIConfig {
  apiKey: string;
  apiUrl: string;
  selectedModel: string;
  availableModels: string[];
}

export interface CharacterConfig {
  name: string;
  avatar: string;
  systemPrompt: string;
}

// 真实 API 调用
export async function callAIAPI(
  message: string,
  conversationHistory: ChatMessage[],
  config: APIConfig,
  characterConfig?: CharacterConfig
): Promise<string> {
  // 如果没有配置，使用模拟响应
  if (!config.apiKey || !config.apiUrl || !config.selectedModel) {
    return callMockAPI(message);
  }

  try {
    // 构建消息历史
    const messages: any[] = [];
    
    // 添加系统提示词（如果有）
    if (characterConfig?.systemPrompt) {
      messages.push({
        role: 'system',
        content: characterConfig.systemPrompt,
      });
    }
    
    // 添加对话历史（仅发送最近的对话）
    conversationHistory
      .slice(-10) // 只发送最近10条消息
      .forEach((msg) => {
        if (msg.role !== 'system') {
          messages.push({
            role: msg.role,
            content: msg.content,
          });
        }
      });

    // 添加当前消息
    messages.push({
      role: 'user',
      content: message,
    });

    const response = await fetch(`${config.apiUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.selectedModel,
        messages: messages,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `API 请求失败: ${response.status}`);
    }

    const data = await response.json();
    
    // 兼容不同的响应格式
    if (data.choices && data.choices[0]?.message?.content) {
      return data.choices[0].message.content;
    } else if (data.response) {
      return data.response;
    } else {
      throw new Error('无法解析 API 响应');
    }
  } catch (error: any) {
    console.error('API 调用错误:', error);
    throw new Error(error.message || 'API 调用失败，请检查配置');
  }
}

// 模拟 API 调用（用于测试）
async function callMockAPI(message: string): Promise<string> {
  // 模拟网络延迟
  await new Promise((resolve) => setTimeout(resolve, 1000 + Math.random() * 1000));

  // 模拟 AI 响应
  const responses = [
    `我理解您说的"${message}"。这是一个很好的问题，让我来帮您分析一下。`,
    `关于"${message}"，我可以为您提供以下信息和建议...`,
    `谢谢您的提问。针对"${message}"，我的看法是...`,
    `这是一个有趣的话题。关于"${message}"，我们可以从几个方面来看...`,
  ];

  return responses[Math.floor(Math.random() * responses.length)];
}

// 本地存储 API 配置
export function saveAPIConfig(config: APIConfig): void {
  localStorage.setItem('ai_chat_config', JSON.stringify(config));
}

export function loadAPIConfig(): APIConfig {
  const saved = localStorage.getItem('ai_chat_config');
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.error('加载配置失败:', e);
    }
  }
  
  // 默认配置
  return {
    apiKey: '',
    apiUrl: 'https://api.openai.com/v1',
    selectedModel: '',
    availableModels: [],
  };
}

// 本地存储角色配置
export function saveCharacterConfig(config: CharacterConfig): void {
  localStorage.setItem('ai_character_config', JSON.stringify(config));
}

export function loadCharacterConfig(): CharacterConfig {
  const saved = localStorage.getItem('ai_character_config');
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.error('加载角色配置失败:', e);
    }
  }
  
  // 默认配置
  return {
    name: 'AI 助手',
    avatar: '',
    systemPrompt: '你是一个友好、专业的 AI 助手，擅长解答各类问题。',
  };
}

// 本地存储多个角色配置
export function saveAllCharacters(characters: CharacterConfig[]): void {
  localStorage.setItem('ai_all_characters', JSON.stringify(characters));
}

export function loadAllCharacters(): CharacterConfig[] {
  const saved = localStorage.getItem('ai_all_characters');
  if (saved) {
    try {
      const characters = JSON.parse(saved);
      if (Array.isArray(characters) && characters.length > 0) {
        return characters;
      }
    } catch (e) {
      console.error('加载角色列表失败:', e);
    }
  }
  
  // 默认返回一个初始角色
  return [
    {
      name: 'AI 助手',
      avatar: '',
      systemPrompt: '你是一个友好、专业的 AI 助手，擅长解答各类问题。',
    },
  ];
}

// 用户资料相关
export interface UserProfile {
  name: string;
  avatar: string;
  systemPrompt: string;
}

export function saveUserProfile(profile: UserProfile): void {
  localStorage.setItem('user_profile', JSON.stringify(profile));
}

export function loadUserProfile(): UserProfile {
  const saved = localStorage.getItem('user_profile');
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.error('加载用户资料失败:', e);
    }
  }
  
  // 默认用户资料
  return {
    name: 'AI 聊天用户',
    avatar: '',
    systemPrompt: '',
  };
}

// 余额相关
export function saveBalance(balance: number): void {
  localStorage.setItem('user_balance', balance.toString());
}

export function loadBalance(): number {
  const saved = localStorage.getItem('user_balance');
  if (saved) {
    const balance = parseFloat(saved);
    if (!isNaN(balance)) {
      return balance;
    }
  }
  // 默认余额
  return 100.00;
}

// 保存每个角色的聊天历史
export function saveChatHistory(characterIndex: number, messages: ChatMessage[]): void {
  localStorage.setItem(`ai_chat_history_${characterIndex}`, JSON.stringify(messages));
}

export function loadChatHistory(characterIndex: number): ChatMessage[] {
  const saved = localStorage.getItem(`ai_chat_history_${characterIndex}`);
  if (saved) {
    try {
      const history = JSON.parse(saved);
      // 转换时间戳
      return history.map((msg: any) => ({
        ...msg,
        timestamp: new Date(msg.timestamp),
      }));
    } catch (e) {
      console.error('加载聊天历史失败:', e);
    }
  }
  return [];
}

// 朋友圈相关数据结构
export interface MomentComment {
  id: string;
  authorId: string; // 'user' 或角色索引
  authorName: string;
  authorAvatar: string;
  content: string;
  timestamp: Date;
}

export interface MomentPost {
  id: string;
  authorId: string; // 'user' 或角色索引
  authorName: string;
  authorAvatar: string;
  content: string;
  images?: string[];
  timestamp: Date;
  likes: string[]; // 点赞者的ID列表
  comments: MomentComment[];
  shares: number;
}

// 保存朋友圈数据
export function saveMoments(moments: MomentPost[]): void {
  // 转换时间戳为字符串以便存储
  const momentsToSave = moments.map(moment => ({
    ...moment,
    timestamp: moment.timestamp.toISOString(),
    comments: moment.comments.map(comment => ({
      ...comment,
      timestamp: comment.timestamp.toISOString(),
    })),
  }));
  localStorage.setItem('moments_data', JSON.stringify(momentsToSave));
}

export function loadMoments(): MomentPost[] {
  const saved = localStorage.getItem('moments_data');
  if (saved) {
    try {
      const moments = JSON.parse(saved);
      // 转换时间戳回Date对象
      return moments.map((moment: any) => ({
        ...moment,
        timestamp: new Date(moment.timestamp),
        comments: moment.comments.map((comment: any) => ({
          ...comment,
          timestamp: new Date(comment.timestamp),
        })),
      }));
    } catch (e) {
      console.error('加载朋友圈失败:', e);
    }
  }
  return [];
}

// AI生成朋友圈内容
export async function generateMomentContent(
  topic: string,
  characterName: string,
  characterPrompt: string,
  apiConfig: APIConfig
): Promise<string> {
  if (!apiConfig.apiKey || !apiConfig.apiUrl || !apiConfig.selectedModel) {
    throw new Error('API 配置不完整');
  }

  const prompt = `你是 ${characterName}。${characterPrompt}\n\n请根据以下话题，生成一条简短的朋友圈动态（50字以内，要自然、有个性）：${topic}`;

  try {
    const response = await fetch(`${apiConfig.apiUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiConfig.apiKey}`,
      },
      body: JSON.stringify({
        model: apiConfig.selectedModel,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.9,
        max_tokens: 100,
      }),
    });

    if (!response.ok) {
      throw new Error(`API 请求失败: ${response.statusText}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || '发布了一条新动态';
  } catch (error) {
    console.error('生成朋友圈内容失败:', error);
    throw error;
  }
}

// AI生成评论
export async function generateComment(
  momentContent: string,
  characterName: string,
  characterPrompt: string,
  apiConfig: APIConfig
): Promise<string> {
  if (!apiConfig.apiKey || !apiConfig.apiUrl || !apiConfig.selectedModel) {
    throw new Error('API 配置不完整');
  }

  const prompt = `你是 ${characterName}。${characterPrompt}\n\n请对以下朋友圈动态进行评论（20字以内，要真实、自然）：\n"${momentContent}"`;

  try {
    const response = await fetch(`${apiConfig.apiUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiConfig.apiKey}`,
      },
      body: JSON.stringify({
        model: apiConfig.selectedModel,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.8,
        max_tokens: 50,
      }),
    });

    if (!response.ok) {
      throw new Error(`API 请求失败: ${response.statusText}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || '👍';
  } catch (error) {
    console.error('生成评论失败:', error);
    throw error;
  }
}

// 聊天主题配置
export interface ChatTheme {
  name: string;
  backgroundImage?: string;
  backgroundColor: string;
  userBubbleCode: string;
  aiBubbleCode: string;
}

// 默认气泡代码模板
export const DEFAULT_USER_BUBBLE_CODE = `// 用户消息气泡
<div className="flex items-start gap-3 mb-4 justify-end">
  <div className="bg-gradient-to-r from-purple-500 to-pink-600 text-white px-4 py-2.5 rounded-2xl rounded-br-sm shadow-md max-w-[70%]">
    {message}
  </div>
</div>`;

export const DEFAULT_AI_BUBBLE_CODE = `// AI 消息气泡
<div className="flex items-start gap-3 mb-4">
  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0 overflow-hidden">
    {avatar}
  </div>
  <div className="bg-white px-4 py-2.5 rounded-2xl rounded-bl-sm shadow-sm max-w-[70%]">
    {message}
  </div>
</div>`;

// 保存聊天主题
export function saveChatTheme(theme: ChatTheme): void {
  localStorage.setItem('chat_theme', JSON.stringify(theme));
}

export function loadChatTheme(): ChatTheme {
  const saved = localStorage.getItem('chat_theme');
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.error('加载聊天主题失败:', e);
    }
  }
  
  // 默认主题
  return {
    name: '默认主题',
    backgroundColor: 'bg-gradient-to-br from-blue-50 to-purple-50',
    userBubbleCode: DEFAULT_USER_BUBBLE_CODE,
    aiBubbleCode: DEFAULT_AI_BUBBLE_CODE,
  };
}