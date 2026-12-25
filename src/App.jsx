import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken } from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  writeBatch
} from 'firebase/firestore';
import {
  AlertCircle,
  ArrowLeft,
  BookMarked,
  BookOpen,
  Building2,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  FlaskConical,
  FolderOpen,
  GraduationCap,
  GripVertical,
  HelpCircle,
  History,
  KeyRound,
  Layers,
  Loader2,
  Lock,
  LogOut,
  MapPin,
  Moon,
  PenTool,
  Pin,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  Sparkles,
  Sun,
  ThumbsUp,
  Trash2,
  Unlock,
  Upload,
  X,
  Zap,
  ZoomIn,
  ZoomOut
} from 'lucide-react';

/* ============================================================================
   1. FIREBASE CONFIGURATION & SAFE INITIALIZATION (DUAL-MODE: VITE + PREVIEW)
   ============================================================================ */
const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};
const isViteProd = Boolean(env.VITE_FIREBASE_API_KEY);

const appId =
  env.VITE_APP_ID ||
  (typeof __app_id !== 'undefined' && __app_id ? __app_id : 'notevault-prod');

const firebaseConfig = (() => {
  if (env.VITE_FIREBASE_API_KEY) {
    return {
      apiKey: env.VITE_FIREBASE_API_KEY,
      authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || '',
      projectId: env.VITE_FIREBASE_PROJECT_ID || '',
      storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || '',
      messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
      appId: env.VITE_FIREBASE_APP_ID || ''
    };
  }
  try {
    return typeof __firebase_config !== 'undefined' && __firebase_config
      ? JSON.parse(__firebase_config)
      : null;
  } catch {
    return null;
  }
})();
const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : null;

let fbApp = null;
let auth = null;
let db = null;
if (firebaseConfig) {
  try {
    fbApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
    auth = getAuth(fbApp);
    db = getFirestore(fbApp);
  } catch (err) {
    console.error('Firebase init error:', err);
    fbApp = null;
    auth = null;
    db = null;
  }
}

const pubCol = (name) => collection(db, 'artifacts', appId, 'public', 'data', name);
const pubDoc = (name, id) => doc(db, 'artifacts', appId, 'public', 'data', name, id);
const userPrefDoc = (uid) => doc(db, 'artifacts', appId, 'users', uid, 'prefs', 'profile');

/* ============================================================================
   2. LIGHT & DARK PASTEL PALETTE & CONFLICT-AWARE GRAPH COLORING ENGINE
   ============================================================================ */
const BENTO_PALETTE = [
  {
    key: 'sky',
    conflicts: ['teal', 'slateBlue', 'lavender'],
    bgGradient: 'linear-gradient(145deg, #FFFFFF 22%, #F1F7FF 100%)',
    borderHex: '#E2EEFD',
    iconBgHex: '#EBF4FF',
    iconColorHex: '#3B82F6',
    pillBgHex: '#EDF5FF',
    pillTextHex: '#2563EB',
    darkBgGradient: 'linear-gradient(145deg, #101626 18%, #132542 100%)',
    darkBorderHex: '#1E355B',
    darkBorderHoverHex: '#38BDF866',
    darkIconBgHex: 'rgba(56, 189, 248, 0.14)',
    darkIconBorderHex: 'rgba(56, 189, 248, 0.28)',
    darkIconColorHex: '#38BDF8',
    darkPillBgHex: 'rgba(56, 189, 248, 0.15)',
    darkPillTextHex: '#7DD3FC',
    darkGlowHex: 'rgba(56, 189, 248, 0.16)'
  },
  {
    key: 'peach',
    conflicts: ['butter', 'sand', 'rose'],
    bgGradient: 'linear-gradient(145deg, #FFFFFF 22%, #FFF6F1 100%)',
    borderHex: '#FBEAE0',
    iconBgHex: '#FFF0E8',
    iconColorHex: '#D95D39',
    pillBgHex: '#FFF2EB',
    pillTextHex: '#B84A27',
    darkBgGradient: 'linear-gradient(145deg, #131522 18%, #2A1A1E 100%)',
    darkBorderHex: '#47292E',
    darkBorderHoverHex: '#FB923C66',
    darkIconBgHex: 'rgba(251, 146, 60, 0.14)',
    darkIconBorderHex: 'rgba(251, 146, 60, 0.28)',
    darkIconColorHex: '#FB923C',
    darkPillBgHex: 'rgba(251, 146, 60, 0.15)',
    darkPillTextHex: '#FDBA74',
    darkGlowHex: 'rgba(251, 146, 60, 0.15)'
  },
  {
    key: 'mint',
    conflicts: ['teal', 'butter'],
    bgGradient: 'linear-gradient(145deg, #FFFFFF 22%, #F1FBF6 100%)',
    borderHex: '#DCF4E7',
    iconBgHex: '#E7F8EF',
    iconColorHex: '#059669',
    pillBgHex: '#EAF9F1',
    pillTextHex: '#047857',
    darkBgGradient: 'linear-gradient(145deg, #0F1722 18%, #102B27 100%)',
    darkBorderHex: '#1B4942',
    darkBorderHoverHex: '#34D39966',
    darkIconBgHex: 'rgba(52, 211, 153, 0.14)',
    darkIconBorderHex: 'rgba(52, 211, 153, 0.28)',
    darkIconColorHex: '#34D399',
    darkPillBgHex: 'rgba(52, 211, 153, 0.15)',
    darkPillTextHex: '#6EE7B7',
    darkGlowHex: 'rgba(52, 211, 153, 0.15)'
  },
  {
    key: 'lavender',
    conflicts: ['rose', 'slateBlue', 'sky'],
    bgGradient: 'linear-gradient(145deg, #FFFFFF 22%, #F6F3FF 100%)',
    borderHex: '#EBE4FE',
    iconBgHex: '#F1ECFF',
    iconColorHex: '#7C3AED',
    pillBgHex: '#F3EEFF',
    pillTextHex: '#6D28D9',
    darkBgGradient: 'linear-gradient(145deg, #121526 18%, #211B3F 100%)',
    darkBorderHex: '#382D6B',
    darkBorderHoverHex: '#A78BFA66',
    darkIconBgHex: 'rgba(167, 139, 250, 0.15)',
    darkIconBorderHex: 'rgba(167, 139, 250, 0.30)',
    darkIconColorHex: '#A78BFA',
    darkPillBgHex: 'rgba(167, 139, 250, 0.16)',
    darkPillTextHex: '#C4B5FD',
    darkGlowHex: 'rgba(139, 92, 246, 0.18)'
  },
  {
    key: 'rose',
    conflicts: ['peach', 'lavender'],
    bgGradient: 'linear-gradient(145deg, #FFFFFF 22%, #FFF3F6 100%)',
    borderHex: '#FCE5EB',
    iconBgHex: '#FFECF1',
    iconColorHex: '#E11D48',
    pillBgHex: '#FFEDF2',
    pillTextHex: '#BE123C',
    darkBgGradient: 'linear-gradient(145deg, #141422 18%, #2D1827 100%)',
    darkBorderHex: '#4D2641',
    darkBorderHoverHex: '#FB718566',
    darkIconBgHex: 'rgba(251, 113, 133, 0.14)',
    darkIconBorderHex: 'rgba(251, 113, 133, 0.28)',
    darkIconColorHex: '#FB7185',
    darkPillBgHex: 'rgba(251, 113, 133, 0.15)',
    darkPillTextHex: '#FDA4AF',
    darkGlowHex: 'rgba(244, 63, 94, 0.16)'
  },
  {
    key: 'butter',
    conflicts: ['peach', 'sand', 'mint'],
    bgGradient: 'linear-gradient(145deg, #FFFFFF 22%, #FEFCEB 100%)',
    borderHex: '#F8F1C9',
    iconBgHex: '#FDF7D7',
    iconColorHex: '#B47608',
    pillBgHex: '#FEF8DC',
    pillTextHex: '#925E06',
    darkBgGradient: 'linear-gradient(145deg, #121622 18%, #272317 100%)',
    darkBorderHex: '#473D22',
    darkBorderHoverHex: '#FACC1566',
    darkIconBgHex: 'rgba(250, 204, 21, 0.13)',
    darkIconBorderHex: 'rgba(250, 204, 21, 0.28)',
    darkIconColorHex: '#FACC15',
    darkPillBgHex: 'rgba(250, 204, 21, 0.14)',
    darkPillTextHex: '#FDE047',
    darkGlowHex: 'rgba(250, 204, 21, 0.14)'
  },
  {
    key: 'teal',
    conflicts: ['sky', 'mint', 'slateBlue'],
    bgGradient: 'linear-gradient(145deg, #FFFFFF 22%, #F0FAFA 100%)',
    borderHex: '#D9F1F1',
    iconBgHex: '#E4F6F6',
    iconColorHex: '#0D9488',
    pillBgHex: '#E8F7F7',
    pillTextHex: '#0F766E',
    darkBgGradient: 'linear-gradient(145deg, #0E1724 18%, #102B34 100%)',
    darkBorderHex: '#1C4B59',
    darkBorderHoverHex: '#2DD4BF66',
    darkIconBgHex: 'rgba(45, 212, 191, 0.14)',
    darkIconBorderHex: 'rgba(45, 212, 191, 0.28)',
    darkIconColorHex: '#2DD4BF',
    darkPillBgHex: 'rgba(45, 212, 191, 0.15)',
    darkPillTextHex: '#5EEAD4',
    darkGlowHex: 'rgba(45, 212, 191, 0.16)'
  },
  {
    key: 'slateBlue',
    conflicts: ['sky', 'lavender', 'teal'],
    bgGradient: 'linear-gradient(145deg, #FFFFFF 22%, #F4F6FA 100%)',
    borderHex: '#E5E9F2',
    iconBgHex: '#ECF0F7',
    iconColorHex: '#475569',
    pillBgHex: '#EFF2F8',
    pillTextHex: '#334155',
    darkBgGradient: 'linear-gradient(145deg, #111624 18%, #1C253B 100%)',
    darkBorderHex: '#2E3D5E',
    darkBorderHoverHex: '#94A3B866',
    darkIconBgHex: 'rgba(148, 163, 184, 0.15)',
    darkIconBorderHex: 'rgba(148, 163, 184, 0.28)',
    darkIconColorHex: '#CBD5E1',
    darkPillBgHex: 'rgba(148, 163, 184, 0.16)',
    darkPillTextHex: '#E2E8F0',
    darkGlowHex: 'rgba(148, 163, 184, 0.14)'
  },
  {
    key: 'sand',
    conflicts: ['peach', 'butter'],
    bgGradient: 'linear-gradient(145deg, #FFFFFF 22%, #FDF7EE 100%)',
    borderHex: '#F5E8D3',
    iconBgHex: '#FAF0E0',
    iconColorHex: '#A15B1B',
    pillBgHex: '#FBF2E4',
    pillTextHex: '#854A14',
    darkBgGradient: 'linear-gradient(145deg, #131521 18%, #282019 100%)',
    darkBorderHex: '#463729',
    darkBorderHoverHex: '#F59E0B66',
    darkIconBgHex: 'rgba(245, 158, 11, 0.14)',
    darkIconBorderHex: 'rgba(245, 158, 11, 0.28)',
    darkIconColorHex: '#F59E0B',
    darkPillBgHex: 'rgba(245, 158, 11, 0.15)',
    darkPillTextHex: '#FCD34D',
    darkGlowHex: 'rgba(245, 158, 11, 0.14)'
  }
];

function hashSeed(str) {
  let h = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Assigns palette themes so adjacent cards across 2-col, 3-col, and 4-col
 * responsive grids never share identical colors or conflicting hue families.
 */
function getCardThemes(items, seedOffset = 0) {
  const chosen = [];
  const n = BENTO_PALETTE.length;

  for (let i = 0; i < items.length; i++) {
    const forbidden = new Set();
    const neighborIndices = [
      i - 1,
      i - 2,
      i - 3,
      i - 4,
      i - 5
    ].filter((idx) => idx >= 0);

    const directNeighbors = [i - 1, i - 2, i - 3, i - 4].filter((idx) => idx >= 0);

    for (const idx of directNeighbors) {
      const t = chosen[idx];
      if (!t) continue;
      forbidden.add(t.key);
      t.conflicts.forEach((c) => forbidden.add(c));
    }

    const start = (hashSeed(items[i]?.id || items[i]?.name || items[i]?.title || i) + seedOffset + i * 2) % n;
    let picked = null;

    // Pass 1: Strict non-same AND non-conflicting hue family
    for (let step = 0; step < n; step++) {
      const candidate = BENTO_PALETTE[(start + step) % n];
      if (!forbidden.has(candidate.key)) {
        picked = candidate;
        break;
      }
    }

    // Pass 2: Fallback if dense neighbors exhaust conflicts (still strictly forbids exact same key)
    if (!picked) {
      const exactKeys = new Set(neighborIndices.map((idx) => chosen[idx]?.key).filter(Boolean));
      for (let step = 0; step < n; step++) {
        const candidate = BENTO_PALETTE[(start + step) % n];
        if (!exactKeys.has(candidate.key)) {
          picked = candidate;
          break;
        }
      }
    }

    chosen.push(picked || BENTO_PALETTE[start]);
  }
  return chosen;
}

const SUGGESTIONS = {
  year: ['1st Year', '2nd Year', '3rd Year', '4th Year'],
  course: ['B.E / B.Tech', 'B.Sc', 'BCA', 'M.E / M.Tech', 'MBA', 'MCA'],
  department: ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL', 'AI & DS'],
  unit: ['Unit 1', 'Unit 2', 'Unit 3', 'Unit 4', 'Unit 5'],
  category: ['Handwritten Notes', 'Book Reference', 'Important Qs', 'PYQs', 'Lab Manual', 'Cheat Sheet']
};

function getCategoryIcon(name) {
  const s = String(name || '').toLowerCase();
  if (s.includes('hand') || s.includes('note')) return PenTool;
  if (s.includes('book') || s.includes('ref')) return BookOpen;
  if (s.includes('question') || s.includes('q') || s.includes('pyq') || s.includes('exam')) return HelpCircle;
  if (s.includes('lab') || s.includes('prac')) return FlaskConical;
  if (s.includes('cheat') || s.includes('form') || s.includes('quick')) return Zap;
  if (s.includes('slide') || s.includes('ppt') || s.includes('pdf')) return FileText;
  return FolderOpen;
}

/* ============================================================================
   3. HELPERS (SHA-256 WITH PURE-JS FALLBACK, DATE, IMAGE COMPRESSION, AI)
   ============================================================================ */
async function sha256Hex(str) {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
    try {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } catch {
      // Fall through to pure-JS SHA-256
    }
  }
  return sha256Fallback(str);
}

// Pure-JS SHA-256 fallback for environments without WebCrypto Subtle
function sha256Fallback(ascii) {
  const rightRotate = (v, amt) => (v >>> amt) | (v << (32 - amt));
  const maxWord = Math.pow(2, 32);
  let result = '';
  const words = [];
  const asciiBitLength = ascii.length * 8;
  const hash = [];
  const k = [];
  let primeCounter = 0;
  const isComposite = {};

  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
      hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
    }
  }

  ascii += '\x80';
  while ((ascii.length % 64) - 56) ascii += '\x00';
  for (let i = 0; i < ascii.length; i++) {
    const j = ascii.charCodeAt(i);
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;

  for (let j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15];
      const w2 = w[i - 2];
      const a = hash[0];
      const e = hash[4];
      const temp1 =
        hash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] =
          i < 16
            ? w[i]
            : (w[i - 16] +
                (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                w[i - 7] +
                (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
              0);
      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash[7] = hash[6];
      hash[6] = hash[5];
      hash[5] = hash[4];
      hash[4] = (hash[3] + temp1) | 0;
      hash[3] = hash[2];
      hash[2] = hash[1];
      hash[1] = hash[0];
      hash[0] = (temp1 + temp2) | 0;
    }
    for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
  }

  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
  }
  return result;
}

