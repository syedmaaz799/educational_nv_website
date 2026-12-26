/**
 * Everything the program teaches, in one place.
 * Source: the 4-week syllabus and the practical projects plan.
 * The website and the PDF both read from this file.
 *
 * `easy` is a title in everyday words. It comes first everywhere.
 * `title` is the name used in the syllabus. It can hold technical words, so it comes second.
 */
import type { ToolName } from './tools';

export type WeekNumber = 1 | 2 | 3 | 4;

export interface Day {
  n: number;
  week: WeekNumber;
  easy: string;
  title: string;
  /** What the student makes that day. */
  make: string;
  /** Recorded lesson, watched before class. */
  watch: string[];
  /** Live class. */
  build: string[];
  tools: string;
  can: string[];
  /** The project that is finished on this day, if any. */
  finishes?: number;
  /** Projects this day is part of. */
  partOf?: number;
}

export interface Week {
  n: WeekNumber;
  easy: string;
  title: string;
  /** One or two sentences in everyday words. */
  about: string;
  tools: ToolName[];
  words: { word: string; meaning: string }[];
}

export interface Project {
  n: number;
  easy: string;
  title: string;
  week: WeekNumber;
  days: number[];
  level: string;
  /** What it is, in everyday words. */
  about: string;
  /** Why it is useful. */
  problem: string;
  /** The parts you make. */
  parts: string[];
  /** What you learn to do. */
  learn: string;
  tools: ToolName[];
  cost: string;
}

export const weeks: Week[] = [
  {
    n: 1,
    easy: 'Start using AI',
    title: 'Introduction to AI and AI tools',
    about: 'You learn what AI is. You use the popular AI tools for study, work and everyday tasks.',
    tools: ['chatgpt', 'claude', 'gemini', 'perplexity', 'canva'],
    words: [
      { word: 'prompt', meaning: 'What you type to an AI: a question or an instruction.' },
      { word: 'model', meaning: 'The part of an AI that writes the answer. It has learned from a very large amount of text.' },
      { word: 'generative AI', meaning: 'AI that makes new things: text, images, sound or video.' },
      { word: 'hallucination', meaning: 'When an AI says something false but sounds sure about it.' },
    ],
  },
  {
    n: 2,
    easy: 'Get better answers from AI',
    title: 'Prompt engineering and Claude',
    about: 'You learn to write clear instructions. Then you hand whole tasks to Claude, a popular AI assistant.',
    tools: ['claude', 'chatgpt', 'docs', 'sheets', 'gdrive'],
    words: [
      { word: 'prompt engineering', meaning: 'Writing clear instructions, so that an AI gives you what you need.' },
      { word: 'Artifact', meaning: 'A document, a small app or a visual that Claude makes for you, with no code from you.' },
      { word: 'Cowork', meaning: 'A part of Claude that does whole jobs with your files and folders.' },
      { word: 'MCP', meaning: 'A universal adapter that lets an AI use outside tools and data.' },
    ],
  },
  {
    n: 3,
    easy: 'Let software do repeated work',
    title: 'Automation platforms and n8n',
    about: 'You connect apps, so that work gets done by itself. You do it in n8n, a tool where you join boxes on a screen.',
    tools: ['n8n', 'sheets', 'gmail', 'gcal', 'telegram'],
    words: [
      { word: 'automation', meaning: 'Letting software do repeated work.' },
      { word: 'workflow', meaning: 'A set of steps that run in order, by themselves.' },
      { word: 'trigger', meaning: 'The event that starts a workflow, such as a new form or a new message.' },
      { word: 'AI agent', meaning: 'An AI that can use tools, such as a web search or a sheet, before it answers.' },
      { word: 'API', meaning: 'A way for two apps to ask each other for things.' },
      { word: 'credential', meaning: 'The key that lets a workflow use your account. You learn to keep it safe.' },
      { word: 'lead', meaning: 'A person who could become a customer.' },
    ],
  },
  {
    n: 4,
    easy: 'Build your own assistant and website',
    title: 'RAG and AI-powered development platforms',
    about: 'You teach an AI to answer from your own documents. You publish a website or app and show your own project.',
    tools: ['n8n', 'pinecone', 'telegram', 'lovable'],
    words: [
      { word: 'RAG', meaning: 'Short for retrieval-augmented generation. The AI looks in your documents first, then answers.' },
      { word: 'embedding', meaning: 'A fingerprint of meaning. It lets a computer see that “days off” and “leave” are close.' },
      { word: 'vector database', meaning: 'A library that you search by meaning, not only by exact words.' },
      { word: 'vibe coding', meaning: 'You describe what you want, and AI writes the code.' },
    ],
  },
];

