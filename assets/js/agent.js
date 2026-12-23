// Human / Agent switch: shows the text version of the page in place. Without JavaScript the link opens it.
const [human, agent] = ['human', 'agent'].map((view) => document.querySelector(`.switch [data-view="${view}"]`));
const main = document.querySelector('main');
let text;

function show(view) {
  const asAgent = view === agent;
  main.hidden = asAgent;
  text.hidden = !asAgent;
  for (const link of [human, agent]) {
    link === view ? link.setAttribute('aria-current', 'true') : link.removeAttribute('aria-current');
  }
}

agent?.addEventListener('click', async (event) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  if (!text) {
    const response = await fetch(agent.href).catch(() => null);
    if (!response?.ok) return location.assign(agent.href);
    text = document.createElement('pre');
    text.className = 'wrap agent-text';
    text.tabIndex = 0;
    text.textContent = await response.text();
    main.after(text);
  }
  show(agent);
});

human?.addEventListener('click', (event) => {
  event.preventDefault();
  if (text) show(human);
});

// WebMCP: read-only tools for agents that run in the browser. https://webmachinelearning.github.io/webmcp/
// The draft moved the entry point from navigator to document.
const modelContext = document.modelContext ?? navigator.modelContext;

if (modelContext?.registerTool) {
  let index;
  const site = () => (index ??= fetch('/index.json').then((response) => response.json()));
  const reply = (value) => ({ content: [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value) }] });
  const tool = (name, description, properties, execute) => modelContext.registerTool({
    name,
    description,
    inputSchema: { type: 'object', properties, required: Object.keys(properties) },
    annotations: { readOnlyHint: true },
    execute: async (input) => reply(await execute(input ?? {})),
  });

  tool(
    'search_site',
    'Search the articles, projects, services and gists of Moncef Aoudia, a Java engineer. Returns the best pages and the lines that match.',
    { query: { type: 'string', description: 'Words to look for, for example "logback queue".' } },
    async ({ query }) => {
      const words = String(query).toLowerCase().split(/\s+/).filter(Boolean);
      const hits = (value) => words.filter((word) => value.toLowerCase().includes(word)).length;
      return (await site()).pages
        .map(({ title, url, lang, description, text }) => {
          const lines = text.split('\n').filter((line) => hits(line)).sort((a, b) => hits(b) - hits(a)).slice(0, 5);
          return { title, url, lang, description, lines, score: 10 * hits(title) + 5 * hits(description) + hits(text) };
        })
        .filter(({ score }) => score)
        .sort((a, b) => b.score - a.score)
        .slice(0, 5)
        .map(({ score, ...page }) => page);
    },
  );

  tool(
    'read_page',
    'Read one page of this site as text. Use a url returned by search_site.',
    { url: { type: 'string', description: 'Address of the page.' } },
    async ({ url }) => {
      const path = new URL(url, location.origin).pathname;
      const page = (await site()).pages.find((candidate) => new URL(candidate.url).pathname === path);
      return page ? `# ${page.title}\n\n${page.description}\n\n${page.text}` : { error: 'No page at this address. Call search_site first.' };
    },
  );

  tool(
    'get_contact',
    'Get the link to contact Moncef Aoudia about an audit, a setup or a workshop on AI agents for Java teams.',
    {},
    async () => ({ contact: (await site()).contact }),
  );
}
