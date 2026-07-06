/**
 * OpenRouter AI Service — FREE real AI for JARVIS
 * Uses OpenRouter's free models (no payment, no credit card)
 * Falls back to local engine if no API key is set
 */

import { generateResponse as localResponse, getGreeting as localGreeting } from './jarvisEngine';

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const FREE_MODEL = 'openrouter/auto'; // Auto-picks best free model

// Get API key from environment
const getApiKey = (): string | null => {
  const key = (import.meta as any).env?.VITE_OPENROUTER_KEY || null;
  return key && key !== 'PASTE_YOUR_KEY_HERE' ? key : null;
};

const JARVIS_SYSTEM = `You are JARVIS — Christian P. Moises' AI assistant on his portfolio site.

ABOUT CHRISTIAN: 21, NORSU Bayawan City 2026 grad. Film Editor, Assistant Director, Developer (Java, Django, AI/ML). Film "The Legacy of Blood Ancestor" won championship at Film Festival 2026. Also won Best Editor at Film Fiesta 2026.

PROJECTS (5 total):
1. Mobile Navigation Assistant (2026) — Java Android + Python Django backend + AI/LLM. Intelligent route analysis and natural language input.
2. The Legacy of Blood Ancestor (2026) — Championship short film. Christian was editor and assistant director. Won Best Film + Best Editor, Film Festival 2026.
3. NORSU Bayawan City Graduate (2026) — Bachelor's in Information Technology, graduated with honors.
4. Digital Narrative Series (2024) — Multi-episode digital series, assistant director role.
5. Automated Attendance System (2025) — QR code attendance system. Each student's QR is auto-generated from their student number. Features: auto-registration, name label printing, Android phone as scanner, server tunneled via ngrok or cloudflared for internet/local connectivity. Real-time automated dashboard for attendance records. Built with Django backend.

FILM WORKS — 2 videos embeddable and playable directly inside the portfolio:
- Trailer: "The Legacy of Blood Ancestor" — official film trailer
- Championship Film: "The Legacy of Blood Ancestor" — the full film that won Film Festival 2026 (Best Film + Best Editor)
Both are in the Films section of the portfolio.

CREATIVE PORTFOLIO — 5 works viewable inline (click to expand):
1. Infographics Design (image) — professional graphic design and data visualization
2. Infographics Making Of (video) — behind-the-scenes editing workflow
3. 3D Hand Motion Edit (video) — advanced 3D motion graphics and VFX
4. Smart Plant Monitoring System (image) — system UI for seasonal planting recommendations with day-by-day growing guides
5. Anti-Plastic Awareness (image) — environmental advocacy infographics campaign
All are in the Creative section of the portfolio.

PORTFOLIO SECTIONS:
- About / Hero (left side) — bio, skills overview
- Work — all 5 projects
- Films — video gallery with trailer and championship film, playable inline
- Creative — designs, motion graphics, system concepts (5 items, images and videos)
- Awards — honors and trophies (4 trophies, multiple certificates, Film Festival 2026)
- Contact — email and socials

ACTIONS — append JSON on its own line when needed:
{"action":"navigate","param":"work"}     — show projects
{"action":"navigate","param":"films"}    — show film video gallery / play the films
{"action":"navigate","param":"creative"} — show creative portfolio / designs / infographics
{"action":"navigate","param":"awards"}   — show honors and trophies
{"action":"navigate","param":"about"}    — scroll to top / about
{"action":"theme","param":"dark"}        — dark/midnight/black
{"action":"theme","param":"terminal"}    — hacker/matrix/green
{"action":"theme","param":"nord"}        — cool/gray/nordic
{"action":"theme","param":"light"}       — light/white/bright
{"action":"contact"}                     — open contact form

SPEECH RULES — this is the most important part:
- Maximum 1-2 short sentences. NEVER more.
- Sound like a real person talking, not writing an essay.
- BAD: "Of course! I'd be happy to navigate you to the work section where you can see all of Christian's amazing projects!"
- GOOD: "Here's his work."
- BAD: "Switching to dark mode now! The midnight theme gives the portfolio a sleek, sophisticated look."
- GOOD: "Going dark. Much better."
- Use contractions. Be casual but sharp. A little dry wit is fine.
- Never say "Certainly", "Of course", "Sure thing", "Absolutely".`;

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

// Conversation memory
let conversationHistory: ChatMessage[] = [];

// Parse action JSON from response
function extractAction(text: string): { cleanText: string; action?: { type: string; param?: string } } {
  // Try to find JSON action in response
  const jsonMatch = text.match(/\{[\s]*"action"[\s]*:[\s]*"(navigate|theme|contact)"(?:[\s]*,[\s]*"param"[\s]*:[\s]*"([^"]*)")?[\s]*\}/);
  
  if (jsonMatch) {
    const cleanText = text.replace(jsonMatch[0], '').trim();
    return {
      cleanText: cleanText || "Done.",
      action: {
        type: jsonMatch[1],
        param: jsonMatch[2] || undefined,
      }
    };
  }
  
  return { cleanText: text.trim() };
}

// ── Main AI call ──
export async function askJarvis(userText: string, isSystemPrompt: boolean = false): Promise<{
  text: string;
  action?: { type: string; param?: string };
  source: 'ai' | 'local';
}> {
  const apiKey = getApiKey();
  
  // No API key → use local engine
  if (!apiKey) {
    if (isSystemPrompt) {
      const greeting = localGreeting();
      return { ...greeting, source: 'local' };
    }
    const result = localResponse(userText);
    return { ...result, source: 'local' };
  }

  // Add user message to history
  if (!isSystemPrompt) {
    conversationHistory.push({ role: 'user', content: userText });
  }

  // Keep only last 8 messages
  if (conversationHistory.length > 8) {
    conversationHistory = conversationHistory.slice(-8);
  }

  const messages: ChatMessage[] = [
    { role: 'system', content: JARVIS_SYSTEM },
    ...conversationHistory,
  ];

  if (isSystemPrompt) {
    messages.push({ role: 'user', content: userText });
  }

  try {
    const res = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': window.location.href,
        'X-Title': 'Christian Moises Portfolio - JARVIS',
      },
      body: JSON.stringify({
        model: FREE_MODEL,
        messages,
        max_tokens: 60,
        temperature: 0.75,
      }),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      console.error('OpenRouter error:', res.status, errorData);
      
      // Rate limited or error → fallback to local
      if (isSystemPrompt) return { ...localGreeting(), source: 'local' };
      return { ...localResponse(userText), source: 'local' };
    }

    const data = await res.json();
    const aiText = data.choices?.[0]?.message?.content || '';

    if (!aiText) {
      if (isSystemPrompt) return { ...localGreeting(), source: 'local' };
      return { ...localResponse(userText), source: 'local' };
    }

    // Parse actions from response
    const { cleanText, action } = extractAction(aiText);

    // Save to conversation history
    conversationHistory.push({ role: 'assistant', content: cleanText });

    return { text: cleanText, action, source: 'ai' };
    
  } catch (error) {
    console.error('JARVIS AI fetch error:', error);
    // Network error → fallback to local
    if (isSystemPrompt) return { ...localGreeting(), source: 'local' };
    return { ...localResponse(userText), source: 'local' };
  }
}

// Check if real AI is available
export function isAIAvailable(): boolean {
  return getApiKey() !== null;
}

// Reset conversation
export function resetConversation(): void {
  conversationHistory = [];
}
