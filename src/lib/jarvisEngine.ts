/**
 * JARVIS Local Intelligence Engine
 * A sophisticated pattern-matching AI that understands natural speech
 * and responds with JARVIS-like personality — no API key required.
 */

interface Intent {
  action: 'navigate' | 'theme' | 'contact' | 'greet' | 'about' | 'skills' | 'awards' | 'projects' | 'creative' | 'films' | 'joke' | 'thanks' | 'compliment' | 'who_are_you' | 'goodbye' | 'help' | 'unknown';
  param?: string;
  confidence: number;
}

interface JarvisResponse {
  text: string;
  action?: {
    type: 'navigate' | 'theme' | 'contact';
    param?: string;
  };
}

// ── Pattern Matching Rules ──
const intentPatterns: { intent: Intent['action']; patterns: RegExp[]; param?: string }[] = [
  // Navigation
  { intent: 'navigate', patterns: [/\b(show|go|scroll|take|bring|navigate|jump|move)\b.*(work|project|portfolio)/i], param: 'work' },
  { intent: 'navigate', patterns: [/\b(show|go|scroll|take|bring|navigate|jump|move)\b.*(about|bio|who is|introduction|intro)/i], param: 'about' },
  { intent: 'navigate', patterns: [/\b(show|go|scroll|take|bring|navigate|jump|move)\b.*(award|honor|achievement|trophy)/i], param: 'awards' },
  { intent: 'navigate', patterns: [/\b(show|go|scroll|take|bring|navigate|jump|move)\b.*(contact|email|message|reach)/i], param: 'contact' },
  { intent: 'navigate', patterns: [/\b(go|scroll|take)\b.*(top|beginning|start|up)/i], param: 'about' },
  { intent: 'navigate', patterns: [/\b(go|scroll|take)\b.*(bottom|end|down)/i], param: 'work' },
  { intent: 'navigate', patterns: [/\bwork\b/i, /\bprojects?\b/i], param: 'work' },
  { intent: 'navigate', patterns: [/\bawards?\b/i, /\bhonors?\b/i, /\bachievements?\b/i], param: 'awards' },

  // Theme changes
  { intent: 'theme', patterns: [/\b(dark|midnight|night|black)\b.*(mode|theme|color|look)/i, /\b(make|turn|switch|change|go)\b.*(dark|midnight|night|black)/i], param: 'dark' },
  { intent: 'theme', patterns: [/\b(light|white|bright|day|classic)\b.*(mode|theme|color|look)/i, /\b(make|turn|switch|change|go)\b.*(light|white|bright|classic)/i], param: 'light' },
  { intent: 'theme', patterns: [/\b(terminal|hacker|matrix|green|dev|code|coder)\b.*(mode|theme|color|look)/i, /\b(make|turn|switch|change|go)\b.*(terminal|hacker|matrix|green|dev)/i], param: 'terminal' },
  { intent: 'theme', patterns: [/\b(nord|nordic|blue|gray|grey|ice|cool|frost)\b.*(mode|theme|color|look)/i, /\b(make|turn|switch|change|go)\b.*(nord|nordic|blue|gray|grey|ice|cool|frost)/i], param: 'nord' },
  { intent: 'theme', patterns: [/\bdark\s*mode\b/i], param: 'dark' },
  { intent: 'theme', patterns: [/\blight\s*mode\b/i], param: 'light' },
  { intent: 'theme', patterns: [/\bterminal\b/i, /\bhacker\b/i, /\bmatrix\b/i], param: 'terminal' },
  { intent: 'theme', patterns: [/\bnord\b/i, /\bnordic\b/i], param: 'nord' },
  { intent: 'theme', patterns: [/\b(change|switch)\b.*\b(theme|mode|color|look|vibe|mood)\b/i], param: undefined },

  // Contact
  { intent: 'contact', patterns: [/\b(contact|email|message|hire|reach|connect|talk to)\b.*(him|christian|moises|owner|creator)?/i] },
  { intent: 'contact', patterns: [/\b(how|where)\b.*(contact|reach|hire|email|message)/i] },
  { intent: 'contact', patterns: [/\bcontact\b/i, /\bhire\b/i] },

  // Greetings
  { intent: 'greet', patterns: [/^(hey|hello|hi|yo|sup|what's up|howdy|good morning|good evening|good afternoon|hola)/i] },
  { intent: 'greet', patterns: [/\bjarvis\b/i] },

  // About Christian
  { intent: 'about', patterns: [/\b(who|tell|about)\b.*(christian|moises|him|he|owner|creator|this guy|developer|person)/i] },
  { intent: 'about', patterns: [/\bwho\b.*(made|built|created|designed)\b.*(this|site|website|portfolio)/i] },
  { intent: 'about', patterns: [/\bwhat\b.*(he|christian)\b.*(do|does|work)/i] },

  // Skills
  { intent: 'skills', patterns: [/\b(skill|tech|technology|stack|language|programming|tool|expertise|capable)\b/i] },
  { intent: 'skills', patterns: [/\bwhat\b.*(he|christian)\b.*(know|use|work with|specialize)/i] },

  // Awards
  { intent: 'awards', patterns: [/\b(award|win|won|champion|achieve|honor|trophy|recognition|prize)\b/i] },
  { intent: 'awards', patterns: [/\blegacy\b.*\bblood\b/i, /\bfilm\b.*\b(festival|fiesta)\b/i] },

  // Projects
  { intent: 'projects', patterns: [/\b(project|built|made|created|developed|work on|working on)\b/i] },
  { intent: 'projects', patterns: [/\bnavigation\b.*\b(assistant|app|ai)\b/i, /\bmobile\b.*\bapp\b/i] },
  { intent: 'projects', patterns: [/\battendance\b/i, /\bqr\b.*\b(code|scan)\b/i] },

  // Creative portfolio
  { intent: 'creative', patterns: [/\b(creative|design|infographic|graphic|motion|3d|plant|monitor)\b/i] },
  { intent: 'creative', patterns: [/\b(show|go|scroll|take)\b.*(creative|design|infographic|graphic)\b/i], param: 'creative' },

  // Films
  { intent: 'films', patterns: [/\b(film|movie|watch|play|video|trailer)\b/i] },
  { intent: 'films', patterns: [/\b(show|go|scroll|take)\b.*(film|movie|video|trailer)\b/i], param: 'films' },

  // Who are you (JARVIS)
  { intent: 'who_are_you', patterns: [/\bwho\b.*(are you|you are)/i, /\bwhat\b.*(are you|you are)/i] },
  { intent: 'who_are_you', patterns: [/\byour\b.*(name|identity)/i] },

  // Thanks
  { intent: 'thanks', patterns: [/\b(thanks|thank you|appreciate|cheers|gracias)\b/i] },

  // Compliments
  { intent: 'compliment', patterns: [/\b(cool|awesome|amazing|nice|great|beautiful|impressive|love|sick|fire|dope|incredible|stunning)\b.*(site|website|portfolio|page|design|look)?/i] },

  // Goodbye
  { intent: 'goodbye', patterns: [/\b(bye|goodbye|see you|later|cya|farewell|peace out|gotta go|goodnight)\b/i] },

  // Help
  { intent: 'help', patterns: [/\b(help|what can you|what do you|commands|options|menu)\b/i] },

  // Jokes / fun
  { intent: 'joke', patterns: [/\b(joke|funny|humor|laugh|entertain|bored)\b/i] },
];

// ── Response Templates — all 1-2 sentences max ──
const responses: Record<string, any> = {
  greet: [
    "Hey — I'm JARVIS. What can I do for you?",
    "Welcome. I can navigate, change the theme, or tell you about Christian.",
    "Good to see you. What are we exploring today?",
    "JARVIS here. Ask me anything.",
  ],

  about: [
    "Christian's 21, a 2026 NORSU grad — film editor, director, and developer all in one.",
    "He does both film and code. Award-winning editor and an AI developer from Bayawan City.",
    "Film mastery and software development. Not a common combo, but he pulls it off.",
  ],

  skills: [
    "Java, Python Django, AI/ML — and film editing. He covers both screens.",
    "Tech stack: Java, Django, AI. Creative: film editing and directing.",
    "Coding and cinema. Java and Django on the dev side, editing and direction on the film side.",
  ],

  awards: [
    "Championship at Film Festival 2026, and Best Editor at Film Fiesta. Let me show you.",
    "Two big wins — film championship and best editor. Here are the details.",
    "He's got the trophies. Pulling up the awards now.",
  ],

  projects: [
    "His main project's a Mobile AI Navigator — Java frontend, Django backend. Taking you there.",
    "Four projects: an AI navigator, his award-winning film, academic work, and a digital series.",
    "The AI navigation app's his flagship. Going to the work section.",
  ],

  who_are_you: [
    "I'm JARVIS — Christian built me to run this portfolio. Nav, themes, Q&A — that's me.",
    "Just an AI embedded here. I handle navigation, theme changes, and questions.",
  ],

  thanks: [
    "Anytime.",
    "My pleasure.",
    "Happy to help.",
    "Of course.",
    "Don't mention it.",
  ],

  compliment: [
    "I'll tell Christian. He'll appreciate it.",
    "Cheers — he put a lot into this.",
    "Good taste. Want to see more?",
    "That means a lot to him.",
  ],

  goodbye: [
    "See you.",
    "Later — come back anytime.",
    "Take care.",
    "Goodbye. I'll be here.",
  ],

  help: [
    "Try: 'show me his work', 'dark mode', 'who is Christian', or 'open contact'.",
    "I can navigate sections, switch themes, or answer questions. Just talk.",
    "Say something like 'go to awards', 'make it green', or 'what are his skills'.",
  ],

  joke: [
    "Why dark mode? Light attracts bugs.",
    "Christian's Django server heard a joke once. Returned 200 OK, no laughs.",
    "Programmer humor: it compiles, so it ships.",
    "My joke module is still in beta. Much like most software.",
  ],

  theme_switched: {
    dark: ["Going dark.", "Midnight mode on.", "Dark. Good call."],
    light: ["Switching to light.", "Back to classic.", "Bright and clean."],
    terminal: ["Terminal mode. Hacker vibes.", "Going green. Matrix style.", "Dev mode on."],
    nord: ["Nordic palette. Cool and clean.", "Frost mode.", "Switching to Nord."],
  },

  theme_ask: [
    "Which one — light, dark, nordic, or terminal?",
    "Pick a vibe: classic, midnight, frost, or matrix.",
  ],

  contact_opened: [
    "Opening contact now.",
    "Here's the contact panel.",
    "Pulling up the contact form.",
  ],

  navigate_work: [
    "Here's his work.",
    "Going to the projects section.",
    "Pulling up the showcase.",
  ],

  navigate_about: [
    "Back to the top.",
    "Scrolling up.",
    "Going to the intro.",
  ],

  navigate_awards: [
    "Here are his awards.",
    "Going to the honors section.",
    "Pulling up the trophies.",
  ],

  navigate_contact: [
    "Opening contact.",
    "Here's the contact form.",
  ],

  navigate_creative: [
    "Here's his creative work — designs, motion, and more.",
    "Pulling up the creative portfolio.",
    "Going to the designs section.",
  ],

  navigate_films: [
    "Here are his films. Hit play.",
    "Going to the film section.",
    "Pulling up the videos.",
  ],

  creative: [
    "He does infographics, 3D motion edits, and even a plant monitoring UI. Let me show you.",
    "Designs, motion graphics, system concepts — he covers it all. Going there now.",
    "Check out his creative work — infographics, 3D editing, and more.",
  ],

  films_info: [
    "Two films inline — the trailer and the championship-winning film. I'll take you there.",
    "Legacy of Blood Ancestor — trailer and full film, both playable right here.",
  ],

  unknown: [
    "Didn't catch that. Try 'show me the work' or 'dark mode'.",
    "Not sure what you mean. Say 'help' for options.",
    "Hmm. Try asking about his work or a theme change.",
    "Can you rephrase? I'm best with navigation and portfolio questions.",
  ],
};


// Pick random from array
function pick(arr: string[]): string {
  return arr[Math.floor(Math.random() * arr.length)];
}

// ── Intent Detection ──
function detectIntent(text: string): Intent {
  const lower = text.toLowerCase().trim();

  for (const rule of intentPatterns) {
    for (const pattern of rule.patterns) {
      if (pattern.test(lower)) {
        return {
          action: rule.intent,
          param: rule.param,
          confidence: 0.9,
        };
      }
    }
  }

  return { action: 'unknown', confidence: 0.1 };
}

// ── Main Response Generator ──
export function generateResponse(userText: string): JarvisResponse {
  const intent = detectIntent(userText);

  switch (intent.action) {
    case 'navigate': {
      const section = intent.param || 'work';
      if (section === 'contact') {
        return {
          text: pick(responses.contact_opened),
          action: { type: 'contact' },
        };
      }
      const navKey = `navigate_${section}` as keyof typeof responses;
      return {
        text: pick((responses[navKey] as string[]) || responses.navigate_work),
        action: { type: 'navigate', param: section },
      };
    }

    case 'theme': {
      if (!intent.param) {
        return { text: pick(responses.theme_ask) };
      }
      const themeResponses = (responses.theme_switched as any)[intent.param] || responses.theme_switched.dark;
      return {
        text: pick(themeResponses),
        action: { type: 'theme', param: intent.param },
      };
    }

    case 'contact':
      return {
        text: pick(responses.contact_opened),
        action: { type: 'contact' },
      };

    case 'greet':
      return { text: pick(responses.greet) };

    case 'about':
      return { text: pick(responses.about) };

    case 'skills':
      return { text: pick(responses.skills) };

    case 'awards':
      return {
        text: pick(responses.awards),
        action: { type: 'navigate', param: 'awards' },
      };

    case 'projects':
      return {
        text: pick(responses.projects),
        action: { type: 'navigate', param: 'work' },
      };

    case 'creative':
      return {
        text: pick(responses.creative),
        action: { type: 'navigate', param: 'creative' },
      };

    case 'films':
      return {
        text: pick(responses.films_info),
        action: { type: 'navigate', param: 'films' },
      };

    case 'who_are_you':
      return { text: pick(responses.who_are_you) };

    case 'thanks':
      return { text: pick(responses.thanks) };

    case 'compliment':
      return { text: pick(responses.compliment) };

    case 'goodbye':
      return { text: pick(responses.goodbye) };

    case 'help':
      return { text: pick(responses.help) };

    case 'joke':
      return { text: pick(responses.joke) };

    default:
      return { text: pick(responses.unknown) };
  }
}

// Greeting for first open
export function getGreeting(): JarvisResponse {
  return { text: pick(responses.greet) };
}
