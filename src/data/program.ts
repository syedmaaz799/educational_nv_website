/**
 * Everything the program teaches, in one place.
 * Source: the 4-week syllabus and the practical projects plan.
 * The home page, the full plan page and the PDF all read from this file.
 */

export type WeekNumber = 1 | 2 | 3 | 4;

export interface Day {
  n: number;
  week: WeekNumber;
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
  title: string;
  short: string;
  level: string;
  lead: string;
  end: string;
  words: { word: string; meaning: string }[];
}

export interface Project {
  n: number;
  title: string;
  week: WeekNumber;
  days: string;
  level: string;
  why: string;
  build: string;
  tools: string;
  /** What finishing this project shows you can do. */
  shows: string;
}

export const weeks: Week[] = [
  {
    n: 1,
    title: 'Introduction to AI and AI tools',
    short: 'AI and AI tools',
    level: 'Beginner',
    lead: 'A gentle start. You learn what AI is, meet the popular AI tools, and use them for everyday, study and business tasks. There is no coding and no jargon.',
    end: 'By the end of the week you are comfortable talking to AI, and you have your own AI toolkit.',
    words: [
      { word: 'prompt', meaning: 'What you type to an AI: a question or an instruction.' },
      { word: 'model', meaning: 'The part of an AI that writes the answer. It has learned from a very large amount of text.' },
      { word: 'generative AI', meaning: 'AI that makes new things: text, images, sound or video.' },
      { word: 'hallucination', meaning: 'When an AI says something false but sounds sure about it.' },
    ],
  },
  {
    n: 2,
    title: 'Prompt engineering and Claude',
    short: 'Better prompts and Claude',
    level: 'Beginner to intermediate',
    lead: 'You get much better results by writing better prompts. Then you go deep on one AI assistant, Claude, and learn to hand it whole tasks.',
    end: 'The week ends with a real project: a small launch kit for a product you choose, built with Claude.',
    words: [
      { word: 'prompt engineering', meaning: 'Writing clear instructions so that an AI gives you what you need.' },
      { word: 'Artifact', meaning: 'A document, a small app or a visual that Claude makes for you, with no code from you.' },
      { word: 'Cowork', meaning: 'A part of Claude that does whole jobs with your files and folders.' },
      { word: 'MCP', meaning: 'A universal adapter that lets an AI use outside tools and data.' },
    ],
  },
  {
    n: 3,
    title: 'Automation platforms and n8n',
    short: 'Automation with n8n',
    level: 'Intermediate',
    lead: 'You learn what automation is and build real workflows, step by step. You use n8n, a tool where you connect apps by joining boxes on a screen.',
    end: 'You begin with one simple flow. You finish with a complete assistant that handles new enquiries for a business.',
    words: [
      { word: 'workflow', meaning: 'A set of steps that run in order, by themselves.' },
      { word: 'trigger', meaning: 'The event that starts a workflow, such as a new form or a new message.' },
      { word: 'API', meaning: 'A way for two apps to ask each other for things.' },
      { word: 'credential', meaning: 'The key that lets a workflow use your account. You learn to keep it safe.' },
    ],
  },
  {
    n: 4,
    title: 'RAG and AI app builders',
    short: 'RAG and building apps',
    level: 'Intermediate to advanced',
    lead: 'You teach an AI to answer from your own documents. This is called RAG. Then you make an app by describing it, and publish it.',
    end: 'The week and the program end with your own final project, which you show to the group.',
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
    title: 'AI toolkit and small-business content pack',
    week: 1,
    days: 'Days 3, 5 and 6',
    level: 'Beginner',
    why: 'People lose hours on repeated writing and research. Most do not know which AI tool fits which task.',
    build:
      'A one-page toolkit that matches your tasks to the right tool. And a content pack for a small business you choose: a product description, three social captions, a customer support reply and a short market scan.',
    tools: 'ChatGPT, Claude, Gemini, Perplexity and Canva (all free)',
    shows: 'You can use AI tools on your own, for study, personal and business tasks.',
  },
  {
    n: 2,
    title: 'Your prompt library',
    week: 2,
    days: 'Days 7 and 8',
    level: 'Beginner',
    why: 'Vague prompts give uneven results. Tested prompts can be used again and again.',
    build:
      'A library of 15 to 20 prompts for writing, research, business and study. Each one has a role, a context, a task and a format.',
    tools: 'Claude or ChatGPT (free), Google Docs or Sheets (free)',
    shows: 'You can write clear prompts, and you have a set that is ready to use.',
  },
  {
    n: 3,
    title: 'Product launch kit with Claude Cowork',
    week: 2,
    days: 'Day 12',
    level: 'Beginner to intermediate',
    why: 'A product launch needs many pieces quickly. A small team cannot make them all by hand in time.',
    build:
      'A small launch kit for a product you choose: a brand-voice note, a one-page document, a set of marketing posts, a simple tracker in Google Sheets and a short launch email.',
    tools: 'Claude Cowork, with Connectors for Docs and Sheets (free or low-cost plan)',
    shows: 'You can hand a big job to AI, check its work and pack up the result.',
  },
  {
    n: 4,
    title: 'Lead intake and scheduling assistant',
    week: 3,
    days: 'Days 17 and 18',
    level: 'Intermediate',
    why: 'Businesses lose sales when they reply slowly. Sorting enquiries by hand takes time and leads to mistakes.',
    build:
      'A web form sends each enquiry to an AI agent. The agent judges it, saves it to Google Sheets, emails the person and alerts the team. For the strongest enquiries it also books a calendar slot.',
    tools:
      'n8n (free if you host it yourself, or a low-cost cloud plan), Google Sheets, Gmail and Calendar (free), a free AI model, Tavily for research (free tier)',
    shows: 'You can build an automation in n8n and connect real apps.',
  },
  {
    n: 5,
    title: 'Company handbook assistant',
    week: 4,
    days: 'Day 21',
    level: 'Intermediate',
    why: 'Staff and customers cannot find answers that are buried in long handbooks and policies.',
    build:
      'A chat assistant that stores a set of documents, answers questions from them, and shows which part of the document it used.',
    tools: 'n8n, Pinecone (free tier), Gemini embeddings (free), a free or low-cost chat model',
    shows: 'You can create an AI assistant that answers from your own documents.',
  },
  {
    n: 6,
    title: 'Chat agent on Telegram',
    week: 4,
    days: 'Day 22',
    level: 'Intermediate to advanced',
    why: 'People want an assistant that finds real information, remembers it, and answers in a chat app they already use.',
    build:
      'A Telegram bot that finds items such as jobs or news, saves them to Google Sheets and to a memory it can search, and answers questions about them.',
    tools: 'n8n, Telegram (free), a free data API, Google Sheets, a free AI model',
    shows: 'You can build an agent that joins automation, documents and tools.',
  },
  {
    n: 7,
    title: 'Your own app, published online',
    week: 4,
    days: 'Day 23',
    level: 'Beginner to intermediate',
    why: 'You no longer need to write code to put a simple, useful app or website online.',
    build:
      'A live web app or site, such as a personal portfolio, a small-business page or a simple tool. You describe it in plain English, improve it by chatting, and publish it.',
    tools: 'Lovable (free tier, publishes to a live link), Cursor and Google Antigravity (free, for a demo)',
    shows: 'You can build and publish a simple app by describing it.',
  },
  {
    n: 8,
    title: 'Final project of your choice',
    week: 4,
    days: 'Day 24',
    level: 'Advanced',
    why: 'You pick a real problem that matters to you and solve it.',
    build:
      'One finished project from the path you choose: a job done with Cowork, an n8n automation, a RAG agent or a published app. Then you present it to the group.',
    tools: 'Your choice from the free and low-cost tools in the program',
    shows: 'You can plan, build, test and present an AI project on your own.',
  },
];

