// Published writing. Add entries as notes go live. The Writing page and its
// footer link render from this list.

export interface Post { title: string; href: string; venue: string; summary: string }

export const posts: Post[] = [
  {
    title: 'Staying ahead in AI: insights from TMLS 2025',
    href: 'https://www.linkedin.com/posts/deepmangroliya_ai-machinelearning-genai-ugcPost-7341557865087647744-rxhg/',
    venue: 'LinkedIn',
    summary: 'Takeaways from the Toronto Machine Learning Summit: deterministic agent workflows, test-time compute, GenAI in production and causal forecasting.',
  },
  {
    title: 'BizSight: my end-to-end customer lifetime value analytics platform',
    href: 'https://medium.com/@mangroliyadeep/bizsight-my-end-to-end-customer-lifetime-value-analytics-platform-a2287610a767',
    venue: 'Medium',
    summary: 'How the BizSight pipeline goes from raw transactions to CLV predictions and dashboards.',
  },
];
