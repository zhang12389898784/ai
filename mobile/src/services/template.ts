export interface WritingTemplate {
  id: string;
  name: string;
  prompt: string;
}

export const WRITING_TEMPLATES: WritingTemplate[] = [
  {
    id: 'paper',
    name: '论文',
    prompt: '请按学术论文风格写一份初稿。主题：{topic}。包含摘要、关键词、引言、方法、结论。',
  },
  {
    id: 'weekly',
    name: '周报',
    prompt: '请生成一份工作周报。主题：{topic}。包含本周完成、问题风险、下周计划。',
  },
  {
    id: 'marketing',
    name: '营销文案',
    prompt: '请生成一份营销文案。产品/活动：{topic}。语气要有感染力，包含标题与行动号召。',
  },
];