function formatShortDate(ts) {
  if (!ts) return '';
  return new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function sortOrdered(list, fallbackKey = 'name') {
  return [...list].sort((a, b) => {
    const ao = typeof a.order === 'number' ? a.order : 999999;
    const bo = typeof b.order === 'number' ? b.order : 999999;
    if (ao !== bo) return ao - bo;
    const at = a.createdAt || 0;
    const bt = b.createdAt || 0;
    if (at !== bt) return at - bt;
    return String(a[fallbackKey] || '').localeCompare(String(b[fallbackKey] || ''));
  });
}

/* URL Hash Deep-Linking Helpers */
function parseHashRoute(hashStr = typeof window !== 'undefined' ? window.location.hash : '') {
  const clean = String(hashStr || '').replace(/^#\/?/, '').trim();
  const res = {
    step: 1,
    selCollegeId: null,
    selYearId: null,
    selCourseId: null,
    selDeptId: null,
    selSubjectId: null,
    selUnitId: null,
    selCategoryId: null,
    viewerNoteId: null,
    hasDeepLink: false
  };
  if (!clean) return res;
  const parts = clean.split('/').filter(Boolean);
  for (let i = 0; i < parts.length - 1; i += 2) {
    const key = parts[i];
    const val = decodeURIComponent(parts[i + 1]);
    if (key === 'c') { res.selCollegeId = val; res.step = Math.max(res.step, 2); res.hasDeepLink = true; }
    else if (key === 'y') { res.selYearId = val; res.step = Math.max(res.step, 3); }
    else if (key === 'co') { res.selCourseId = val; res.step = Math.max(res.step, 4); }
    else if (key === 'd') { res.selDeptId = val; res.step = Math.max(res.step, 5); }
    else if (key === 's') { res.selSubjectId = val; res.step = Math.max(res.step, 6); }
    else if (key === 'u') { res.selUnitId = val; res.step = Math.max(res.step, 7); }
    else if (key === 'cat') { res.selCategoryId = val; res.step = Math.max(res.step, 8); }
    else if (key === 'n') { res.viewerNoteId = val; }
  }
  return res;
}

function buildHashRoute({
  step,
  selCollegeId,
  selYearId,
  selCourseId,
  selDeptId,
  selSubjectId,
  selUnitId,
  selCategoryId,
  viewerNoteId
}) {
  if (step <= 1) return '';
  const segs = [];
  if (step >= 2 && selCollegeId) segs.push('c', encodeURIComponent(selCollegeId));
  if (step >= 3 && selYearId) segs.push('y', encodeURIComponent(selYearId));
  if (step >= 4 && selCourseId) segs.push('co', encodeURIComponent(selCourseId));
  if (step >= 5 && selDeptId) segs.push('d', encodeURIComponent(selDeptId));
  if (step >= 6 && selSubjectId) segs.push('s', encodeURIComponent(selSubjectId));
  if (step >= 7 && selUnitId) segs.push('u', encodeURIComponent(selUnitId));
  if (step >= 8 && selCategoryId) segs.push('cat', encodeURIComponent(selCategoryId));
  if (step >= 8 && viewerNoteId) segs.push('n', encodeURIComponent(viewerNoteId));
  return segs.length ? `#/${segs.join('/')}` : '';
}

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const objUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const maxW = 1400;
        let w = img.width;
        let h = img.height;
        if (w > maxW) {
          h = Math.round(h * (maxW / w));
          w = maxW;
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
        URL.revokeObjectURL(objUrl);
        resolve(dataUrl);
      } catch (err) {
        URL.revokeObjectURL(objUrl);
        reject(err);
      }
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(objUrl);
      reject(err);
    };
    img.src = objUrl;
  });
}

async function analyzePagesWithGemini(dataUrls, subject, unit) {
  const customEndpoint = env.VITE_AI_ENDPOINT || (isViteProd ? '/api/sort' : '');

  // Production / Cloudflare Pages Function path (hides API key on server)
  if (customEndpoint) {
    try {
      const res = await fetch(customEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          images: dataUrls.slice(0, 10),
          subjectName: subject.name,
          unitTitle: unit.title,
          unitTopics: unit.topics || ''
        })
      });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  // Preview sandbox fallback
  const apiKey = '';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

  const prompt = `You are a college study assistant. A student uploaded ${dataUrls.length} notebook photo(s) (0-based indices 0..${dataUrls.length - 1}) for "${subject.name}" - "${unit.title}"${unit.topics ? ` (Syllabus: ${unit.topics})` : ''}.
Return strict JSON:
- orderedIndices: array of 0-based page indices arranged in the cleanest logical reading/syllabus order
- clarityScore: integer 1 to 10 rating handwriting legibility and image sharpness
- summary: concise 1-sentence summary of what the uploaded notes cover
- examQuestions: array of 3 to 4 likely exam questions with { "question": string, "answer": string, "marks": "2M" | "8M" | "16M" }`;

  const parts = [{ text: prompt }];
  dataUrls.slice(0, 10).forEach((url) => {
    const b64 = url.split(',')[1];
    if (b64) parts.push({ inlineData: { mimeType: 'image/jpeg', data: b64 } });
  });

  const payload = {
    contents: [{ role: 'user', parts }],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          orderedIndices: { type: 'ARRAY', items: { type: 'INTEGER' } },
          clarityScore: { type: 'INTEGER' },
          summary: { type: 'STRING' },
          examQuestions: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                question: { type: 'STRING' },
                answer: { type: 'STRING' },
                marks: { type: 'STRING' }
              },
              required: ['question', 'answer', 'marks']
            }
          }
        },
        required: ['orderedIndices', 'clarityScore', 'summary', 'examQuestions']
      }
    }
  };

  let delay = 800;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return JSON.parse(text);
    } catch {
      if (attempt === 2) return null;
      await new Promise((r) => setTimeout(r, delay));
      delay *= 2;
    }
  }
  return null;
}

/* ============================================================================
   4. ERROR BOUNDARY (PREVENTS BLANK SCREEN ON UNEXPECTED ERRORS)
   ============================================================================ */
class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected UI error' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 text-slate-900">
          <div className="max-w-sm w-full bg-white rounded-3xl border border-slate-200 p-6 text-center shadow-sm">
            <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-3" />
            <h2 className="font-bold text-base">Something went wrong</h2>
            <p className="text-xs text-slate-500 mt-1.5">{this.state.message}</p>
            <button
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="mt-4 px-4 py-2 rounded-full bg-indigo-600 text-white text-xs font-bold"
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/* ============================================================================
   5. MAIN APPLICATION
   ============================================================================ */
