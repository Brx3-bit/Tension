Here is a complete, ready-to-use `src/App.jsx` with:

* **Daily Solo Challenge:** 3 rounds, mandatory 1× **2x Double** (auto-locks on Round 3 if unused), daily shared lists per calendar date (`YYYY-MM-DD`) cached in Firestore with Gemini AI generation + deterministic fallback, daily leaderboard, and score sharing.
* **Multiplayer & Daily Mode Polish:** **30-second turn timer** during online multiplayer turns (with automatic turn pass when time hits `0`), custom category syncing on online rooms, and clear **Built-In / Custom List / AI Daily** badges on active and revealed rounds.
* **Improved Answer Matching:** Punctuation/hyphen normalization, basic plural/singular token normalization, custom `Name = Alias` rules, and controlled typo tolerance.
* **Clean Modular Structure:** Clearly separated constants/data, answer-matching/parsing helpers, Firebase/Gemini helpers, and main game UI.

*(Note: Because `src/App.jsx` is a full React + Tailwind + Firebase application, double-check that your Firebase config and `VITE_GEMINI_API_KEY` are configured in your environment/Vercel as you already set up.)*

```jsx
import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  onSnapshot,
  collection,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore';
import {
  Trophy,
  Users,
  User,
  Calendar,
  Sparkles,
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Clock,
  Upload,
  Copy,
  Check,
  Share2,
  Layers,
  Zap,
  ChevronRight,
  AlertTriangle,
  ListChecks,
  Trash2,
} from 'lucide-react';

// ============================================================================
// 1. STATIC TRIVIA DATASETS & CONSTANTS
// ============================================================================

const APP_ID = 'top-15-showdown';
const ONLINE_TURN_SECONDS = 30;
const DAILY_SOLO_ROUNDS = 3;

const PLAYER_THEMES = [
  {
    name: 'Cobalt',
    badgeBg: 'bg-blue-600/20 text-blue-300 border-blue-500/40',
    accentBg: 'bg-blue-600',
    ring: 'ring-blue-500',
    text: 'text-blue-400',
  },
  {
    name: 'Emerald',
    badgeBg: 'bg-emerald-600/20 text-emerald-300 border-emerald-500/40',
    accentBg: 'bg-emerald-600',
    ring: 'ring-emerald-500',
    text: 'text-emerald-400',
  },
  {
    name: 'Amber',
    badgeBg: 'bg-amber-600/20 text-amber-300 border-amber-500/40',
    accentBg: 'bg-amber-600',
    ring: 'ring-amber-500',
    text: 'text-amber-400',
  },
  {
    name: 'Rose',
    badgeBg: 'bg-rose-600/20 text-rose-300 border-rose-500/40',
    accentBg: 'bg-rose-600',
    ring: 'ring-rose-500',
    text: 'text-rose-400',
  },
  {
    name: 'Violet',
    badgeBg: 'bg-violet-600/20 text-violet-300 border-violet-500/40',
    accentBg: 'bg-violet-600',
    ring: 'ring-violet-500',
    text: 'text-violet-400',
  },
  {
    name: 'Cyan',
    badgeBg: 'bg-cyan-600/20 text-cyan-300 border-cyan-500/40',
    accentBg: 'bg-cyan-600',
    ring: 'ring-cyan-500',
    text: 'text-cyan-400',
  },
];

const PRESET_ALIAS_RULES = [
  { canonical: 'New York City', alias: 'NYC' },
  { canonical: 'New York City', alias: 'New York' },
  { canonical: 'Los Angeles', alias: 'LA' },
  { canonical: 'San Francisco', alias: 'SF' },
  { canonical: 'United States', alias: 'USA' },
  { canonical: 'United States', alias: 'US' },
  { canonical: 'United Kingdom', alias: 'UK' },
  { canonical: 'McDonald’s', alias: 'McDonalds' },
  { canonical: 'Spider-Man', alias: 'Spiderman' },
  { canonical: 'Star Wars', alias: 'Star Wars Episode IV' },
];

const BUILTIN_CATEGORIES = [
  {
    id: 'builtin-1',
    title: 'Top 15 Pizza Toppings',
    source: 'builtin',
    items: [
      'Pepperoni',
      'Mushrooms',
      'Onions',
      'Sausage',
      'Bacon',
      'Extra Cheese',
      'Black Olives',
      'Green Peppers',
      'Pineapple',
      'Spinach',
      'Jalapeños',
      'Ham',
      'Chicken',
      'Tomatoes',
      'Garlic',
    ],
  },
  {
    id: 'builtin-2',
    title: 'Top 15 Countries by Land Area',
    source: 'builtin',
    items: [
      'Russia',
      'Canada',
      'China',
      'United States',
      'Brazil',
      'Australia',
      'India',
      'Argentina',
      'Kazakhstan',
      'Algeria',
      'DR Congo',
      'Greenland',
      'Saudi Arabia',
      'Mexico',
      'Indonesia',
    ],
  },
  {
    id: 'builtin-3',
    title: 'Top 15 Morning Coffee & Breakfast Drinks',
    source: 'builtin',
    items: [
      'Latte',
      'Cappuccino',
      'Americano',
      'Espresso',
      'Cold Brew',
      'Orange Juice',
      'Matcha Latte',
      'Mocha',
      'Iced Coffee',
      'Hot Chocolate',
      'Green Tea',
      'Black Tea',
      'Smoothie',
      'Cortado',
      'Chai Latte',
    ],
  },
  {
    id: 'builtin-4',
    title: 'Top 15 Major League Baseball Teams (Classic)',
    source: 'builtin',
    items: [
      'New York Yankees',
      'Los Angeles Dodgers',
      'Boston Red Sox',
      'Chicago Cubs',
      'St. Louis Cardinals',
      'San Francisco Giants',
      'Atlanta Braves',
      'Houston Astros',
      'New York Mets',
      'Philadelphia Phillies',
      'Cleveland Guardians',
      'Baltimore Orioles',
      'Texas Rangers',
      'Toronto Blue Jays',
      'San Diego Padres',
    ],
  },
  {
    id: 'builtin-5',
    title: 'Top 15 Video Game Franchises',
    source: 'builtin',
    items: [
      'Mario',
      'Pokémon',
      'Call of Duty',
      'Grand Theft Auto',
      'Minecraft',
      'The Legend of Zelda',
      'FIFA / EA Sports FC',
      'Final Fantasy',
      'Sonic the Hedgehog',
      'Halo',
      'Super Smash Bros.',
      'Tetris',
      'The Sims',
      'Assassin’s Creed',
      'Resident Evil',
    ],
  },
  {
    id: 'builtin-6',
    title: 'Top 15 US National Parks',
    source: 'builtin',
    items: [
      'Great Smoky Mountains',
      'Grand Canyon',
      'Zion',
      'Yellowstone',
      'Yosemite',
      'Rocky Mountain',
      'Acadia',
      'Olympic',
      'Joshua Tree',
      'Grand Teton',
      'Glacier',
      'Bryce Canyon',
      'Shenandoah',
      'Cuyahoga Valley',
      'Mount Rainier',
    ],
  },
  {
    id: 'builtin-7',
    title: 'Top 15 Ice Cream Flavors',
    source: 'builtin',
    items: [
      'Vanilla',
      'Chocolate',
      'Mint Chocolate Chip',
      'Strawberry',
      'Cookies and Cream',
      'Chocolate Chip Cookie Dough',
      'Rocky Road',
      'Butter Pecan',
      'Pistachio',
      'Salted Caramel',
      'Neapolitan',
      'Coffee',
      'Mocha Almond Fudge',
      'Mango',
      'Birthday Cake',
    ],
  },
  {
    id: 'builtin-8',
    title: 'Top 15 Elements on the Periodic Table',
    source: 'builtin',
    items: [
      'Hydrogen',
      'Helium',
      'Carbon',
      'Nitrogen',
      'Oxygen',
      'Neon',
      'Sodium',
      'Aluminum',
      'Silicon',
      'Iron',
      'Copper',
      'Silver',
      'Gold',
      'Mercury',
      'Uranium',
    ],
  },
];

// ============================================================================
// 2. FIREBASE & GEMINI HELPERS
// ============================================================================

function getFirebaseConfig() {
  const envConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  };

  if (envConfig.apiKey && envConfig.projectId) {
    return envConfig;
  }

  // Fallback for sandboxed preview environments if globals are injected
  if (typeof window !== 'undefined' && window.__firebase_config) {
    try {
      return typeof window.__firebase_config === 'string'
        ? JSON.parse(window.__firebase_config)
        : window.__firebase_config;
    } catch {
      return null;
    }
  }
  return null;
}

const firebaseConfig = getFirebaseConfig();
const firebaseApp = firebaseConfig
  ? getApps().length
    ? getApp()
    : initializeApp(firebaseConfig)
  : null;
const auth = firebaseApp ? getAuth(firebaseApp) : null;
const db = firebaseApp ? getFirestore(firebaseApp) : null;

function getGeminiApiKey() {
  if (import.meta.env?.VITE_GEMINI_API_KEY) {
    return import.meta.env.VITE_GEMINI_API_KEY;
  }
  if (typeof window !== 'undefined' && window.__GEMINI_API_KEY__) {
    return window.__GEMINI_API_KEY__;
  }
  return '';
}

function getTodayDateKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function seededHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function buildFallbackDailyCategories(dateKey) {
  const baseSeed = seededHash(dateKey);
  const pool = [...BUILTIN_CATEGORIES];
  const chosen = [];
  for (let i = 0; i < DAILY_SOLO_ROUNDS; i += 1) {
    const idx = (baseSeed + i * 3) % pool.length;
    const item = pool.splice(idx, 1)[0] || BUILTIN_CATEGORIES[i % BUILTIN_CATEGORIES.length];
    chosen.push({
      id: `daily-${dateKey}-${i + 1}`,
      title: item.title,
      source: 'daily-ai',
      items: item.items.slice(0, 15),
    });
  }
  return chosen;
}

async function generateDailyCategoriesWithAI(dateKey) {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    return buildFallbackDailyCategories(dateKey);
  }

  const prompt = `Create 3 distinct "Top 15" trivia categories for the date ${dateKey}.