export const days: Day[] = [
  // Week 1
  {
    n: 1,
    week: 1,
    easy: 'Meet AI and send your first message',
    title: 'What is AI? The big picture',
    make: 'Five starter tasks done with AI: summarise, explain, rewrite, brainstorm and translate.',
    watch: [
      'What AI is, in plain words, and what it is not',
      'A short history: from rules, to learning from data, to today’s generative AI',
      'Where AI already helps in daily life',
      'The first key words: model, prompt, training data',
    ],
    build: [
      'Open an AI chatbot and send your first prompts together',
      '“Spot the AI” hunt in apps you already use',
      'Open time for questions',
    ],
    tools: 'ChatGPT, Claude or Google Gemini (free versions), in a web browser. Have an email address ready, so that you can create an account',
    can: ['Explain in one sentence what AI is', 'Open an AI assistant and have a useful conversation'],
  },
  {
    n: 2,
    week: 1,
    easy: 'Compare the popular AI assistants',
    title: 'Generative AI and the popular AI assistants',
    make: 'A short comparison sheet: the same 3 questions put to 3 assistants, with your notes.',
    watch: [
      'What generative AI means: making text, images, audio and video',
      'What a large language model is, in simple terms',
      'The main assistants and what each one is good at',
      'Free and paid versions, and a note on privacy',
    ],
    build: [
      'Ask three assistants the same question and compare the answers',
      'Pick the assistant you like best',
      'Set up accounts for the tools you will use',
    ],
    tools: 'ChatGPT, Claude, Gemini, Perplexity, Microsoft Copilot',
    can: ['Describe the main types of generative AI', 'Choose the right assistant for a task'],
  },
  {
    n: 3,
    week: 1,
    easy: 'Choose the right AI tool for a task',
    title: 'Types of AI tools and how to choose',
    make: 'A one-page “My AI Toolkit” that matches common tasks to the right tool.',
    watch: [
      'The kinds of AI tools: chat, writing, images, audio and video, research, meeting notes',
      'A first look at agents and automation',
      'What a use case is',
      'How to judge a tool: cost, ease, privacy and quality',
    ],
    build: [
      'A guided tour of one tool of each kind',
      'Try an image maker and a research tool',
      'Start your own “My AI Toolkit” list',
    ],
    tools: 'Claude or ChatGPT, Canva or Ideogram, Perplexity, an AI note-taker, ElevenLabs',
    can: ['Name the main kinds of AI tools', 'Match a task to a suitable tool'],
    partOf: 1,
  },
  {
    n: 4,
    week: 1,
    easy: 'Use AI for emails, summaries and plans',
    title: 'AI for everyday productivity',
    make: 'Three real tasks of your own, done with AI and checked by you: an email, a summary and a plan.',
    watch: [
      'Using AI for email, summaries, planning, learning and first drafts',
      'Simple copy-and-paste ways of working',
      'Hallucinations in plain words, and what to always double-check',
      'Responsible use: never paste secrets or private data',
    ],
    build: [
      'Draft an email, summarise a long document, turn notes into a plan, make a study guide',
      '“Spot the mistake” in an AI answer',
    ],
    tools: 'Claude or ChatGPT, a document summariser',
    can: ['Use AI to save time on everyday tasks', 'Check and correct an AI answer'],
  },
  {
    n: 5,
    week: 1,
    easy: 'Use AI for business and work',
    title: 'AI for business and work',
    make: 'A small content pack for a small business, real or imagined.',
    watch: [
      'Common business uses: marketing text, social posts, customer replies, research and simple reports',
      'Real examples from different industries',
      'How AI leads to results: time saved and better quality',
    ],
    build: [
      'Write a product description, a set of social captions, a customer support reply and a short market scan',
      'Compare the results and discuss where this fits in a real job',
    ],
    tools: 'Claude or ChatGPT, Perplexity',
    can: ['Use AI on realistic work tasks', 'Explain how an AI result helps a business'],
    partOf: 1,
  },
  {
    n: 6,
    week: 1,
    easy: 'Set up AI the way you like it',
    title: 'Your personal AI workflow',
    make: 'Your finished AI toolkit, and a profile that tells AI how to help you.',
    watch: [
      'A recap of week 1',
      'The idea of a daily AI workflow',
      'Custom instructions: notes that tell an AI who you are and how to answer',
      'A short preview of week 2',
    ],
    build: [
      'Build your personal AI workflow and your custom instructions',
      'Share one task that AI will now do for you every day',
      'A recap game, and help with your accounts',
    ],
    tools: 'Claude or ChatGPT custom instructions',
    can: ['Have a personal AI setup that works', 'Be ready to learn prompting'],
    finishes: 1,
    partOf: 1,
  },
  // Week 2
  {
    n: 7,
    week: 2,
    easy: 'Write clear instructions for AI',
    title: 'Introduction to prompt engineering',
    make: 'The first 5 prompts in your own prompt library.',
    watch: [
      'What a prompt is and why the wording matters',
      'The parts of a good prompt: role, context, task, format and limits',
      'Good and bad examples',
      'Showing the AI no example, one example or a few (called zero-shot, one-shot and few-shot)',
    ],
    build: ['Prompt makeover: turn weak prompts into strong ones together', 'Start your personal prompt library'],
    tools: 'Claude, ChatGPT',
    can: ['Write clear, well-built prompts', 'Explain the parts of a strong prompt'],
    partOf: 2,
  },
  {
    n: 8,
    week: 2,
    easy: 'Learn techniques that give better answers',
    title: 'Prompting techniques that get better results',
    make: 'A library of 15 prompts that you can use again and again.',
    watch: [
      'Techniques: examples, step-by-step thinking, formats, personas and limits',
      'How to avoid vague requests',
      'A reminder about hallucinations and checking answers',
    ],
    build: [
      'Use each technique on a real task and compare before and after',
      'Grow your prompt library across writing, research, business and study',
    ],
    tools: 'Claude, ChatGPT',
    can: ['Use several prompting techniques with confidence', 'Own a library of 15 prompts'],
    finishes: 2,
    partOf: 2,
  },
  {
    n: 9,
    week: 2,
    easy: 'Make documents and small apps with Claude',
    title: 'Meet Claude: Projects and Artifacts',
    make: 'One Artifact, such as a tracker or a one-page document, and a Project that holds your own files.',
    watch: [
      'What Claude is and how it is different',
      'The Claude screen, and Projects',
      'Artifacts: make documents, simple apps and visuals with no code',
      'Uploading files and asking questions about them',
    ],
    build: [
      'Make a small dashboard, a styled one-page document and a simple interactive tool',
      'Upload a document and ask questions about it',
      'Create a Project with your own saved files',
    ],
    tools: 'Claude (Projects, Artifacts, file uploads)',
    can: ['Use Claude Projects and Artifacts to make real things'],
  },
  {
    n: 10,
    week: 2,
    easy: 'Hand over whole tasks to Claude',
    title: 'Claude Cowork: hand over whole tasks',
    make: 'One whole job done by Cowork, such as sorting and summarising a folder.',
    watch: [
      'What Cowork is and how it works with files and folders',
      'Skills: ways of working that you can use again',
      'Connectors: linking Claude to Google Drive, Docs and Sheets',
      'Scheduled tasks, and what it means to hand over a job',
    ],
    build: ['Give Cowork a real job on a folder, with several steps', 'Use a Skill, connect one tool and set a scheduled task'],
    tools: 'Claude Cowork, Connectors (Google Drive, Docs, Sheets), Skills',
    can: ['Hand a real task to Claude Cowork, using files, a Skill and a Connector'],
  },
  {
    n: 11,
    week: 2,
    easy: 'Connect Claude to your other tools',
    title: 'Claude MCP: connecting Claude to your tools',
    make: 'A finished task that uses at least two connected tools.',
    watch: [
      'What MCP is in plain words: a universal adapter that lets AI use outside tools and data',
      'Why it matters, with everyday examples: files, search, apps',
      'MCP compared with just using an app, and simple safety rules',
    ],
    build: [
      'Connect one or two tools and use them inside a task',
      'Watch Claude pick a tool and act',
      'A small demo that combines search, a file and a sheet',
    ],
    tools: 'Claude with MCP connectors, such as files, web search and Google Sheets',
    can: ['Understand MCP in simple terms', 'Use connected tools through Claude'],
  },
  {
    n: 12,
    week: 2,
    easy: 'Make a launch kit for a product',
    title: 'An AI-assisted launch kit',
    make: 'A launch kit of 3 to 5 pieces for a product you choose.',
    watch: [
      'A recap of prompting, Claude, Cowork and MCP',
      'What you will build: a small launch kit for a product or brand',
      'How the pieces fit together',
    ],
    build: [
      'With Cowork, make a brand voice, a few marketing pieces, a simple sheet or dashboard and a one-page document',
      'Pack everything into one kit',
    ],
    tools: 'Claude Cowork, Connectors (Docs, Sheets), your prompt library',
    can: ['Combine prompting, Claude and Cowork to finish a project with several pieces'],
    finishes: 3,
    partOf: 3,
  },
  // Week 3
  {
    n: 13,
    week: 3,
    easy: 'Find tasks that software can do for you',
    title: 'What is automation, and why it matters',
    make: 'A list of 3 tasks worth automating, with one of them sketched as a flow.',
    watch: [
      'What automation is: letting software do repeated work',
      'Trigger and action in plain words, and what a workflow is',
      'Where AI fits into automation',
      'The platforms n8n, Dify, Zapier and Make, and when to use which',
    ],
    build: [
      'Turn a real repeated task into a trigger and steps on a whiteboard',
      'Tour the n8n screen and run a tiny ready-made workflow',
      'Create your accounts',
    ],
    tools: 'n8n, and a look at Zapier, Make and Dify',
    can: ['Explain automation and workflows', 'Spot good tasks to automate'],
  },
  {
    n: 14,
    week: 3,
    easy: 'Build your first automation',
    title: 'Automation building blocks',
    make: 'A workflow with 3 steps that you build and run yourself.',
    watch: [
      'Triggers, actions, nodes (steps) and workflows, explained with simple comparisons',
      'How information passes between steps, and a gentle look at JSON, the text format it travels in',
      'APIs and webhooks, which let apps talk to each other, in plain words',
      'Credentials, the keys to your accounts, and how to keep them safe',
    ],
    build: [
      'Build a first simple n8n workflow together: a trigger, a step and a result',
      'Read the information moving between steps, and connect an account safely',
    ],
    tools: 'n8n',
    can: ['Understand the main automation words', 'Build and run a basic n8n workflow'],
  },
  {
    n: 15,
    week: 3,
    easy: 'Build a chatbot that searches the web',
    title: 'Your first AI automation: a web-search chatbot',
    make: 'A working chatbot that can search the web before it answers.',
    watch: [
      'What an AI agent inside a workflow is: a chat model plus tools',
      'What a web-search tool adds',
      'The system prompt: standing instructions for an AI',
      'How the same idea looks in Dify and Zapier',
    ],
    build: ['Build an AI chatbot in n8n that can search the web', 'Test it with live questions'],
    tools: 'n8n (AI Agent and a web-search tool)',
    can: ['Build an AI agent that uses a tool', 'Understand how an agent uses tools'],
  },
  {
    n: 16,
    week: 3,
    easy: 'Connect a sheet, email and chat',
    title: 'Connecting apps: Sheets, email and chat',
    make: 'A workflow that takes in a message, saves it to Google Sheets and sends an alert.',
    watch: [
      'Connecting real apps to a workflow',
      'Reading and writing data, and matching the fields',
      'Branching: if this happens, then do that',
      'Reading common errors without panic',
    ],
    build: [
      'Grow a workflow so that it saves to Google Sheets, sends an email and posts a chat message',
      'Add a simple branch',
    ],
    tools: 'n8n, Google Sheets, Gmail, Slack or Telegram',
    can: ['Connect several apps in one workflow', 'Move data between apps'],
  },
  {
    n: 17,
    week: 3,
    easy: 'Build an assistant for new customers, part 1',
    title: 'Lead intake and scheduling assistant, part 1',
    make: 'The first half of an assistant for new enquiries: it reads, judges, routes and saves them.',
    watch: [
      'The goal and the plan of the project',
      'How an AI agent reads a form, judges a lead (a possible customer) and sends it the right way',
      'The pieces: form, AI agent, research tool, sheet, email and calendar',
      'What makes a lead good, and what makes it hot',
    ],
    build: [
      'Build part 1: a form, tidy data, an AI agent with a research tool, a route for each kind of lead, and a row in Google Sheets',
    ],
    tools: 'n8n (form, AI Agent, research tool, routes), Google Sheets',
    can: ['Build a real AI workflow with many steps, routes and saved records'],
    partOf: 4,
  },
  {
    n: 18,
    week: 3,
    easy: 'Build an assistant for new customers, part 2',
    title: 'Lead intake and scheduling assistant, part 2',
    make: 'The finished assistant, tested from start to end.',
    watch: [
      'Finishing the assistant: save a brief, email the lead, alert the team and book a slot for hot leads',
      'Testing and fixing',
      'What makes an automation reliable',
    ],
    build: [
      'Add the brief in Google Drive, the email, the team alert, and the calendar check and booking',
      'Run one full test, find problems and fix them',
      'A recap of week 3',
    ],
    tools: 'n8n, Google Drive, Gmail, Slack or Telegram, Google Calendar',
    can: ['Finish a complete, real-world automation', 'Test a workflow and fix it'],
    finishes: 4,
    partOf: 4,
  },
  // Week 4
  {
    n: 19,
    week: 4,
    easy: 'Let AI answer from your own documents',
    title: 'What is RAG? Giving AI your own knowledge',
    make: 'Questions and answers over a set of documents, with notes on how this differs from a plain chatbot.',
    watch: [
      'Why AI sometimes makes things up',
      'What RAG is, using the idea of an open-book exam',
      'How RAG lets AI answer from your own documents',
      'The two journeys: store your documents, then search and answer',
    ],
    build: [
      'Draw how RAG works on a whiteboard',
      'Upload documents and ask questions about them',
      'Discuss good and bad questions to ask',
    ],
    tools: 'Claude (questions about files), or a Dify knowledge base',
    can: ['Explain RAG in simple terms', 'Recognise an answer that shows its source'],
  },
  {
    n: 20,
    week: 4,
    easy: 'Make your documents easy to search',
    title: 'Embeddings, vector databases and knowledge bases',
    make: 'A knowledge base with a few documents that you can search by meaning.',
    watch: [
      'Embeddings as fingerprints of meaning',
      'A vector database as a library you search by meaning',
      'Chunking: cutting documents into pieces',
      'Why the same model must store and search',
      'A gentle first look at Pinecone',
    ],
    build: [
      'Set up a knowledge base',
      'Prepare documents and watch the text become searchable',
      'A small search-by-meaning demo',
    ],
    tools: 'n8n, Pinecone or a Dify knowledge base, embeddings from Gemini or OpenAI',
    can: ['Understand embeddings and vector databases in simple terms', 'Build a knowledge base'],
  },
  {
    n: 21,
    week: 4,
    easy: 'Build an assistant that knows a handbook',
    title: 'Build a RAG assistant: the Handbook Bot',
    make: 'A chat assistant that answers from your documents and shows where it found the answer.',
    watch: [
      'The build plan: take in documents and store them, then ask, find and answer with sources',
      'The golden rule: store and search with the same model',
      'Keeping answers tied to the documents',
    ],
    build: [
      'Build it in n8n: upload, clean and store the documents in Pinecone',
      'Then chat with it, and get answers with sources',
      'Test it with real questions',
    ],
    tools: 'n8n, Pinecone, embeddings, a chat model',
    can: ['Build and test a real RAG assistant from start to end'],
    finishes: 5,
    partOf: 5,
  },
  {
    n: 22,
    week: 4,
    easy: 'Build a chat helper on Telegram',
    title: 'A chat agent that finds, saves and answers',
    make: 'A chat assistant that finds real data, saves it and answers questions about it.',
    watch: [
      'Combining RAG, live data and an agent that uses tools',
      'What a tool-using agent does: it reads sheets or searches before it answers',
      'The plan for a chat assistant that finds, saves and answers',
      'Keeping it reliable',
    ],
    build: [
      'Build a chat bot, for example on Telegram, that gets items through an API',
      'Save the items to a sheet and to a memory it can search',
      'Test its commands',
    ],
    tools: 'n8n, Telegram, a data API (for example jobs or news), Google Sheets',
    can: ['Build an AI agent that combines automation, RAG and tools'],
    finishes: 6,
    partOf: 6,
  },
  {
    n: 23,
    week: 4,
    easy: 'Make a website or app by describing it',
    title: 'Build apps by describing them',
    make: 'A simple web app or site, such as a personal portfolio, published online.',
    watch: [
      'Vibe coding: describe what you want and let AI write it',
      'What an IDE is: the program where developers write code',
      'The tools: Lovable, which works in your browser, and the AI code editors Cursor and Google Antigravity',
      'When to use which',
    ],
    build: [
      'Build the same simple app two ways: a personal page in an AI editor, and a published site in Lovable',
      'Compare the two',
    ],
    tools: 'Lovable, with a demo of Cursor or Google Antigravity',
    can: ['Create and publish a simple app built with AI, without coding'],
    finishes: 7,
    partOf: 7,
  },
  {
    n: 24,
    week: 4,
    easy: 'Finish and show your own project',
    title: 'Final project and showcase',
    make: 'Your own finished project, and a short demo of it.',
    watch: [
      'How to choose a final project of the right size',
      'Combining your skills: prompts, an automation, a RAG agent or a published app',
      'Planning, testing and presenting',
      'Next steps after the program',
    ],
    build: [
      'Build or finish your project, with support',
      'Present it to the group',
      'Feedback and a graduation recap',
    ],
    tools: 'Your choice: Claude or Cowork, n8n, Pinecone, Lovable and more',
    can: ['Plan and finish an AI project on your own', 'Present it with confidence'],
    finishes: 8,
    partOf: 8,
  },
];

