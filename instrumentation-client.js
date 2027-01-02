function registerExamGuardWebMCP() {
  if (typeof document === 'undefined' || !('modelContext' in document)) {
    return;
  }

  const modelContext = document.modelContext;
  if (!modelContext || typeof modelContext.registerTool !== 'function') {
    return;
  }

  modelContext.registerTool({
    name: 'get_examguard_site_info',
    description: 'Get the canonical identity and crawl resources for ExamGuard.',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
    execute: async () => ({
      name: 'ExamGuard',
      canonicalUrl: 'https://examguard.pro/',
      crawlResources: {
        robots: '/robots.txt',
        sitemap: '/sitemap.xml',
        llms: '/llms.txt',
        aiSearch: '/ai-search.md',
      },
    }),
  });

  modelContext.registerTool({
    name: 'get_examguard_crawl_resources',
    description: 'Return the crawl and AI-discovery resource paths for ExamGuard.',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
    execute: async () => ({
      robots: '/robots.txt',
      sitemap: '/sitemap.xml',
      llms: '/llms.txt',
      aiSearch: '/ai-search.md',
    }),
  });
}

registerExamGuardWebMCP();