function NoteVaultApp() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Light / Dark Mode State (defaults to Light Mode; persisted locally + synced to user profile)
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('notevault-theme') === 'dark';
    } catch {
      return false;
    }
  });

  // Real-time Firestore Collections (100% empty initially)
  const [colleges, setColleges] = useState([]);
  const [years, setYears] = useState([]);
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [units, setUnits] = useState([]);
  const [categories, setCategories] = useState([]);
  const [notes, setNotes] = useState([]);
  const [notePages, setNotePages] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [adminConfig, setAdminConfig] = useState({ passcodeHash: null, recoveryHint: '' });

  // User Profile State
  const [lockedPath, setLockedPath] = useState(null);
  const [dismissedLockHint, setDismissedLockHint] = useState(false);
  const [uploadedNoteIds, setUploadedNoteIds] = useState([]);

  // Navigation State initialized from URL Hash (supports WhatsApp deep links & mobile Back button)
  const initialRoute = useMemo(() => parseHashRoute(), []);
  const [step, setStep] = useState(initialRoute.step);
  const [selCollegeId, setSelCollegeId] = useState(initialRoute.selCollegeId);
  const [selYearId, setSelYearId] = useState(initialRoute.selYearId);
  const [selCourseId, setSelCourseId] = useState(initialRoute.selCourseId);
  const [selDeptId, setSelDeptId] = useState(initialRoute.selDeptId);
  const [selSubjectId, setSelSubjectId] = useState(initialRoute.selSubjectId);
  const [selUnitId, setSelUnitId] = useState(initialRoute.selUnitId);
  const [selCategoryId, setSelCategoryId] = useState(initialRoute.selCategoryId);

  // UI Controls
  const [collegeSearch, setCollegeSearch] = useState('');
  const [innerSearch, setInnerSearch] = useState('');
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [showAdminAuth, setShowAdminAuth] = useState(false);
  const [showChangePassModal, setShowChangePassModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showActivityDrawer, setShowActivityDrawer] = useState(false);
  const [viewerNoteId, setViewerNoteId] = useState(initialRoute.viewerNoteId);
  const [showOtherVersions, setShowOtherVersions] = useState(false);
  const [showLockHint, setShowLockHint] = useState(false);
  const [editingNotice, setEditingNotice] = useState(false);
  const [noticeDraft, setNoticeDraft] = useState('');
  const [toasts, setToasts] = useState([]);

  const didApplyLockRef = useRef(initialRoute.hasDeepLink);
  const didRestoreAdminRef = useRef(false);
  const lockHintShownRef = useRef(false);
  const syncingFromHashRef = useRef(false);

  const addToast = (msg, type = 'info', action = null) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, msg, type, action }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), action ? 5500 : 3200);
  };

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('notevault-theme', next ? 'dark' : 'light');
      } catch {
        // Ignore storage errors
      }
      if (user && db) {
        setDoc(userPrefDoc(user.uid), { darkMode: next }, { merge: true }).catch(() => {});
      }
      return next;
    });
  };

  // Clear inner search when navigating
  useEffect(() => {
    setInnerSearch('');
    setEditingNotice(false);
  }, [step]);

  // Sync navigation state -> URL hash (so Share links & browser Back history work natively)
  useEffect(() => {
    if (syncingFromHashRef.current) {
      syncingFromHashRef.current = false;
      return;
    }
    const targetHash = buildHashRoute({
      step,
      selCollegeId,
      selYearId,
      selCourseId,
      selDeptId,
      selSubjectId,
      selUnitId,
      selCategoryId,
      viewerNoteId
    });
    if (window.location.hash !== targetHash) {
      if (targetHash) {
        window.location.hash = targetHash;
      } else if (window.location.hash) {
        window.history.pushState(null, '', window.location.pathname + window.location.search);
      }
    }
  }, [step, selCollegeId, selYearId, selCourseId, selDeptId, selSubjectId, selUnitId, selCategoryId, viewerNoteId]);

  // Listen to physical/browser Back & Forward via hashchange
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute(window.location.hash);
      syncingFromHashRef.current = true;
      setStep(parsed.step);
      setSelCollegeId(parsed.selCollegeId);
      setSelYearId(parsed.selYearId);
      setSelCourseId(parsed.selCourseId);
      setSelDeptId(parsed.selDeptId);
      setSelSubjectId(parsed.selSubjectId);
      setSelUnitId(parsed.selUnitId);
      setSelCategoryId(parsed.selCategoryId);
      setViewerNoteId(parsed.viewerNoteId);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const shareCurrentLink = async (label) => {
    const shareUrl = window.location.href;
    const shareText = `Check out ${label} on NoteVault`;
    try {
      if (navigator.share) {
        await navigator.share({ title: label, text: shareText, url: shareUrl });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        addToast('Deep link copied!', 'success');
      }
    } catch {
      // User dismissed share sheet
    }
  };

  /* --------------------------------------------------------------------------
     AUTH & FIRESTORE REAL-TIME LISTENERS
     -------------------------------------------------------------------------- */
  useEffect(() => {
    if (!auth || !db) {
      setLoading(false);
      return;
    }
    let mounted = true;
    (async () => {
      try {
        const cred = initialAuthToken
          ? await signInWithCustomToken(auth, initialAuthToken)
          : await signInAnonymously(auth);
        if (mounted) setUser(cred.user);
      } catch (err) {
        console.error('Auth error:', err);
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!user || !db) return;
    const onErr = (err) => {
      console.error('Firestore listener error:', err);
      setLoading(false);
    };

    const unsubs = [
      onSnapshot(pubCol('colleges'), (s) => {
        setColleges(sortOrdered(s.docs.map((d) => ({ id: d.id, ...d.data() })), 'name'));
        setLoading(false);
      }, onErr),
      onSnapshot(pubCol('years'), (s) => {
        setYears(sortOrdered(s.docs.map((d) => ({ id: d.id, ...d.data() })), 'name'));
      }, onErr),
      onSnapshot(pubCol('courses'), (s) => {
        setCourses(sortOrdered(s.docs.map((d) => ({ id: d.id, ...d.data() })), 'name'));
      }, onErr),
      onSnapshot(pubCol('departments'), (s) => {
        setDepartments(sortOrdered(s.docs.map((d) => ({ id: d.id, ...d.data() })), 'name'));
      }, onErr),
      onSnapshot(pubCol('subjects'), (s) => {
        setSubjects(sortOrdered(s.docs.map((d) => ({ id: d.id, ...d.data() })), 'name'));
      }, onErr),
      onSnapshot(pubCol('units'), (s) => {
        setUnits(sortOrdered(s.docs.map((d) => ({ id: d.id, ...d.data() })), 'title'));
      }, onErr),
      onSnapshot(pubCol('categories'), (s) => {
        setCategories(sortOrdered(s.docs.map((d) => ({ id: d.id, ...d.data() })), 'name'));
      }, onErr),
      onSnapshot(pubCol('notes'), (s) => {
        setNotes(s.docs.map((d) => ({ id: d.id, ...d.data() })));
      }, onErr),
      onSnapshot(pubCol('notePages'), (s) => {
        setNotePages(s.docs.map((d) => ({ id: d.id, ...d.data() })));
      }, onErr),
      onSnapshot(pubCol('activity'), (s) => {
        setActivityLogs(s.docs.map((d) => ({ id: d.id, ...d.data() })));
      }, onErr),
      onSnapshot(pubDoc('settings', 'admin'), (s) => {
        if (s.exists()) {
          const d = s.data();
          setAdminConfig({ passcodeHash: d.passcodeHash || null, recoveryHint: d.recoveryHint || '' });
        } else {
          setAdminConfig({ passcodeHash: null, recoveryHint: '' });
        }
      }, onErr),
      onSnapshot(userPrefDoc(user.uid), (s) => {
        if (s.exists()) {
          const d = s.data();
          const lp = d.lockedPath || null;
          setLockedPath(lp);
          setDismissedLockHint(Boolean(d.dismissedLockHint));
          setUploadedNoteIds(d.uploadedNoteIds || []);
          if (typeof d.darkMode === 'boolean') {
            setDarkMode(d.darkMode);
            try {
              localStorage.setItem('notevault-theme', d.darkMode ? 'dark' : 'light');
            } catch {
              // Ignore
            }
          }
          if (d.rememberAdmin && !didRestoreAdminRef.current) {
            setIsAdminMode(true);
            didRestoreAdminRef.current = true;
          }
          if (lp && !didApplyLockRef.current) {
            setSelCollegeId(lp.collegeId);
            setSelYearId(lp.yearId);
            setSelCourseId(lp.courseId);
            setSelDeptId(lp.deptId);
            setStep(5);
            didApplyLockRef.current = true;
          }
        }
      }, onErr)
    ];

    return () => unsubs.forEach((u) => u && u());
  }, [user]);

  /* --------------------------------------------------------------------------
     DERIVED SELECTIONS & FILTERED LISTS
     -------------------------------------------------------------------------- */
  const currentCollege = colleges.find((c) => c.id === selCollegeId);
  const currentYear = years.find((y) => y.id === selYearId);
  const currentCourse = courses.find((c) => c.id === selCourseId);
  const currentDept = departments.find((d) => d.id === selDeptId);
  const currentSubject = subjects.find((s) => s.id === selSubjectId);
  const currentUnit = units.find((u) => u.id === selUnitId);
  const currentCategory = categories.find((c) => c.id === selCategoryId);

  const isCurrentClassLocked = Boolean(
    lockedPath &&
      lockedPath.collegeId === selCollegeId &&
      lockedPath.yearId === selYearId &&
      lockedPath.courseId === selCourseId &&
      lockedPath.deptId === selDeptId
  );

  // Trigger game-style pointing-hand Lock Class hint on first visit to Page 5
  useEffect(() => {
    if (step === 5 && !isCurrentClassLocked && !dismissedLockHint && !lockHintShownRef.current) {
      lockHintShownRef.current = true;
      const openT = setTimeout(() => setShowLockHint(true), 450);
      const closeT = setTimeout(() => setShowLockHint(false), 7450);
      return () => {
        clearTimeout(openT);
        clearTimeout(closeT);
      };
    } else if (step !== 5) {
      setShowLockHint(false);
    }
  }, [step, isCurrentClassLocked, dismissedLockHint]);

  const filteredColleges = useMemo(() => {
    const q = collegeSearch.trim().toLowerCase();
    if (!q) return colleges;
    return colleges.filter(
      (c) => (c.name || '').toLowerCase().includes(q) || (c.city || '').toLowerCase().includes(q)
    );
  }, [colleges, collegeSearch]);

  const rawYears = useMemo(() => years.filter((y) => y.collegeId === selCollegeId), [years, selCollegeId]);
  const rawCourses = useMemo(() => courses.filter((c) => c.yearId === selYearId), [courses, selYearId]);
  const rawDepts = useMemo(() => departments.filter((d) => d.courseId === selCourseId), [departments, selCourseId]);
  const rawSubjects = useMemo(() => subjects.filter((s) => s.deptId === selDeptId), [subjects, selDeptId]);
  const rawUnits = useMemo(() => units.filter((u) => u.subjectId === selSubjectId), [units, selSubjectId]);
  const rawCategories = useMemo(() => categories.filter((c) => c.unitId === selUnitId), [categories, selUnitId]);

  const qInner = innerSearch.trim().toLowerCase();
  const visibleYears = useMemo(
    () => (qInner ? rawYears.filter((y) => (y.name || '').toLowerCase().includes(qInner)) : rawYears),
    [rawYears, qInner]
  );
  const visibleCourses = useMemo(
    () => (qInner ? rawCourses.filter((c) => (c.name || '').toLowerCase().includes(qInner)) : rawCourses),
    [rawCourses, qInner]
  );
  const visibleDepts = useMemo(
    () => (qInner ? rawDepts.filter((d) => (d.name || '').toLowerCase().includes(qInner)) : rawDepts),
    [rawDepts, qInner]
  );
  const visibleSubjects = useMemo(
    () =>
      qInner
        ? rawSubjects.filter(
            (s) =>
              (s.name || '').toLowerCase().includes(qInner) || (s.code || '').toLowerCase().includes(qInner)
          )
        : rawSubjects,
    [rawSubjects, qInner]
  );
  const visibleUnits = useMemo(
    () =>
      qInner
        ? rawUnits.filter(
            (u) =>
              (u.title || '').toLowerCase().includes(qInner) || (u.topics || '').toLowerCase().includes(qInner)
          )
        : rawUnits,
    [rawUnits, qInner]
  );
  const visibleCategories = useMemo(
    () => (qInner ? rawCategories.filter((c) => (c.name || '').toLowerCase().includes(qInner)) : rawCategories),
    [rawCategories, qInner]
  );

  // Conflict-aware color assignments per grid
  const collegeThemes = useMemo(() => getCardThemes(filteredColleges, 0), [filteredColleges]);
  const yearThemes = useMemo(() => getCardThemes(visibleYears, 2), [visibleYears]);
  const courseThemes = useMemo(() => getCardThemes(visibleCourses, 4), [visibleCourses]);
  const deptThemes = useMemo(() => getCardThemes(visibleDepts, 6), [visibleDepts]);
  const subjectThemes = useMemo(() => getCardThemes(visibleSubjects, 1), [visibleSubjects]);
  const unitThemes = useMemo(() => getCardThemes(visibleUnits, 3), [visibleUnits]);
  const categoryThemes = useMemo(() => getCardThemes(visibleCategories, 5), [visibleCategories]);

  // Group compressed pages by noteId
  const pagesByNoteId = useMemo(() => {
    const map = {};
    notePages.forEach((p) => {
      if (!map[p.noteId]) map[p.noteId] = [];
      map[p.noteId].push(p);
    });
    Object.keys(map).forEach((k) => {
      map[k].sort((a, b) => (a.pageIndex || 0) - (b.pageIndex || 0));
    });
    return map;
  }, [notePages]);

  // Auto-ranking for Notes Feed: AI Clarity + Helpful Votes + Silent Reading Time
  const feedNotesRanked = useMemo(() => {
    return notes
      .filter((n) => n.categoryId === selCategoryId && !n.isDeleted)
      .map((n) => {
        const avgRead = n.readSessions ? (n.totalReadSeconds || 0) / n.readSessions : 0;
        const readBonus = Math.min(10, avgRead / 20);
        const rankScore = (n.clarityScore || 6) * 2 + (n.helpfulCount || 0) * 3 + readBonus;
        return { ...n, rankScore };
      })
      .sort((a, b) => b.rankScore - a.rankScore || (b.createdAt || 0) - (a.createdAt || 0));
  }, [notes, selCategoryId]);

  const myPrivateImpact = useMemo(() => {
    const mySet = new Set(uploadedNoteIds);
    return notes
      .filter((n) => n.categoryId === selCategoryId && !n.isDeleted && mySet.has(n.id))
      .reduce((sum, n) => sum + (n.helpfulCount || 0), 0);
  }, [notes, selCategoryId, uploadedNoteIds]);

  const breadcrumbs = useMemo(() => {
    const list = [{ label: 'Colleges', target: 1 }];
    if (currentCollege && step >= 2) list.push({ label: currentCollege.name, target: 2 });
    if (currentYear && step >= 3) list.push({ label: currentYear.name, target: 3 });
    if (currentCourse && step >= 4) list.push({ label: currentCourse.name, target: 4 });
    if (currentDept && step >= 5) list.push({ label: currentDept.name, target: 5 });
    if (currentSubject && step >= 6) list.push({ label: currentSubject.code || currentSubject.name, target: 6 });
    if (currentUnit && step >= 7) list.push({ label: currentUnit.title, target: 7 });
    if (currentCategory && step >= 8) list.push({ label: currentCategory.name, target: 8 });
    return list;
  }, [step, currentCollege, currentYear, currentCourse, currentDept, currentSubject, currentUnit, currentCategory]);

  /* --------------------------------------------------------------------------
     ACTIONS: LOCK CLASS, ADMIN INLINE CRUD, HOLD-AND-DRAG REORDER, NOTES
     -------------------------------------------------------------------------- */
  const handleLockClass = async () => {
    if (!user || !db) return;
    const nextLock = {
      collegeId: selCollegeId,
      yearId: selYearId,
      courseId: selCourseId,
      deptId: selDeptId
    };
    setLockedPath(nextLock);
    setShowLockHint(false);
    setDismissedLockHint(true);
    await setDoc(userPrefDoc(user.uid), { lockedPath: nextLock, dismissedLockHint: true }, { merge: true });
    addToast('Class locked! Future visits open here directly.', 'success');
  };

  const handleDismissLockHint = async () => {
    setShowLockHint(false);
    setDismissedLockHint(true);
    if (user && db) {
      await setDoc(userPrefDoc(user.uid), { dismissedLockHint: true }, { merge: true });
    }
  };

  const handleSwitchClass = async () => {
    if (!user || !db) return;
    setLockedPath(null);
    await setDoc(userPrefDoc(user.uid), { lockedPath: null }, { merge: true });
    setStep(1);
    addToast('Class unlocked. Pick another college or class.');
  };

  const handleExitAdmin = async () => {
    setIsAdminMode(false);
    if (user && db) {
      await setDoc(userPrefDoc(user.uid), { rememberAdmin: false }, { merge: true });
    }
    addToast('Exited Admin Mode');
  };

  const instantAdd = async (colName, payload, siblingList, keyField = 'name') => {
    if (!user || !db) return;
    const candidate = String(payload[keyField] || '').trim().toLowerCase();
    if (!candidate) return;
    const duplicate = siblingList.some((item) => String(item[keyField] || '').trim().toLowerCase() === candidate);
    if (duplicate) {
      addToast(`"${payload[keyField]}" already exists here`, 'error');
      return;
    }
    const maxOrder = siblingList.reduce((m, item) => Math.max(m, typeof item.order === 'number' ? item.order : 0), -1);
    await addDoc(pubCol(colName), {
      ...payload,
      order: maxOrder + 1,
      createdAt: Date.now()
    });
  };

  const handleInlineRename = async (colName, docId, updates) => {
    if (!user || !db) return;
    await updateDoc(pubDoc(colName, docId), updates);
    addToast('Updated', 'success');
  };

  const handleInlineDelete = async (colName, docId) => {
    if (!user || !db) return;
    await deleteDoc(pubDoc(colName, docId));
    addToast('Deleted');
  };

  const handleDragReorder = async (colName, reorderedItems) => {
    if (!user || !db || !reorderedItems?.length) return;
    try {
      const batch = writeBatch(db);
      reorderedItems.forEach((item, idx) => {
        batch.update(pubDoc(colName, item.id), { order: idx });
      });
      await batch.commit();
    } catch (err) {
      console.error('Reorder error:', err);
      addToast('Could not save new order', 'error');
    }
  };

  const logActivity = async (scopeId, text) => {
    if (!user || !db) return;
    await addDoc(pubCol('activity'), { scopeId, text, timestamp: Date.now() });
  };

  const toggleHelped = async (note) => {
    if (!user || !db) return;
    const votedBy = note.votedBy || [];
    const already = votedBy.includes(user.uid);
    const nextVoted = already ? votedBy.filter((id) => id !== user.uid) : [...votedBy, user.uid];
    const nextCount = Math.max(0, (note.helpfulCount || 0) + (already ? -1 : 1));
    await updateDoc(pubDoc('notes', note.id), { helpfulCount: nextCount, votedBy: nextVoted });
  };

  const recordReadSeconds = async (note, seconds) => {
    if (!user || !db || !note || seconds < 4) return;
    const capped = Math.min(600, Math.round(seconds));
    await updateDoc(pubDoc('notes', note.id), {
      totalReadSeconds: (note.totalReadSeconds || 0) + capped,
      readSessions: (note.readSessions || 0) + 1
    });
  };

  const softDeleteNote = async (note) => {
    if (!user || !db) return;
    await updateDoc(pubDoc('notes', note.id), { isDeleted: true });
    await logActivity(note.subjectId, `Moved "${note.title}" to Trash`);
    addToast('Moved to Trash', 'info', {
      label: 'Undo',
      onClick: () => restoreNote(note)
    });
  };

  const restoreNote = async (note) => {
    if (!user || !db) return;
    await updateDoc(pubDoc('notes', note.id), { isDeleted: false });
    await logActivity(note.subjectId, `Restored "${note.title}"`);
    addToast('Note restored', 'success');
  };

  const purgeNote = async (note) => {
    if (!user || !db || !isAdminMode) return;
    const pages = pagesByNoteId[note.id] || [];
    for (const p of pages) {
      await deleteDoc(pubDoc('notePages', p.id));
    }
    await deleteDoc(pubDoc('notes', note.id));
    await logActivity(note.subjectId, `Admin permanently deleted "${note.title}"`);
    addToast('Permanently deleted');
  };

  /* --------------------------------------------------------------------------
     FALLBACK IF FIREBASE NOT INJECTED OR .ENV MISSING
     -------------------------------------------------------------------------- */
  if (!firebaseConfig) {
    return (
      <div className={`min-h-[100dvh] flex items-center justify-center p-6 ${darkMode ? 'bg-[#070910]' : 'bg-[#F6F8FB]'}`}>
        <div className={`rounded-[22px] border shadow-sm p-6 sm:p-8 max-w-md w-full ${darkMode ? 'bg-[#101524] border-white/10 text-slate-100' : 'bg-white border-slate-200 text-slate-900'}`}>
          <AlertCircle className="w-8 h-8 text-indigo-500 mx-auto mb-3" />
          <h2 className="font-bold text-base text-center">Connect Your Firebase Project</h2>
          <p className={`text-xs mt-1.5 text-center leading-relaxed ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Add these keys to your <code className="font-mono font-semibold">.env</code> file (or Cloudflare Pages Environment Variables) to launch NoteVault:
          </p>
          <pre className={`mt-4 p-3 rounded-xl text-[11px] font-mono overflow-x-auto leading-relaxed ${darkMode ? 'bg-[#070910] text-indigo-300 border border-white/10' : 'bg-slate-50 text-slate-700 border border-slate-200'}`}>
{`VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=`}
          </pre>
        </div>
      </div>
    );
  }

  const allDeletedNotes = notes.filter((n) => n.isDeleted);
  const drawerDeletedNotes = isAdminMode
    ? allDeletedNotes
    : notes.filter((n) => n.subjectId === selSubjectId && n.isDeleted);
  const topNote = feedNotesRanked[0];
  const otherNotes = feedNotesRanked.slice(1);

  return (
    <div
      className={`min-h-[100dvh] flex flex-col transition-colors duration-200 ${
        darkMode
          ? 'text-slate-100 selection:bg-indigo-500/35 selection:text-indigo-100'
          : 'text-slate-900 selection:bg-indigo-100 selection:text-indigo-900'
      }`}
      style={{
        backgroundColor: darkMode ? '#070910' : '#F6F8FB',
        backgroundImage: darkMode
          ? 'radial-gradient(ellipse 75% 320px at 15% -60px, rgba(99, 102, 241, 0.20), transparent 70%), radial-gradient(ellipse 65% 280px at 88% -50px, rgba(56, 189, 248, 0.14), transparent 70%), radial-gradient(ellipse 60% 240px at 50% 105%, rgba(139, 92, 246, 0.10), transparent 72%)'
          : 'radial-gradient(ellipse 80% 280px at 20% -50px, rgba(99, 102, 241, 0.06), transparent 70%), radial-gradient(ellipse 65% 220px at 85% -40px, rgba(14, 165, 233, 0.05), transparent 70%)',
        fontFamily: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif"
      }}
    >
      <style>{`
        @keyframes handTap {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-4px, -6px) scale(0.92); }
        }
        .animate-hand-tap { animation: handTap 1.1s ease-in-out infinite; }
        .nv-dark-card {
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.09), 0 4px 16px rgba(0,0,0,0.38);
        }
        .nv-dark-card:hover {
          border-color: var(--dk-border-hover) !important;
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.14), 0 10px 28px -4px rgba(0,0,0,0.55), 0 0 22px -4px var(--dk-glow);
          transform: translateY(-1.5px);
        }
      `}</style>

      {/* ==================== PERSISTENT ADMIN MODE BAR ==================== */}
      {isAdminMode && (
        <div className={`${darkMode ? 'bg-[#05070D]/95 backdrop-blur-md border-b border-indigo-500/20' : 'bg-slate-900'} text-white px-3.5 py-2 sticky top-0 z-40 shadow-sm`}>
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 font-semibold shrink-0">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Admin Mode</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setShowChangePassModal(true)}
                className="px-2.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-semibold flex items-center gap-1 transition"
              >
                <KeyRound className="w-3 h-3" />
                <span className="hidden sm:inline">Change Passcode</span>
                <span className="sm:hidden">Passcode</span>
              </button>
              <button
                onClick={() => setShowActivityDrawer(true)}
                className="px-2.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-semibold flex items-center gap-1 transition"
              >
                <Trash2 className="w-3 h-3" />
                <span>Trash ({allDeletedNotes.length})</span>
              </button>
              <button
                onClick={handleExitAdmin}
                className="px-2.5 py-1.5 rounded-full bg-rose-500/25 hover:bg-rose-500/35 text-rose-200 text-[11px] font-semibold flex items-center gap-1 transition"
              >
                <LogOut className="w-3 h-3" />
                <span>Exit</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== STICKY TRANSLUCENT HEADER ==================== */}
      <header
        className={`sticky ${isAdminMode ? 'top-[40px]' : 'top-0'} z-30 backdrop-blur-xl border-b transition-colors ${
          darkMode ? 'bg-[#090C16]/80 border-white/[0.07]' : 'bg-white/80 border-slate-900/[0.06]'
        }`}
      >
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
          {step === 1 ? (
            <div className="flex items-center gap-2.5">
              <div
                className={`w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-sky-500 text-white flex items-center justify-center ${
                  darkMode ? 'shadow-[0_0_20px_rgba(99,102,241,0.4)] ring-1 ring-white/20' : 'shadow-sm'
                }`}
              >
                <BookOpen className="w-4 h-4" />
              </div>
              <span className={`font-bold text-[15px] tracking-tight ${darkMode ? 'text-slate-50' : 'text-slate-900'}`}>
                NoteVault
              </span>
            </div>
          ) : (
            <button
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border active:scale-95 text-xs font-semibold transition ${
                darkMode
                  ? 'bg-[#111625] border-white/[0.09] text-slate-200 hover:bg-[#182035] hover:border-indigo-400/40'
                  : 'bg-white border-slate-900/10 shadow-[0_1px_2px_rgba(15,23,42,0.05)] hover:bg-slate-50 text-slate-800'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          )}

          <div className="flex items-center gap-2">
            {lockedPath && step >= 5 && (
              <button
                onClick={handleSwitchClass}
                className={`px-3 py-2 rounded-full active:scale-95 text-xs font-semibold transition flex items-center gap-1.5 ${
                  darkMode
                    ? 'bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/25 text-indigo-300'
                    : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700'
                }`}
              >
                <Unlock className="w-3.5 h-3.5" />
                <span>Switch Class</span>
              </button>
            )}

            {step >= 6 && (
              <button
                onClick={() => setShowActivityDrawer(true)}
                className={`p-2.5 rounded-full border active:scale-95 transition relative ${
                  darkMode
                    ? 'bg-[#111625] border-white/[0.09] text-slate-300 hover:text-white hover:border-white/20'
                    : 'bg-white border-slate-900/10 text-slate-600 hover:text-slate-900'
                }`}
                title="Recent Changes & Trash"
              >
                <History className="w-4 h-4" />
                {notes.some((n) => n.subjectId === selSubjectId && n.isDeleted) && (
                  <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-2 right-2" />
                )}
              </button>
            )}

            {/* Light / Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className={`p-2.5 rounded-full border active:scale-95 transition ${
                darkMode
                  ? 'bg-[#111625] border-indigo-400/30 text-indigo-300 hover:bg-[#192033] hover:border-indigo-300/50 shadow-[0_0_14px_rgba(129,140,248,0.18)]'
                  : 'bg-white border-amber-200/80 text-amber-500 hover:text-amber-600 hover:bg-amber-50/60 shadow-[0_1px_2px_rgba(15,23,42,0.04)]'
              }`}
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {darkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            {/* STRICTLY PAGE 1 ONLY: Admin Setup / Login */}
            {step === 1 && !isAdminMode && (
              <button
                onClick={() => setShowAdminAuth(true)}
                className={`px-3.5 py-2 rounded-full active:scale-95 text-xs font-semibold transition flex items-center gap-1.5 ${
                  darkMode
                    ? 'bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-400 hover:to-violet-400 text-white shadow-[0_0_18px_rgba(99,102,241,0.35)]'
                    : 'bg-slate-900 hover:bg-indigo-600 text-white shadow-sm'
                }`}
              >
                <Settings className="w-3.5 h-3.5" />
                <span>{!adminConfig.passcodeHash ? 'Admin Setup' : 'Admin'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Clickable Breadcrumbs on Pages 2-8 */}
        {step > 1 && (
          <div className={`max-w-4xl mx-auto px-4 pb-2.5 flex items-center gap-1 overflow-x-auto text-[11px] font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            {breadcrumbs.map((b, idx) => (
              <React.Fragment key={b.target}>
                {idx > 0 && <ChevronRight className={`w-3 h-3 shrink-0 ${darkMode ? 'text-slate-600' : 'text-slate-300'}`} />}
                <button
                  onClick={() => setStep(b.target)}
                  className={`shrink-0 max-w-[125px] truncate transition ${
                    idx === breadcrumbs.length - 1
                      ? darkMode
                        ? 'text-indigo-400 font-bold'
                        : 'text-indigo-700 font-bold'
                      : darkMode
                      ? 'hover:text-slate-200'
                      : 'hover:text-slate-900'
                  }`}
                >
                  {b.label}
                </button>
              </React.Fragment>
            ))}
          </div>
        )}
      </header>

      {/* ==================== MAIN CONTENT ==================== */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-5 pb-16">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`h-[108px] rounded-[22px] border animate-pulse ${
                  darkMode ? 'bg-[#141B2A] border-white/[0.06]' : 'bg-white/70 border-slate-200/60'
                }`}
              />
            ))}
          </div>
        ) : (
          <>
            {/* ==================== PAGE 1: COLLEGES (ULTRA-CLEAN) ==================== */}
            {step === 1 && (
              <div className="space-y-4">
                <h1 className={`text-xl sm:text-2xl font-extrabold tracking-tight ${darkMode ? 'text-slate-50' : 'text-slate-900'}`}>
                  Select your college
                </h1>

                <div className="relative">
                  <Search className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${darkMode ? 'text-slate-400' : 'text-slate-400'}`} />
                  <input
                    type="text"
                    value={collegeSearch}
                    onChange={(e) => setCollegeSearch(e.target.value)}
                    placeholder="Search college or city..."
                    className={`w-full pl-10 pr-4 py-3 rounded-2xl border text-sm focus:outline-none transition ${
                      darkMode
                        ? 'bg-[#101524]/90 border-white/[0.09] text-slate-100 placeholder:text-slate-500 focus:border-indigo-400/60 focus:ring-4 focus:ring-indigo-500/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]'
                        : 'bg-white border-slate-900/[0.08] shadow-[0_2px_10px_rgba(15,23,42,0.03)] placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10'
                    }`}
                  />
                </div>

                {isAdminMode && (
                  <InlineQuickAddBar
                    darkMode={darkMode}
                    placeholder="College name"
                    secondaryPlaceholder="City (e.g., Madurai)"
                    onAdd={(name, city) => instantAdd('colleges', { name, city: city || '' }, colleges, 'name')}
                  />
                )}

                {filteredColleges.length === 0 ? (
                  <EmptyCard darkMode={darkMode} title={collegeSearch ? 'No matching colleges' : 'No colleges added yet'} />
                ) : (
                  <SortableBentoGrid
                    items={filteredColleges}
                    isAdminMode={isAdminMode}
                    darkMode={darkMode}
                    gridClass="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
                    onCommitOrder={(reordered) => handleDragReorder('colleges', reordered)}
                    renderItem={(col, idx, dragProps) => (
                      <BentoCard
                        key={col.id}
                        title={col.name}
                        city={col.city}
                        theme={collegeThemes[idx] || BENTO_PALETTE[0]}
                        darkMode={darkMode}
                        icon={<GraduationCap className="w-4 h-4" />}
                        isAdminMode={isAdminMode}
                        dragProps={dragProps}
                        supportsSecondaryEdit
                        secondaryPlaceholder="City (e.g., Madurai)"
                        secondaryInitial={col.city || ''}
                        onRename={(newName, newCity) =>
                          handleInlineRename('colleges', col.id, { name: newName, city: newCity ?? col.city ?? '' })
                        }
                        onDelete={() => handleInlineDelete('colleges', col.id)}
                        onClick={() => {
                          setSelCollegeId(col.id);
                          setStep(2);
                        }}
                      />
                    )}
                  />
                )}
              </div>
            )}

            {/* ==================== PAGE 2: YEARS ==================== */}
            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <h1 className={`text-lg sm:text-xl font-extrabold tracking-tight ${darkMode ? 'text-slate-50' : 'text-slate-900'}`}>
                    Select your year
                  </h1>
                  <p className={`text-xs mt-0.5 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{currentCollege?.name}</p>
                </div>

                {isAdminMode && (
                  <InlineQuickAddBar
                    darkMode={darkMode}
                    placeholder="Add year (e.g., 1st Year)"
                    suggestions={SUGGESTIONS.year}
                    existingNames={rawYears.map((y) => y.name)}
                    bulkLabel="Add All 4 Years"
                    onBulkAdd={async (missing) => {
                      for (const name of missing) await instantAdd('years', { name, collegeId: selCollegeId }, rawYears, 'name');
                      addToast(`Added ${missing.length} years`, 'success');
                    }}
                    onAdd={(name) => instantAdd('years', { name, collegeId: selCollegeId }, rawYears, 'name')}
                  />
                )}

                {rawYears.length > 6 && (
                  <InnerFilterBar darkMode={darkMode} value={innerSearch} onChange={setInnerSearch} placeholder="Filter years..." />
                )}

                {visibleYears.length === 0 ? (
                  <EmptyCard darkMode={darkMode} title="No years added yet" />
                ) : (
                  <SortableBentoGrid
                    items={visibleYears}
                    isAdminMode={isAdminMode}
                    darkMode={darkMode}
                    gridClass="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
                    onCommitOrder={(reordered) => handleDragReorder('years', reordered)}
                    renderItem={(yr, idx, dragProps) => {
                      const cCount = courses.filter((c) => c.yearId === yr.id).length;
                      return (
                        <BentoCard
                          key={yr.id}
                          title={yr.name}
                          meta={`${cCount} ${cCount === 1 ? 'Course' : 'Courses'}`}
                          theme={yearThemes[idx] || BENTO_PALETTE[0]}
                          darkMode={darkMode}
                          icon={<Calendar className="w-4 h-4" />}
                          isAdminMode={isAdminMode}
                          dragProps={dragProps}
                          onRename={(newName) => handleInlineRename('years', yr.id, { name: newName })}
                          onDelete={() => handleInlineDelete('years', yr.id)}
                          onClick={() => {
                            setSelYearId(yr.id);
                            setStep(3);
                          }}
                        />
                      );
                    }}
                  />
                )}
              </div>
            )}

            {/* ==================== PAGE 3: COURSES ==================== */}
            {step === 3 && (
              <div className="space-y-4">
                <div>
                  <h1 className={`text-lg sm:text-xl font-extrabold tracking-tight ${darkMode ? 'text-slate-50' : 'text-slate-900'}`}>
                    Select your course
                  </h1>
                  <p className={`text-xs mt-0.5 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    {currentCollege?.name} · {currentYear?.name}
                  </p>
                </div>

                {isAdminMode && (
                  <InlineQuickAddBar
                    darkMode={darkMode}
                    placeholder="Add course (e.g., B.E / B.Tech)"
                    suggestions={SUGGESTIONS.course}
                    existingNames={rawCourses.map((c) => c.name)}
                    onAdd={(name) => instantAdd('courses', { name, yearId: selYearId }, rawCourses, 'name')}
                  />
                )}

                {rawCourses.length > 6 && (
                  <InnerFilterBar darkMode={darkMode} value={innerSearch} onChange={setInnerSearch} placeholder="Filter courses..." />
                )}

                {visibleCourses.length === 0 ? (
                  <EmptyCard darkMode={darkMode} title="No courses added yet" />
                ) : (
                  <SortableBentoGrid
                    items={visibleCourses}
                    isAdminMode={isAdminMode}
                    darkMode={darkMode}
                    gridClass="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
                    onCommitOrder={(reordered) => handleDragReorder('courses', reordered)}
                    renderItem={(crs, idx, dragProps) => {
                      const dCount = departments.filter((d) => d.courseId === crs.id).length;
                      return (
                        <BentoCard
                          key={crs.id}
                          title={crs.name}
                          meta={`${dCount} ${dCount === 1 ? 'Dept' : 'Depts'}`}
                          theme={courseThemes[idx] || BENTO_PALETTE[0]}
                          darkMode={darkMode}
                          icon={<BookOpen className="w-4 h-4" />}
                          isAdminMode={isAdminMode}
                          dragProps={dragProps}
                          onRename={(newName) => handleInlineRename('courses', crs.id, { name: newName })}
                          onDelete={() => handleInlineDelete('courses', crs.id)}
                          onClick={() => {
                            setSelCourseId(crs.id);
                            setStep(4);
                          }}
                        />
                      );
                    }}
                  />
                )}
              </div>
            )}

            {/* ==================== PAGE 4: DEPARTMENTS ==================== */}
            {step === 4 && (
              <div className="space-y-4">
                <div>
                  <h1 className={`text-lg sm:text-xl font-extrabold tracking-tight ${darkMode ? 'text-slate-50' : 'text-slate-900'}`}>
                    Select department
                  </h1>
                  <p className={`text-xs mt-0.5 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    {currentYear?.name} · {currentCourse?.name}
                  </p>
                </div>

                {isAdminMode && (
                  <InlineQuickAddBar
                    darkMode={darkMode}
                    placeholder="Add department (e.g., CSE)"
                    suggestions={SUGGESTIONS.department}
                    existingNames={rawDepts.map((d) => d.name)}
                    onAdd={(name) => instantAdd('departments', { name, courseId: selCourseId }, rawDepts, 'name')}
                  />
                )}

                {rawDepts.length > 6 && (
                  <InnerFilterBar darkMode={darkMode} value={innerSearch} onChange={setInnerSearch} placeholder="Filter departments..." />
                )}

                {visibleDepts.length === 0 ? (
                  <EmptyCard darkMode={darkMode} title="No departments added yet" />
                ) : (
                  <SortableBentoGrid
                    items={visibleDepts}
                    isAdminMode={isAdminMode}
                    darkMode={darkMode}
                    gridClass="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
                    onCommitOrder={(reordered) => handleDragReorder('departments', reordered)}
                    renderItem={(dep, idx, dragProps) => {
                      const sCount = subjects.filter((s) => s.deptId === dep.id).length;
                      return (
                        <BentoCard
                          key={dep.id}
                          title={dep.name}
                          meta={`${sCount} ${sCount === 1 ? 'Subject' : 'Subjects'}`}
                          theme={deptThemes[idx] || BENTO_PALETTE[0]}
                          darkMode={darkMode}
                          icon={<Building2 className="w-4 h-4" />}
                          isAdminMode={isAdminMode}
                          dragProps={dragProps}
                          onRename={(newName) => handleInlineRename('departments', dep.id, { name: newName })}
                          onDelete={() => handleInlineDelete('departments', dep.id)}
                          onClick={() => {
                            setSelDeptId(dep.id);
                            setStep(5);
                          }}
                        />
                      );
                    }}
                  />
                )}
              </div>
            )}

            {/* ==================== PAGE 5: SUBJECTS + GAME-STYLE LOCK POINTER ==================== */}
            {step === 5 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h1 className={`text-lg sm:text-xl font-extrabold tracking-tight truncate ${darkMode ? 'text-slate-50' : 'text-slate-900'}`}>
                      Subjects
                    </h1>
                    <p className={`text-xs truncate ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{currentDept?.name}</p>
                  </div>

                  {/* Share + Sleek Lock Class Pill + First-Visit Pointing Hand Callout */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => shareCurrentLink(`${currentDept?.name || 'Class'} Subjects`)}
                      className={`p-2.5 rounded-full border active:scale-95 transition ${
                        darkMode
                          ? 'bg-[#161E30] border-white/10 text-slate-300 hover:text-white'
                          : 'bg-white border-slate-900/10 text-slate-600 hover:text-slate-900'
                      }`}
                      title="Share class link"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>

                    <div className="relative">
                    {showLockHint && !isCurrentClassLocked && (
                      <span className="absolute -inset-1.5 rounded-full bg-indigo-500/25 animate-ping pointer-events-none" />
                    )}
                    <button
                      onClick={isCurrentClassLocked ? handleSwitchClass : handleLockClass}
                      className={`relative z-10 px-3.5 py-2.5 rounded-full text-xs font-bold border active:scale-95 transition flex items-center gap-1.5 ${
                        isCurrentClassLocked
                          ? darkMode
                            ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                            : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : showLockHint
                          ? 'bg-indigo-600 border-indigo-600 text-white shadow-md'
                          : darkMode
                          ? 'bg-[#161E30] border-white/10 text-slate-200 hover:border-indigo-400'
                          : 'bg-white border-slate-900/10 text-slate-700 hover:border-indigo-300'
                      }`}
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>{isCurrentClassLocked ? 'Locked' : 'Lock Class'}</span>
                    </button>

                    {showLockHint && !isCurrentClassLocked && (
                      <div
                        className={`absolute right-0 top-12 z-30 w-64 text-white rounded-2xl p-3.5 shadow-2xl border ${
                          darkMode
                            ? 'bg-[#141B30] border-indigo-400/35 shadow-[0_14px_38px_rgba(0,0,0,0.75)]'
                            : 'bg-slate-900 border-white/15'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="text-xl leading-none animate-hand-tap shrink-0 select-none" aria-hidden="true">
                            👆
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold leading-snug">
                              Tap to save your class &amp; skip 4 steps next time!
                            </p>
                            <button
                              onClick={handleDismissLockHint}
                              className="mt-1.5 text-[11px] text-slate-400 hover:text-white font-semibold"
                            >
                              Got it
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                    </div>
                  </div>
                </div>

                {isAdminMode && (
                  <InlineQuickAddBar
                    darkMode={darkMode}
                    placeholder="Subject name (e.g., Operating Systems)"
                    secondaryPlaceholder="Code (optional)"
                    onAdd={(name, code) =>
                      instantAdd('subjects', { name, code: code || '', deptId: selDeptId }, rawSubjects, 'name')
                    }
                  />
                )}

                {/* Collapsible Pinned Exam Notice Board */}
                {(currentDept?.notice || isAdminMode) && (
                  <div
                    className={`p-3.5 rounded-2xl border ${
                      darkMode
                        ? 'bg-gradient-to-br from-amber-950/45 to-[#161826] border-amber-400/25 shadow-[inset_0_1px_0_rgba(251,191,36,0.08)]'
                        : 'bg-amber-50/95 border-amber-200/80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className={`flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${darkMode ? 'text-amber-300' : 'text-amber-800'}`}>
                        <Pin className="w-3.5 h-3.5" />
                        <span>Exam Notice Board</span>
                      </div>
                      {isAdminMode && !editingNotice && (
                        <button
                          onClick={() => {
                            setNoticeDraft(currentDept?.notice || '');
                            setEditingNotice(true);
                          }}
                          className={`text-[11px] font-bold hover:underline flex items-center gap-1 ${darkMode ? 'text-amber-300' : 'text-amber-800'}`}
                        >
                          <Edit3 className="w-3 h-3" /> Edit
                        </button>
                      )}
                    </div>
                    {editingNotice ? (
                      <div className="space-y-2 mt-2">
                        <textarea
                          rows={2}
                          value={noticeDraft}
                          onChange={(e) => setNoticeDraft(e.target.value)}
                          placeholder="e.g., Internal Exam 2 starts Monday — Units 3 & 4."
                          className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none ${
                            darkMode
                              ? 'border-amber-500/40 bg-[#0E1422] text-slate-100 placeholder:text-slate-500'
                              : 'border-amber-300 bg-white text-slate-800'
                          }`}
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={async () => {
                              await updateDoc(pubDoc('departments', selDeptId), { notice: noticeDraft.trim() });
                              setEditingNotice(false);
                              addToast('Notice updated', 'success');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-bold"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingNotice(false)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                              darkMode ? 'bg-white/10 text-slate-300' : 'bg-white text-slate-600'
                            }`}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className={`text-xs leading-relaxed ${darkMode ? 'text-amber-100/90' : 'text-amber-950'}`}>
                        {currentDept?.notice || 'No exam notice pinned yet. Tap Edit to post one.'}
                      </p>
                    )}
                  </div>
                )}

                {rawSubjects.length > 6 && (
                  <InnerFilterBar darkMode={darkMode} value={innerSearch} onChange={setInnerSearch} placeholder="Filter subjects..." />
                )}

                {visibleSubjects.length === 0 ? (
                  <EmptyCard darkMode={darkMode} title="No subjects added yet" />
                ) : (
                  <SortableBentoGrid
                    items={visibleSubjects}
                    isAdminMode={isAdminMode}
                    darkMode={darkMode}
                    gridClass="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
                    onCommitOrder={(reordered) => handleDragReorder('subjects', reordered)}
                    renderItem={(sub, idx, dragProps) => {
                      const uCount = units.filter((u) => u.subjectId === sub.id).length;
                      const nCount = notes.filter((n) => n.subjectId === sub.id && !n.isDeleted).length;
                      return (
                        <BentoCard
                          key={sub.id}
                          badge={sub.code}
                          title={sub.name}
                          meta={`${uCount} Units · ${nCount} Notes`}
                          theme={subjectThemes[idx] || BENTO_PALETTE[0]}
                          darkMode={darkMode}
                          icon={<BookMarked className="w-4 h-4" />}
                          isAdminMode={isAdminMode}
                          dragProps={dragProps}
                          onRename={(newName) => handleInlineRename('subjects', sub.id, { name: newName })}
                          onDelete={() => handleInlineDelete('subjects', sub.id)}
                          onClick={() => {
                            setSelSubjectId(sub.id);
                            setStep(6);
                          }}
                        />
                      );
                    }}
                  />
                )}
              </div>
            )}

            {/* ==================== PAGE 6: UNITS ==================== */}
            {step === 6 && currentSubject && (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    {currentSubject.code && (
                      <span className={`text-[11px] font-bold ${darkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>
                        {currentSubject.code}
                      </span>
                    )}
                    <h1 className={`text-lg sm:text-xl font-extrabold tracking-tight truncate ${darkMode ? 'text-slate-50' : 'text-slate-900'}`}>
                      {currentSubject.name}
                    </h1>
                    <p className={`text-xs mt-0.5 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Choose a unit</p>
                  </div>
                  <button
                    onClick={() => shareCurrentLink(currentSubject.name)}
                    className={`p-2.5 rounded-full border active:scale-95 transition shrink-0 ${
                      darkMode
                        ? 'bg-[#161E30] border-white/10 text-slate-300 hover:text-white'
                        : 'bg-white border-slate-900/10 text-slate-600 hover:text-slate-900'
                    }`}
                    title="Share subject link"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {isAdminMode && (
                  <InlineQuickAddBar
                    darkMode={darkMode}
                    placeholder="Add unit (e.g., Unit 1)"
                    secondaryPlaceholder="Syllabus topics (optional)"
                    suggestions={SUGGESTIONS.unit}
                    existingNames={rawUnits.map((u) => u.title)}
                    bulkLabel="Add Units 1–5"
                    onBulkAdd={async (missing) => {
                      for (const title of missing) {
                        await instantAdd('units', { title, topics: '', subjectId: selSubjectId }, rawUnits, 'title');
                      }
                      addToast(`Added ${missing.length} units`, 'success');
                    }}
                    onAdd={(title, topics) =>
                      instantAdd('units', { title, topics: topics || '', subjectId: selSubjectId }, rawUnits, 'title')
                    }
                  />
                )}

                {rawUnits.length > 6 && (
                  <InnerFilterBar darkMode={darkMode} value={innerSearch} onChange={setInnerSearch} placeholder="Filter units..." />
                )}

                {visibleUnits.length === 0 ? (
                  <EmptyCard darkMode={darkMode} title="No units added yet" />
                ) : (
                  <SortableBentoGrid
                    items={visibleUnits}
                    isAdminMode={isAdminMode}
                    darkMode={darkMode}
                    gridClass="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
                    onCommitOrder={(reordered) => handleDragReorder('units', reordered)}
                    renderItem={(u, idx, dragProps) => {
                      const catCount = categories.filter((c) => c.unitId === u.id).length;
                      const nCount = notes.filter((n) => n.unitId === u.id && !n.isDeleted).length;
                      return (
                        <BentoCard
                          key={u.id}
                          title={u.title}
                          subtitle={u.topics}
                          meta={`${catCount} Boxes · ${nCount} Notes`}
                          theme={unitThemes[idx] || BENTO_PALETTE[0]}
                          darkMode={darkMode}
                          icon={<Layers className="w-4 h-4" />}
                          isAdminMode={isAdminMode}
                          dragProps={dragProps}
                          supportsSecondaryEdit
                          secondaryPlaceholder="Syllabus topics (optional)"
                          secondaryInitial={u.topics || ''}
                          onRename={(newTitle, newTopics) =>
                            handleInlineRename('units', u.id, { title: newTitle, topics: newTopics ?? u.topics ?? '' })
                          }
                          onDelete={() => handleInlineDelete('units', u.id)}
                          onClick={() => {
                            setSelUnitId(u.id);
                            setStep(7);
                          }}
                        />
                      );
                    }}
                  />
                )}
              </div>
            )}

            {/* ==================== PAGE 7: CATEGORY BOXES INSIDE UNIT ==================== */}
            {step === 7 && currentUnit && (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h1 className={`text-lg sm:text-xl font-extrabold tracking-tight truncate ${darkMode ? 'text-slate-50' : 'text-slate-900'}`}>
                      {currentUnit.title}
                    </h1>
                    <p className={`text-xs mt-0.5 line-clamp-2 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                      {currentUnit.topics || currentSubject?.name}
                    </p>
                  </div>
                  <button
                    onClick={() => shareCurrentLink(`${currentSubject?.name || ''} - ${currentUnit.title}`)}
                    className={`p-2.5 rounded-full border active:scale-95 transition shrink-0 ${
                      darkMode
                        ? 'bg-[#161E30] border-white/10 text-slate-300 hover:text-white'
                        : 'bg-white border-slate-900/10 text-slate-600 hover:text-slate-900'
                    }`}
                    title="Share unit link"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {isAdminMode && (
                  <InlineQuickAddBar
                    darkMode={darkMode}
                    placeholder="Add box (e.g., Handwritten Notes)"
                    suggestions={SUGGESTIONS.category}
                    existingNames={rawCategories.map((c) => c.name)}
                    bulkLabel="Add Standard Pack"
                    onBulkAdd={async (missing) => {
                      for (const name of missing) {
                        await instantAdd('categories', { name, unitId: selUnitId }, rawCategories, 'name');
                      }
                      addToast(`Added ${missing.length} boxes`, 'success');
                    }}
                    onAdd={(name) => instantAdd('categories', { name, unitId: selUnitId }, rawCategories, 'name')}
                  />
                )}

                {rawCategories.length > 6 && (
                  <InnerFilterBar darkMode={darkMode} value={innerSearch} onChange={setInnerSearch} placeholder="Filter boxes..." />
                )}

                {visibleCategories.length === 0 ? (
                  <EmptyCard darkMode={darkMode} title="No note boxes added yet" />
                ) : (
                  <SortableBentoGrid
                    items={visibleCategories}
                    isAdminMode={isAdminMode}
                    darkMode={darkMode}
                    gridClass="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
                    onCommitOrder={(reordered) => handleDragReorder('categories', reordered)}
                    renderItem={(cat, idx, dragProps) => {
                      const nCount = notes.filter((n) => n.categoryId === cat.id && !n.isDeleted).length;
                      const IconComp = getCategoryIcon(cat.name);
                      return (
                        <BentoCard
                          key={cat.id}
                          title={cat.name}
                          meta={`${nCount} ${nCount === 1 ? 'Note' : 'Notes'}`}
                          theme={categoryThemes[idx] || BENTO_PALETTE[0]}
                          darkMode={darkMode}
                          icon={<IconComp className="w-4 h-4" />}
                          isAdminMode={isAdminMode}
                          dragProps={dragProps}
                          onRename={(newName) => handleInlineRename('categories', cat.id, { name: newName })}
                          onDelete={() => handleInlineDelete('categories', cat.id)}
                          onClick={() => {
                            setSelCategoryId(cat.id);
                            setShowOtherVersions(false);
                            setStep(8);
                          }}
                        />
                      );
                    }}
                  />
                )}
              </div>
            )}

            {/* ==================== PAGE 8: NOTES FEED ==================== */}
            {step === 8 && currentCategory && (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h1 className={`text-lg sm:text-xl font-extrabold tracking-tight truncate ${darkMode ? 'text-slate-50' : 'text-slate-900'}`}>
                      {currentCategory.name}
                    </h1>
                    <p className={`text-xs mt-0.5 truncate ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                      {currentSubject?.name} · {currentUnit?.title}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => shareCurrentLink(`${currentUnit?.title || ''} - ${currentCategory.name}`)}
                      className={`p-2.5 rounded-full border active:scale-95 transition ${
                        darkMode
                          ? 'bg-[#161E30] border-white/10 text-slate-300 hover:text-white'
                          : 'bg-white border-slate-900/10 text-slate-600 hover:text-slate-900'
                      }`}
                      title="Share link"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setShowUploadModal(true)}
                      className="px-3.5 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-xs font-bold shadow-sm transition flex items-center gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload</span>
                    </button>
                  </div>
                </div>

                {myPrivateImpact > 0 && (
                  <div
                    className={`px-3.5 py-2 rounded-xl border text-xs font-medium flex items-center gap-2 ${
                      darkMode
                        ? 'bg-emerald-950/35 border-emerald-500/25 text-emerald-300'
                        : 'bg-emerald-50 border-emerald-200/80 text-emerald-800'
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Your uploads here helped <strong>{myPrivateImpact}</strong> {myPrivateImpact === 1 ? 'classmate' : 'classmates'}.
                    </span>
                  </div>
                )}

                {!topNote ? (
                  <div
                    className={`rounded-[22px] border p-10 text-center ${
                      darkMode
                        ? 'bg-[#101524] border-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]'
                        : 'bg-white border-slate-900/[0.07]'
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3 ${
                        darkMode ? 'bg-indigo-500/15 text-indigo-400' : 'bg-indigo-50 text-indigo-600'
                      }`}
                    >
                      <Upload className="w-5 h-5" />
                    </div>
                    <h3 className={`font-bold text-sm ${darkMode ? 'text-slate-100' : 'text-slate-900'}`}>
                      No uploads in {currentCategory.name} yet
                    </h3>
                    <p className={`text-xs mt-1 max-w-xs mx-auto ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                      Upload shuffled photos anonymously. AI will sort pages and generate likely exam questions.
                    </p>
                    <button
                      onClick={() => setShowUploadModal(true)}
                      className="mt-4 px-5 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-xs font-bold shadow-sm transition"
                    >
                      + Upload Notes
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <NoteCard
                      note={topNote}
                      pages={pagesByNoteId[topNote.id] || []}
                      isRecommended
                      darkMode={darkMode}
                      userId={user?.uid}
                      onOpen={() => setViewerNoteId(topNote.id)}
                      onHelped={() => toggleHelped(topNote)}
                      onDelete={() => softDeleteNote(topNote)}
                    />

                    {otherNotes.length > 0 && (
                      <div className="space-y-3">
                        <button
                          onClick={() => setShowOtherVersions((v) => !v)}
                          className={`w-full py-3 px-4 rounded-2xl border text-xs font-bold flex items-center justify-between transition ${
                            darkMode
                              ? 'bg-[#141B2A] border-white/[0.08] text-slate-200 hover:bg-[#1B2437]'
                              : 'bg-white border-slate-900/[0.07] text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <span>Other Versions ({otherNotes.length})</span>
                          {showOtherVersions ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                        {showOtherVersions && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {otherNotes.map((note) => (
                              <NoteCard
                                key={note.id}
                                note={note}
                                pages={pagesByNoteId[note.id] || []}
                                isRecommended={false}
                                darkMode={darkMode}
                                userId={user?.uid}
                                onOpen={() => setViewerNoteId(note.id)}
                                onHelped={() => toggleHelped(note)}
                                onDelete={() => softDeleteNote(note)}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>

      {/* ==================== MODALS & DRAWERS ==================== */}
      {showAdminAuth && (
        <AdminAuthModal
          darkMode={darkMode}
          userId={user?.uid}
          adminConfig={adminConfig}
          onClose={() => setShowAdminAuth(false)}
          onSuccess={() => {
            setIsAdminMode(true);
            setShowAdminAuth(false);
          }}
          addToast={addToast}
        />
      )}

      {showChangePassModal && (
        <ChangePasscodeModal
          darkMode={darkMode}
          currentHint={adminConfig.recoveryHint}
          onClose={() => setShowChangePassModal(false)}
          addToast={addToast}
        />
      )}

      {showUploadModal && currentSubject && currentUnit && currentCategory && (
        <UploadNoteModal
          darkMode={darkMode}
          userId={user?.uid}
          uploadedNoteIds={uploadedNoteIds}
          subject={currentSubject}
          unit={currentUnit}
          category={currentCategory}
          onClose={() => setShowUploadModal(false)}
          onLogActivity={logActivity}
          addToast={addToast}
        />
      )}

      {viewerNoteId && (
        <FullScreenViewer
          note={notes.find((n) => n.id === viewerNoteId)}
          pages={pagesByNoteId[viewerNoteId] || []}
          userId={user?.uid}
          onClose={(elapsedSec) => {
            const n = notes.find((x) => x.id === viewerNoteId);
            if (n && elapsedSec) recordReadSeconds(n, elapsedSec);
            setViewerNoteId(null);
          }}
          onHelped={toggleHelped}
          onDelete={softDeleteNote}
          addToast={addToast}
        />
      )}

      {showActivityDrawer && (
        <ActivityDrawer
          darkMode={darkMode}
          deletedNotes={drawerDeletedNotes}
          logs={activityLogs
            .filter((a) => isAdminMode || a.scopeId === selSubjectId)
            .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
            .slice(0, 25)}
          isAdminMode={isAdminMode}
          onClose={() => setShowActivityDrawer(false)}
          onRestore={restoreNote}
          onPurge={purgeNote}
        />
      )}

      {/* Toasts with Optional Undo Action */}
      <div className="fixed bottom-5 right-4 left-4 sm:left-auto z-50 flex flex-col items-end gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto px-4 py-2.5 rounded-full text-xs font-semibold text-white shadow-lg flex items-center gap-3 ${
              t.type === 'error'
                ? 'bg-rose-600'
                : darkMode
                ? 'bg-slate-800 border border-white/15'
                : 'bg-slate-900'
            }`}
          >
            <span>{t.msg}</span>
            {t.action && (
              <button
                onClick={() => {
                  t.action.onClick();
                  setToasts((prev) => prev.filter((x) => x.id !== t.id));
                }}
                className="px-2.5 py-0.5 rounded-full bg-white/20 hover:bg-white/30 text-white font-bold text-[11px] transition"
              >
                {t.action.label}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
   SUB-COMPONENT: HOLD-AND-DRAG SORTABLE BENTO GRID (TOUCH + MOUSE)
   ============================================================================ */
function SortableBentoGrid({ items, isAdminMode, darkMode, gridClass, onCommitOrder, renderItem }) {
  const [liveItems, setLiveItems] = useState(items);
  const [draggingId, setDraggingId] = useState(null);

  const liveItemsRef = useRef(items);
  const draggingIdRef = useRef(null);
  const holdTimerRef = useRef(null);
  const startPosRef = useRef({ x: 0, y: 0 });
  const suppressClickUntilRef = useRef(0);
  const changedRef = useRef(false);
  const onCommitOrderRef = useRef(onCommitOrder);

  useEffect(() => {
    onCommitOrderRef.current = onCommitOrder;
  }, [onCommitOrder]);

  useEffect(() => {
    if (!draggingIdRef.current) {
      setLiveItems(items);
      liveItemsRef.current = items;
    }
  }, [items]);

  useEffect(() => {
    const handlePointerMove = (e) => {
      if (!draggingIdRef.current) {
        // Cancel pending touch hold if user scrolls
        if (holdTimerRef.current) {
          const dx = Math.abs(e.clientX - startPosRef.current.x);
          const dy = Math.abs(e.clientY - startPosRef.current.y);
          if (dx > 8 || dy > 8) {
            clearTimeout(holdTimerRef.current);
            holdTimerRef.current = null;
          }
        }
        return;
      }

      if (e.cancelable) e.preventDefault();
      const target = document.elementFromPoint(e.clientX, e.clientY);
      const cardEl = target?.closest?.('[data-drag-id]');
      const overId = cardEl?.getAttribute('data-drag-id');
      if (!overId || overId === draggingIdRef.current) return;

      const cur = liveItemsRef.current;
      const fromIdx = cur.findIndex((i) => i.id === draggingIdRef.current);
      const toIdx = cur.findIndex((i) => i.id === overId);
      if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return;

      const next = [...cur];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      liveItemsRef.current = next;
      changedRef.current = true;
      setLiveItems(next);
    };

    const finishDrag = () => {
      if (holdTimerRef.current) {
        clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
      }
      if (draggingIdRef.current) {
        const finalOrder = liveItemsRef.current;
        const didChange = changedRef.current;
        draggingIdRef.current = null;
        changedRef.current = false;
        setDraggingId(null);
        suppressClickUntilRef.current = Date.now() + 260;
        if (didChange) onCommitOrderRef.current(finalOrder);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: false });
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
    };
  }, []);

  const startHoldFor = (id, e) => {
    if (!isAdminMode || liveItems.length < 2) return;
    if (e.target.closest('[data-no-drag="true"]') || e.target.closest('input') || e.target.closest('form')) return;
    startPosRef.current = { x: e.clientX, y: e.clientY };

    const delay = e.pointerType === 'touch' ? 200 : 120;
    holdTimerRef.current = setTimeout(() => {
      draggingIdRef.current = id;
      changedRef.current = false;
      setDraggingId(id);
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(15);
      }
    }, delay);
  };

  return (
    <div className="space-y-2">
      {isAdminMode && liveItems.length > 1 && (
        <div className={`flex items-center gap-1.5 text-[11px] font-medium px-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
          <GripVertical className="w-3.5 h-3.5 text-slate-400" />
          <span>Hold &amp; drag any card to reorder</span>
        </div>
      )}
      <div className={gridClass} style={draggingId ? { touchAction: 'none' } : undefined}>
        {liveItems.map((item, idx) =>
          renderItem(item, idx, {
            id: item.id,
            isDragging: draggingId === item.id,
            isAnyDragging: Boolean(draggingId),
            onPointerDown: (e) => startHoldFor(item.id, e),
            shouldSuppressClick: () => Date.now() < suppressClickUntilRef.current
          })
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   SUB-COMPONENT: BENTO CARD WITH SOFT GRADIENT & INLINE ADMIN CONTROLS
   ============================================================================ */
function BentoCard({
  badge,
  title,
  subtitle,
  city,
  meta,
  theme,
  darkMode,
  icon,
  isAdminMode,
  dragProps,
  onRename,
  supportsSecondaryEdit = false,
  secondaryPlaceholder = 'Details...',
  secondaryInitial = '',
  onDelete,
  onClick
}) {
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(title);
  const [draftSecondary, setDraftSecondary] = useState(secondaryInitial);
  const [confirmDel, setConfirmDel] = useState(false);

  if (editing) {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (draftName.trim()) {
            onRename(draftName.trim(), draftSecondary.trim());
            setEditing(false);
          }
        }}
        className={`rounded-[20px] border-2 border-indigo-400 p-3 flex flex-col justify-between gap-2 min-h-[110px] shadow-sm ${
          darkMode ? 'bg-[#141B2A]' : 'bg-white'
        }`}
      >
        <input
          autoFocus
          value={draftName}
          onChange={(e) => setDraftName(e.target.value)}
          className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-bold focus:outline-none focus:border-indigo-500 ${
            darkMode ? 'bg-[#0E1422] border-white/15 text-slate-100' : 'border-slate-200 text-slate-900'
          }`}
        />
        {supportsSecondaryEdit && (
          <input
            value={draftSecondary}
            onChange={(e) => setDraftSecondary(e.target.value)}
            placeholder={secondaryPlaceholder}
            className={`w-full px-2.5 py-1.5 rounded-lg border text-[11px] focus:outline-none focus:border-indigo-500 ${
              darkMode ? 'bg-[#0E1422] border-white/15 text-slate-200 placeholder:text-slate-500' : 'border-slate-200 text-slate-800'
            }`}
          />
        )}
        <div className="flex justify-end gap-1.5">
          <button
            type="button"
            onClick={() => setEditing(false)}
            className={`px-2 py-1 rounded-lg text-[11px] font-semibold ${
              darkMode ? 'bg-white/10 text-slate-300' : 'bg-slate-100 text-slate-600'
            }`}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-bold flex items-center gap-1"
          >
            <Check className="w-3 h-3" /> Save
          </button>
        </div>
      </form>
    );
  }

  const isDragging = dragProps?.isDragging;
  const isAnyDragging = dragProps?.isAnyDragging;

  const cardBgGradient = darkMode ? theme.darkBgGradient : theme.bgGradient;
  const cardBorderHex = isDragging ? '#6366F1' : darkMode ? theme.darkBorderHex : theme.borderHex;
  const iconBgHex = darkMode ? theme.darkIconBgHex : theme.iconBgHex;
  const iconColorHex = darkMode ? theme.darkIconColorHex : theme.iconColorHex;
  const pillBgHex = darkMode ? theme.darkPillBgHex : theme.pillBgHex;
  const pillTextHex = darkMode ? theme.darkPillTextHex : theme.pillTextHex;

  return (
    <div
      data-drag-id={dragProps?.id}
      onPointerDown={dragProps?.onPointerDown}
      className={`relative group select-none transition-transform duration-150 ${
        isDragging
          ? 'scale-[1.03] z-20 ring-2 ring-indigo-500 rounded-[20px] shadow-xl opacity-95'
          : isAnyDragging
          ? 'opacity-85'
          : ''
      }`}
    >
      <button
        type="button"
        onClick={() => {
          if (dragProps?.shouldSuppressClick?.()) return;
          onClick();
        }}
        style={{
          backgroundImage: cardBgGradient,
          backgroundColor: darkMode ? '#101524' : '#FFFFFF',
          borderColor: cardBorderHex,
          ...(darkMode
            ? {
                '--dk-glow': theme.darkGlowHex || 'rgba(99, 102, 241, 0.15)',
                '--dk-border-hover': theme.darkBorderHoverHex || 'rgba(129, 140, 248, 0.4)'
              }
            : {})
        }}
        className={`w-full h-full text-left border rounded-[20px] active:scale-[0.98] p-3.5 flex flex-col justify-between min-h-[110px] overflow-hidden relative transition-all duration-200 ${
          darkMode
            ? 'nv-dark-card'
            : 'shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_8px_rgba(15,23,42,0.03)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_8px_20px_rgba(15,23,42,0.06)]'
        } ${isAdminMode ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'}`}
      >
        <div className="flex items-center justify-between gap-2 w-full">
          <div
            style={{
              backgroundColor: iconBgHex,
              color: iconColorHex,
              border: darkMode ? `1px solid ${theme.darkIconBorderHex || 'rgba(255,255,255,0.12)'}` : 'none'
            }}
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          >
            {icon}
          </div>
          {badge && !isAdminMode && (
            <span
              style={{
                backgroundColor: pillBgHex,
                color: pillTextHex,
                border: darkMode ? `1px solid ${theme.darkIconBorderHex || 'rgba(255,255,255,0.1)'}` : 'none'
              }}
              className="px-2 py-0.5 rounded-md text-[10px] font-bold truncate max-w-[65%]"
            >
              {badge}
            </span>
          )}
        </div>

        <div className="mt-3">
          <h3 className={`font-bold text-[13px] sm:text-sm line-clamp-2 leading-snug ${darkMode ? 'text-slate-50' : 'text-slate-900'}`}>
            {title}
          </h3>
          {subtitle && <p className={`text-[10px] mt-0.5 truncate ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{subtitle}</p>}
          {city ? (
            <p className={`text-[11px] mt-1.5 font-medium flex items-center gap-1 truncate ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              <MapPin className={`w-3 h-3 shrink-0 ${darkMode ? 'text-slate-400' : 'text-slate-400'}`} />
              <span className="truncate">{city}</span>
            </p>
          ) : meta ? (
            <p className={`text-[11px] mt-1.5 font-medium truncate ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{meta}</p>
          ) : null}
        </div>
      </button>

      {/* Inline Admin Controls: Drag Grip, Rename, Delete */}
      {isAdminMode && (
        <div className="absolute top-2.5 right-2 flex items-center gap-1 z-10">
          {confirmDel ? (
            <div className="flex items-center gap-1 bg-rose-600 text-white rounded-full px-2 py-0.5 shadow-md">
              <button
                type="button"
                data-no-drag="true"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
                className="text-[10px] font-bold px-1"
              >
                Delete?
              </button>
              <button
                type="button"
                data-no-drag="true"
                onClick={(e) => {
                  e.stopPropagation();
                  setConfirmDel(false);
                }}
                className="p-0.5 hover:bg-white/20 rounded-full"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <>
              <span className="p-1 text-slate-400" title="Hold & drag to reorder">
                <GripVertical className="w-3.5 h-3.5" />
              </span>
              <button
                type="button"
                data-no-drag="true"
                onClick={(e) => {
                  e.stopPropagation();
                  setDraftName(title);
                  setDraftSecondary(secondaryInitial || '');
                  setEditing(true);
                }}
                className={`p-1.5 rounded-lg shadow-sm ${
                  darkMode
                    ? 'bg-slate-900/80 hover:bg-indigo-500/25 text-slate-300 hover:text-indigo-300'
                    : 'bg-white/90 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700'
                }`}
                title="Edit"
              >
                <Edit3 className="w-3 h-3" />
              </button>
              <button
                type="button"
                data-no-drag="true"
                onClick={(e) => {
                  e.stopPropagation();
                  setConfirmDel(true);
                }}
                className={`p-1.5 rounded-lg shadow-sm ${
                  darkMode
                    ? 'bg-slate-900/80 hover:bg-rose-500/25 text-slate-300 hover:text-rose-300'
                    : 'bg-white/90 hover:bg-rose-50 text-slate-600 hover:text-rose-600'
                }`}
                title="Delete"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   SUB-COMPONENT: INLINE ADMIN QUICK-ADD BAR (WITH SUGGESTION & BULK CHIPS)
   ============================================================================ */
function InlineQuickAddBar({
  darkMode,
  placeholder,
  secondaryPlaceholder = '',
  suggestions = [],
  existingNames = [],
  bulkLabel = '',
  onBulkAdd = null,
  onAdd
}) {
  const [primaryVal, setPrimaryVal] = useState('');
  const [secondaryVal, setSecondaryVal] = useState('');
  const [busy, setBusy] = useState(false);

  const existingSet = useMemo(
    () => new Set(existingNames.map((n) => String(n || '').trim().toLowerCase())),
    [existingNames]
  );

  const missingSuggestions = useMemo(
    () => suggestions.filter((s) => !existingSet.has(s.toLowerCase())),
    [suggestions, existingSet]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!primaryVal.trim() || busy) return;
    setBusy(true);
    try {
      await onAdd(primaryVal.trim(), secondaryVal.trim());
      setPrimaryVal('');
      setSecondaryVal('');
    } finally {
      setBusy(false);
    }
  };

  const handleChipAdd = async (val) => {
    if (busy) return;
    setBusy(true);
    try {
      await onAdd(val, '');
    } finally {
      setBusy(false);
    }
  };

  const handleBulk = async () => {
    if (busy || !onBulkAdd || !missingSuggestions.length) return;
    setBusy(true);
    try {
      await onBulkAdd(missingSuggestions);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className={`rounded-2xl border p-3 space-y-2.5 ${
        darkMode
          ? 'bg-[#101524] border-indigo-400/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_4px_18px_rgba(0,0,0,0.35)]'
          : 'bg-white border-indigo-200/80 shadow-[0_2px_10px_rgba(99,102,241,0.06)]'
      }`}
    >
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={primaryVal}
          onChange={(e) => setPrimaryVal(e.target.value)}
          placeholder={placeholder}
          className={`flex-1 px-3 py-2 rounded-xl border text-xs font-medium focus:outline-none focus:border-indigo-400 ${
            darkMode
              ? 'bg-[#090D18] border-white/10 text-slate-100 placeholder:text-slate-500'
              : 'border-slate-200 text-slate-900'
          }`}
        />
        {secondaryPlaceholder && (
          <input
            type="text"
            value={secondaryVal}
            onChange={(e) => setSecondaryVal(e.target.value)}
            placeholder={secondaryPlaceholder}
            className={`sm:w-44 px-3 py-2 rounded-xl border text-xs focus:outline-none focus:border-indigo-400 ${
              darkMode
                ? 'bg-[#090D18] border-white/10 text-slate-100 placeholder:text-slate-500'
                : 'border-slate-200 text-slate-900'
            }`}
          />
        )}
        <button
          type="submit"
          disabled={!primaryVal.trim() || busy}
          className={`px-4 py-2 rounded-xl disabled:opacity-40 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shrink-0 ${
            darkMode
              ? 'bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-400 hover:to-violet-400'
              : 'bg-slate-900 hover:bg-indigo-600'
          }`}
        >
          {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
          <span>Add</span>
        </button>
      </form>

      {missingSuggestions.length > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
          {bulkLabel && onBulkAdd && missingSuggestions.length > 1 && (
            <button
              type="button"
              disabled={busy}
              onClick={handleBulk}
              className="px-2.5 py-1 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold flex items-center gap-1 transition"
            >
              <Zap className="w-3 h-3" />
              <span>{bulkLabel}</span>
            </button>
          )}
          {missingSuggestions.map((item) => (
            <button
              key={item}
              type="button"
              disabled={busy}
              onClick={() => handleChipAdd(item)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition flex items-center gap-1 ${
                darkMode
                  ? 'bg-slate-800 hover:bg-indigo-500/20 hover:text-indigo-300 text-slate-200'
                  : 'bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700'
              }`}
            >
              <Plus className="w-3 h-3" />
              <span>{item}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   SUB-COMPONENT: INNER FILTER BAR (SHOWN WHEN >6 ITEMS)
   ============================================================================ */
function InnerFilterBar({ darkMode, value, onChange, placeholder }) {
  return (
    <div className="relative">
      <Search className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`} />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full pl-9 pr-8 py-2 rounded-xl border text-xs focus:outline-none focus:border-indigo-400 transition ${
          darkMode
            ? 'bg-[#141B2A] border-white/10 text-slate-100 placeholder:text-slate-500'
            : 'bg-white border-slate-900/[0.08] placeholder:text-slate-400'
        }`}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full ${
            darkMode ? 'text-slate-400 hover:text-slate-200' : 'text-slate-400 hover:text-slate-700'
          }`}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

function EmptyCard({ darkMode, title }) {
  return (
    <div
      className={`rounded-[22px] border p-8 text-center ${
        darkMode
          ? 'bg-[#101524] border-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]'
          : 'bg-white border-slate-900/[0.07]'
      }`}
    >
      <p className={`text-xs font-semibold ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{title}</p>
    </div>
  );
}

/* ============================================================================
   SUB-COMPONENT: NOTE CARD WITH COLLAPSIBLE AI EXAM QUESTIONS
   ============================================================================ */
function NoteCard({ note, pages, isRecommended, darkMode, userId, onOpen, onHelped, onDelete }) {
  const [showQs, setShowQs] = useState(false);
  const thumb = pages[0]?.dataUrl || '';
  const hasVoted = (note.votedBy || []).includes(userId);
  const qs = note.examQuestions || [];

  return (
    <div
      className={`rounded-[22px] border overflow-hidden flex flex-col ${
        darkMode
          ? isRecommended
            ? 'bg-[#101524] border-emerald-400/40 ring-1 ring-emerald-400/20 shadow-[0_8px_28px_rgba(16,185,129,0.10)]'
            : 'bg-[#101524] border-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_6px_18px_rgba(0,0,0,0.35)]'
          : isRecommended
          ? 'bg-white border-emerald-300 ring-2 ring-emerald-500/10 shadow-[0_2px_10px_rgba(15,23,42,0.04)]'
          : 'bg-white border-slate-900/[0.07] shadow-[0_2px_10px_rgba(15,23,42,0.04)]'
      }`}
    >
      <div
        onClick={onOpen}
        className={`relative h-44 cursor-pointer overflow-hidden border-b ${
          darkMode ? 'bg-[#0E1422] border-white/[0.07]' : 'bg-slate-100 border-slate-100'
        }`}
      >
        {thumb ? (
          <img src={thumb} alt={note.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">Loading preview...</div>
        )}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {isRecommended && (
            <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold shadow-sm">
              Recommended
            </span>
          )}
          <span className="px-2.5 py-1 rounded-full bg-slate-900/75 text-white text-[10px] font-semibold">
            {note.pageCount || pages.length} {(note.pageCount || pages.length) === 1 ? 'page' : 'pages'}
          </span>
        </div>
        {note.clarityScore && (
          <span
            className={`absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold ${
              darkMode ? 'bg-slate-900/90 text-slate-100' : 'bg-white/95 text-slate-800'
            }`}
          >
            Clarity {note.clarityScore}/10
          </span>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <h3
            onClick={onOpen}
            className={`font-bold text-sm cursor-pointer ${
              darkMode ? 'text-slate-100 hover:text-indigo-400' : 'text-slate-900 hover:text-indigo-600'
            }`}
          >
            {note.title}
          </h3>
          {note.summary && <p className={`text-xs mt-1 leading-relaxed ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{note.summary}</p>}
          <p className={`text-[11px] mt-1.5 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
            {note.author || 'Anonymous'} · {formatShortDate(note.createdAt)}
          </p>
        </div>

        {qs.length > 0 && (
          <div
            className={`rounded-xl border overflow-hidden ${
              darkMode ? 'bg-indigo-950/35 border-indigo-500/25' : 'bg-indigo-50/60 border-indigo-100'
            }`}
          >
            <button
              onClick={() => setShowQs((v) => !v)}
              className={`w-full px-3 py-2 flex items-center justify-between text-[11px] font-bold ${
                darkMode ? 'text-indigo-300' : 'text-indigo-700'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Likely Exam Questions ({qs.length})
              </span>
              {showQs ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
            {showQs && (
              <div className={`px-3 pb-3 space-y-2 border-t pt-2 ${darkMode ? 'border-indigo-500/20' : 'border-indigo-100'}`}>
                {qs.map((q, i) => (
                  <div key={i} className="text-xs">
                    <span className={`text-[10px] font-bold mr-1.5 ${darkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>
                      [{q.marks || 'Q'}]
                    </span>
                    <span className={`font-semibold ${darkMode ? 'text-slate-100' : 'text-slate-800'}`}>{q.question}</span>
                    {q.answer && <p className={`text-[11px] mt-0.5 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>{q.answer}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className={`pt-2.5 border-t flex items-center justify-between gap-2 ${darkMode ? 'border-white/[0.07]' : 'border-slate-100'}`}>
          <button
            onClick={onHelped}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold border active:scale-95 transition flex items-center gap-1.5 ${
              hasVoted
                ? 'bg-emerald-600 text-white border-emerald-600'
                : darkMode
                ? 'bg-[#1B2437] text-slate-200 border-white/10 hover:bg-[#243047]'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <ThumbsUp className="w-3.5 h-3.5" />
            <span>Helped {note.helpfulCount || 0}</span>
          </button>

          <button
            onClick={onDelete}
            className={`p-2 rounded-full transition ${
              darkMode ? 'text-slate-500 hover:text-rose-400 hover:bg-rose-500/15' : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
            }`}
            title="Move to Trash"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   SUB-COMPONENT: UPLOAD NOTE BOTTOM SHEET (MANUAL REORDER + OPT-IN AI)
   ============================================================================ */
function UploadNoteModal({ darkMode, userId, uploadedNoteIds, subject, unit, category, onClose, onLogActivity, addToast }) {
  const [title, setTitle] = useState('');
  const [selectedItems, setSelectedItems] = useState([]); // [{ id, file, previewUrl }]
  const [isAnon, setIsAnon] = useState(true);
  const [authorName, setAuthorName] = useState('');
  const [useAi, setUseAi] = useState(false); // Opt-in: OFF by default (₹0 / zero API calls)
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState('');
  const [progressPct, setProgressPct] = useState(0);

  // Clean up object URLs on unmount
  const itemsRef = useRef([]);
  itemsRef.current = selectedItems;
  useEffect(() => {
    return () => {
      itemsRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, []);

  const handleFilesAdded = (fileList) => {
    const incoming = Array.from(fileList || []).slice(0, 15 - selectedItems.length);
    if (!incoming.length) return;
    const mapped = incoming.map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      file,
      previewUrl: URL.createObjectURL(file)
    }));
    setSelectedItems((prev) => [...prev, ...mapped]);
  };

  const moveItem = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= selectedItems.length) return;
    setSelectedItems((prev) => {
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const removeItem = (id) => {
    setSelectedItems((prev) => {
      const found = prev.find((x) => x.id === id);
      if (found) URL.revokeObjectURL(found.previewUrl);
      return prev.filter((x) => x.id !== id);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedItems.length || !userId || !db) return;
    setSubmitting(true);

    try {
      const selected = selectedItems.slice(0, 15);
      let compressed = [];

      for (let i = 0; i < selected.length; i++) {
        setStatus(`Compressing photo ${i + 1} of ${selected.length}...`);
        setProgressPct(Math.round(((i + 1) / selected.length) * 35));
        compressed.push(await compressImageFile(selected[i].file));
      }

      let clarityScore = 7;
      let summary = '';
      let examQuestions = [];

      if (useAi) {
        setStatus('AI is sorting pages & finding exam questions...');
        setProgressPct(55);
        const ai = await analyzePagesWithGemini(compressed, subject, unit);
        if (ai) {
          if (
            Array.isArray(ai.orderedIndices) &&
            ai.orderedIndices.length === compressed.length &&
            ai.orderedIndices.every((idx) => idx >= 0 && idx < compressed.length)
          ) {
            compressed = ai.orderedIndices.map((idx) => compressed[idx]);
          }
          if (ai.clarityScore >= 1 && ai.clarityScore <= 10) clarityScore = ai.clarityScore;
          summary = ai.summary || '';
          examQuestions = Array.isArray(ai.examQuestions) ? ai.examQuestions.slice(0, 4) : [];
        } else {
          addToast('AI unavailable — saved in your page order');
        }
      }

      const finalTitle = title.trim() || `${category.name} — ${unit.title}`;
      const author = !isAnon && authorName.trim() ? authorName.trim() : 'Anonymous';

      setStatus('Creating note entry...');
      setProgressPct(65);

      const noteRef = await addDoc(pubCol('notes'), {
        subjectId: subject.id,
        unitId: unit.id,
        categoryId: category.id,
        title: finalTitle,
        author,
        pageCount: compressed.length,
        clarityScore,
        summary,
        examQuestions,
        helpfulCount: 0,
        votedBy: [],
        totalReadSeconds: 0,
        readSessions: 0,
        isDeleted: false,
        createdAt: Date.now()
      });

      // Save each page individually to avoid 1MB Firestore document limit
      for (let i = 0; i < compressed.length; i++) {
        setStatus(`Uploading page ${i + 1} of ${compressed.length}...`);
        setProgressPct(65 + Math.round(((i + 1) / compressed.length) * 35));
        await addDoc(pubCol('notePages'), {
          noteId: noteRef.id,
          pageIndex: i,
          dataUrl: compressed[i]
        });
      }

      const nextUploaded = [...(uploadedNoteIds || []), noteRef.id];
      await setDoc(userPrefDoc(userId), { uploadedNoteIds: nextUploaded }, { merge: true });
      await onLogActivity(subject.id, `Uploaded "${finalTitle}" (${author})`);

      addToast('Notes uploaded!', 'success');
      onClose();
    } catch (err) {
      console.error('Upload error:', err);
      addToast('Upload failed. Try fewer or smaller images.', 'error');
    } finally {
      setSubmitting(false);
      setStatus('');
      setProgressPct(0);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4">
      <div
        className={`w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border shadow-2xl max-h-[90dvh] overflow-y-auto p-5 ${
          darkMode ? 'bg-[#141B2A] border-white/10 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className={`font-bold text-base ${darkMode ? 'text-slate-50' : 'text-slate-900'}`}>Upload to {category.name}</h3>
            <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{unit.title}</p>
          </div>
          <button
            onClick={onClose}
            disabled={submitting}
            className={`p-2 rounded-full ${darkMode ? 'bg-white/10 text-slate-300' : 'bg-slate-100 text-slate-600'}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={`block text-[11px] font-semibold mb-1 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              Note Title (Optional)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={`e.g., ${category.name} Part 1`}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-indigo-500 ${
                darkMode
                  ? 'bg-[#0E1422] border-white/10 text-slate-100 placeholder:text-slate-500'
                  : 'border-slate-200 text-slate-900'
              }`}
            />
          </div>

          <div>
            <label className={`block text-[11px] font-semibold mb-1 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              Notebook Photos ({selectedItems.length}/15) *
            </label>
            <label
              className={`flex flex-col items-center justify-center w-full h-22 border-2 border-dashed rounded-2xl cursor-pointer p-3 text-center transition ${
                darkMode
                  ? 'border-indigo-500/40 bg-indigo-500/10 hover:bg-indigo-500/15'
                  : 'border-indigo-200 bg-indigo-50/40 hover:bg-indigo-50'
              }`}
            >
              <Upload className={`w-5 h-5 mb-1 ${darkMode ? 'text-indigo-400' : 'text-indigo-600'}`} />
              <span className={`text-xs font-semibold ${darkMode ? 'text-indigo-300' : 'text-indigo-700'}`}>
                {selectedItems.length ? 'Add more photos' : 'Tap to choose photos'}
              </span>
              <span className={`text-[10px] mt-0.5 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Auto-compressed in browser</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="hidden"
                onChange={(e) => {
                  handleFilesAdded(e.target.files);
                  e.target.value = '';
                }}
              />
            </label>

            {/* Reorderable Page Strip (Zero API Calls) */}
            {selectedItems.length > 0 && (
              <div className="mt-2.5 flex items-center gap-2 overflow-x-auto pb-1">
                {selectedItems.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`relative shrink-0 w-20 rounded-xl border overflow-hidden ${
                      darkMode ? 'bg-[#0E1422] border-white/10' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <img src={item.previewUrl} alt={`Page ${idx + 1}`} className="w-20 h-24 object-cover" />
                    <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-slate-900/75 text-white text-[9px] font-bold">
                      {idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="absolute top-1 right-1 p-0.5 rounded-full bg-rose-600 text-white"
                      title="Remove page"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    <div className="flex items-center justify-between px-1 py-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveItem(idx, -1)}
                        className="p-0.5 rounded disabled:opacity-25 hover:bg-indigo-500/20"
                        title="Move left"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === selectedItems.length - 1}
                        onClick={() => moveItem(idx, 1)}
                        className="p-0.5 rounded disabled:opacity-25 hover:bg-indigo-500/20"
                        title="Move right"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div
            className={`p-3 rounded-2xl border flex items-center justify-between gap-3 ${
              darkMode ? 'bg-[#0F1523] border-white/[0.08]' : 'bg-slate-50 border-slate-200/70'
            }`}
          >
            <div className="flex items-center gap-2">
              <Sparkles className={`w-4 h-4 shrink-0 ${darkMode ? 'text-indigo-400' : 'text-indigo-600'}`} />
              <div>
                <div className={`text-xs font-semibold ${darkMode ? 'text-slate-100' : 'text-slate-800'}`}>
                  AI Auto-Sort &amp; Exam Questions (Optional)
                </div>
                <div className={`text-[10px] ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Off by default — uses your page order unless enabled
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setUseAi((v) => !v)}
              className={`w-10 h-6 rounded-full transition p-0.5 shrink-0 ${useAi ? 'bg-indigo-600' : darkMode ? 'bg-slate-700' : 'bg-slate-300'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${useAi ? 'translate-x-4' : ''}`} />
            </button>
          </div>

          <div
            className={`p-3 rounded-2xl border space-y-2 ${
              darkMode ? 'bg-[#0F1523] border-white/[0.08]' : 'bg-slate-50 border-slate-200/70'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-xs font-semibold ${darkMode ? 'text-slate-100' : 'text-slate-800'}`}>Stay Anonymous</span>
              <button
                type="button"
                onClick={() => setIsAnon((v) => !v)}
                className={`w-10 h-6 rounded-full transition p-0.5 ${
                  isAnon ? (darkMode ? 'bg-indigo-600' : 'bg-slate-900') : darkMode ? 'bg-slate-700' : 'bg-slate-300'
                }`}
              >
                <div className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${isAnon ? 'translate-x-4' : ''}`} />
              </button>
            </div>
            {!isAnon && (
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Your display name"
                className={`w-full px-3 py-1.5 rounded-xl border text-xs focus:outline-none focus:border-indigo-500 ${
                  darkMode
                    ? 'bg-[#141B2A] border-white/10 text-slate-100 placeholder:text-slate-500'
                    : 'border-slate-200 bg-white text-slate-900'
                }`}
              />
            )}
          </div>

          {status && (
            <div
              className={`p-3 rounded-xl text-xs font-semibold space-y-2 ${
                darkMode ? 'bg-indigo-500/15 text-indigo-300' : 'bg-indigo-50 text-indigo-700'
              }`}
            >
              <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>{status}</span>
              </div>
              <div className={`w-full h-1.5 rounded-full overflow-hidden ${darkMode ? 'bg-indigo-500/20' : 'bg-indigo-200/70'}`}>
                <div className="h-full bg-indigo-500 transition-all duration-300" style={{ width: `${progressPct}%` }} />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !selectedItems.length}
            className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold shadow-sm transition"
          >
            {submitting ? 'Processing...' : `Upload ${selectedItems.length || ''} ${selectedItems.length === 1 ? 'Page' : 'Pages'}`}
          </button>
        </form>
      </div>
    </div>
  );
}

/* ============================================================================
   SUB-COMPONENT: FULL-SCREEN NOTE READER (SWIPE, ZOOM, PDF, SHARE, EXAM QS)
   ============================================================================ */
function FullScreenViewer({ note, pages, userId, onClose, onHelped, onDelete, addToast }) {
  const [pageIdx, setPageIdx] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [showQsPanel, setShowQsPanel] = useState(false);
  const openedAtRef = useRef(Date.now());
  const touchStartXRef = useRef(null);

  if (!note) return null;

  const hasVoted = (note.votedBy || []).includes(userId);
  const qs = note.examQuestions || [];
  const currentImg = pages[pageIdx]?.dataUrl || '';

  const closeWithTiming = () => {
    const elapsedSec = Math.round((Date.now() - openedAtRef.current) / 1000);
    onClose(elapsedSec);
  };

  const goPrev = () => {
    setPageIdx((i) => Math.max(0, i - 1));
    setZoom(1);
  };

  const goNext = () => {
    setPageIdx((i) => Math.min(Math.max(0, pages.length - 1), i + 1));
    setZoom(1);
  };

  const handlePrintPdf = () => {
    const win = window.open('', '_blank');
    if (!win) {
      addToast('Popup blocked — allow popups to save PDF', 'error');
      return;
    }
    const safeTitle = String(note.title || 'Notes').replace(/</g, '&lt;');
    const imgsHtml = pages
      .map((p) => `<div style="page-break-after:always;text-align:center;"><img src="${p.dataUrl}" style="max-width:100%;max-height:96vh;"/></div>`)
      .join('');
    win.document.write(`<!doctype html><html><head><title>${safeTitle}</title></head><body style="margin:0;padding:12px;background:#fff;">${imgsHtml}</body></html>`);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
  };

  const handleShare = async () => {
    const shareText = `Check out "${note.title}" on NoteVault`;
    try {
      if (navigator.share) {
        await navigator.share({ title: note.title, text: shareText, url: window.location.href });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${shareText} — ${window.location.href}`);
        addToast('Link copied to clipboard!', 'success');
      }
    } catch {
      // User dismissed share sheet
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 text-white flex flex-col">
      {/* Top Bar */}
      <div className="px-4 h-14 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <h3 className="font-bold text-sm truncate">{note.title}</h3>
          <p className="text-[11px] text-slate-400 truncate">
            {note.author || 'Anonymous'} · Page {pages.length ? pageIdx + 1 : 0}/{pages.length}
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {qs.length > 0 && (
            <button
              onClick={() => setShowQsPanel((v) => !v)}
              className={`px-2.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 transition ${
                showQsPanel ? 'bg-indigo-600 text-white' : 'bg-white/10 hover:bg-white/20 text-indigo-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Exam Qs ({qs.length})</span>
            </button>
          )}
          <button
            onClick={handlePrintPdf}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-200"
            title="Save as PDF"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            onClick={handleShare}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-200"
            title="Share"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            onClick={closeWithTiming}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Collapsible Exam Questions Overlay */}
      {showQsPanel && qs.length > 0 && (
        <div className="bg-slate-900 border-b border-white/10 px-4 py-3 max-h-48 overflow-y-auto space-y-2">
          {qs.map((q, i) => (
            <div key={i} className="text-xs bg-white/5 rounded-xl p-2.5 border border-white/10">
              <span className="text-[10px] font-bold text-indigo-400 mr-1.5">[{q.marks || 'Q'}]</span>
              <span className="font-semibold text-white">{q.question}</span>
              {q.answer && <p className="text-[11px] text-slate-300 mt-1">{q.answer}</p>}
            </div>
          ))}
        </div>
      )}

      {/* Main Image Stage with Swipe Support */}
      <div
        className="flex-1 overflow-auto flex items-center justify-center p-3 relative"
        onTouchStart={(e) => {
          touchStartXRef.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchStartXRef.current === null || zoom > 1.05) return;
          const delta = e.changedTouches[0].clientX - touchStartXRef.current;
          if (delta > 50) goPrev();
          else if (delta < -50) goNext();
          touchStartXRef.current = null;
        }}
      >
        {currentImg ? (
          <img
            src={currentImg}
            alt={`Page ${pageIdx + 1}`}
            style={{ transform: `scale(${zoom})` }}
            className="max-h-[72vh] rounded-lg shadow-2xl transition-transform duration-150 origin-center"
          />
        ) : (
          <div className="text-xs text-slate-400">Loading page...</div>
        )}
      </div>

      {/* Thumbnail Strip */}
      {pages.length > 1 && (
        <div className="px-4 py-2 border-t border-white/10 flex items-center gap-2 overflow-x-auto bg-slate-950/90">
          {pages.map((p, idx) => (
            <button
              key={p.id || idx}
              onClick={() => {
                setPageIdx(idx);
                setZoom(1);
              }}
              className={`w-11 h-14 rounded-lg overflow-hidden shrink-0 border-2 transition ${
                idx === pageIdx ? 'border-indigo-500 scale-105' : 'border-transparent opacity-55 hover:opacity-90'
              }`}
            >
              <img src={p.dataUrl} alt={`Thumb ${idx + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Bottom Controls */}
      <div className="px-4 py-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 bg-slate-950 shrink-0">
        <div className="flex items-center gap-1.5">
          <button
            onClick={goPrev}
            disabled={pageIdx === 0}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-mono text-slate-300 px-1.5">
            {pages.length ? pageIdx + 1 : 0}/{pages.length}
          </span>
          <button
            onClick={goNext}
            disabled={pageIdx >= pages.length - 1}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <span className="w-px h-4 bg-white/15 mx-1" />
          <button
            onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(1)))}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20"
            title="Zoom out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-[11px] font-mono text-slate-300">{Math.round(zoom * 100)}%</span>
          <button
            onClick={() => setZoom((z) => Math.min(2.4, +(z + 0.2).toFixed(1)))}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20"
            title="Zoom in"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onHelped(note)}
            className={`px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition ${
              hasVoted ? 'bg-emerald-600 text-white' : 'bg-white/10 hover:bg-emerald-600 text-white'
            }`}
          >
            <ThumbsUp className="w-3.5 h-3.5" />
            <span>Helped {note.helpfulCount || 0}</span>
          </button>
          <button
            onClick={() => {
              onDelete(note);
              closeWithTiming();
            }}
            className="p-2 rounded-full bg-white/10 hover:bg-rose-600 text-slate-300 hover:text-white transition"
            title="Move to Trash"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   SUB-COMPONENT: RECENT CHANGES & TRASH DRAWER
   ============================================================================ */
function ActivityDrawer({ darkMode, deletedNotes, logs, isAdminMode, onClose, onRestore, onPurge }) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-end sm:justify-end">
      <div
        className={`w-full sm:max-w-sm h-[82dvh] sm:h-full rounded-t-3xl sm:rounded-none sm:border-l shadow-2xl flex flex-col ${
          darkMode ? 'bg-[#141B2A] border-white/10 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div className={`px-5 h-14 border-b flex items-center justify-between ${darkMode ? 'border-white/[0.08]' : 'border-slate-100'}`}>
          <h3 className={`font-bold text-sm ${darkMode ? 'text-slate-50' : 'text-slate-900'}`}>Recent Changes &amp; Trash</h3>
          <button
            onClick={onClose}
            className={`p-2 rounded-full ${darkMode ? 'bg-white/10 text-slate-300' : 'bg-slate-100 text-slate-600'}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
              Deleted Notes ({deletedNotes.length})
            </h4>
            {deletedNotes.length === 0 ? (
              <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Trash is empty.</p>
            ) : (
              <div className="space-y-2">
                {deletedNotes.map((n) => (
                  <div
                    key={n.id}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                      darkMode ? 'bg-[#0F1523] border-white/10' : 'border-slate-200'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className={`text-xs font-bold truncate ${darkMode ? 'text-slate-100' : 'text-slate-900'}`}>{n.title}</div>
                      <div className={`text-[11px] ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{n.author || 'Anonymous'}</div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => onRestore(n)}
                        className="px-2.5 py-1.5 rounded-full bg-indigo-600 text-white text-[11px] font-semibold flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Restore</span>
                      </button>
                      {isAdminMode && (
                        <button
                          onClick={() => onPurge(n)}
                          className={`p-1.5 rounded-full ${
                            darkMode ? 'bg-rose-500/20 text-rose-400 hover:bg-rose-500/30' : 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                          }`}
                          title="Purge permanently"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">Recent Activity</h4>
            {logs.length === 0 ? (
              <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>No activity yet.</p>
            ) : (
              <div className="space-y-2">
                {logs.map((a) => (
                  <div
                    key={a.id}
                    className={`text-xs py-2 border-b flex justify-between gap-2 ${
                      darkMode ? 'text-slate-300 border-white/[0.07]' : 'text-slate-700 border-slate-100'
                    }`}
                  >
                    <span>{a.text}</span>
                    <span className={`text-[10px] shrink-0 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                      {formatShortDate(a.timestamp)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   SUB-COMPONENT: ADMIN AUTH MODAL (SHOW/HIDE, REMEMBER ME, FORGOT & RESET)
   ============================================================================ */
function AdminAuthModal({ darkMode, userId, adminConfig, onClose, onSuccess, addToast }) {
  const [mode, setMode] = useState(adminConfig.passcodeHash ? 'login' : 'setup');
  const [pass, setPass] = useState('');
  const [hint, setHint] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [resetWord, setResetWord] = useState('');
  const [busy, setBusy] = useState(false);

  const handleLoginOrSetup = async (e) => {
    e.preventDefault();
    const trimmed = pass.trim();
    if (trimmed.length < 4 || !db) return;
    setBusy(true);
    try {
      const hash = await sha256Hex(trimmed);
      if (mode === 'setup') {
        await setDoc(pubDoc('settings', 'admin'), {
          passcodeHash: hash,
          recoveryHint: hint.trim(),
          updatedAt: Date.now()
        });
        if (rememberMe && userId) {
          await setDoc(userPrefDoc(userId), { rememberAdmin: true }, { merge: true });
        }
        addToast('Admin passcode created!', 'success');
        onSuccess();
      } else {
        if (hash === adminConfig.passcodeHash) {
          if (rememberMe && userId) {
            await setDoc(userPrefDoc(userId), { rememberAdmin: true }, { merge: true });
          }
          addToast('Admin Mode unlocked', 'success');
          onSuccess();
        } else {
          addToast('Incorrect passcode', 'error');
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const handleOwnerReset = async (e) => {
    e.preventDefault();
    if (resetWord.trim().toUpperCase() !== 'RESET' || !db) return;
    setBusy(true);
    try {
      await setDoc(pubDoc('settings', 'admin'), { passcodeHash: null, recoveryHint: '', updatedAt: Date.now() });
      setResetWord('');
      setPass('');
      setMode('setup');
      addToast('Passcode cleared. Set your new passcode now.', 'success');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4">
      <div
        className={`w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl border shadow-2xl p-6 ${
          darkMode ? 'bg-[#141B2A] border-white/10 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div className="flex items-center justify-between mb-2">
          <h3 className={`font-bold text-base ${darkMode ? 'text-slate-50' : 'text-slate-900'}`}>
            {mode === 'setup' ? 'Create Admin Passcode' : mode === 'forgot' ? 'Reset Admin Passcode' : 'Admin Login'}
          </h3>
          <button
            onClick={onClose}
            className={`p-2 rounded-full ${darkMode ? 'bg-white/10 text-slate-300' : 'bg-slate-100 text-slate-600'}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {mode === 'forgot' ? (
          <form onSubmit={handleOwnerReset} className="space-y-4">
            {adminConfig.recoveryHint && (
              <div
                className={`p-3 rounded-xl border text-xs ${
                  darkMode ? 'bg-amber-950/40 border-amber-500/30 text-amber-200' : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                <span className="font-bold block mb-0.5">Your Recovery Hint:</span>
                {adminConfig.recoveryHint}
              </div>
            )}
            <p className={`text-xs leading-relaxed ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Type <strong className={darkMode ? 'text-slate-100' : 'text-slate-900'}>RESET</strong> below to clear the forgotten passcode and set a new one. None of your colleges, subjects, or notes will be deleted.
            </p>
            <input
              type="text"
              autoFocus
              value={resetWord}
              onChange={(e) => setResetWord(e.target.value)}
              placeholder='Type "RESET" to confirm'
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold focus:outline-none focus:border-indigo-500 ${
                darkMode
                  ? 'bg-[#0E1422] border-white/10 text-slate-100 placeholder:text-slate-500'
                  : 'border-slate-200 text-slate-900'
              }`}
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`flex-1 py-2.5 rounded-xl text-xs font-semibold ${
                  darkMode ? 'bg-white/10 text-slate-200' : 'bg-slate-100 text-slate-700'
                }`}
              >
                Back
              </button>
              <button
                type="submit"
                disabled={resetWord.trim().toUpperCase() !== 'RESET' || busy}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white text-xs font-bold transition"
              >
                {busy ? 'Resetting...' : 'Reset Passcode'}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleLoginOrSetup} className="space-y-3.5">
            <p className={`text-xs leading-relaxed ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              {mode === 'setup'
                ? 'Set a secure passcode (stored as SHA-256 hash) to manage colleges, units, and boxes.'
                : 'Enter your passcode to enable Inline Admin Mode.'}
            </p>

            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                required
                minLength={4}
                autoFocus
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                placeholder="Minimum 4 characters"
                className={`w-full pl-3.5 pr-10 py-2.5 rounded-xl border text-sm focus:outline-none focus:border-indigo-500 ${
                  darkMode
                    ? 'bg-[#0E1422] border-white/10 text-slate-100 placeholder:text-slate-500'
                    : 'border-slate-200 text-slate-900'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-1 ${
                  darkMode ? 'text-slate-400 hover:text-slate-200' : 'text-slate-400 hover:text-slate-700'
                }`}
                title={showPass ? 'Hide passcode' : 'Show passcode'}
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {mode === 'setup' && (
              <input
                type="text"
                value={hint}
                onChange={(e) => setHint(e.target.value)}
                placeholder="Optional recovery hint (e.g., My birth year)"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-indigo-500 ${
                  darkMode
                    ? 'bg-[#0E1422] border-white/10 text-slate-100 placeholder:text-slate-500'
                    : 'border-slate-200 text-slate-900'
                }`}
              />
            )}

            <label className={`flex items-center gap-2 text-xs cursor-pointer select-none ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Remember me on this device</span>
            </label>

            <button
              type="submit"
              disabled={busy}
              className={`w-full py-2.5 rounded-xl text-white text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                darkMode ? 'bg-indigo-600 hover:bg-indigo-500' : 'bg-slate-900 hover:bg-indigo-600'
              }`}
            >
              {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{mode === 'setup' ? 'Save Passcode & Continue' : 'Enter Admin Mode'}</span>
            </button>

            {mode === 'login' && (
              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => setMode('forgot')}
                  className={`text-xs font-semibold hover:underline ${darkMode ? 'text-indigo-400' : 'text-indigo-600'}`}
                >
                  Forgot Passcode?
                </button>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   SUB-COMPONENT: CHANGE PASSCODE MODAL (ACCESSIBLE INSIDE ADMIN MODE)
   ============================================================================ */
function ChangePasscodeModal({ darkMode, currentHint, onClose, addToast }) {
  const [newPass, setNewPass] = useState('');
  const [hint, setHint] = useState(currentHint || '');
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    const trimmed = newPass.trim();
    if (trimmed.length < 4 || !db) return;
    setBusy(true);
    try {
      const hash = await sha256Hex(trimmed);
      await setDoc(pubDoc('settings', 'admin'), {
        passcodeHash: hash,
        recoveryHint: hint.trim(),
        updatedAt: Date.now()
      });
      addToast('Admin passcode updated!', 'success');
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4">
      <div
        className={`w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl border shadow-2xl p-6 ${
          darkMode ? 'bg-[#141B2A] border-white/10 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className={`font-bold text-base ${darkMode ? 'text-slate-50' : 'text-slate-900'}`}>Change Admin Passcode</h3>
          <button
            onClick={onClose}
            className={`p-2 rounded-full ${darkMode ? 'bg-white/10 text-slate-300' : 'bg-slate-100 text-slate-600'}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="relative">
            <input
              type={showPass ? 'text' : 'password'}
              required
              minLength={4}
              autoFocus
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder="New passcode (min 4 chars)"
              className={`w-full pl-3.5 pr-10 py-2.5 rounded-xl border text-sm focus:outline-none focus:border-indigo-500 ${
                darkMode
                  ? 'bg-[#0E1422] border-white/10 text-slate-100 placeholder:text-slate-500'
                  : 'border-slate-200 text-slate-900'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-1 ${
                darkMode ? 'text-slate-400 hover:text-slate-200' : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <input
            type="text"
            value={hint}
            onChange={(e) => setHint(e.target.value)}
            placeholder="Recovery hint (optional)"
            className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-indigo-500 ${
              darkMode
                ? 'bg-[#0E1422] border-white/10 text-slate-100 placeholder:text-slate-500'
                : 'border-slate-200 text-slate-900'
            }`}
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition"
          >
            {busy ? 'Saving...' : 'Update Passcode'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <NoteVaultApp />
    </AppErrorBoundary>
  );
}