export const projects: Project[] = [
  {
    n: 1,
    easy: 'An AI toolkit, and texts for a small business',
    title: 'Personal AI toolkit and small-business content pack',
    week: 1,
    days: [3, 5, 6],
    level: 'Beginner',
    about: 'You make a one-page list that shows which AI tool to use for which task. Then you choose a small business and write its texts with AI.',
    problem: 'People lose hours on repeated writing and research. Most of them don’t know which AI tool fits which task.',
    parts: ['A one-page “My AI Toolkit”', 'A product description', 'Three short texts for social media', 'A reply to a customer', 'A short look at the market'],
    learn: 'You choose the right AI tool, write simple instructions and check what the AI says.',
    tools: ['chatgpt', 'claude', 'gemini', 'perplexity', 'canva'],
    cost: 'All five tools have a free version.',
  },
  {
    n: 2,
    easy: 'A library of prompts that work',
    title: 'Reusable prompt library',
    week: 2,
    days: [7, 8],
    level: 'Beginner',
    about: 'A prompt is what you write to an AI. You learn to write good ones, and you save them so that you can use them again.',
    problem: 'Unclear prompts give uneven results. A tested prompt works again and again.',
    parts: ['15 to 20 prompts for writing, research, business and study', 'In each prompt: who the AI should be, the situation, the task and the format of the answer'],
    learn: 'You build a clear prompt, and you use techniques such as giving examples or asking for steps.',
    tools: ['claude', 'chatgpt', 'docs', 'sheets'],
    cost: 'Free. You use Claude or ChatGPT, and Google Docs or Sheets.',
  },
  {
    n: 3,
    easy: 'A launch kit for a new product',
    title: 'AI-assisted product launch kit with Claude Cowork',
    week: 2,
    days: [12],
    level: 'Beginner to intermediate',
    about: 'You choose a product. Then you ask Claude Cowork, an AI that does whole jobs, to make the pieces you need to present it.',
    problem: 'A product launch needs many pieces quickly. A small team can’t make them all by hand in time.',
    parts: ['A note about how the brand should sound', 'A one-page document', 'A small set of marketing posts', 'A simple tracker in Google Sheets', 'A short launch email'],
    learn: 'You hand a big job to AI, connect it to your tools, check its work and pack up the result.',
    tools: ['claude', 'docs', 'sheets'],
    cost: 'Claude Cowork works with a free or low-cost plan. Google Docs and Sheets are free.',
  },
  {
    n: 4,
    easy: 'An automation that answers new customers',
    title: 'AI lead intake and scheduling assistant',
    week: 3,
    days: [17, 18],
    level: 'Intermediate',
    about: 'Someone fills in a form. The AI reads it, saves it in a sheet, sends a reply and books a call. Nobody has to do it by hand.',
    problem: 'Businesses lose sales when they reply slowly. Sorting requests by hand takes time and leads to mistakes.',
    parts: ['A form on a web page', 'An AI agent that reads each request and decides how important it is', 'A new row in Google Sheets', 'An email to the person', 'An alert to the team', 'A calendar booking for the strongest requests'],
    learn: 'You connect apps, let AI decide what happens next, and test an automation from start to end.',
    tools: ['n8n', 'sheets', 'gmail', 'gcal', 'tavily'],
    cost: 'n8n is free if you run it yourself, or you can use a low-cost online plan. The other tools have a free version.',
  },
  {
    n: 5,
    easy: 'An assistant that knows your documents',
    title: 'Company handbook RAG assistant',
    week: 4,
    days: [21],
    level: 'Intermediate',
    about: 'You give it long documents, such as a staff handbook. People ask in their own words. It answers from the handbook and shows where it found the answer.',
    problem: 'Staff and customers can’t find answers that are buried in long handbooks and policies.',
    parts: ['A place that stores your documents, so that AI can search them', 'A chat where people ask questions', 'Answers that show their source'],
    learn: 'You prepare documents, search them by meaning and keep the answers true to the text. In technical words, this is called RAG.',
    tools: ['n8n', 'pinecone', 'gemini'],
    cost: 'Pinecone and Gemini have a free version. For the chat you use a free or low-cost AI model.',
  },
  {
    n: 6,
    easy: 'A chat helper on Telegram',
    title: 'RAG-powered chat agent',
    week: 4,
    days: [22],
    level: 'Intermediate to advanced',
    about: 'You write to it in Telegram, a chat app. It finds real information, such as new jobs or news, saves it in a sheet and answers questions about it.',
    problem: 'People want a helper that finds real information, remembers it, and answers in a chat app they already use.',
    parts: ['A Telegram bot that you can write to', 'A search that finds jobs, news or other items', 'A sheet and a memory where it saves them', 'An AI agent that answers from what it saved'],
    learn: 'You join automation, saved data and tools in one AI agent, and you keep it reliable.',
    tools: ['n8n', 'telegram', 'sheets'],
    cost: 'Telegram and Google Sheets are free. You also use a free data service and a free AI model.',
  },
  {
    n: 7,
    easy: 'A website or app you publish online',
    title: 'Publish an AI-built app with Lovable',
    week: 4,
    days: [23],
    level: 'Beginner to intermediate',
    about: 'You describe the website in plain English. You see it, ask for changes, and then put it online for everyone.',
    problem: 'You no longer need to write code to put a simple, useful website or app online.',
    parts: ['A live website or app with its own link', 'For example: a personal portfolio, a page for a small business or a simple tool'],
    learn: 'You describe what you want, improve it by chatting, and publish it. You also see Cursor and Google Antigravity, two programs where developers write code with AI.',
    tools: ['lovable', 'cursor', 'antigravity'],
    cost: 'Lovable has a free version that publishes to a live link. Cursor and Google Antigravity are free too.',
  },
  {
    n: 8,
    easy: 'A project of your own choice',
    title: 'Final capstone project',
    week: 4,
    days: [24],
    level: 'Advanced',
    about: 'You choose a real problem that matters to you, and you solve it. On the last day you show your project to the group.',
    problem: 'It shows that you can plan and finish an AI project on your own.',
    parts: ['One finished project: a job done with Claude Cowork, an automation, an assistant that knows your documents, or a published app', 'A short demo for the group'],
    learn: 'You plan, build, test and present an AI project from start to end.',
    tools: ['claude', 'n8n', 'pinecone', 'lovable'],
    cost: 'You choose from the free and low-cost tools in the program.',
  },
];

export const daysIn = (week: number) => days.filter((d) => d.week === week);

/** "Day 21", "Days 17 and 18", "Days 3, 5 and 6" */
export const sayDays = (list: number[]) =>
  list.length === 1 ? `Day ${list[0]}` : `Days ${list.slice(0, -1).join(', ')} and ${list.at(-1)}`;

/** The same in short: "Days 1 to 8, 11 and 24". Empty when there are none. */
export function saySpans(list: number[]) {
  const spans: [number, number][] = [];
  list.forEach((n) => { const last = spans.at(-1); if (last && last[1] === n - 1) last[1] = n; else spans.push([n, n]); });
  const words = spans.flatMap(([a, b]) => (b > a + 1 ? [`${a} to ${b}`] : b > a ? [`${a}`, `${b}`] : [`${a}`]));
  if (!words.length) return '';
  return `${list.length > 1 ? 'Days' : 'Day'} ${words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words.at(-1)}` : words[0]}`;
}