/** Tools students build with, and what the plan says about cost. */
export const tools: { name: string; use: string; weeks: WeekNumber[]; cost: string }[] = [
  { name: 'ChatGPT', use: 'Ask, write, summarise and plan', weeks: [1, 2], cost: 'Free version' },
  { name: 'Claude', use: 'Ask, write, and make documents and small apps', weeks: [1, 2, 4], cost: 'Free version' },
  { name: 'Google Gemini', use: 'Ask and write. Later, help an assistant search by meaning', weeks: [1, 4], cost: 'Free version' },
  { name: 'Perplexity', use: 'Research a topic', weeks: [1], cost: 'Free version' },
  { name: 'Canva', use: 'Make images', weeks: [1], cost: 'Free version' },
  { name: 'Google Docs, Sheets, Gmail and Calendar', use: 'Write, keep records, send email and book slots', weeks: [2, 3, 4], cost: 'Free' },
  { name: 'Claude Cowork', use: 'Hand over whole tasks with files and folders', weeks: [2], cost: 'Free or low-cost plan' },
  { name: 'n8n', use: 'Build automations and AI agents', weeks: [3, 4], cost: 'Free if you host it yourself, or a low-cost cloud plan' },
  { name: 'Tavily', use: 'Let an AI agent research on the web', weeks: [3], cost: 'Free tier' },
  { name: 'Telegram', use: 'Chat with the assistant you build', weeks: [3, 4], cost: 'Free' },
  { name: 'Pinecone', use: 'Store documents so that AI can search them by meaning', weeks: [4], cost: 'Free tier' },
  { name: 'Lovable', use: 'Make and publish an app by describing it', weeks: [4], cost: 'Free tier' },
];

export const toolsBriefly =
  'You also get a short look at Microsoft Copilot, Ideogram, ElevenLabs, Slack, Zapier, Make, Dify, Cursor and Google Antigravity.';

export const dayOf = (n: number) => days[n - 1];
export const daysIn = (week: number) => days.filter((d) => d.week === week);
export const projectsDoneBy = (n: number) => days.filter((d) => d.n <= n && d.finishes).length;