Each category must have:
- "title": string starting with "Top 15 "
- "items": array of exactly 15 concise, accurate, well-known items ranked #1 to #15.
Return ONLY valid JSON in this shape:
{
  "categories": [
    { "title": "Top 15 ...", "items": ["...", "..."] }
  ]
}`;

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!res.ok) {
      throw new Error(`Gemini HTTP ${res.status}`);
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = JSON.parse(rawText);
    const list = Array.isArray(parsed?.categories) ? parsed.categories : [];

    const valid = list
      .filter((c) => c && typeof c.title === 'string' && Array.isArray(c.items) && c.items.length >= 15)
      .slice(0, DAILY_SOLO_ROUNDS)
      .map((c, idx) => ({
        id: `daily-${dateKey}-${idx + 1}`,
        title: c.title.trim().startsWith('Top 15') ? c.title.trim() : `Top 15 ${c.title.trim()}`,
        source: 'daily-ai',
        items: c.items.slice(0, 15).map((x) => String(x).trim()),
      }));

    if (valid.length === DAILY_SOLO_ROUNDS) {
      return valid;
    }
    return buildFallbackDailyCategories(dateKey);
  } catch {
    return buildFallbackDailyCategories(dateKey);
  }
}

async function generateCustomCategoryWithAI(topic) {
  const apiKey = getGeminiApiKey();
  const cleanTopic = topic.trim();
  if (!apiKey) {
    throw new Error('Add VITE_GEMINI_API_KEY in your environment/Vercel Config to generate custom AI lists.');
  }

  const prompt = `Create a "Top 15" trivia list for the topic: "${cleanTopic}".
Return ONLY valid JSON:
{
  "title": "Top 15 ${cleanTopic}",
  "items": ["item 1", "... 15 items total ..."]
}`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.75,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!res.ok) {
    throw new Error(`AI generation failed (${res.status}).`);
  }

  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const parsed = JSON.parse(rawText);
  const items = Array.isArray(parsed?.items)
    ? parsed.items.map((x) => String(x).trim()).filter(Boolean).slice(0, 15)
    : [];

  if (items.length < 15) {
    throw new Error('AI returned fewer than 15 items. Try another topic.');
  }

  return {
    id: `custom-ai-${Date.now()}`,
    title:
      typeof parsed?.title === 'string' && parsed.title.trim()
        ? parsed.title.trim()
        : `Top 15 ${cleanTopic}`,
    source: 'custom',
    items,
  };
}

// ============================================================================
// 3. ANSWER NORMALIZATION, MATCHING & PARSING HELPERS
// ============================================================================

function normalizeAnswerText(str = '') {
  return String(str)
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[–—-]/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function singularizeToken(token = '') {
  if (token.length <= 3) return token;
  if (token.endsWith('ies') && token.length > 4) {
    return `${token.slice(0, -3)}y`;
  }
  if (
    token.endsWith('ses') ||
    token.endsWith('xes') ||
    token.endsWith('zes') ||
    token.endsWith('ches') ||
    token.endsWith('shes')
  ) {
    return token.slice(0, -2);
  }
  if (token.endsWith('s') && !token.endsWith('ss')) {
    return token.slice(0, -1);
  }
  return token;
}

function normalizeComparablePhrase(str = '') {
  const cleaned = normalizeAnswerText(str);
  if (!cleaned) return '';
  return cleaned
    .split(' ')
    .map(singularizeToken)
    .join(' ');
}

function levenshteinDistance(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const matrix = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 0; j <= b.length; j += 1) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }
  return matrix[a.length][b.length];
}

function isTokenOrPhraseMatch(guessRaw, targetRaw) {
  const gExact = normalizeAnswerText(guessRaw);
  const tExact = normalizeAnswerText(targetRaw);
  if (!gExact || !tExact) return false;
  if (gExact === tExact) return true;

  const gNorm = normalizeComparablePhrase(guessRaw);
  const tNorm = normalizeComparablePhrase(targetRaw);
  if (gNorm && tNorm && gNorm === tNorm) return true;

  // Allow typo tolerance for phrases >= 5 characters
  const maxLen = Math.max(gNorm.length, tNorm.length);
  if (maxLen >= 5) {
    const dist = levenshteinDistance(gNorm, tNorm);
    const allowed = maxLen >= 10 ? 2 : 1;
    if (dist <= allowed) return true;
  }

  return false;
}

function getEquivalentCandidatesForItem(itemName, aliasRules) {
  const candidates = new Set([itemName]);
  const itemNorm = normalizeComparablePhrase(itemName);

  aliasRules.forEach((rule) => {
    const cNorm = normalizeComparablePhrase(rule.canonical);
    const aNorm = normalizeComparablePhrase(rule.alias);
    if (!cNorm || !aNorm) return;

    if (itemNorm === cNorm || itemNorm === aNorm) {
      candidates.add(rule.canonical);
      candidates.add(rule.alias);
    }
  });

  return Array.from(candidates);
}

function matchGuessToCategory(guess, category, aliasRules) {
  if (!guess || !category || !Array.isArray(category.items)) {
    return null;
  }

  for (let idx = 0; idx < category.items.length; idx += 1) {
    const item = category.items[idx];
    const candidates = getEquivalentCandidatesForItem(item, aliasRules);
    const matched = candidates.some((cand) => isTokenOrPhraseMatch(guess, cand));
    if (matched) {
      return {
        index: idx,
        rank: idx + 1,
        item,
        points: 15 - idx,
      };
    }
  }

  return null;
}

function parseUploadedTop15Lists(rawText) {
  const lines = String(rawText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const parsedLists = [];
  let currentTitle = '';
  let currentItems = [];

  const flush = () => {
    if (currentItems.length >= 5) {
      const title =
        currentTitle || `Custom Top ${Math.min(15, currentItems.length)}`;
      parsedLists.push({
        id: `custom-${Date.now()}-${parsedLists.length + 1}`,
        title,
        source: 'custom',
        items: currentItems.slice(0, 15),
      });
    }
    currentTitle = '';
    currentItems = [];
  };

  lines.forEach((line) => {
    if (line === '---' || /^category\s*:/i.test(line)) {
      if (currentItems.length > 0) flush();
      if (/^category\s*:/i.test(line)) {
        currentTitle = line.replace(/^category\s*:/i, '').trim();
      }
      return;
    }

    const numberedMatch = line.match(/^(?:#?\d{1,2}[).:-]\s*)(.+)$/);
    if (numberedMatch) {
      currentItems.push(numberedMatch[1].trim());
      return;
    }

    if (!currentTitle && currentItems.length === 0 && !line.includes(',')) {
      currentTitle = line;
      return;
    }

    if (line.includes(',')) {
      const parts = line
        .split(',')
        .map((p) => p.replace(/^["']|["']$/g, '').trim())
        .filter(Boolean);
      if (parts.length >= 5) {
        if (currentItems.length > 0) flush();
        parsedLists.push({
          id: `custom-${Date.now()}-${parsedLists.length + 1}`,
          title: currentTitle || `Custom List ${parsedLists.length + 1}`,
          source: 'custom',
          items: parts.slice(0, 15),
        });
        currentTitle = '';
        return;
      }
    }

    currentItems.push(line);
  });

  if (currentItems.length > 0) flush();
  return parsedLists;
}

function parseAliasRulesText(rawText) {
  return String(rawText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const [left, right] = line.split('=').map((s) => (s || '').trim());
      if (left && right) {
        return { canonical: left, alias: right };
      }
      return null;
    })
    .filter(Boolean);
}

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function getSourceBadgeMeta(category) {
  if (!category) {
    return {
      label: 'Built-In',
      className: 'bg-slate-800 text-slate-300 border-slate-700',
    };
  }
  if (category.source === 'daily-ai') {
    return {
      label: 'Daily AI List',
      className: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
    };
  }
  if (category.source === 'custom') {
    return {
      label: 'Custom List',
      className: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    };
  }
  return {
    label: 'Built-In',
    className: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
  };
}

// ============================================================================
// 4. MAIN APP COMPONENT
// ============================================================================

export default function App() {
  // Auth & User State
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [playerNameInput, setPlayerNameInput] = useState('Player 1');

  // Navigation & Mode State: 'home' | 'lobby' | 'playing' | 'reveal' | 'podium'
  const [screen, setScreen] = useState('home');
  const [gameMode, setGameMode] = useState('local'); // 'local' | 'online' | 'daily'

  // Custom Lists & Alias Rules State
  const [customCategories, setCustomCategories] = useState(() => {
    try {
      const saved = localStorage.getItem(`${APP_ID}_custom_categories`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [aliasRules, setAliasRules] = useState(() => {
    try {
      const saved = localStorage.getItem(`${APP_ID}_alias_rules`);
      return saved ? JSON.parse(saved) : PRESET_ALIAS_RULES;
    } catch {
      return PRESET_ALIAS_RULES;
    }
  });
  const [showListManager, setShowListManager] = useState(false);
  const [uploadText, setUploadText] = useState('');
  const [aliasInputText, setAliasInputText] = useState('');
  const [aiTopicInput, setAiTopicInput] = useState('');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);

  // Local / Daily Game State
  const [localPlayers, setLocalPlayers] = useState([
    { id: 'p1', name: 'Player 1', score: 0, doubleUsed: false },
    { id: 'p2', name: 'Player 2', score: 0, doubleUsed: false },
  ]);
  const [newLocalPlayerName, setNewLocalPlayerName] = useState('');
  const [totalRounds, setTotalRounds] = useState(3);
  const [currentRound, setCurrentRound] = useState(1);
  const [activeTurnIndex, setActiveTurnIndex] = useState(0);
  const [roundCategories, setRoundCategories] = useState([]);
  const [revealedIndices, setRevealedIndices] = useState([]);
  const [roundSubmissions, setRoundSubmissions] = useState([]);
  const [guessInput, setGuessInput] = useState('');
  const [useDoubleThisTurn, setUseDoubleThisTurn] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState(null);

  // Daily Solo Specific State
  const [dailyDateKey] = useState(() => getTodayDateKey());
  const [dailyCategories, setDailyCategories] = useState([]);
  const [dailyLoading, setDailyLoading] = useState(false);
  const [dailyLeaderboard, setDailyLeaderboard] = useState([]);
  const [copiedShare, setCopiedShare] = useState(false);

  // Online Multiplayer State
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [roomDoc, setRoomDoc] = useState(null);
  const [turnSecondsLeft, setTurnSecondsLeft] = useState(ONLINE_TURN_SECONDS);
  const [copiedRoomCode, setCopiedRoomCode] = useState(false);
  const [statusError, setStatusError] = useState('');

  const guessInputRef = useRef(null);
  const timeoutTriggeredRef = useRef(false);

  // Persist custom lists & aliases locally
  useEffect(() => {
    try {
      localStorage.setItem(
        `${APP_ID}_custom_categories`,
        JSON.stringify(customCategories)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [customCategories]);

  useEffect(() => {
    try {
      localStorage.setItem(`${APP_ID}_alias_rules`, JSON.stringify(aliasRules));
    } catch {
      // Ignore storage quota errors
    }
  }, [aliasRules]);

  // Firebase Anonymous Auth
  useEffect(() => {
    if (!auth) {
      setAuthReady(true);
      return;
    }

    const unsub = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        setAuthReady(true);
      }
    });

    signInAnonymously(auth)
      .catch(() => {
        // Fallback already handled if auth state resolves
      })
      .finally(() => {
        setAuthReady(true);
      });

    return () => unsub();
  }, []);

  // Active category for current round
  const currentCategory = useMemo(() => {
    if (gameMode === 'online' && roomDoc?.roundCategories?.length) {
      const idx = Math.max(0, (roomDoc.currentRound || 1) - 1);
      return roomDoc.roundCategories[idx] || roomDoc.roundCategories[0];
    }
    if (roundCategories.length > 0) {
      const idx = Math.max(0, currentRound - 1);
      return roundCategories[idx] || roundCategories[0];
    }
    return BUILTIN_CATEGORIES[0];
  }, [gameMode, roomDoc, roundCategories, currentRound]);

  const activeAliasRules = useMemo(() => {
    if (gameMode === 'online' && Array.isArray(roomDoc?.aliasRules)) {
      return roomDoc.aliasRules;
    }
    return aliasRules;
  }, [gameMode, roomDoc, aliasRules]);

  // Mandatory double check in Daily Solo mode
  const isDailyMandatoryDouble = useMemo(() => {
    if (gameMode !== 'daily') return false;
    const soloPlayer = localPlayers[0];
    if (!soloPlayer || soloPlayer.doubleUsed) return false;
    return currentRound >= totalRounds;
  }, [gameMode, localPlayers, currentRound, totalRounds]);

  useEffect(() => {
    if (isDailyMandatoryDouble) {
      setUseDoubleThisTurn(true);
    }
  }, [isDailyMandatoryDouble]);

  // Pick deck of categories for local/online matches
  const pickMatchCategories = useCallback(
    (roundsCount, roomCustomCats = []) => {
      const customPool =
        roomCustomCats.length > 0 ? roomCustomCats : customCategories;
      const combined = [...customPool, ...BUILTIN_CATEGORIES];
      const shuffled = [...combined].sort(() => Math.random() - 0.5);
      const selected = [];
      for (let i = 0; i < roundsCount; i += 1) {
        selected.push(shuffled[i % shuffled.length]);
      }
      return selected;
    },
    [customCategories]
  );

  // Load or generate shared Daily Solo challenge for today
  const loadOrCreateDailyChallenge = useCallback(async () => {
    setDailyLoading(true);
    setStatusError('');
    try {
      if (db) {
        const challengeRef = doc(
          db,
          'artifacts',
          APP_ID,
          'public',
          'data',
          'daily_challenges',
          dailyDateKey
        );
        const snap = await getDoc(challengeRef);
        if (snap.exists() && Array.isArray(snap.data()?.categories) && snap.data().categories.length >= DAILY_SOLO_ROUNDS) {
          const cats = snap.data().categories.slice(0, DAILY_SOLO_ROUNDS);
          setDailyCategories(cats);
          setDailyLoading(false);
          return cats;
        }

        const generated = await generateDailyCategoriesWithAI(dailyDateKey);
        await setDoc(
          challengeRef,
          {
            dateKey: dailyDateKey,
            categories: generated,
            createdAt: serverTimestamp(),
          },
          { merge: true }
        );
        setDailyCategories(generated);
        setDailyLoading(false);
        return generated;
      }

      const fallback = buildFallbackDailyCategories(dailyDateKey);
      setDailyCategories(fallback);
      setDailyLoading(false);
      return fallback;
    } catch {
      const fallback = buildFallbackDailyCategories(dailyDateKey);
      setDailyCategories(fallback);
      setDailyLoading(false);
      return fallback;
    }
  }, [dailyDateKey]);

  const fetchDailyLeaderboard = useCallback(async () => {
    if (!db) return;
    try {
      const colRef = collection(
        db,
        'artifacts',
        APP_ID,
        'public',
        'data',
        `daily_scores_${dailyDateKey}`
      );
      const snap = await getDocs(colRef);
      const rows = [];
      snap.forEach((d) => {
        rows.push({ id: d.id, ...d.data() });
      });
      rows.sort((a, b) => (b.score || 0) - (a.score || 0));
      setDailyLeaderboard(rows.slice(0, 10));
    } catch {
      // Ignore leaderboard read errors if rules restrict
    }
  }, [dailyDateKey]);

  const saveDailyScore = useCallback(
    async (finalScore, playerDisplayName) => {
      if (!db || !user?.uid) return;
      try {
        const scoreRef = doc(
          db,
          'artifacts',
          APP_ID,
          'public',
          'data',
          `daily_scores_${dailyDateKey}`,
          user.uid
        );
        await setDoc(
          scoreRef,
          {
            uid: user.uid,
            name: (playerDisplayName || 'Solo Player').trim() || 'Solo Player',
            score: finalScore,
            dateKey: dailyDateKey,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        await fetchDailyLeaderboard();
      } catch {
        // Ignore write errors
      }
    },
    [db, user, dailyDateKey, fetchDailyLeaderboard]
  );

  // Start Daily Solo Challenge
  const startDailySolo = async () => {
    setGameMode('daily');
    setTotalRounds(DAILY_SOLO_ROUNDS);
    setCurrentRound(1);
    setActiveTurnIndex(0);
    setRevealedIndices([]);
    setRoundSubmissions([]);
    setUseDoubleThisTurn(false);
    setFeedbackBanner(null);

    const soloName =
      playerNameInput.trim() && playerNameInput.trim() !== 'Player 1'
        ? playerNameInput.trim()
        : 'Solo Player';

    setLocalPlayers([
      { id: 'solo', name: soloName, score: 0, doubleUsed: false },
    ]);

    const cats = await loadOrCreateDailyChallenge();
    setRoundCategories(cats);
    await fetchDailyLeaderboard();
    setScreen('playing');
    setTimeout(() => guessInputRef.current?.focus(), 60);
  };

  // Start Local Pass & Play
  const startLocalGame = () => {
    const validPlayers = localPlayers.filter((p) => p.name.trim());
    if (validPlayers.length < 1) {
      setStatusError('Add at least 1 player to start.');
      return;
    }
    setStatusError('');
    setGameMode('local');
    setCurrentRound(1);
    setActiveTurnIndex(0);
    setRevealedIndices([]);
    setRoundSubmissions([]);
    setUseDoubleThisTurn(false);
    setFeedbackBanner(null);

    const resetPlayers = validPlayers.map((p, i) => ({
      id: p.id || `p-${i}`,
      name: p.name.trim(),
      score: 0,
      doubleUsed: false,
    }));
    setLocalPlayers(resetPlayers);
    setRoundCategories(pickMatchCategories(totalRounds));
    setScreen('playing');
    setTimeout(() => guessInputRef.current?.focus(), 60);
  };

  // Online Room Listener
  useEffect(() => {
    if (gameMode !== 'online' || !roomCode || !db) return;

    const roomRef = doc(
      db,
      'artifacts',
      APP_ID,
      'public',
      'data',
      'rooms',
      roomCode
    );

    const unsub = onSnapshot(roomRef, (snap) => {
      if (!snap.exists()) {
        setStatusError('Room not found or was closed.');
        setScreen('home');
        return;
      }
      const data = snap.data();
      setRoomDoc(data);

      if (data.status === 'playing') {
        setScreen('playing');
      } else if (data.status === 'reveal') {
        setScreen('reveal');
      } else if (data.status === 'finished') {
        setScreen('podium');
      }
    });

    return () => unsub();
  }, [gameMode, roomCode]);

  // Reset 30-second timer whenever online turn or round changes
  useEffect(() => {
    if (gameMode !== 'online' || !roomDoc || roomDoc.status !== 'playing') {
      return;
    }
    timeoutTriggeredRef.current = false;
    setTurnSecondsLeft(ONLINE_TURN_SECONDS);
  }, [gameMode, roomDoc?.status, roomDoc?.currentRound, roomDoc?.activeTurnIndex]);

  // Advance online turn (used by Pass button or 30s timeout)
  const advanceOnlineTurn = useCallback(
    async (reasonText = 'Turn passed.') => {
      if (!db || !roomCode || !roomDoc) return;
      const players = roomDoc.players || [];
      if (players.length === 0) return;

      const currentTurn = roomDoc.activeTurnIndex || 0;
      const nextTurn = (currentTurn + 1) % players.length;
      const nextRound = nextTurn === 0 ? (roomDoc.currentRound || 1) + 1 : roomDoc.currentRound || 1;
      const maxRounds = roomDoc.totalRounds || 3;

      const roomRef = doc(
        db,
        'artifacts',
        APP_ID,
        'public',
        'data',
        'rooms',
        roomCode
      );

      if (nextRound > maxRounds) {
        await updateDoc(roomRef, {
          status: 'finished',
          lastAction: reasonText,
        });
      } else if (nextTurn === 0) {
        await updateDoc(roomRef, {
          status: 'reveal',
          lastAction: reasonText,
        });
      } else {
        await updateDoc(roomRef, {
          activeTurnIndex: nextTurn,
          lastAction: reasonText,
        });
      }
    },
    [roomCode, roomDoc]
  );

  // 1-second tick for 30s online turn timer
  useEffect(() => {
    if (gameMode !== 'online' || screen !== 'playing' || !roomDoc || roomDoc.status !== 'playing') {
      return;
    }

    const players = roomDoc.players || [];
    const activeOnlinePlayer = players[roomDoc.activeTurnIndex || 0];
    const isMyTurn = activeOnlinePlayer && user && activeOnlinePlayer.uid === user.uid;

    const timer = setInterval(() => {
      setTurnSecondsLeft((prev) => {
        if (prev <= 1) {
          if (isMyTurn && !timeoutTriggeredRef.current) {
            timeoutTriggeredRef.current = true;
            advanceOnlineTurn(`Time's up! ${activeOnlinePlayer.name}'s turn ended.`);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameMode, screen, roomDoc, user, advanceOnlineTurn]);

  // Create Online Room
  const createOnlineRoom = async () => {
    if (!db || !user) {
      setStatusError('Firebase is not connected yet.');
      return;
    }
    const cleanName = playerNameInput.trim() || 'Host';
    const code = generateRoomCode();
    const cats = pickMatchCategories(totalRounds, customCategories);

    const roomRef = doc(
      db,
      'artifacts',
      APP_ID,
      'public',
      'data',
      'rooms',
      code
    );

    await setDoc(roomRef, {
      code,
      hostUid: user.uid,
      status: 'lobby',
      totalRounds,
      currentRound: 1,
      activeTurnIndex: 0,
      roundCategories: cats,
      customCategories,
      aliasRules,
      revealedIndices: [],
      roundSubmissions: [],
      lastAction: `${cleanName} created the room.`,
      players: [
        {
          uid: user.uid,
          name: cleanName,
          score: 0,
          doubleUsed: false,
        },
      ],
      createdAt: serverTimestamp(),
    });

    setGameMode('online');
    setRoomCode(code);
    setStatusError('');
    setScreen('lobby');
  };

  // Join Online Room
  const joinOnlineRoom = async () => {
    if (!db || !user) {
      setStatusError('Firebase is not connected yet.');
      return;
    }
    const code = roomCodeInput.trim().toUpperCase();
    if (code.length < 4) {
      setStatusError('Enter a 4-character room code.');
      return;
    }

    const roomRef = doc(
      db,
      'artifacts',
      APP_ID,
      'public',
      'data',
      'rooms',
      code
    );
    const snap = await getDoc(roomRef);
    if (!snap.exists()) {
      setStatusError(`No room found with code "${code}".`);
      return;
    }

    const data = snap.data();
    const cleanName = playerNameInput.trim() || 'Guest';
    const existingPlayers = Array.isArray(data.players) ? data.players : [];
    const alreadyIn = existingPlayers.some((p) => p.uid === user.uid);

    const updatedPlayers = alreadyIn
      ? existingPlayers.map((p) => (p.uid === user.uid ? { ...p, name: cleanName } : p))
      : [
          ...existingPlayers,
          {
            uid: user.uid,
            name: cleanName,
            score: 0,
            doubleUsed: false,
          },
        ];

    await updateDoc(roomRef, {
      players: updatedPlayers,
      lastAction: `${cleanName} joined the room.`,
    });

    setGameMode('online');
    setRoomCode(code);
    setStatusError('');
    setScreen('lobby');
  };

  const startOnlineGameFromLobby = async () => {
    if (!db || !roomCode || !roomDoc) return;
    const cats = pickMatchCategories(
      roomDoc.totalRounds || 3,
      roomDoc.customCategories || customCategories
    );
    const roomRef = doc(
      db,
      'artifacts',
      APP_ID,
      'public',
      'data',
      'rooms',
      roomCode
    );
    await updateDoc(roomRef, {
      status: 'playing',
      currentRound: 1,
      activeTurnIndex: 0,
      roundCategories: cats,
      revealedIndices: [],
      roundSubmissions: [],
      lastAction: 'Round 1 started!',
    });
  };

  // Handle Guess Submission (Local, Daily Solo, and Online)
  const handleGuessSubmit = async (e) => {
    e.preventDefault();
    const trimmed = guessInput.trim();
    if (!trimmed || !currentCategory) return;

    if (gameMode === 'online') {
      if (!db || !roomCode || !roomDoc || !user) return;
      const players = roomDoc.players || [];
      const activePlayer = players[roomDoc.activeTurnIndex || 0];
      if (!activePlayer || activePlayer.uid !== user.uid) {
        setFeedbackBanner({
          ok: false,
          text: "Wait for your turn to submit a guess.",
        });
        return;
      }

      const match = matchGuessToCategory(trimmed, currentCategory, activeAliasRules);
      const currentRevealed = Array.isArray(roomDoc.revealedIndices)
        ? roomDoc.revealedIndices
        : [];
      const alreadyRevealed = match && currentRevealed.includes(match.index);

      const wantsDouble = Boolean(useDoubleThisTurn && !activePlayer.doubleUsed);
      const multiplier = wantsDouble ? 2 : 1;
      const earned = match && !alreadyRevealed ? match.points * multiplier : 0;

      const updatedPlayers = players.map((p, idx) => {
        if (idx !== roomDoc.activeTurnIndex) return p;
        return {
          ...p,
          score: (p.score || 0) + earned,
          doubleUsed: p.doubleUsed || wantsDouble,
        };
      });

      const nextRevealed =
        match && !alreadyRevealed
          ? [...currentRevealed, match.index]
          : currentRevealed;

      const nextSubmissions = [
        ...(Array.isArray(roomDoc.roundSubmissions) ? roomDoc.roundSubmissions : []),
        {
          playerName: activePlayer.name,
          guess: trimmed,
          matchedItem: match && !alreadyRevealed ? match.item : null,
          rank: match && !alreadyRevealed ? match.rank : null,
          points: earned,
          doubled: wantsDouble,
        },
      ];

      const nextTurn = (roomDoc.activeTurnIndex + 1) % players.length;
      const nextRound =
        nextTurn === 0 ? (roomDoc.currentRound || 1) + 1 : roomDoc.currentRound || 1;
      const maxRounds = roomDoc.totalRounds || 3;

      const all15Found = nextRevealed.length >= 15;
      let nextStatus = 'playing';
      if (all15Found) {
        nextStatus = nextRound > maxRounds ? 'finished' : 'reveal';
      } else if (nextTurn === 0) {
        nextStatus = 'reveal';
      }

      const roomRef = doc(
        db,
        'artifacts',
        APP_ID,
        'public',
        'data',
        'rooms',
        roomCode
      );

      await updateDoc(roomRef, {
        players: updatedPlayers,
        revealedIndices: nextRevealed,
        roundSubmissions: nextSubmissions,
        activeTurnIndex: all15Found ? 0 : nextTurn,
        currentRound: all15Found ? nextRound : roomDoc.currentRound || 1,
        status: nextStatus,
        lastAction:
          match && !alreadyRevealed
            ? `${activePlayer.name} hit #${match.rank} (${match.item}) for +${earned} pts${wantsDouble ? ' [2x]' : ''}!`
            : `${activePlayer.name} guessed "${trimmed}" — miss!`,
      });

      setGuessInput('');
      setUseDoubleThisTurn(false);
      return;
    }

    // Local or Daily Solo flow
    const activePlayer = localPlayers[activeTurnIndex] || localPlayers[0];
    const match = matchGuessToCategory(trimmed, currentCategory, activeAliasRules);
    const alreadyRevealed = match && revealedIndices.includes(match.index);

    const mustUseDouble = isDailyMandatoryDouble;
    const wantsDouble = Boolean(
      (useDoubleThisTurn || mustUseDouble) && !activePlayer.doubleUsed
    );
    const multiplier = wantsDouble ? 2 : 1;
    const earned = match && !alreadyRevealed ? match.points * multiplier : 0;

    const updatedPlayers = localPlayers.map((p, idx) => {
      if (idx !== activeTurnIndex) return p;
      return {
        ...p,
        score: (p.score || 0) + earned,
        doubleUsed: p.doubleUsed || wantsDouble,
      };
    });
    setLocalPlayers(updatedPlayers);

    const nextRevealed =
      match && !alreadyRevealed
        ? [...revealedIndices, match.index]
        : revealedIndices;
    setRevealedIndices(nextRevealed);

    setRoundSubmissions((prev) => [
      ...prev,
      {
        playerName: activePlayer.name,
        guess: trimmed,
        matchedItem: match && !alreadyRevealed ? match.item : null,
        rank: match && !alreadyRevealed ? match.rank : null,
        points: earned,
        doubled: wantsDouble,
      },
    ]);

    if (match && !alreadyRevealed) {
      setFeedbackBanner({
        ok: true,
        text: `#${match.rank} ${match.item} — +${earned} pts${wantsDouble ? ' (2x Double!)' : ''}`,
      });
    } else if (match && alreadyRevealed) {
      setFeedbackBanner({
        ok: false,
        text: `#${match.rank} ${match.item} was already revealed!`,
      });
    } else {
      setFeedbackBanner({
        ok: false,
        text: `"${trimmed}" isn't on the Top 15 list.`,
      });
    }

    setGuessInput('');
    setUseDoubleThisTurn(false);

    // Advance turn / round
    if (gameMode === 'daily') {
      if (currentRound >= totalRounds) {
        const finalSoloScore = updatedPlayers[0]?.score || 0;
        await saveDailyScore(finalSoloScore, updatedPlayers[0]?.name);
        setScreen('podium');
      } else {
        setScreen('reveal');
      }
      return;
    }

    // Local pass & play
    const nextTurn = (activeTurnIndex + 1) % updatedPlayers.length;
    if (nextTurn === 0) {
      setActiveTurnIndex(0);
      setScreen('reveal');
    } else {
      setActiveTurnIndex(nextTurn);
      setTimeout(() => guessInputRef.current?.focus(), 50);
    }
  };

  const handleNextRoundFromReveal = async () => {
    if (gameMode === 'online') {
      if (!db || !roomCode || !roomDoc) return;
      const nextRound = (roomDoc.currentRound || 1) + 1;
      const maxRounds = roomDoc.totalRounds || 3;
      const roomRef = doc(
        db,
        'artifacts',
        APP_ID,
        'public',
        'data',
        'rooms',
        roomCode
      );
      if (nextRound > maxRounds) {
        await updateDoc(roomRef, { status: 'finished' });
      } else {
        await updateDoc(roomRef, {
          status: 'playing',
          currentRound: nextRound,
          activeTurnIndex: 0,
          revealedIndices: [],
          roundSubmissions: [],
          lastAction: `Round ${nextRound} started!`,
        });
      }
      return;
    }

    const nextRound = currentRound + 1;
    if (nextRound > totalRounds) {
      if (gameMode === 'daily') {
        await saveDailyScore(localPlayers[0]?.score || 0, localPlayers[0]?.name);
      }
      setScreen('podium');
      return;
    }

    setCurrentRound(nextRound);
    setActiveTurnIndex(0);
    setRevealedIndices([]);
    setRoundSubmissions([]);
    setFeedbackBanner(null);
    setScreen('playing');
    setTimeout(() => guessInputRef.current?.focus(), 60);
  };

  // Custom list & alias handlers
  const handleImportCustomLists = () => {
    const parsed = parseUploadedTop15Lists(uploadText);
    if (parsed.length === 0) {
      setStatusError('Could not find any list with at least 5 items.');
      return;
    }
    setCustomCategories((prev) => [...parsed, ...prev]);
    setUploadText('');
    setStatusError('');
  };

  const handleGenerateAiList = async () => {
    if (!aiTopicInput.trim()) return;
    setIsGeneratingAi(true);
    setStatusError('');
    try {
      const created = await generateCustomCategoryWithAI(aiTopicInput);
      setCustomCategories((prev) => [created, ...prev]);
      setAiTopicInput('');
    } catch (err) {
      setStatusError(err.message || 'Failed to generate AI list.');
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleAddAliasRule = () => {
    const parsed = parseAliasRulesText(aliasInputText);
    if (parsed.length === 0) {
      setStatusError('Use format: Official Answer = Alternate Name');
      return;
    }
    setAliasRules((prev) => [...parsed, ...prev]);
    setAliasInputText('');
    setStatusError('');
  };

  const handleCopyShareSummary = async () => {
    const soloScore = localPlayers[0]?.score || 0;
    const summary = `Top 15 Showdown — Daily Solo (${dailyDateKey})\nScore: ${soloScore} pts across ${DAILY_SOLO_ROUNDS} rounds`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      setCopiedShare(false);
    }
  };

  const handleCopyRoomCode = async () => {
    if (!roomCode) return;
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopiedRoomCode(true);
      setTimeout(() => setCopiedRoomCode(false), 2000);
    } catch {
      setCopiedRoomCode(false);
    }
  };

  // Derived active display data
  const displayRound =
    gameMode === 'online' ? roomDoc?.currentRound || 1 : currentRound;
  const displayTotalRounds =
    gameMode === 'online' ? roomDoc?.totalRounds || 3 : totalRounds;
  const displayPlayers =
    gameMode === 'online' ? roomDoc?.players || [] : localPlayers;
  const displayTurnIndex =
    gameMode === 'online' ? roomDoc?.activeTurnIndex || 0 : activeTurnIndex;
  const displayRevealed =
    gameMode === 'online' ? roomDoc?.revealedIndices || [] : revealedIndices;
  const displaySubmissions =
    gameMode === 'online' ? roomDoc?.roundSubmissions || [] : roundSubmissions;

  const activePlayer = displayPlayers[displayTurnIndex] || displayPlayers[0];
  const isMyOnlineTurn =
    gameMode === 'online' && activePlayer && user && activePlayer.uid === user.uid;
  const sourceBadge = getSourceBadgeMeta(currentCategory);

  const sortedStandings = useMemo(() => {
    return [...displayPlayers].sort((a, b) => (b.score || 0) - (a.score || 0));
  }, [displayPlayers]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Header Bar */}
      <header className="border-b border-slate-800/80 bg-slate-900/70 backdrop-blur sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setScreen('home');
              setStatusError('');
              setFeedbackBanner(null);
            }}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center text-slate-950 font-black shadow-lg">
              15
            </div>
            <div>
              <div className="font-bold tracking-tight text-white group-hover:text-amber-300 transition">
                Top 15 Showdown
              </div>
              <div className="text-[11px] text-slate-400">
                {gameMode === 'daily'
                  ? `Daily Solo • ${dailyDateKey}`
                  : gameMode === 'online' && roomCode
                  ? `Online Room • ${roomCode}`
                  : 'Party Trivia'}
              </div>
            </div>
          </button>

          <div className="flex items-center gap-2">
            {gameMode === 'online' && screen === 'playing' && (
              <div
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${
                  turnSecondsLeft <= 10
                    ? 'bg-rose-500/20 text-rose-300 border-rose-500/50 animate-pulse'
                    : 'bg-slate-800 text-amber-300 border-slate-700'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{turnSecondsLeft}s</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowListManager((prev) => !prev)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
            >
              <ListChecks className="w-4 h-4 text-emerald-400" />
              <span>Lists & Aliases ({customCategories.length})</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 space-y-6">
        {/* Global Status / Error Banner */}
        {statusError && (
          <div className="p-3.5 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-200 text-sm flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{statusError}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusError('')}
              className="text-xs text-rose-300 hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Custom Lists & Alias Rules Drawer/Panel */}
        {showListManager && (
          <section className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-400" />
                Custom Top 15 Lists & Answer Aliases
              </h2>
              <button
                type="button"
                onClick={() => setShowListManager(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Close
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {/* Paste / Upload Lists */}
              <div className="space-y-2.5 bg-slate-950/70 p-4 rounded-xl border border-slate-800">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Paste Custom Top 15 List
                </label>
                <textarea
                  rows={4}
                  value={uploadText}
                  onChange={(e) => setUploadText(e.target.value)}
                  placeholder={'Category: Top 15 Snacks\n1. Nachos\n2. Pretzels\n...'}
                  className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={handleImportCustomLists}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Save Custom List
                </button>
              </div>

              {/* Generate AI Custom List */}
              <div className="space-y-2.5 bg-slate-950/70 p-4 rounded-xl border border-slate-800">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Generate Custom List with AI
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={aiTopicInput}
                    onChange={(e) => setAiTopicInput(e.target.value)}
                    placeholder="e.g., 90s Sitcoms, Space Missions"
                    className="flex-1 rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-500"
                  />
                  <button
                    type="button"
                    disabled={isGeneratingAi}
                    onClick={handleGenerateAiList}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white text-xs font-semibold transition"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {isGeneratingAi ? 'Generating...' : 'Generate'}
                  </button>
                </div>

                <div className="pt-2 space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Add Alias Equivalence (Official = Alias)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={aliasInputText}
                      onChange={(e) => setAliasInputText(e.target.value)}
                      placeholder="e.g., New York City = Big Apple"
                      className="flex-1 rounded-lg bg-slate-900 border border-slate-700 px-3 py-1.5 text-sm text-white focus:outline-none focus:border-amber-500"
                    />
                    <button
                      type="button"
                      onClick={handleAddAliasRule}
                      className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold transition"
                    >
                      Add Rule
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {customCategories.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Your Saved Custom Lists
                </div>
                <div className="flex flex-wrap gap-2">
                  {customCategories.map((cat) => (
                    <div
                      key={cat.id}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-200"
                    >
                      <span>
                        {cat.title} ({cat.items.length})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setCustomCategories((prev) =>
                            prev.filter((c) => c.id !== cat.id)
                          )
                        }
                        className="text-slate-400 hover:text-rose-400"
                        title="Remove list"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* ================================================================== */}
        {/* SCREEN: HOME                                                       */}
        {/* ================================================================== */}
        {screen === 'home' && (
          <div className="space-y-6">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                Guess the Top 15. Beat the Board.
              </h1>
              <p className="text-slate-400 text-sm sm:text-base">
                Rank #1 earns <span className="text-amber-300 font-semibold">15 pts</span> down to #15 for{' '}
                <span className="text-amber-300 font-semibold">1 pt</span>. Use your{' '}
                <span className="text-emerald-300 font-semibold">2x Double</span> wisely!
              </p>
            </div>

            {/* Display Name Bar */}
            <div className="max-w-md mx-auto">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Your Display Name
              </label>
              <input
                type="text"
                value={playerNameInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setPlayerNameInput(val);
                  setLocalPlayers((prev) =>
                    prev.map((p, i) => (i === 0 ? { ...p, name: val || 'Player 1' } : p))
                  );
                }}
                placeholder="Enter your name"
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-4 py-2.5 text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            {/* 3 Mode Cards */}
            <div className="grid md:grid-cols-3 gap-4">
              {/* Daily Solo Challenge Card */}
              <div className="rounded-2xl bg-gradient-to-b from-purple-950/50 to-slate-900 border border-purple-500/30 p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Daily AI • {dailyDateKey}</span>
                  </div>
                  <h2 className="text-xl font-bold text-white">
                    Daily Solo Challenge
                  </h2>
                  <p className="text-sm text-slate-300">
                    3 rounds with today’s shared AI-generated lists. You must use your{' '}
                    <span className="text-amber-300 font-semibold">2x Double</span> once (locks on Round 3 if unused).
                  </p>
                </div>

                <button
                  type="button"
                  disabled={!authReady || dailyLoading}
                  onClick={startDailySolo}
                  className="w-full py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
                >
                  <Play className="w-4 h-4" />
                  <span>{dailyLoading ? 'Loading Today’s Lists...' : 'Play Daily Solo'}</span>
                </button>
              </div>

              {/* Local Pass & Play Card */}
              <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    <User className="w-3.5 h-3.5" />
                    <span>Local Pass & Play</span>
                  </div>
                  <h2 className="text-xl font-bold text-white">Same Device</h2>

                  <div className="space-y-1.5">
                    {localPlayers.map((p, idx) => (
                      <div key={p.id || idx} className="flex items-center gap-2 text-xs">
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-semibold">
                          P{idx + 1}
                        </span>
                        <input
                          type="text"
                          value={p.name}
                          onChange={(e) => {
                            const nextName = e.target.value;
                            setLocalPlayers((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, name: nextName } : item
                              )
                            );
                          }}
                          className="flex-1 rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1 text-white"
                        />
                        {localPlayers.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setLocalPlayers((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            className="text-slate-500 hover:text-rose-400 px-1"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={newLocalPlayerName}
                      onChange={(e) => setNewLocalPlayerName(e.target.value)}
                      placeholder="Add player..."
                      className="flex-1 rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newLocalPlayerName.trim()) return;
                        setLocalPlayers((prev) => [
                          ...prev,
                          {
                            id: `p-${Date.now()}`,
                            name: newLocalPlayerName.trim(),
                            score: 0,
                            doubleUsed: false,
                          },
                        ]);
                        setNewLocalPlayerName('');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white"
                    >
                      + Add
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-slate-400">Rounds:</span>
                    <div className="flex gap-1">
                      {[2, 3, 4, 5].map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setTotalRounds(r)}
                          className={`px-2 py-0.5 rounded font-semibold ${
                            totalRounds === r
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={startLocalGame}
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
                >
                  <Play className="w-4 h-4" />
                  <span>Start Local Match</span>
                </button>
              </div>

              {/* Online Multiplayer Card */}
              <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/15 text-blue-300 border border-blue-500/30">
                    <Users className="w-3.5 h-3.5" />
                    <span>Online • 30s Turn Timer</span>
                  </div>
                  <h2 className="text-xl font-bold text-white">Multiplayer Room</h2>
                  <p className="text-xs text-slate-400">
                    Create a 4-letter room code to sync custom lists with friends, or join an existing room. Each turn has a 30-second clock.
                  </p>

                  <div className="space-y-2 pt-1">
                    <button
                      type="button"
                      disabled={!authReady || !db}
                      onClick={createOnlineRoom}
                      className="w-full py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-xs transition"
                    >
                      {db ? 'Create New Room' : 'Firebase Not Configured'}
                    </button>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        maxLength={4}
                        value={roomCodeInput}
                        onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                        placeholder="CODE"
                        className="w-24 rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-center text-xs font-bold tracking-widest uppercase text-white"
                      />
                      <button
                        type="button"
                        disabled={!authReady || !db}
                        onClick={joinOnlineRoom}
                        className="flex-1 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white font-semibold text-xs border border-slate-700 transition"
                      >
                        Join Room
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* SCREEN: ONLINE LOBBY                                               */}
        {/* ================================================================== */}
        {screen === 'lobby' && gameMode === 'online' && roomDoc && (
          <div className="max-w-2xl mx-auto rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <div className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                  Room Code
                </div>
                <div className="flex items-center gap-2.5 mt-1">
                  <span className="text-3xl font-black tracking-widest text-amber-300">
                    {roomCode}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyRoomCode}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 border border-slate-700"
                  >
                    {copiedRoomCode ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="text-right text-xs text-slate-400 space-y-1">
                <div>Rounds: {roomDoc.totalRounds || 3}</div>
                <div>Synced Custom Lists: {(roomDoc.customCategories || []).length}</div>
                <div>Turn Timer: {ONLINE_TURN_SECONDS}s</div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Players in Room ({(roomDoc.players || []).length})
              </div>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {(roomDoc.players || []).map((p, i) => {
                  const theme = PLAYER_THEMES[i % PLAYER_THEMES.length];
                  return (
                    <div
                      key={p.uid || i}
                      className={`p-3 rounded-xl border flex items-center justify-between ${theme.badgeBg}`}
                    >
                      <span className="font-semibold text-sm">{p.name}</span>
                      {p.uid === roomDoc.hostUid && (
                        <span className="text-[11px] px-2 py-0.5 rounded bg-black/30">
                          Host
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {user?.uid === roomDoc.hostUid ? (
              <button
                type="button"
                onClick={startOnlineGameFromLobby}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm flex items-center justify-center gap-2 transition"
              >
                <Play className="w-4 h-4" />
                <span>Start Match for All Players</span>
              </button>
            ) : (
              <div className="text-center text-sm text-slate-400 py-2">
                Waiting for the host to start the match...
              </div>
            )}
          </div>
        )}

        {/* ================================================================== */}
        {/* SCREEN: PLAYING                                                    */}
        {/* ================================================================== */}
        {screen === 'playing' && currentCategory && (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Left 2 Columns: Round Header, Guess Form & Top 15 Board */}
            <div className="lg:col-span-2 space-y-4">
              <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-4">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                        Round {displayRound} of {displayTotalRounds}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${sourceBadge.className}`}
                      >
                        {sourceBadge.label}
                      </span>
                      {gameMode === 'daily' && isDailyMandatoryDouble && (
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                          Mandatory 2x Final Round!
                        </span>
                      )}
                    </div>
                    <h2 className="text-2xl font-black text-white">
                      {currentCategory.title}
                    </h2>
                  </div>

                  <div className="text-right text-xs text-slate-400">
                    <div>Revealed: {displayRevealed.length} / 15</div>
                    {activePlayer && (
                      <div className="text-slate-200 font-semibold mt-0.5">
                        Turn: {activePlayer.name}
                      </div>
                    )}
                  </div>
                </div>

                {/* Guess Form */}
                <form onSubmit={handleGuessSubmit} className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      ref={guessInputRef}
                      type="text"
                      value={guessInput}
                      onChange={(e) => setGuessInput(e.target.value)}
                      disabled={gameMode === 'online' && !isMyOnlineTurn}
                      placeholder={
                        gameMode === 'online' && !isMyOnlineTurn
                          ? `Waiting for ${activePlayer?.name || 'other player'}...`
                          : 'Type a #1–#15 answer...'
                      }
                      className="flex-1 rounded-xl bg-slate-950 border border-slate-700 px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400 disabled:opacity-50"
                    />
                    <button
                      type="submit"
                      disabled={
                        !guessInput.trim() ||
                        (gameMode === 'online' && !isMyOnlineTurn)
                      }
                      className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-bold text-sm transition"
                    >
                      Guess
                    </button>
                  </div>

                  <div className="flex items-center justify-between flex-wrap gap-2">
                    {activePlayer && !activePlayer.doubleUsed ? (
                      <button
                        type="button"
                        disabled={
                          isDailyMandatoryDouble ||
                          (gameMode === 'online' && !isMyOnlineTurn)
                        }
                        onClick={() => setUseDoubleThisTurn((prev) => !prev)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                          useDoubleThisTurn || isDailyMandatoryDouble
                            ? 'bg-amber-500/20 text-amber-300 border-amber-400'
                            : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-600'
                        }`}
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>
                          {isDailyMandatoryDouble
                            ? '2x Double Active (Required)'
                            : useDoubleThisTurn
                            ? '2x Double Armed for This Guess'
                            : 'Use 2x Double'}
                        </span>
                      </button>
                    ) : (
                      <span className="text-xs text-slate-500">
                        2x Double already used
                      </span>
                    )}

                    {gameMode === 'online' && isMyOnlineTurn && (
                      <button
                        type="button"
                        onClick={() =>
                          advanceOnlineTurn(`${activePlayer.name} passed their turn.`)
                        }
                        className="text-xs text-slate-400 hover:text-white underline"
                      >
                        Pass Turn
                      </button>
                    )}
                  </div>
                </form>

                {/* Feedback Banner */}
                {feedbackBanner && (
                  <div
                    className={`p-3 rounded-xl text-sm font-medium flex items-center gap-2 border ${
                      feedbackBanner.ok
                        ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                        : 'bg-slate-800/80 border-slate-700 text-slate-300'
                    }`}
                  >
                    {feedbackBanner.ok ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <span>{feedbackBanner.text}</span>
                  </div>
                )}
              </div>

              {/* 15-Slot Board */}
              <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4">
                <div className="grid sm:grid-cols-3 gap-2">
                  {currentCategory.items.slice(0, 15).map((item, idx) => {
                    const isFound = displayRevealed.includes(idx);
                    const pts = 15 - idx;
                    return (
                      <div
                        key={idx}
                        className={`px-3 py-2.5 rounded-xl border flex items-center justify-between text-sm ${
                          isFound
                            ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-100'
                            : 'bg-slate-950/70 border-slate-800 text-slate-500'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <span className="font-mono text-xs font-bold text-slate-400 w-5">
                            #{idx + 1}
                          </span>
                          <span className="font-semibold truncate">
                            {isFound ? item : '••••••••••'}
                          </span>
                        </div>
                        <span className="text-xs font-bold ml-2 shrink-0">
                          {pts}p
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: Scoreboard & Recent Guesses */}
            <div className="space-y-4">
              <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Scoreboard
                </h3>
                <div className="space-y-2">
                  {displayPlayers.map((p, idx) => {
                    const theme = PLAYER_THEMES[idx % PLAYER_THEMES.length];
                    const isCurrent = idx === displayTurnIndex;
                    return (
                      <div
                        key={p.id || p.uid || idx}
                        className={`p-3 rounded-xl border flex items-center justify-between ${
                          isCurrent
                            ? `bg-slate-800/90 ${theme.ring} ring-2 border-transparent`
                            : 'bg-slate-950/60 border-slate-800'
                        }`}
                      >
                        <div>
                          <div className="font-bold text-sm text-white flex items-center gap-1.5">
                            <span>{p.name}</span>
                            {p.doubleUsed && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">
                                2x Used
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-lg font-black text-amber-300">
                          {p.score || 0}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {displaySubmissions.length > 0 && (
                <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Round Log
                  </h3>
                  <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                    {[...displaySubmissions].reverse().map((sub, i) => (
                      <div
                        key={i}
                        className="text-xs p-2 rounded-lg bg-slate-950/80 border border-slate-800/80 flex items-center justify-between gap-2"
                      >
                        <div className="truncate">
                          <span className="font-semibold text-slate-200">
                            {sub.playerName}:
                          </span>{' '}
                          <span className="text-slate-400">"{sub.guess}"</span>
                        </div>
                        <span
                          className={`font-bold shrink-0 ${
                            sub.points > 0 ? 'text-emerald-400' : 'text-slate-500'
                          }`}
                        >
                          {sub.points > 0 ? `+${sub.points}` : '0'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* SCREEN: ROUND REVEAL                                               */}
        {/* ================================================================== */}
        {screen === 'reveal' && currentCategory && (
          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    End of Round {displayRound} of {displayTotalRounds}
                  </span>
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${sourceBadge.className}`}
                  >
                    {sourceBadge.label}
                  </span>
                </div>
                <h2 className="text-2xl font-black text-white mt-1">
                  {currentCategory.title} — Full Top 15
                </h2>
              </div>

              <button
                type="button"
                onClick={handleNextRoundFromReveal}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition"
              >
                <span>
                  {displayRound >= displayTotalRounds
                    ? 'View Final Standings'
                    : `Start Round ${displayRound + 1}`}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid sm:grid-cols-3 gap-2">
              {currentCategory.items.slice(0, 15).map((item, idx) => {
                const wasGuessed = displayRevealed.includes(idx);
                return (
                  <div
                    key={idx}
                    className={`px-3 py-2.5 rounded-xl border flex items-center justify-between text-sm ${
                      wasGuessed
                        ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-100'
                        : 'bg-slate-950/60 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span className="font-mono text-xs font-bold text-slate-400">
                        #{idx + 1}
                      </span>
                      <span className="font-semibold truncate">{item}</span>
                    </div>
                    <span className="text-xs font-bold text-amber-300 ml-2">
                      {15 - idx}p
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* SCREEN: PODIUM / FINAL RESULTS                                     */}
        {/* ================================================================== */}
        {screen === 'podium' && (
          <div className="max-w-2xl mx-auto rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-400/40 text-amber-300 flex items-center justify-center mx-auto">
                <Trophy className="w-7 h-7" />
              </div>
              <h2 className="text-2xl font-black text-white">
                {gameMode === 'daily'
                  ? `Daily Solo Complete (${dailyDateKey})`
                  : 'Final Standings'}
              </h2>
            </div>

            <div className="space-y-2.5">
              {sortedStandings.map((player, idx) => (
                <div
                  key={player.id || player.uid || idx}
                  className={`p-4 rounded-xl border flex items-center justify-between ${
                    idx === 0
                      ? 'bg-amber-950/30 border-amber-400/50'
                      : 'bg-slate-950/70 border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-black text-slate-400 w-6">
                      #{idx + 1}
                    </span>
                    <span className="font-bold text-white">{player.name}</span>
                  </div>
                  <span className="text-xl font-black text-amber-300">
                    {player.score || 0} pts
                  </span>
                </div>
              ))}
            </div>

            {gameMode === 'daily' && (
              <div className="space-y-3 pt-2 border-t border-slate-800">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Today’s Solo Leaderboard
                  </h3>
                  <button
                    type="button"
                    onClick={handleCopyShareSummary}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-slate-700"
                  >
                    {copiedShare ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copied Result</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-3.5 h-3.5 text-purple-400" />
                        <span>Share Score</span>
                      </>
                    )}
                  </button>
                </div>

                {dailyLeaderboard.length > 0 ? (
                  <div className="space-y-1.5">
                    {dailyLeaderboard.map((entry, idx) => (
                      <div
                        key={entry.id || idx}
                        className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-950/70 border border-slate-800 text-xs"
                      >
                        <span className="text-slate-200 font-semibold">
                          {idx + 1}. {entry.name || 'Solo Player'}
                        </span>
                        <span className="font-bold text-purple-300">
                          {entry.score || 0} pts
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">
                    No other daily scores posted yet today.
                  </p>
                )}
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  if (gameMode === 'daily') {
                    startDailySolo();
                  } else if (gameMode === 'local') {
                    startLocalGame();
                  } else {
                    setScreen('lobby');
                  }
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm flex items-center justify-center gap-2 transition"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>

              <button
                type="button"
                onClick={() => setScreen('home')}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm transition"
              >
                Home
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

```
