import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInAnonymously, 
  signInWithCustomToken, 
  onAuthStateChanged 
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  onSnapshot, 
  updateDoc
} from 'firebase/firestore';
import { 
  Trophy, 
  Users, 
  Sparkles, 
  Flame, 
  ShieldAlert, 
  CheckCircle2, 
  XCircle, 
  Crown, 
  ArrowRight, 
  Copy, 
  Check, 
  Plus, 
  Trash2, 
  Play, 
  RotateCcw, 
  Zap, 
  Lock, 
  AlertTriangle,
  HelpCircle,
  Award,
  Globe,
  Smartphone,
  ChevronRight,
  Loader2,
  EyeOff,
  Settings,
  Sliders,
  BookOpen,
  X,
  Upload,
  FileText,
  Calendar,
  Share2,
  User
} from 'lucide-react';

// ============================================================================
// FIREBASE INITIALIZATION
// ============================================================================
const firebaseConfig = {
  apiKey: "AIzaSyDjPaexwEv1slhTZUi_SsyWfH_xPSRslGw",
  authDomain: "tension-53ffd.firebaseapp.com",
  projectId: "tension-53ffd",
  storageBucket: "tension-53ffd.firebasestorage.app",
  messagingSenderId: "565645619201",
  appId: "1:565645619201:web:6a0a5e09074fa9072e1000",
  measurementId: "G-V3CGF2H9EB"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'top-15-showdown';

// ============================================================================
// BUILT-IN DATABASE OF 26 CATEGORIES (TOP 15 WITH ALIASES)
// ============================================================================
const BUILTIN_CATEGORIES = [
  {
    id: 'streamed-artists-2025',
    title: 'Top 15 Most Streamed Spotify Artists (2025)',
    subtitle: 'Global annual streams across all tracks',
    items: [
      { rank: 1, name: 'Taylor Swift', aliases: ['taylor', 'swift', 't swift'] },
      { rank: 2, name: 'The Weeknd', aliases: ['weeknd', 'abel', 'abel tesfaye'] },
      { rank: 3, name: 'Bad Bunny', aliases: ['benito'] },
      { rank: 4, name: 'Drake', aliases: ['aubrey', 'drizzy'] },
      { rank: 5, name: 'Billie Eilish', aliases: ['billie', 'eilish'] },
      { rank: 6, name: 'Travis Scott', aliases: ['travis', 'la flame'] },
      { rank: 7, name: 'Peso Pluma', aliases: ['peso'] },
      { rank: 8, name: 'Kanye West', aliases: ['kanye', 'ye'] },
      { rank: 9, name: 'Ariana Grande', aliases: ['ariana', 'ari'] },
      { rank: 10, name: 'Feid', aliases: ['ferxxo'] },
      { rank: 11, name: 'Sabrina Carpenter', aliases: ['sabrina', 'carpenter'] },
      { rank: 12, name: 'Kendrick Lamar', aliases: ['kendrick', 'k dot', 'lamar'] },
      { rank: 13, name: 'Bruno Mars', aliases: ['bruno'] },
      { rank: 14, name: 'SZA', aliases: ['solana'] },
      { rank: 15, name: 'Post Malone', aliases: ['posty', 'malone'] }
    ]
  },
  {
    id: 'highest-grossing-movies',
    title: 'Top 15 Highest-Grossing Movies of All Time',
    subtitle: 'Worldwide box office gross (unadjusted)',
    items: [
      { rank: 1, name: 'Avatar', aliases: ['avatar 1'] },
      { rank: 2, name: 'Avengers: Endgame', aliases: ['endgame', 'avengers endgame'] },
      { rank: 3, name: 'Avatar: The Way of Water', aliases: ['avatar 2', 'way of water'] },
      { rank: 4, name: 'Titanic', aliases: [] },
      { rank: 5, name: 'Star Wars: The Force Awakens', aliases: ['force awakens', 'star wars 7', 'episode 7'] },
      { rank: 6, name: 'Avengers: Infinity War', aliases: ['infinity war'] },
      { rank: 7, name: 'Inside Out 2', aliases: ['inside out two'] },
      { rank: 8, name: 'Spider-Man: No Way Home', aliases: ['no way home', 'spiderman no way home'] },
      { rank: 9, name: 'Jurassic World', aliases: [] },
      { rank: 10, name: 'The Lion King (2019)', aliases: ['lion king', 'the lion king'] },
      { rank: 11, name: 'The Avengers', aliases: ['avengers', 'avengers 1'] },
      { rank: 12, name: 'Furious 7', aliases: ['fast 7', 'fast and furious 7'] },
      { rank: 13, name: 'Top Gun: Maverick', aliases: ['maverick', 'top gun 2'] },
      { rank: 14, name: 'Frozen II', aliases: ['frozen 2'] },
      { rank: 15, name: 'Barbie', aliases: ['barbie movie'] }
    ]
  },
  {
    id: 'most-populous-countries',
    title: 'Top 15 Most Populous Countries',
    subtitle: 'Ranked by total national population',
    items: [
      { rank: 1, name: 'India', aliases: [] },
      { rank: 2, name: 'China', aliases: ['prc'] },
      { rank: 3, name: 'United States', aliases: ['usa', 'us', 'america', 'united states of america'] },
      { rank: 4, name: 'Indonesia', aliases: [] },
      { rank: 5, name: 'Pakistan', aliases: [] },
      { rank: 6, name: 'Nigeria', aliases: [] },
      { rank: 7, name: 'Brazil', aliases: ['brasil'] },
      { rank: 8, name: 'Bangladesh', aliases: [] },
      { rank: 9, name: 'Russia', aliases: ['russian federation'] },
      { rank: 10, name: 'Ethiopia', aliases: [] },
      { rank: 11, name: 'Mexico', aliases: [] },
      { rank: 12, name: 'Japan', aliases: [] },
      { rank: 13, name: 'Egypt', aliases: [] },
      { rank: 14, name: 'Philippines', aliases: ['the philippines'] },
      { rank: 15, name: 'DR Congo', aliases: ['congo', 'democratic republic of the congo', 'drc'] }
    ]
  },
  {
    id: 'best-selling-video-games',
    title: 'Top 15 Best-Selling Video Games of All Time',
    subtitle: 'Total copies sold across all platforms',
    items: [
      { rank: 1, name: 'Minecraft', aliases: [] },
      { rank: 2, name: 'Grand Theft Auto V', aliases: ['gta 5', 'gta v', 'grand theft auto 5'] },
      { rank: 3, name: 'Tetris', aliases: [] },
      { rank: 4, name: 'Wii Sports', aliases: [] },
      { rank: 5, name: 'PUBG: Battlegrounds', aliases: ['pubg', 'playerunknowns battlegrounds'] },
      { rank: 6, name: 'Mario Kart 8 / Deluxe', aliases: ['mario kart 8', 'mario kart 8 deluxe'] },
      { rank: 7, name: 'Red Dead Redemption 2', aliases: ['rdr2', 'red dead 2'] },
      { rank: 8, name: 'Super Mario Bros.', aliases: ['super mario bros', 'super mario brothers'] },
      { rank: 9, name: 'Overwatch', aliases: [] },
      { rank: 10, name: 'The Witcher 3: Wild Hunt', aliases: ['witcher 3', 'the witcher 3'] },
      { rank: 11, name: 'Terraria', aliases: [] },
      { rank: 12, name: 'The Elder Scrolls V: Skyrim', aliases: ['skyrim', 'elder scrolls 5'] },
      { rank: 13, name: 'Animal Crossing: New Horizons', aliases: ['animal crossing', 'new horizons'] },
      { rank: 14, name: 'Pac-Man', aliases: ['pacman'] },
      { rank: 15, name: 'Wii Fit / Plus', aliases: ['wii fit'] }
    ]
  },
  {
    id: 'most-followed-instagram',
    title: 'Top 15 Most Followed Instagram Accounts',
    subtitle: 'Ranked by total follower count',
    items: [
      { rank: 1, name: 'Instagram', aliases: ['ig'] },
      { rank: 2, name: 'Cristiano Ronaldo', aliases: ['ronaldo', 'cr7', 'cristiano'] },
      { rank: 3, name: 'Lionel Messi', aliases: ['messi', 'leo messi'] },
      { rank: 4, name: 'Selena Gomez', aliases: ['selena'] },
      { rank: 5, name: 'Kylie Jenner', aliases: ['kylie'] },
      { rank: 6, name: 'Dwayne Johnson', aliases: ['the rock', 'rock'] },
      { rank: 7, name: 'Ariana Grande', aliases: ['ariana'] },
      { rank: 8, name: 'Kim Kardashian', aliases: ['kim k', 'kim'] },
      { rank: 9, name: 'Beyoncé', aliases: ['beyonce'] },
      { rank: 10, name: 'Khloé Kardashian', aliases: ['khloe', 'khloe kardashian'] },
      { rank: 11, name: 'Nike', aliases: [] },
      { rank: 12, name: 'Justin Bieber', aliases: ['bieber', 'justin'] },
      { rank: 13, name: 'Kendall Jenner', aliases: ['kendall'] },
      { rank: 14, name: 'Taylor Swift', aliases: ['taylor', 'swift'] },
      { rank: 15, name: 'National Geographic', aliases: ['nat geo', 'natgeo'] }
    ]
  },
  {
    id: 'largest-us-cities',
    title: 'Top 15 Largest US Cities by Population',
    subtitle: 'City proper population (US Census)',
    items: [
      { rank: 1, name: 'New York City', aliases: ['nyc', 'new york'] },
      { rank: 2, name: 'Los Angeles', aliases: ['la'] },
      { rank: 3, name: 'Chicago', aliases: [] },
      { rank: 4, name: 'Houston', aliases: [] },
      { rank: 5, name: 'Phoenix', aliases: [] },
      { rank: 6, name: 'Philadelphia', aliases: ['philly'] },
      { rank: 7, name: 'San Antonio', aliases: [] },
      { rank: 8, name: 'San Diego', aliases: [] },
      { rank: 9, name: 'Dallas', aliases: [] },
      { rank: 10, name: 'Jacksonville', aliases: [] },
      { rank: 11, name: 'Austin', aliases: [] },
      { rank: 12, name: 'Fort Worth', aliases: [] },
      { rank: 13, name: 'San Jose', aliases: [] },
      { rank: 14, name: 'Columbus', aliases: [] },
      { rank: 15, name: 'Charlotte', aliases: [] }
    ]
  },
  {
    id: 'most-visited-countries',
    title: 'Top 15 Most Visited Countries in the World',
    subtitle: 'International tourist arrivals (UNWTO)',
    items: [
      { rank: 1, name: 'France', aliases: [] },
      { rank: 2, name: 'Spain', aliases: [] },
      { rank: 3, name: 'United States', aliases: ['usa', 'us', 'america'] },
      { rank: 4, name: 'Italy', aliases: [] },
      { rank: 5, name: 'Turkey', aliases: ['turkiye'] },
      { rank: 6, name: 'Mexico', aliases: [] },
      { rank: 7, name: 'United Kingdom', aliases: ['uk', 'great britain', 'britain', 'england'] },
      { rank: 8, name: 'Germany', aliases: [] },
      { rank: 9, name: 'Greece', aliases: [] },
      { rank: 10, name: 'Austria', aliases: [] },
      { rank: 11, name: 'Thailand', aliases: [] },
      { rank: 12, name: 'United Arab Emirates', aliases: ['uae', 'dubai'] },
      { rank: 13, name: 'Saudi Arabia', aliases: ['saudi'] },
      { rank: 14, name: 'Japan', aliases: [] },
      { rank: 15, name: 'Portugal', aliases: [] }
    ]
  },
  {
    id: 'largest-countries-area',
    title: 'Top 15 Largest Countries by Land Area',
    subtitle: 'Total geographical surface area',
    items: [
      { rank: 1, name: 'Russia', aliases: [] },
      { rank: 2, name: 'Canada', aliases: [] },
      { rank: 3, name: 'China', aliases: [] },
      { rank: 4, name: 'United States', aliases: ['usa', 'us', 'america'] },
      { rank: 5, name: 'Brazil', aliases: ['brasil'] },
      { rank: 6, name: 'Australia', aliases: [] },
      { rank: 7, name: 'India', aliases: [] },
      { rank: 8, name: 'Argentina', aliases: [] },
      { rank: 9, name: 'Kazakhstan', aliases: [] },
      { rank: 10, name: 'Algeria', aliases: [] },
      { rank: 11, name: 'DR Congo', aliases: ['congo', 'drc'] },
      { rank: 12, name: 'Kingdom of Denmark', aliases: ['denmark', 'greenland'] },
      { rank: 13, name: 'Saudi Arabia', aliases: [] },
      { rank: 14, name: 'Mexico', aliases: [] },
      { rank: 15, name: 'Indonesia', aliases: [] }
    ]
  },
  {
    id: 'most-subscribed-youtube',
    title: 'Top 15 Most Subscribed YouTube Channels',
    subtitle: 'Global subscriber count across all creators & brands',
    items: [
      { rank: 1, name: 'MrBeast', aliases: ['mr beast', 'jimmy donaldson'] },
      { rank: 2, name: 'T-Series', aliases: ['tseries'] },
      { rank: 3, name: 'Cocomelon', aliases: ['cocomelon nursery rhymes'] },
      { rank: 4, name: 'SET India', aliases: ['sony entertainment television india'] },
      { rank: 5, name: 'Vlad and Niki', aliases: ['vlad & niki'] },
      { rank: 6, name: 'Kids Diana Show', aliases: ['diana'] },
      { rank: 7, name: 'Like Nastya', aliases: ['nastya'] },
      { rank: 8, name: 'Stokes Twins', aliases: [] },
      { rank: 9, name: 'Zee Music Company', aliases: ['zee music'] },
      { rank: 10, name: 'PewDiePie', aliases: ['felix kjellberg'] },
      { rank: 11, name: 'WWE', aliases: [] },
      { rank: 12, name: 'Goldmines', aliases: [] },
      { rank: 13, name: 'Kimpro', aliases: [] },
      { rank: 14, name: 'Sony SAB', aliases: [] },
      { rank: 15, name: 'BLACKPINK', aliases: ['black pink'] }
    ]
  },
  {
    id: 'nba-all-time-scorers',
    title: 'Top 15 NBA All-Time Scoring Leaders',
    subtitle: 'Regular season career points',
    items: [
      { rank: 1, name: 'LeBron James', aliases: ['lebron', 'king james'] },
      { rank: 2, name: 'Kareem Abdul-Jabbar', aliases: ['kareem', 'abdul jabbar'] },
      { rank: 3, name: 'Karl Malone', aliases: ['malone', 'the mailman'] },
      { rank: 4, name: 'Kobe Bryant', aliases: ['kobe', 'mamba'] },
      { rank: 5, name: 'Michael Jordan', aliases: ['mj', 'jordan'] },
      { rank: 6, name: 'Dirk Nowitzki', aliases: ['dirk', 'nowitzki'] },
      { rank: 7, name: 'Wilt Chamberlain', aliases: ['wilt', 'chamberlain'] },
      { rank: 8, name: 'Kevin Durant', aliases: ['kd', 'durant'] },
      { rank: 9, name: "Shaquille O'Neal", aliases: ['shaq', 'shaquille oneal'] },
      { rank: 10, name: 'Carmelo Anthony', aliases: ['melo', 'carmelo'] },
      { rank: 11, name: 'James Harden', aliases: ['harden', 'the beard'] },
      { rank: 12, name: 'Moses Malone', aliases: [] },
      { rank: 13, name: 'Elvin Hayes', aliases: [] },
      { rank: 14, name: 'Hakeem Olajuwon', aliases: ['hakeem', 'olajuwon', 'the dream'] },
      { rank: 15, name: 'Oscar Robertson', aliases: ['big o'] }
    ]
  },
  {
    id: 'most-spoken-languages',
    title: 'Top 15 Most Spoken Languages in the World',
    subtitle: 'Total native + second-language speakers (Ethnologue)',
    items: [
      { rank: 1, name: 'English', aliases: [] },
      { rank: 2, name: 'Mandarin Chinese', aliases: ['mandarin', 'chinese'] },
      { rank: 3, name: 'Hindi', aliases: [] },
      { rank: 4, name: 'Spanish', aliases: ['espanol'] },
      { rank: 5, name: 'French', aliases: ['francais'] },
      { rank: 6, name: 'Standard Arabic', aliases: ['arabic'] },
      { rank: 7, name: 'Bengali', aliases: ['bangla'] },
      { rank: 8, name: 'Portuguese', aliases: [] },
      { rank: 9, name: 'Russian', aliases: [] },
      { rank: 10, name: 'Urdu', aliases: [] },
      { rank: 11, name: 'Indonesian', aliases: ['bahasa indonesia'] },
      { rank: 12, name: 'Standard German', aliases: ['german'] },
      { rank: 13, name: 'Japanese', aliases: [] },
      { rank: 14, name: 'Nigerian Pidgin', aliases: ['pidgin'] },
      { rank: 15, name: 'Marathi', aliases: [] }
    ]
  },
  {
    id: 'periodic-table-first-15',
    title: 'First 15 Elements on the Periodic Table',
    subtitle: 'Ranked strictly by Atomic Number (1 to 15)',
    items: [
      { rank: 1, name: 'Hydrogen', aliases: ['h'] },
      { rank: 2, name: 'Helium', aliases: ['he'] },
      { rank: 3, name: 'Lithium', aliases: ['li'] },
      { rank: 4, name: 'Beryllium', aliases: ['be'] },
      { rank: 5, name: 'Boron', aliases: ['b'] },
      { rank: 6, name: 'Carbon', aliases: ['c'] },
      { rank: 7, name: 'Nitrogen', aliases: ['n'] },
      { rank: 8, name: 'Oxygen', aliases: ['o'] },
      { rank: 9, name: 'Fluorine', aliases: ['f'] },
      { rank: 10, name: 'Neon', aliases: ['ne'] },
      { rank: 11, name: 'Sodium', aliases: ['na'] },
      { rank: 12, name: 'Magnesium', aliases: ['mg'] },
      { rank: 13, name: 'Aluminum', aliases: ['aluminium', 'al'] },
      { rank: 14, name: 'Silicon', aliases: ['si'] },
      { rank: 15, name: 'Phosphorus', aliases: ['p'] }
    ]
  },
  {
    id: 'tallest-buildings',
    title: 'Top 15 Tallest Buildings in the World',
    subtitle: 'Ranked by architectural height',
    items: [
      { rank: 1, name: 'Burj Khalifa', aliases: ['burj dubai'] },
      { rank: 2, name: 'Merdeka 118', aliases: ['merdeka'] },
      { rank: 3, name: 'Shanghai Tower', aliases: [] },
      { rank: 4, name: 'Abraj Al-Bait Clock Tower', aliases: ['makkah royal clock tower', 'mecca clock tower', 'abraj al bait'] },
      { rank: 5, name: 'Ping An Finance Center', aliases: ['ping an'] },
      { rank: 6, name: 'Lotte World Tower', aliases: ['lotte tower'] },
      { rank: 7, name: 'One World Trade Center', aliases: ['freedom tower', '1 wtc', 'one wtc', 'world trade center'] },
      { rank: 8, name: 'Guangzhou CTF Finance Centre', aliases: ['ctf finance centre'] },
      { rank: 9, name: 'Tianjin CTF Finance Centre', aliases: [] },
      { rank: 10, name: 'China Zun', aliases: ['citic tower'] },
      { rank: 11, name: 'Taipei 101', aliases: [] },
      { rank: 12, name: 'Shanghai World Financial Center', aliases: ['swfc'] },
      { rank: 13, name: 'International Commerce Centre', aliases: ['icc'] },
      { rank: 14, name: 'Wuhan Greenland Center', aliases: [] },
      { rank: 15, name: 'Central Park Tower', aliases: [] }
    ]
  },
  {
    id: 'most-streamed-songs-spotify',
    title: 'Top 15 Most Streamed Songs on Spotify of All Time',
    subtitle: 'All-time cumulative Spotify streams',
    items: [
      { rank: 1, name: 'Blinding Lights', aliases: ['blinding lights the weeknd'] },
      { rank: 2, name: 'Shape of You', aliases: ['shape of you ed sheeran'] },
      { rank: 3, name: 'Someone You Loved', aliases: ['lewis capaldi someone you loved'] },
      { rank: 4, name: 'Starboy', aliases: ['starboy the weeknd'] },
      { rank: 5, name: 'As It Was', aliases: ['as it was harry styles'] },
      { rank: 6, name: 'Sunflower', aliases: ['sunflower post malone'] },
      { rank: 7, name: 'Sweater Weather', aliases: ['the neighbourhood sweater weather'] },
      { rank: 8, name: 'One Dance', aliases: ['one dance drake'] },
      { rank: 9, name: 'Stay', aliases: ['stay kid laroi', 'stay justin bieber'] },
      { rank: 10, name: 'Believer', aliases: ['believer imagine dragons'] },
      { rank: 11, name: 'Heat Waves', aliases: ['heat waves glass animals'] },
      { rank: 12, name: 'Perfect', aliases: ['perfect ed sheeran'] },
      { rank: 13, name: 'Dance Monkey', aliases: ['tones and i dance monkey'] },
      { rank: 14, name: 'Say You Won’t Let Go', aliases: ['say you wont let go', 'james arthur'] },
      { rank: 15, name: 'Lovely', aliases: ['lovely billie eilish', 'lovely khalid'] }
    ]
  },
  {
    id: 'best-selling-consoles',
    title: 'Top 15 Best-Selling Video Game Consoles',
    subtitle: 'Lifetime hardware units sold worldwide',
    items: [
      { rank: 1, name: 'PlayStation 2', aliases: ['ps2'] },
      { rank: 2, name: 'Nintendo DS', aliases: ['ds'] },
      { rank: 3, name: 'Nintendo Switch', aliases: ['switch'] },
      { rank: 4, name: 'Game Boy / Game Boy Color', aliases: ['game boy', 'gameboy', 'game boy color'] },
      { rank: 5, name: 'PlayStation 4', aliases: ['ps4'] },
      { rank: 6, name: 'PlayStation', aliases: ['ps1', 'psx', 'playstation 1'] },
      { rank: 7, name: 'Nintendo Wii', aliases: ['wii'] },
      { rank: 8, name: 'PlayStation 3', aliases: ['ps3'] },
      { rank: 9, name: 'Xbox 360', aliases: [] },
      { rank: 10, name: 'Game Boy Advance', aliases: ['gba'] },
      { rank: 11, name: 'PlayStation Portable', aliases: ['psp'] },
      { rank: 12, name: 'Nintendo 3DS', aliases: ['3ds'] },
      { rank: 13, name: 'PlayStation 5', aliases: ['ps5'] },
      { rank: 14, name: 'NES', aliases: ['nintendo entertainment system', 'famicom'] },
      { rank: 15, name: 'Xbox One', aliases: ['xbone'] }
    ]
  },
  {
    id: 'us-states-by-area',
    title: 'Top 15 Largest US States by Total Area',
    subtitle: 'Land and water area combined',
    items: [
      { rank: 1, name: 'Alaska', aliases: ['ak'] },
      { rank: 2, name: 'Texas', aliases: ['tx'] },
      { rank: 3, name: 'California', aliases: ['ca'] },
      { rank: 4, name: 'Montana', aliases: ['mt'] },
      { rank: 5, name: 'New Mexico', aliases: ['nm'] },
      { rank: 6, name: 'Arizona', aliases: ['az'] },
      { rank: 7, name: 'Nevada', aliases: ['nv'] },
      { rank: 8, name: 'Colorado', aliases: ['co'] },
      { rank: 9, name: 'Oregon', aliases: ['or'] },
      { rank: 10, name: 'Wyoming', aliases: ['wy'] },
      { rank: 11, name: 'Michigan', aliases: ['mi'] },
      { rank: 12, name: 'Minnesota', aliases: ['mn'] },
      { rank: 13, name: 'Utah', aliases: ['ut'] },
      { rank: 14, name: 'Idaho', aliases: ['id'] },
      { rank: 15, name: 'Kansas', aliases: ['ks'] }
    ]
  },
  {
    id: 'us-states-by-population',
    title: 'Top 15 Most Populous US States',
    subtitle: 'Ranked by resident population',
    items: [
      { rank: 1, name: 'California', aliases: ['ca'] },
      { rank: 2, name: 'Texas', aliases: ['tx'] },
      { rank: 3, name: 'Florida', aliases: ['fl'] },
      { rank: 4, name: 'New York', aliases: ['ny'] },
      { rank: 5, name: 'Pennsylvania', aliases: ['pa'] },
      { rank: 6, name: 'Illinois', aliases: ['il'] },
      { rank: 7, name: 'Ohio', aliases: ['oh'] },
      { rank: 8, name: 'Georgia', aliases: ['ga'] },
      { rank: 9, name: 'North Carolina', aliases: ['nc'] },
      { rank: 10, name: 'Michigan', aliases: ['mi'] },
      { rank: 11, name: 'New Jersey', aliases: ['nj'] },
      { rank: 12, name: 'Virginia', aliases: ['va'] },
      { rank: 13, name: 'Washington', aliases: ['wa'] },
      { rank: 14, name: 'Arizona', aliases: ['az'] },
      { rank: 15, name: 'Tennessee', aliases: ['tn'] }
    ]
  },
  {
    id: 'longest-rivers',
    title: 'Top 15 Longest Rivers in the World',
    subtitle: 'Ranked by total river system length',
    items: [
      { rank: 1, name: 'Nile', aliases: ['nile river'] },
      { rank: 2, name: 'Amazon', aliases: ['amazon river'] },
      { rank: 3, name: 'Yangtze', aliases: ['yangtze river', 'chang jiang'] },
      { rank: 4, name: 'Mississippi-Missouri', aliases: ['mississippi', 'mississippi river', 'missouri river'] },
      { rank: 5, name: 'Yenisei', aliases: ['yenisei river'] },
      { rank: 6, name: 'Yellow River', aliases: ['huang he'] },
      { rank: 7, name: 'Ob-Irtysh', aliases: ['ob river', 'ob'] },
      { rank: 8, name: 'Río de la Plata / Paraná', aliases: ['parana', 'parana river'] },
      { rank: 9, name: 'Congo', aliases: ['congo river'] },
      { rank: 10, name: 'Amur', aliases: ['amur river'] },
      { rank: 11, name: 'Lena', aliases: ['lena river'] },
      { rank: 12, name: 'Mekong', aliases: ['mekong river'] },
      { rank: 13, name: 'Mackenzie', aliases: ['mackenzie river'] },
      { rank: 14, name: 'Niger', aliases: ['niger river'] },
      { rank: 15, name: 'Brahmaputra', aliases: ['brahmaputra river'] }
    ]
  },
  {
    id: 'dog-breeds-akc',
    title: 'Top 15 Most Popular Dog Breeds in the US',
    subtitle: 'American Kennel Club (AKC) registrations',
    items: [
      { rank: 1, name: 'French Bulldog', aliases: ['frenchie'] },
      { rank: 2, name: 'Labrador Retriever', aliases: ['lab', 'labrador'] },
      { rank: 3, name: 'Golden Retriever', aliases: ['golden'] },
      { rank: 4, name: 'German Shepherd', aliases: ['gsd'] },
      { rank: 5, name: 'Poodle', aliases: ['toy poodle', 'standard poodle'] },
      { rank: 6, name: 'Dachshund', aliases: ['wiener dog', 'sausage dog'] },
      { rank: 7, name: 'Bulldog', aliases: ['english bulldog'] },
      { rank: 8, name: 'Beagle', aliases: [] },
      { rank: 9, name: 'Rottweiler', aliases: ['rottie'] },
      { rank: 10, name: 'German Shorthaired Pointer', aliases: ['gsp', 'pointer'] },
      { rank: 11, name: 'Pembroke Welsh Corgi', aliases: ['corgi'] },
      { rank: 12, name: 'Australian Shepherd', aliases: ['aussie'] },
      { rank: 13, name: 'Yorkshire Terrier', aliases: ['yorkie'] },
      { rank: 14, name: 'Cavalier King Charles Spaniel', aliases: ['cavalier', 'king charles spaniel'] },
      { rank: 15, name: 'Doberman Pinscher', aliases: ['doberman'] }
    ]
  },
  {
    id: 'highest-paid-athletes',
    title: 'Top 15 Highest-Paid Athletes in the World (Forbes)',
    subtitle: 'Combined on-field salary and off-field endorsements',
    items: [
      { rank: 1, name: 'Cristiano Ronaldo', aliases: ['ronaldo', 'cr7'] },
      { rank: 2, name: 'Jon Rahm', aliases: ['rahm'] },
      { rank: 3, name: 'Lionel Messi', aliases: ['messi'] },
      { rank: 4, name: 'LeBron James', aliases: ['lebron'] },
      { rank: 5, name: 'Giannis Antetokounmpo', aliases: ['giannis', 'greek freak'] },
      { rank: 6, name: 'Kylian Mbappé', aliases: ['mbappe', 'kylian mbappe'] },
      { rank: 7, name: 'Neymar', aliases: ['neymar jr'] },
      { rank: 8, name: 'Karim Benzema', aliases: ['benzema'] },
      { rank: 9, name: 'Stephen Curry', aliases: ['steph curry', 'curry', 'steph'] },
      { rank: 10, name: 'Lamar Jackson', aliases: ['lamar'] },
      { rank: 11, name: 'Joe Burrow', aliases: ['burrow'] },
      { rank: 12, name: 'Kevin Durant', aliases: ['kd', 'durant'] },
      { rank: 13, name: 'Shohei Ohtani', aliases: ['ohtani', 'shohei'] },
      { rank: 14, name: 'Canelo Álvarez', aliases: ['canelo', 'canelo alvarez'] },
      { rank: 15, name: 'Viktor Hovland', aliases: ['hovland'] }
    ]
  },
  {
    id: 'biggest-tech-companies',
    title: 'Top 15 Largest Tech Companies by Market Cap',
    subtitle: 'Publicly traded technology giants',
    items: [
      { rank: 1, name: 'Apple', aliases: ['aapl'] },
      { rank: 2, name: 'NVIDIA', aliases: ['nvda'] },
      { rank: 3, name: 'Microsoft', aliases: ['msft'] },
      { rank: 4, name: 'Alphabet (Google)', aliases: ['google', 'alphabet'] },
      { rank: 5, name: 'Amazon', aliases: ['amzn'] },
      { rank: 6, name: 'Meta Platforms', aliases: ['meta', 'facebook'] },
      { rank: 7, name: 'TSMC', aliases: ['taiwan semiconductor'] },
      { rank: 8, name: 'Broadcom', aliases: ['avgo'] },
      { rank: 9, name: 'Tesla', aliases: ['tsla'] },
      { rank: 10, name: 'Tencent', aliases: [] },
      { rank: 11, name: 'Samsung Electronics', aliases: ['samsung'] },
      { rank: 12, name: 'Oracle', aliases: ['orcl'] },
      { rank: 13, name: 'ASML', aliases: [] },
      { rank: 14, name: 'Netflix', aliases: ['nflx'] },
      { rank: 15, name: 'Salesforce', aliases: ['crm'] }
    ]
  },
  {
    id: 'most-won-oscars-movies',
    title: 'Top 15 Movies with the Most Academy Awards (Oscars)',
    subtitle: 'Ranked by total Oscar wins (with tie-breaker order)',
    items: [
      { rank: 1, name: 'Ben-Hur (1959)', aliases: ['ben hur', 'ben-hur'] },
      { rank: 2, name: 'Titanic', aliases: [] },
      { rank: 3, name: 'The Lord of the Rings: The Return of the King', aliases: ['return of the king', 'lord of the rings return of the king', 'lotr 3'] },
      { rank: 4, name: 'West Side Story (1961)', aliases: ['west side story'] },
      { rank: 5, name: 'The English Patient', aliases: ['english patient'] },
      { rank: 6, name: 'Gigi', aliases: [] },
      { rank: 7, name: 'The Last Emperor', aliases: ['last emperor'] },
      { rank: 8, name: 'From Here to Eternity', aliases: [] },
      { rank: 9, name: 'On the Waterfront', aliases: [] },
      { rank: 10, name: 'My Fair Lady', aliases: [] },
      { rank: 11, name: 'Cabaret', aliases: [] },
      { rank: 12, name: 'Gandhi', aliases: [] },
      { rank: 13, name: 'Amadeus', aliases: [] },
      { rank: 14, name: 'Slumdog Millionaire', aliases: [] },
      { rank: 15, name: 'Oppenheimer', aliases: [] }
    ]
  },
  {
    id: 'premier-league-titles',
    title: 'Top 15 English Top-Flight Football Champions',
    subtitle: 'All-time English First Division & Premier League titles',
    items: [
      { rank: 1, name: 'Manchester United', aliases: ['man utd', 'man united', 'manchester utd'] },
      { rank: 2, name: 'Liverpool', aliases: ['lfc'] },
      { rank: 3, name: 'Arsenal', aliases: ['gunners'] },
      { rank: 4, name: 'Manchester City', aliases: ['man city'] },
      { rank: 5, name: 'Everton', aliases: [] },
      { rank: 6, name: 'Aston Villa', aliases: ['villa'] },
      { rank: 7, name: 'Sunderland', aliases: [] },
      { rank: 8, name: 'Chelsea', aliases: [] },
      { rank: 9, name: 'Newcastle United', aliases: ['newcastle'] },
      { rank: 10, name: 'Sheffield Wednesday', aliases: [] },
      { rank: 11, name: 'Wolverhampton Wanderers', aliases: ['wolves'] },
      { rank: 12, name: 'Leeds United', aliases: ['leeds'] },
      { rank: 13, name: 'Huddersfield Town', aliases: ['huddersfield'] },
      { rank: 14, name: 'Blackburn Rovers', aliases: ['blackburn'] },
      { rank: 15, name: 'Preston North End', aliases: ['preston'] }
    ]
  },
  {
    id: 'most-popular-websites',
    title: 'Top 15 Most Visited Websites in the World',
    subtitle: 'Global monthly web traffic (Similarweb)',
    items: [
      { rank: 1, name: 'Google', aliases: ['google.com'] },
      { rank: 2, name: 'YouTube', aliases: ['youtube.com'] },
      { rank: 3, name: 'Facebook', aliases: ['facebook.com', 'fb'] },
      { rank: 4, name: 'Instagram', aliases: ['instagram.com', 'ig'] },
      { rank: 5, name: 'X (Twitter)', aliases: ['twitter', 'x', 'x.com', 'twitter.com'] },
      { rank: 6, name: 'WhatsApp', aliases: ['whatsapp.com'] },
      { rank: 7, name: 'Wikipedia', aliases: ['wikipedia.org'] },
      { rank: 8, name: 'Yahoo', aliases: ['yahoo.com'] },
      { rank: 9, name: 'Reddit', aliases: ['reddit.com'] },
      { rank: 10, name: 'TikTok', aliases: ['tiktok.com'] },
      { rank: 11, name: 'Amazon', aliases: ['amazon.com'] },
      { rank: 12, name: 'Baidu', aliases: ['baidu.com'] },
      { rank: 13, name: 'LinkedIn', aliases: ['linkedin.com'] },
      { rank: 14, name: 'Netflix', aliases: ['netflix.com'] },
      { rank: 15, name: 'ChatGPT (OpenAI)', aliases: ['chatgpt', 'openai', 'chat.openai.com'] }
    ]
  },
  {
    id: 'best-selling-music-artists',
    title: 'Top 15 Best-Selling Music Artists of All Time',
    subtitle: 'Certified & claimed global record sales',
    items: [
      { rank: 1, name: 'The Beatles', aliases: ['beatles'] },
      { rank: 2, name: 'Michael Jackson', aliases: ['mj'] },
      { rank: 3, name: 'Elvis Presley', aliases: ['elvis'] },
      { rank: 4, name: 'Elton John', aliases: ['elton'] },
      { rank: 5, name: 'Queen', aliases: [] },
      { rank: 6, name: 'Madonna', aliases: [] },
      { rank: 7, name: 'Led Zeppelin', aliases: [] },
      { rank: 8, name: 'Rihanna', aliases: ['riri'] },
      { rank: 9, name: 'Pink Floyd', aliases: [] },
      { rank: 10, name: 'Eminem', aliases: ['marshall mathers', 'slim shady'] },
      { rank: 11, name: 'Mariah Carey', aliases: ['mariah'] },
      { rank: 12, name: 'Taylor Swift', aliases: ['taylor', 'swift'] },
      { rank: 13, name: 'Whitney Houston', aliases: ['whitney'] },
      { rank: 14, name: 'Celine Dion', aliases: ['celine'] },
      { rank: 15, name: 'AC/DC', aliases: ['acdc'] }
    ]
  },
  {
    id: 'most-populous-us-metros',
    title: 'Top 15 Largest US Metropolitan Areas',
    subtitle: 'Ranked by MSA population',
    items: [
      { rank: 1, name: 'New York', aliases: ['nyc', 'new york city', 'new york metro'] },
      { rank: 2, name: 'Los Angeles', aliases: ['la'] },
      { rank: 3, name: 'Chicago', aliases: [] },
      { rank: 4, name: 'Dallas-Fort Worth', aliases: ['dallas', 'dfw', 'fort worth'] },
      { rank: 5, name: 'Houston', aliases: [] },
      { rank: 6, name: 'Atlanta', aliases: ['atl'] },
      { rank: 7, name: 'Washington, D.C.', aliases: ['washington dc', 'dc', 'washington'] },
      { rank: 8, name: 'Philadelphia', aliases: ['philly'] },
      { rank: 9, name: 'Miami', aliases: [] },
      { rank: 10, name: 'Phoenix', aliases: [] },
      { rank: 11, name: 'Boston', aliases: [] },
      { rank: 12, name: 'Riverside-San Bernardino', aliases: ['riverside', 'inland empire'] },
      { rank: 13, name: 'San Francisco', aliases: ['sf', 'bay area'] },
      { rank: 14, name: 'Detroit', aliases: [] },
      { rank: 15, name: 'Seattle', aliases: [] }
    ]
  }
];

// ============================================================================
// PLAYER AVATAR / COLOR PRESETS
// ============================================================================
const PLAYER_THEMES = [
  { id: 'amber', name: 'Gold', bg: 'bg-amber-500', text: 'text-amber-400', border: 'border-amber-500/50', badge: 'bg-amber-500/20', icon: '👑' },
  { id: 'emerald', name: 'Emerald', bg: 'bg-emerald-500', text: 'text-emerald-400', border: 'border-emerald-500/50', badge: 'bg-emerald-500/20', icon: '⚡' },
  { id: 'sky', name: 'Cyan', bg: 'bg-sky-500', text: 'text-sky-400', border: 'border-sky-500/50', badge: 'bg-sky-500/20', icon: '🚀' },
  { id: 'violet', name: 'Violet', bg: 'bg-violet-500', text: 'text-violet-400', border: 'border-violet-500/50', badge: 'bg-violet-500/20', icon: '🔮' },
  { id: 'rose', name: 'Crimson', bg: 'bg-rose-500', text: 'text-rose-400', border: 'border-rose-500/50', badge: 'bg-rose-500/20', icon: '🔥' },
  { id: 'orange', name: 'Tangerine', bg: 'bg-orange-500', text: 'text-orange-400', border: 'border-orange-500/50', badge: 'bg-orange-500/20', icon: '🦊' },
  { id: 'teal', name: 'Teal', bg: 'bg-teal-500', text: 'text-teal-400', border: 'border-teal-500/50', badge: 'bg-teal-500/20', icon: '🐉' },
  { id: 'fuchsia', name: 'Magenta', bg: 'bg-fuchsia-500', text: 'text-fuchsia-400', border: 'border-fuchsia-500/50', badge: 'bg-fuchsia-500/20', icon: '💎' }
];

// ============================================================================
// PRESET ALIAS EQUIVALENCE RULES ("Canonical Name = Alias1, Alias2")
// ============================================================================
const PRESET_ALIAS_RULES = [
  {
    id: 'preset-gta',
    canonical: 'Grand Theft Auto V',
    aliases: ['GTA', 'GTA V', 'GTA 5', 'Grand Theft Auto']
  },
  {
    id: 'preset-nyc',
    canonical: 'New York City',
    aliases: ['NYC', 'New York']
  },
  {
    id: 'preset-usa',
    canonical: 'United States',
    aliases: ['USA', 'US', 'America', 'U.S.A.']
  },
  {
    id: 'preset-uk',
    canonical: 'United Kingdom',
    aliases: ['UK', 'Britain', 'Great Britain']
  },
  {
    id: 'preset-la',
    canonical: 'Los Angeles',
    aliases: ['LA']
  },
  {
    id: 'preset-rdr2',
    canonical: 'Red Dead Redemption 2',
    aliases: ['RDR2', 'Red Dead 2']
  },
  {
    id: 'preset-lotr3',
    canonical: 'The Lord of the Rings: The Return of the King',
    aliases: ['Return of the King', 'LOTR 3', 'LOTR Return of the King']
  },
  {
    id: 'preset-burj',
    canonical: 'Burj Khalifa',
    aliases: ['Burj', 'Burj Dubai']
  }
];

const ALIAS_STORAGE_KEY = 'top15_showdown_alias_rules_v1';
const CUSTOM_LISTS_STORAGE_KEY = 'top15_showdown_custom_lists_v1';

// ============================================================================
// UTILITY FUNCTIONS: NORMALIZATION, LIST PARSING, FUZZY MATCHING & SCORING
// ============================================================================
function normalizeText(str) {
  if (!str) return '';
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\b(the|a|an)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseEquivalenceRuleLine(line) {
  const trimmed = (line || '').trim();
  if (!trimmed) {
    return { error: 'Enter a rule like "Grand Theft Auto = GTA, GTA V".' };
  }

  const separatorMatch = trimmed.match(/^(.+?)(?:\s*=\s*|\s*->\s*|\s+is\s+)(.+)$/i);
  if (!separatorMatch) {
    return {
      error: 'Use "=" to separate the main name and aliases (e.g., "Grand Theft Auto = GTA").'
    };
  }

  const canonical = separatorMatch[1].trim();
  const rawAliases = separatorMatch[2]
    .split(/[,;|]+/)
    .map((a) => a.trim())
    .filter(Boolean);

  if (!canonical) {
    return { error: 'Canonical name on the left of "=" cannot be empty.' };
  }
  if (rawAliases.length === 0) {
    return { error: 'Provide at least one alias on the right of "=".' };
  }

  const seen = new Set([normalizeText(canonical)]);
  const aliases = [];
  for (const alias of rawAliases) {
    const norm = normalizeText(alias);
    if (norm && !seen.has(norm)) {
      seen.add(norm);
      aliases.push(alias);
    }
  }

  if (aliases.length === 0) {
    return { error: 'Aliases must differ from the main name.' };
  }

  return { canonical, aliases };
}

function formatEquivalenceRuleLine(rule) {
  return `${rule.canonical} = ${(rule.aliases || []).join(', ')}`;
}

/**
 * Parses a single CSV line into an array of trimmed cell values, respecting double quotes.
 */
function parseCsvRow(line) {
  const cells = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

/**
 * Parses CSV content into one or more Top 15 categories.
 * Supports:
 * - Multi-category CSV: Category, Rank, Name, Aliases (or Category, Subtitle, Rank, Name, Aliases)
 * - Single-category CSV: Rank, Name, Aliases (or Name, Aliases)
 */
function parseCsvTop15Lists(text, fallbackTitle) {
  const rawLines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (rawLines.length === 0) {
    return { categories: [], error: 'CSV file is empty.' };
  }

  let title = fallbackTitle.replace(/\.[^/.]+$/, '').trim() || 'Uploaded CSV Top 15';
  let subtitle = 'Uploaded CSV Custom Top 15';
  const dataLines = [];

  for (const line of rawLines) {
    if (/^title\s*:/i.test(line)) {
      title = line.replace(/^title\s*:/i, '').replace(/,+$/, '').trim() || title;
      continue;
    }
    if (/^subtitle\s*:/i.test(line)) {
      subtitle = line.replace(/^subtitle\s*:/i, '').replace(/,+$/, '').trim() || subtitle;
      continue;
    }
    dataLines.push(line);
  }

  if (dataLines.length === 0) {
    return { categories: [], error: 'No rows found in CSV file.' };
  }

  const rows = dataLines.map(parseCsvRow);
  const firstRowLower = rows[0].map((c) => c.toLowerCase());
  const hasHeader =
    firstRowLower.some((c) => ['rank', 'name', 'item', 'title', 'category', 'aliases'].includes(c));

  let startIdx = hasHeader ? 1 : 0;
  let catCol = -1;
  let subCol = -1;
  let rankCol = -1;
  let nameCol = -1;
  let aliasCol = -1;

  if (hasHeader) {
    catCol = firstRowLower.findIndex((c) => c === 'category' || c === 'list' || c === 'title');
    subCol = firstRowLower.findIndex((c) => c === 'subtitle' || c === 'description');
    rankCol = firstRowLower.findIndex((c) => c === 'rank' || c === '#' || c === 'position');
    nameCol = firstRowLower.findIndex((c) => c === 'name' || c === 'item' || c === 'answer' || c === 'entry');
    aliasCol = firstRowLower.findIndex((c) => c === 'aliases' || c === 'alias' || c === 'aka');
  }

  const grouped = new Map();

  for (let i = startIdx; i < rows.length; i++) {
    const row = rows[i].filter((_, idx) => idx < 6);
    if (row.every((cell) => !cell)) continue;

    let rowCategory = title;
    let rowSubtitle = subtitle;
    let rowRank = null;
    let rowName = '';
    let rowAliases = [];

    if (hasHeader && nameCol !== -1) {
      if (catCol !== -1 && row[catCol]) rowCategory = row[catCol];
      if (subCol !== -1 && row[subCol]) rowSubtitle = row[subCol];
      if (rankCol !== -1 && row[rankCol]) rowRank = parseInt(row[rankCol], 10);
      rowName = row[nameCol] || '';
      if (aliasCol !== -1 && row[aliasCol]) {
        rowAliases = row[aliasCol]
          .split(/[|;]+/)
          .flatMap((part) => part.split(','))
          .map((a) => a.trim())
          .filter(Boolean);
      }
      // Also capture any trailing columns after aliasCol as extra aliases
      if (aliasCol !== -1 && row.length > aliasCol + 1) {
        const extra = row.slice(aliasCol + 1).map((a) => a.trim()).filter(Boolean);
        rowAliases = Array.from(new Set([...rowAliases, ...extra]));
      }
    } else {
      // Infer columns without explicit header:
      // Case A: [Category, Rank, Name, Aliases...] where col 1 is numeric and col 2 is text
      if (row.length >= 3 && /^\d+$/.test(row[1]) && isNaN(Number(row[0]))) {
        rowCategory = row[0] || title;
        rowRank = parseInt(row[1], 10);
        rowName = row[2] || '';
        rowAliases = row
          .slice(3)
          .flatMap((c) => c.split(/[|;,]+/))
          .map((a) => a.trim())
          .filter(Boolean);
      }
      // Case B: [Rank, Name, Aliases...] where col 0 is numeric
      else if (row.length >= 2 && /^\d+$/.test(row[0])) {
        rowRank = parseInt(row[0], 10);
        rowName = row[1] || '';
        rowAliases = row
          .slice(2)
          .flatMap((c) => c.split(/[|;,]+/))
          .map((a) => a.trim())
          .filter(Boolean);
      }
      // Case C: [Name, Aliases...]
      else {
        rowName = row[0] || '';
        rowAliases = row
          .slice(1)
          .flatMap((c) => c.split(/[|;,]+/))
          .map((a) => a.trim())
          .filter(Boolean);
      }
    }

    if (!rowName) continue;

    if (!grouped.has(rowCategory)) {
      grouped.set(rowCategory, { title: rowCategory, subtitle: rowSubtitle, items: [] });
    }
    grouped.get(rowCategory).items.push({
      rank: Number.isFinite(rowRank) && rowRank > 0 ? rowRank : null,
      name: rowName,
      aliases: rowAliases
    });
  }

  if (grouped.size === 0) {
    return {
      categories: [],
      error: 'Could not read any rows from CSV. Expected columns like: Rank, Name, Aliases'
    };
  }

  const builtCategories = [];
  let idxCounter = 0;
  for (const [, group] of grouped.entries()) {
    const sortedItems = [...group.items]
      .sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999))
      .slice(0, 15)
      .map((item, idx) => ({
        rank: idx + 1,
        name: item.name,
        aliases: item.aliases
      }));

    while (sortedItems.length < 15) {
      const nextRank = sortedItems.length + 1;
      sortedItems.push({ rank: nextRank, name: `Entry #${nextRank}`, aliases: [] });
    }

    builtCategories.push({
      id: `csv-${Date.now()}-${idxCounter++}-${Math.random().toString(36).slice(2, 6)}`,
      title: group.title,
      subtitle: group.subtitle,
      items: sortedItems,
      isCustom: true
    });
  }

  return { categories: builtCategories, error: null };
}

/**
 * Parses uploaded or pasted Top 15 list data.
 * Supports:
 * 1) JSON array of categories or a single category object
 * 2) CSV files (.csv or comma-separated rows with Rank, Name, Aliases or Category, Rank, Name, Aliases)
 * 3) Plain text / Markdown numbered lists
 */
function parseUploadedTop15Lists(rawContent, fallbackTitle = 'Uploaded Top 15 List') {
  const text = (rawContent || '').trim();
  if (!text) {
    return { categories: [], error: 'File or pasted text is empty.' };
  }

  // 1) Try JSON first
  if (text.startsWith('{') || text.startsWith('[')) {
    try {
      const parsed = JSON.parse(text);
      const rawListArray = Array.isArray(parsed) ? parsed : [parsed];
      const validCategories = [];

      for (let i = 0; i < rawListArray.length; i++) {
        const entry = rawListArray[i];
        if (!entry || !Array.isArray(entry.items) || entry.items.length === 0) continue;

        const cleanItems = entry.items.slice(0, 15).map((item, idx) => {
          if (typeof item === 'string') {
            const [namePart, aliasPart] = item.split('|');
            const aliases = aliasPart
              ? aliasPart.split(',').map((a) => a.trim()).filter(Boolean)
              : [];
            return { rank: idx + 1, name: namePart.trim(), aliases };
          }
          return {
            rank: Number(item.rank) || idx + 1,
            name: String(item.name || item.title || `Item #${idx + 1}`).trim(),
            aliases: Array.isArray(item.aliases) ? item.aliases.map(String) : []
          };
        });

        // Ensure 15 ranks exist
        while (cleanItems.length < 15) {
          const nextRank = cleanItems.length + 1;
          cleanItems.push({ rank: nextRank, name: `Bonus Entry #${nextRank}`, aliases: [] });
        }

        validCategories.push({
          id: `uploaded-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
          title: String(entry.title || `${fallbackTitle} #${i + 1}`).trim(),
          subtitle: String(entry.subtitle || 'Uploaded Custom Top 15 List').trim(),
          items: cleanItems.map((it, idx) => ({ ...it, rank: idx + 1 })),
          isCustom: true
        });
      }

      if (validCategories.length === 0) {
        return {
          categories: [],
          error: 'JSON did not contain any valid Top 15 categories with an "items" array.'
        };
      }
      return { categories: validCategories, error: null };
    } catch (jsonErr) {
      return { categories: [], error: `Invalid JSON format: ${jsonErr.message}` };
    }
  }

  // 2) Detect CSV file extension or CSV-formatted rows
  const isCsvFilename = /\.csv$/i.test(fallbackTitle);
  const nonEmptyLines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const looksLikeCsv =
    isCsvFilename ||
    (nonEmptyLines.length >= 2 &&
      nonEmptyLines.filter((l) => l.includes(',') && !/^\d+\.\s/.test(l)).length >=
        Math.min(3, nonEmptyLines.length));

  if (looksLikeCsv) {
    return parseCsvTop15Lists(text, fallbackTitle);
  }

  // 3) Otherwise parse plain text / numbered lines
  const lines = nonEmptyLines;
  let title = fallbackTitle.replace(/\.[^/.]+$/, '').trim() || 'Uploaded Top 15 List';
  let subtitle = 'Uploaded Custom Top 15 List';
  const itemLines = [];

  for (const line of lines) {
    if (/^title\s*:/i.test(line)) {
      title = line.replace(/^title\s*:/i, '').trim() || title;
      continue;
    }
    if (/^subtitle\s*:/i.test(line)) {
      subtitle = line.replace(/^subtitle\s*:/i, '').trim() || subtitle;
      continue;
    }
    itemLines.push(line);
  }

  if (itemLines.length === 0) {
    return { categories: [], error: 'No list items found.' };
  }

  const parsedItems = itemLines.slice(0, 15).map((rawLine, idx) => {
    const withoutRank = rawLine.replace(/^\s*\d+\s*[\).\:-]\s*/, '').trim();
    const [namePart, aliasPart] = withoutRank.split('|');
    const name = (namePart || withoutRank).trim();
    const aliases = aliasPart
      ? aliasPart.split(',').map((a) => a.trim()).filter(Boolean)
      : [];
    return {
      rank: idx + 1,
      name: name || `Item #${idx + 1}`,
      aliases
    };
  });

  while (parsedItems.length < 15) {
    const nextRank = parsedItems.length + 1;
    parsedItems.push({ rank: nextRank, name: `Entry #${nextRank}`, aliases: [] });
  }

  return {
    categories: [
      {
        id: `uploaded-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        subtitle,
        items: parsedItems,
        isCustom: true
      }
    ],
    error: null
  };
}

function getExpandedCandidatesForItem(item, customAliasRules = []) {
  const baseCandidates = [item.name, ...(item.aliases || [])];
  const baseNormSet = new Set(baseCandidates.map(normalizeText).filter(Boolean));

  const extraNames = [];
  for (const rule of customAliasRules) {
    const ruleCluster = [rule.canonical, ...(rule.aliases || [])];
    const overlapsWithItem = ruleCluster.some((term) => baseNormSet.has(normalizeText(term)));
    if (overlapsWithItem) {
      extraNames.push(...ruleCluster);
    }
  }

  const uniqueByNorm = new Map();
  for (const name of [...baseCandidates, ...extraNames]) {
    const norm = normalizeText(name);
    if (norm && !uniqueByNorm.has(norm)) {
      uniqueByNorm.set(norm, name);
    }
  }
  return Array.from(uniqueByNorm.values());
}

function levenshteinDistance(a, b) {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  const matrix = Array.from({ length: b.length + 1 }, (_, i) => [i]);
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  return matrix[b.length][a.length];
}

function matchGuessToCategory(rawGuess, categoryItems, customAliasRules = []) {
  const normGuess = normalizeText(rawGuess);
  if (!normGuess || normGuess.length < 1) return null;

  for (const item of categoryItems) {
    const candidateStrings = getExpandedCandidatesForItem(item, customAliasRules);
    const normalizedCandidates = candidateStrings.map(normalizeText);
    if (normalizedCandidates.includes(normGuess)) {
      return item;
    }
  }

  if (normGuess.length >= 4) {
    let bestMatch = null;
    let bestDistance = Infinity;

    for (const item of categoryItems) {
      const candidateStrings = getExpandedCandidatesForItem(item, customAliasRules);
      for (const cand of candidateStrings) {
        const normCand = normalizeText(cand);
        if (!normCand) continue;
        const maxLen = Math.max(normGuess.length, normCand.length);
        const allowedTypos = maxLen >= 8 ? 2 : 1;
        const dist = levenshteinDistance(normGuess, normCand);
        if (dist <= allowedTypos && dist < bestDistance) {
          bestDistance = dist;
          bestMatch = item;
        }
      }
    }
    if (bestMatch) return bestMatch;
  }

  return null;
}

function findDuplicateSubmission(rawGuess, existingSubmissions, categoryItems, customAliasRules = []) {
  const normGuess = normalizeText(rawGuess);
  const matchedItem = matchGuessToCategory(rawGuess, categoryItems, customAliasRules);

  for (const sub of existingSubmissions) {
    if (matchedItem && sub.matchedRank && matchedItem.rank === sub.matchedRank) {
      return sub;
    }
    const prevMatchedItem = matchGuessToCategory(sub.rawGuess, categoryItems, customAliasRules);
    if (matchedItem && prevMatchedItem && matchedItem.rank === prevMatchedItem.rank) {
      return sub;
    }
    if (normalizeText(sub.rawGuess) === normGuess) {
      return sub;
    }
  }
  return null;
}

function calculatePoints(rank, isDoubled) {
  let basePoints = -3;
  if (rank !== null && rank >= 1 && rank <= 10) {
    basePoints = rank;
  } else if (rank !== null && rank >= 11 && rank <= 15) {
    basePoints = -5;
  }
  return {
    basePoints,
    finalPoints: isDoubled ? basePoints * 2 : basePoints
  };
}

function checkAutoDoubleStatus(roundNumber, doublesRemaining, totalRounds = 12) {
  const roundsRemainingIncludingCurrent = totalRounds - roundNumber + 1;
  if (doublesRemaining <= 0) {
    return { forced: false, reason: 'none_left' };
  }
  if (doublesRemaining >= roundsRemainingIncludingCurrent) {
    return {
      forced: true,
      reason:
        roundsRemainingIncludingCurrent > 1
          ? `Auto-Double Applied! (${doublesRemaining} Doubles left with ${roundsRemainingIncludingCurrent} rounds remaining)`
          : 'Auto-Double Applied! (Final round with 1 Double remaining)'
    };
  }
  return { forced: false, reason: 'optional' };
}

function getTodayDateKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDateSeededFallbackCategories(dateKey, pool) {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  const source = pool.length >= 3 ? pool : BUILTIN_CATEGORIES;
  const chosen = [];
  const usedIndices = new Set();
  for (let i = 0; i < 3; i++) {
    let idx = (hash + i * 7) % source.length;
    while (usedIndices.has(idx) && usedIndices.size < source.length) {
      idx = (idx + 1) % source.length;
    }
    usedIndices.add(idx);
    chosen.push(source[idx]);
  }
  return chosen;
}

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

function getGeminiApiKey() {
  try {
    if (typeof process !== 'undefined' && process.env && process.env.VITE_GEMINI_API_KEY) {
      return process.env.VITE_GEMINI_API_KEY;
    }
  } catch (_) {}
  try {
    const metaEnv = new Function('try { return import.meta.env; } catch (e) { return null; }')();
    if (metaEnv && metaEnv.VITE_GEMINI_API_KEY) {
      return metaEnv.VITE_GEMINI_API_KEY;
    }
  } catch (_) {}
  return '';
}

function loadInitialAliasRules() {
  try {
    const saved = window.localStorage.getItem(ALIAS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Unable to read saved alias rules:', err);
  }
  return PRESET_ALIAS_RULES;
}

function loadSavedCustomLists() {
  try {
    const saved = window.localStorage.getItem(CUSTOM_LISTS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.map((c) => ({ ...c, isCustom: true }));
      }
    }
  } catch (err) {
    console.warn('Unable to read saved custom Top 15 lists:', err);
  }
  return [];
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Auth & Connection State
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  // Navigation & Game Mode State ('home' | 'local-setup' | 'online-lobby' | 'game')
  const [screen, setScreen] = useState('home');
  const [mode, setMode] = useState(null); // 'local' | 'online' | 'daily'

  // Daily Singleplayer Challenge State
  const [dailyPlayerName, setDailyPlayerName] = useState('');
  const [isLoadingDaily, setIsLoadingDaily] = useState(false);
  const [dailyError, setDailyError] = useState('');
  const [dailyLeaderboard, setDailyLeaderboard] = useState([]);
  const [copiedDailyShare, setCopiedDailyShare] = useState(false);

  // Categories Pool (Built-ins + Saved Custom/Uploaded Lists + AI lists)
  const [categoriesPool, setCategoriesPool] = useState(() => [
    ...loadSavedCustomLists(),
    ...BUILTIN_CATEGORIES
  ]);
  const [aiTopicInput, setAiTopicInput] = useState('');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiMessage, setAiMessage] = useState(null);

  // Upload / Paste Custom Top 15 Lists Modal State
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadTextInput, setUploadTextInput] = useState('');
  const [uploadStatus, setUploadStatus] = useState(null);

  // Local Setup State
  const [localDraftPlayers, setLocalDraftPlayers] = useState([
    { id: 'p1', name: 'Player 1', themeIndex: 0 },
    { id: 'p2', name: 'Player 2', themeIndex: 1 }
  ]);

  // Online Multiplayer State
  const [onlinePlayerName, setOnlinePlayerName] = useState('');
  const [joinRoomCodeInput, setJoinRoomCodeInput] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [onlineError, setOnlineError] = useState('');
  const [isConnectingRoom, setIsConnectingRoom] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Active Game State
  const [gameState, setGameState] = useState(null);

  // Custom Name Equivalence / Alias Settings State
  const [aliasRules, setAliasRules] = useState(loadInitialAliasRules);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [ruleInputText, setRuleInputText] = useState('');
  const [ruleFormError, setRuleFormError] = useState('');
  const [editingRuleId, setEditingRuleId] = useState(null);
  const [bulkImportText, setBulkImportText] = useState('');
  const [bulkStatusMsg, setBulkStatusMsg] = useState(null);

  // Active Turn UI Inputs
  const [guessInput, setGuessInput] = useState('');
  const [doubleToggle, setDoubleToggle] = useState(false);
  const [turnError, setTurnError] = useState('');
  const [isSubmittingTurn, setIsSubmittingTurn] = useState(false);

  // Rules Modal
  const [showRulesModal, setShowRulesModal] = useState(false);

  // --------------------------------------------------------------------------
  // 1. FIREBASE AUTHENTICATION
  // --------------------------------------------------------------------------
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          try {
            await signInWithCustomToken(auth, __initial_auth_token);
            return;
          } catch (tokenErr) {
            // Custom tokens only match the Firebase project that issued them;
            // fall back to anonymous sign-in on a different project (such as Tension).
            if (tokenErr?.code !== 'auth/custom-token-mismatch') {
              console.warn('Custom token sign-in failed, falling back to anonymous:', tokenErr);
            }
          }
        }
        await signInAnonymously(auth);
      } catch (err) {
        console.error('Auth error:', err);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // --------------------------------------------------------------------------
  // 2. FIRESTORE REAL-TIME ROOM LISTENER (Online Mode)
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!user || mode !== 'online' || !roomCode) return;

    const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'rooms', roomCode);
    const unsubscribe = onSnapshot(
      roomRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          setGameState(data);
          if (Array.isArray(data.aliasRules)) {
            setAliasRules(data.aliasRules);
            try {
              window.localStorage.setItem(ALIAS_STORAGE_KEY, JSON.stringify(data.aliasRules));
            } catch (_) {}
          }
          if (data.status === 'playing' || data.status === 'reveal' || data.status === 'finished') {
            setScreen('game');
          } else if (data.status === 'lobby') {
            setScreen('online-lobby');
          }
        } else {
          setOnlineError('Room no longer exists.');
          setScreen('home');
          setRoomCode('');
        }
      },
      (err) => {
        console.error('Firestore listener error:', err);
        setOnlineError('Connection error with game room.');
      }
    );

    return () => unsubscribe();
  }, [user, mode, roomCode]);

  // --------------------------------------------------------------------------
  // 3. SYNC AUTO-DOUBLE STATE WHEN ACTIVE PLAYER CHANGES
  // --------------------------------------------------------------------------
  const activePlayer = useMemo(() => {
    if (!gameState || gameState.status !== 'playing') return null;
    const currentTurnPlayerId = gameState.turnOrder[gameState.currentTurnIndex];
    return gameState.players.find((p) => p.id === currentTurnPlayerId) || null;
  }, [gameState]);

  const autoDoubleInfo = useMemo(() => {
    if (!gameState || !activePlayer) return { forced: false, reason: 'none' };
    return checkAutoDoubleStatus(
      gameState.currentRound,
      activePlayer.doublesRemaining,
      gameState.totalRounds || 12
    );
  }, [gameState, activePlayer]);

  useEffect(() => {
    if (!activePlayer || !gameState || gameState.status !== 'playing') return;
    if (autoDoubleInfo.forced) {
      setDoubleToggle(true);
    } else {
      setDoubleToggle(false);
    }
    setGuessInput('');
    setTurnError('');
  }, [activePlayer?.id, gameState?.currentRound, gameState?.status, autoDoubleInfo.forced]);

  // --------------------------------------------------------------------------
  // 3B. CUSTOM TOP 15 LIST UPLOAD / PASTE HANDLERS
  // --------------------------------------------------------------------------
  const saveCustomListsToStorage = (allPool) => {
    const customOnly = allPool.filter((c) => c.isCustom);
    try {
      window.localStorage.setItem(CUSTOM_LISTS_STORAGE_KEY, JSON.stringify(customOnly));
    } catch (err) {
      console.warn('Unable to persist custom lists:', err);
    }
  };

  const addParsedCategoriesToPool = async (newCats) => {
    const updatedPool = [...newCats, ...categoriesPool];
    setCategoriesPool(updatedPool);
    saveCustomListsToStorage(updatedPool);

    if (mode === 'online' && roomCode && user && gameState?.status === 'lobby') {
      try {
        const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'rooms', roomCode);
        await updateDoc(roomRef, { categories: updatedPool.slice(0, 12) });
      } catch (err) {
        console.error('Failed to sync custom categories to room:', err);
      }
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const content = await file.text();
    const { categories, error } = parseUploadedTop15Lists(content, file.name);
    if (error) {
      setUploadStatus({ type: 'error', text: error });
      return;
    }
    await addParsedCategoriesToPool(categories);
    setUploadStatus({
      type: 'success',
      text: `Added ${categories.length} Top 15 list(s) from "${file.name}"!`
    });
    e.target.value = '';
  };

  const handleImportPastedList = async (e) => {
    e.preventDefault();
    const { categories, error } = parseUploadedTop15Lists(uploadTextInput, 'Pasted Top 15 List');
    if (error) {
      setUploadStatus({ type: 'error', text: error });
      return;
    }
    await addParsedCategoriesToPool(categories);
    setUploadTextInput('');
    setUploadStatus({
      type: 'success',
      text: `Added ${categories.length} Top 15 list(s) to the pool!`
    });
  };

  const handleDownloadSampleCsv = () => {
    const sampleCsv = [
      'Category,Rank,Name,Aliases',
      '"Top 15 Pizza Toppings",1,"Pepperoni","pep"',
      '"Top 15 Pizza Toppings",2,"Mushrooms","shrooms"',
      '"Top 15 Pizza Toppings",3,"Onions","red onions"',
      '"Top 15 Pizza Toppings",4,"Sausage","italian sausage"',
      '"Top 15 Pizza Toppings",5,"Bacon",""',
      '"Top 15 Pizza Toppings",6,"Black Olives","olives"',
      '"Top 15 Pizza Toppings",7,"Green Peppers","bell peppers"',
      '"Top 15 Pizza Toppings",8,"Pineapple","ham and pineapple"',
      '"Top 15 Pizza Toppings",9,"Spinach",""',
      '"Top 15 Pizza Toppings",10,"Jalapenos","jalapeno"',
      '"Top 15 Pizza Toppings",11,"Extra Cheese",""',
      '"Top 15 Pizza Toppings",12,"BBQ Chicken",""',
      '"Top 15 Pizza Toppings",13,"Garlic","roasted garlic"',
      '"Top 15 Pizza Toppings",14,"Anchovies",""',
      '"Top 15 Pizza Toppings",15,"Ham","canadian bacon"'
    ].join('\n');

    const blob = new Blob([sampleCsv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'sample_top15_lists.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleRemoveCustomCategory = (catId) => {
    const updatedPool = categoriesPool.filter((c) => c.id !== catId);
    setCategoriesPool(updatedPool);
    saveCustomListsToStorage(updatedPool);
  };

  // --------------------------------------------------------------------------
  // 3C. CUSTOM ALIAS EQUIVALENCE MANAGEMENT ("Name = Alias1, Alias2")
  // --------------------------------------------------------------------------
  const persistAliasRules = async (nextRules) => {
    setAliasRules(nextRules);
    try {
      window.localStorage.setItem(ALIAS_STORAGE_KEY, JSON.stringify(nextRules));
    } catch (err) {
      console.warn('Could not save alias rules to localStorage:', err);
    }

    if (mode === 'online' && roomCode && user) {
      try {
        const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'rooms', roomCode);
        await updateDoc(roomRef, { aliasRules: nextRules });
      } catch (err) {
        console.error('Failed to sync alias rules to online room:', err);
      }
    }
  };

  const handleSaveSingleRule = async (e) => {
    e.preventDefault();
    const parsed = parseEquivalenceRuleLine(ruleInputText);
    if (parsed.error) {
      setRuleFormError(parsed.error);
      return;
    }

    setRuleFormError('');
    let nextRules;
    if (editingRuleId) {
      nextRules = aliasRules.map((r) =>
        r.id === editingRuleId
          ? { ...r, canonical: parsed.canonical, aliases: parsed.aliases }
          : r
      );
      setEditingRuleId(null);
    } else {
      const existingIdx = aliasRules.findIndex(
        (r) => normalizeText(r.canonical) === normalizeText(parsed.canonical)
      );
      if (existingIdx >= 0) {
        const mergedAliases = Array.from(
          new Set([...aliasRules[existingIdx].aliases, ...parsed.aliases])
        );
        nextRules = aliasRules.map((r, idx) =>
          idx === existingIdx ? { ...r, aliases: mergedAliases } : r
        );
      } else {
        nextRules = [
          {
            id: `alias-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            canonical: parsed.canonical,
            aliases: parsed.aliases
          },
          ...aliasRules
        ];
      }
    }

    setRuleInputText('');
    await persistAliasRules(nextRules);
  };

  const handleStartEditRule = (rule) => {
    setEditingRuleId(rule.id);
    setRuleInputText(formatEquivalenceRuleLine(rule));
    setRuleFormError('');
  };

  const handleDeleteRule = async (ruleId) => {
    if (editingRuleId === ruleId) {
      setEditingRuleId(null);
      setRuleInputText('');
      setRuleFormError('');
    }
    const nextRules = aliasRules.filter((r) => r.id !== ruleId);
    await persistAliasRules(nextRules);
  };

  const handleApplyBulkRules = async () => {
    const lines = bulkImportText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length === 0) {
      setBulkStatusMsg({ type: 'error', text: 'Paste one or more "Name = Alias" lines first.' });
      return;
    }

    let workingRules = [...aliasRules];
    let addedOrUpdated = 0;
    let skipped = 0;

    for (const line of lines) {
      const parsed = parseEquivalenceRuleLine(line);
      if (parsed.error) {
        skipped++;
        continue;
      }
      const existingIdx = workingRules.findIndex(
        (r) => normalizeText(r.canonical) === normalizeText(parsed.canonical)
      );
      if (existingIdx >= 0) {
        const merged = Array.from(
          new Set([...workingRules[existingIdx].aliases, ...parsed.aliases])
        );
        workingRules[existingIdx] = { ...workingRules[existingIdx], aliases: merged };
      } else {
        workingRules = [
          {
            id: `alias-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            canonical: parsed.canonical,
            aliases: parsed.aliases
          },
          ...workingRules
        ];
      }
      addedOrUpdated++;
    }

    await persistAliasRules(workingRules);
    setBulkImportText('');
    setBulkStatusMsg({
      type: addedOrUpdated > 0 ? 'success' : 'error',
      text: `Saved ${addedOrUpdated} rule(s)${skipped > 0 ? `, skipped ${skipped} invalid line(s)` : ''}.`
    });
  };

  const handleRestorePresetAliases = async () => {
    const merged = [...aliasRules];
    for (const preset of PRESET_ALIAS_RULES) {
      const exists = merged.some(
        (r) => normalizeText(r.canonical) === normalizeText(preset.canonical)
      );
      if (!exists) {
        merged.push({ ...preset, id: `preset-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` });
      }
    }
    await persistAliasRules(merged);
    setBulkStatusMsg({ type: 'success', text: 'Starter presets restored.' });
  };

  // --------------------------------------------------------------------------
  // 4. AI CATEGORY GENERATOR (GEMINI API)
  // --------------------------------------------------------------------------
  const handleGenerateAiCategory = async () => {
    const topic = aiTopicInput.trim();
    if (!topic) return;
    setIsGeneratingAi(true);
    setAiMessage(null);

    const prompt = `Generate an accurate, well-known Top 15 ranked list for the trivia category: "${topic}".
Return strictly valid JSON matching the schema. Rank 1 must be #1 on the list down to Rank 15. Include 1-3 common short aliases or nicknames per item for trivia answer matching.`;

    const payload = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            title: { type: 'STRING' },
            subtitle: { type: 'STRING' },
            items: {
              type: 'ARRAY',
              items: {
                type: 'OBJECT',
                properties: {
                  rank: { type: 'INTEGER' },
                  name: { type: 'STRING' },
                  aliases: {
                    type: 'ARRAY',
                    items: { type: 'STRING' }
                  }
                },
                required: ['rank', 'name', 'aliases']
              }
            }
          },
          required: ['title', 'subtitle', 'items']
        }
      }
    };

    try {
      const apiKey = getGeminiApiKey();
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

      let response = null;
      let delay = 1000;
      for (let attempt = 0; attempt < 4; attempt++) {
        response = await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (response.ok) break;
        await new Promise((r) => setTimeout(r, delay));
        delay *= 2;
      }

      if (!response || !response.ok) {
        throw new Error('Failed to reach AI service.');
      }

      const result = await response.json();
      const rawJson = result?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawJson) throw new Error('Empty AI response.');

      const parsed = JSON.parse(rawJson);
      if (!parsed.items || parsed.items.length < 15) {
        throw new Error('Generated list did not have 15 items.');
      }

      const normalizedItems = parsed.items
        .slice(0, 15)
        .map((item, idx) => ({
          rank: idx + 1,
          name: item.name,
          aliases: Array.isArray(item.aliases) ? item.aliases : []
        }));

      const newCat = {
        id: `ai-${Date.now()}`,
        title: parsed.title || `Top 15 ${topic}`,
        subtitle: parsed.subtitle || 'AI Generated Trivia List',
        items: normalizedItems,
        isCustom: true
      };

      const updatedPool = [newCat, ...categoriesPool];
      setCategoriesPool(updatedPool);
      saveCustomListsToStorage(updatedPool);
      setAiTopicInput('');
      setAiMessage({
        type: 'success',
        text: `Added "${newCat.title}" to the game pool!`
      });
    } catch (err) {
      setAiMessage({
        type: 'error',
        text: 'Could not generate category right now. Try another topic or upload a list!'
      });
    } finally {
      setIsGeneratingAi(false);
    }
  };

  // --------------------------------------------------------------------------
  // 5. LOCAL PASS & PLAY SETUP HANDLERS
  // --------------------------------------------------------------------------
  const addLocalPlayer = () => {
    if (localDraftPlayers.length >= 8) return;
    const nextIdx = localDraftPlayers.length;
    setLocalDraftPlayers([
      ...localDraftPlayers,
      {
        id: `local-${Date.now()}-${nextIdx}`,
        name: `Player ${nextIdx + 1}`,
        themeIndex: nextIdx % PLAYER_THEMES.length
      }
    ]);
  };

  const removeLocalPlayer = (id) => {
    if (localDraftPlayers.length <= 2) return;
    setLocalDraftPlayers(localDraftPlayers.filter((p) => p.id !== id));
  };

  const updateLocalPlayer = (id, updates) => {
    setLocalDraftPlayers(
      localDraftPlayers.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
  };

  const startLocalGame = () => {
    const customCats = categoriesPool.filter((c) => c.isCustom);
    const builtinCats = categoriesPool.filter((c) => !c.isCustom).sort(() => Math.random() - 0.5);
    const chosenCategories = [...customCats, ...builtinCats].slice(0, 12);

    const players = localDraftPlayers.map((p, idx) => ({
      id: p.id,
      name: p.name.trim() || `Player ${idx + 1}`,
      themeIndex: p.themeIndex,
      score: 0,
      doublesRemaining: 2,
      maxDoubles: 2,
      history: []
    }));

    const initialTurnOrder = players.map((p) => p.id);

    setGameState({
      mode: 'local',
      status: 'playing',
      currentRound: 1,
      totalRounds: 12,
      categories: chosenCategories,
      players,
      turnOrder: initialTurnOrder,
      currentTurnIndex: 0,
      roundSubmissions: []
    });
    setMode('local');
    setScreen('game');
  };

  // --------------------------------------------------------------------------
  // 5B. DAILY SINGLEPLAYER CHALLENGE (3 ROUNDS, 1 MANDATORY 2x, SHARED DAILY AI LISTS)
  // --------------------------------------------------------------------------
  const generateThreeDailyCategoriesViaAi = async (dateKey) => {
    const apiKey = getGeminiApiKey();
    if (!apiKey) return null;

    const prompt = `Generate 3 distinct, fun, well-known Top 15 ranked trivia lists for the Daily Challenge on ${dateKey} (e.g., one pop culture/entertainment, one geography/world facts, and one sports/food/science topic).
Return strictly valid JSON matching the schema. Each category must have exactly 15 items ranked 1 to 15, with 1-3 common short aliases or nicknames per item for trivia answer matching.`;

    const payload = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            categories: {
              type: 'ARRAY',
              items: {
                type: 'OBJECT',
                properties: {
                  title: { type: 'STRING' },
                  subtitle: { type: 'STRING' },
                  items: {
                    type: 'ARRAY',
                    items: {
                      type: 'OBJECT',
                      properties: {
                        rank: { type: 'INTEGER' },
                        name: { type: 'STRING' },
                        aliases: {
                          type: 'ARRAY',
                          items: { type: 'STRING' }
                        }
                      },
                      required: ['rank', 'name', 'aliases']
                    }
                  }
                },
                required: ['title', 'subtitle', 'items']
              }
            }
          },
          required: ['categories']
        }
      }
    };

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

    let response = null;
    let delay = 1000;
    for (let attempt = 0; attempt < 3; attempt++) {
      response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (response.ok) break;
      await new Promise((r) => setTimeout(r, delay));
      delay *= 2;
    }

    if (!response || !response.ok) return null;

    const result = await response.json();
    const rawJson = result?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawJson) return null;

    const parsed = JSON.parse(rawJson);
    if (!Array.isArray(parsed.categories) || parsed.categories.length < 3) return null;

    return parsed.categories.slice(0, 3).map((cat, cIdx) => ({
      id: `daily-${dateKey}-${cIdx}`,
      title: cat.title || `Daily Top 15 #${cIdx + 1}`,
      subtitle: cat.subtitle || `Daily Challenge • ${dateKey}`,
      items: (cat.items || []).slice(0, 15).map((item, idx) => ({
        rank: idx + 1,
        name: item.name,
        aliases: Array.isArray(item.aliases) ? item.aliases : []
      }))
    }));
  };

  const handleStartDailySolo = async () => {
    setIsLoadingDaily(true);
    setDailyError('');
    const dateKey = getTodayDateKey();
    const cleanName = (dailyPlayerName || onlinePlayerName || 'Solo Challenger').trim() || 'Solo Challenger';

    try {
      let dailyCategories = null;
      let isAiGenerated = false;

      if (user) {
        const dailyDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'daily_challenges', dateKey);
        const existingSnap = await getDoc(dailyDocRef);

        if (existingSnap.exists() && Array.isArray(existingSnap.data().categories) && existingSnap.data().categories.length >= 3) {
          dailyCategories = existingSnap.data().categories.slice(0, 3);
          isAiGenerated = Boolean(existingSnap.data().isAiGenerated);
        } else {
          const aiCats = await generateThreeDailyCategoriesViaAi(dateKey);
          if (aiCats && aiCats.length === 3) {
            dailyCategories = aiCats;
            isAiGenerated = true;
          } else {
            dailyCategories = getDateSeededFallbackCategories(dateKey, BUILTIN_CATEGORIES);
            isAiGenerated = false;
          }

          await setDoc(dailyDocRef, {
            dateKey,
            categories: dailyCategories,
            isAiGenerated,
            createdAt: Date.now()
          });
        }
      } else {
        const aiCats = await generateThreeDailyCategoriesViaAi(dateKey);
        if (aiCats && aiCats.length === 3) {
          dailyCategories = aiCats;
          isAiGenerated = true;
        } else {
          dailyCategories = getDateSeededFallbackCategories(dateKey, BUILTIN_CATEGORIES);
        }
      }

      const soloPlayer = {
        id: user?.uid || 'solo-player',
        name: cleanName,
        themeIndex: 0,
        score: 0,
        doublesRemaining: 1,
        maxDoubles: 1,
        history: []
      };

      setDailyLeaderboard([]);
      setGameState({
        mode: 'daily',
        dailyDateKey: dateKey,
        dailyIsAi: isAiGenerated,
        status: 'playing',
        currentRound: 1,
        totalRounds: 3,
        categories: dailyCategories,
        players: [soloPlayer],
        turnOrder: [soloPlayer.id],
        currentTurnIndex: 0,
        roundSubmissions: []
      });
      setMode('daily');
      setScreen('game');
    } catch (err) {
      console.error('Daily challenge load error:', err);
      const fallbackCats = getDateSeededFallbackCategories(dateKey, BUILTIN_CATEGORIES);
      const soloPlayer = {
        id: user?.uid || 'solo-player',
        name: cleanName,
        themeIndex: 0,
        score: 0,
        doublesRemaining: 1,
        maxDoubles: 1,
        history: []
      };
      setGameState({
        mode: 'daily',
        dailyDateKey: dateKey,
        dailyIsAi: false,
        status: 'playing',
        currentRound: 1,
        totalRounds: 3,
        categories: fallbackCats,
        players: [soloPlayer],
        turnOrder: [soloPlayer.id],
        currentTurnIndex: 0,
        roundSubmissions: []
      });
      setMode('daily');
      setScreen('game');
    } finally {
      setIsLoadingDaily(false);
    }
  };

  // Listen to today's Daily Solo leaderboard when playing or finished in daily mode
  useEffect(() => {
    if (!user || mode !== 'daily' || !gameState?.dailyDateKey) return;
    const scoreDocRef = doc(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'daily_leaderboards',
      gameState.dailyDateKey
    );
    const unsubscribe = onSnapshot(
      scoreDocRef,
      (snap) => {
        if (snap.exists() && Array.isArray(snap.data().entries)) {
          const sorted = [...snap.data().entries].sort((a, b) => b.score - a.score);
          setDailyLeaderboard(sorted);
        }
      },
      (err) => console.warn('Daily leaderboard listener:', err)
    );
    return () => unsubscribe();
  }, [user, mode, gameState?.dailyDateKey]);

  const recordDailySoloResult = async (finalState) => {
    if (!user || finalState.mode !== 'daily' || !finalState.dailyDateKey) return;
    const player = finalState.players[0];
    if (!player) return;

    try {
      const scoreDocRef = doc(
        db,
        'artifacts',
        appId,
        'public',
        'data',
        'daily_leaderboards',
        finalState.dailyDateKey
      );
      const snap = await getDoc(scoreDocRef);
      const existingEntries = snap.exists() && Array.isArray(snap.data().entries)
        ? snap.data().entries
        : [];

      const filtered = existingEntries.filter((e) => e.playerId !== player.id);
      const updatedEntries = [
        ...filtered,
        {
          playerId: player.id,
          name: player.name,
          score: player.score,
          completedAt: Date.now()
        }
      ].sort((a, b) => b.score - a.score);

      await setDoc(scoreDocRef, {
        dateKey: finalState.dailyDateKey,
        entries: updatedEntries
      });
    } catch (err) {
      console.warn('Could not save daily solo score:', err);
    }
  };

  const handleCopyDailyShare = () => {
    if (!gameState || mode !== 'daily') return;
    const player = gameState.players[0];
    const roundSummary = player.history
      .map((h) => {
        const rankBadge = h.matchedRank
          ? h.matchedRank <= 10
            ? `✅ #${h.matchedRank}`
            : `⚠️ #${h.matchedRank}`
          : '❌ Miss';
        const mult = h.isDoubled ? ' (2x)' : '';
        const pts = h.finalPoints > 0 ? `+${h.finalPoints}` : `${h.finalPoints}`;
        return `R${h.round}: ${rankBadge}${mult} → ${pts}`;
      })
      .join('\n');

    const shareText = `🏆 Top 15 Showdown — Daily Solo (${gameState.dailyDateKey})\nScore: ${player.score} pts\n${roundSummary}`;
    navigator.clipboard?.writeText(shareText);
    setCopiedDailyShare(true);
    setTimeout(() => setCopiedDailyShare(false), 2200);
  };

  // --------------------------------------------------------------------------
  // 6. ONLINE MULTIPLAYER ROOM HANDLERS
  // --------------------------------------------------------------------------
  const handleCreateOnlineRoom = async () => {
    if (!user) return;
    const cleanName = onlinePlayerName.trim() || 'Host';
    setIsConnectingRoom(true);
    setOnlineError('');

    try {
      const code = generateRoomCode();
      const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'rooms', code);

      const newRoom = {
        roomCode: code,
        hostId: user.uid,
        status: 'lobby',
        currentRound: 1,
        totalRounds: 12,
        categories: [],
        players: [
          {
            id: user.uid,
            name: cleanName,
            themeIndex: 0,
            score: 0,
            doublesRemaining: 2,
            maxDoubles: 2,
            history: []
          }
        ],
        turnOrder: [],
        currentTurnIndex: 0,
        roundSubmissions: [],
        createdAt: Date.now()
      };

      await setDoc(roomRef, newRoom);
      setMode('online');
      setRoomCode(code);
      setGameState(newRoom);
      setScreen('online-lobby');
    } catch (err) {
      console.error('Create room error:', err);
      setOnlineError('Failed to create room. Check Firebase config or try Local Pass & Play.');
    } finally {
      setIsConnectingRoom(false);
    }
  };

  const handleJoinOnlineRoom = async () => {
    if (!user) return;
    const code = joinRoomCodeInput.trim().toUpperCase();
    const cleanName = onlinePlayerName.trim() || 'Player';
    if (code.length !== 4) {
      setOnlineError('Please enter a 4-letter room code.');
      return;
    }

    setIsConnectingRoom(true);
    setOnlineError('');

    try {
      const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'rooms', code);
      const snap = await getDoc(roomRef);

      if (!snap.exists()) {
        setOnlineError(`Room "${code}" not found.`);
        setIsConnectingRoom(false);
        return;
      }

      const data = snap.data();
      const alreadyIn = data.players.some((p) => p.id === user.uid);

      if (!alreadyIn) {
        if (data.status !== 'lobby') {
          setOnlineError('This game has already started.');
          setIsConnectingRoom(false);
          return;
        }
        if (data.players.length >= 8) {
          setOnlineError('Room is full (max 8 players).');
          setIsConnectingRoom(false);
          return;
        }

        const usedThemes = new Set(data.players.map((p) => p.themeIndex));
        let nextTheme = 0;
        for (let i = 0; i < PLAYER_THEMES.length; i++) {
          if (!usedThemes.has(i)) {
            nextTheme = i;
            break;
          }
        }

        const updatedPlayers = [
          ...data.players,
          {
            id: user.uid,
            name: cleanName,
            themeIndex: nextTheme,
            score: 0,
            doublesRemaining: 2,
            maxDoubles: 2,
            history: []
          }
        ];

        await updateDoc(roomRef, { players: updatedPlayers });
      }

      setMode('online');
      setRoomCode(code);
    } catch (err) {
      console.error('Join room error:', err);
      setOnlineError('Failed to join room.');
    } finally {
      setIsConnectingRoom(false);
    }
  };

  const handleCycleOnlineTheme = async () => {
    if (!user || !gameState || mode !== 'online') return;
    const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'rooms', roomCode);
    const updatedPlayers = gameState.players.map((p) => {
      if (p.id === user.uid) {
        return { ...p, themeIndex: (p.themeIndex + 1) % PLAYER_THEMES.length };
      }
      return p;
    });
    await updateDoc(roomRef, { players: updatedPlayers });
  };

  const startOnlineGame = async () => {
    if (!user || !gameState || gameState.hostId !== user.uid) return;
    if (gameState.players.length < 2) return;

    const customCats = categoriesPool.filter((c) => c.isCustom);
    const builtinCats = categoriesPool.filter((c) => !c.isCustom).sort(() => Math.random() - 0.5);
    const chosenCategories = [...customCats, ...builtinCats].slice(0, 12);

    const initialTurnOrder = gameState.players.map((p) => p.id);
    const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'rooms', roomCode);

    await updateDoc(roomRef, {
      status: 'playing',
      currentRound: 1,
      categories: chosenCategories,
      turnOrder: initialTurnOrder,
      currentTurnIndex: 0,
      roundSubmissions: []
    });
  };

  // --------------------------------------------------------------------------
  // 7. CORE GAMEPLAY: SUBMIT GUESS, REVEAL & NEXT ROUND
  // --------------------------------------------------------------------------
  const handleSubmitGuess = async (e) => {
    e.preventDefault();
    if (!gameState || gameState.status !== 'playing' || !activePlayer) return;

    if (mode === 'online' && user?.uid !== activePlayer.id) {
      setTurnError("It's not your turn!");
      return;
    }

    const raw = guessInput.trim();
    if (!raw) {
      setTurnError('Please enter an answer before locking in!');
      return;
    }

    const currentCategory = gameState.categories[gameState.currentRound - 1];

    const duplicateSub = findDuplicateSubmission(
      raw,
      gameState.roundSubmissions,
      currentCategory.items,
      aliasRules
    );

    if (duplicateSub) {
      const dupePlayer = gameState.players.find((p) => p.id === duplicateSub.playerId);
      setTurnError(
        `Already claimed by ${dupePlayer?.name || 'another player'} ("${duplicateSub.rawGuess}")! Pick something else.`
      );
      return;
    }

    setIsSubmittingTurn(true);
    setTurnError('');

    try {
      const matchedItem = matchGuessToCategory(raw, currentCategory.items, aliasRules);
      const matchedRank = matchedItem ? matchedItem.rank : null;
      const matchedCanonicalName = matchedItem ? matchedItem.name : null;

      const autoStatus = checkAutoDoubleStatus(
        gameState.currentRound,
        activePlayer.doublesRemaining,
        gameState.totalRounds || 12
      );
      const isDoubled =
        activePlayer.doublesRemaining > 0 && (autoStatus.forced || doubleToggle);

      const { basePoints, finalPoints } = calculatePoints(matchedRank, isDoubled);

      const newSubmission = {
        playerId: activePlayer.id,
        rawGuess: raw,
        matchedRank,
        matchedCanonicalName,
        isDoubled,
        basePoints,
        finalPoints
      };

      const updatedSubmissions = [...gameState.roundSubmissions, newSubmission];
      const isLastPlayerInRound = updatedSubmissions.length >= gameState.players.length;

      let updatedPlayers = gameState.players;
      let nextStatus = 'playing';
      let nextTurnIndex = gameState.currentTurnIndex + 1;

      if (isLastPlayerInRound) {
        nextStatus = 'reveal';
        updatedPlayers = gameState.players.map((player) => {
          const sub = updatedSubmissions.find((s) => s.playerId === player.id);
          if (!sub) return player;
          return {
            ...player,
            score: player.score + sub.finalPoints,
            doublesRemaining: sub.isDoubled
              ? Math.max(0, player.doublesRemaining - 1)
              : player.doublesRemaining,
            history: [
              ...player.history,
              {
                round: gameState.currentRound,
                categoryTitle: currentCategory.title,
                rawGuess: sub.rawGuess,
                matchedRank: sub.matchedRank,
                matchedCanonicalName: sub.matchedCanonicalName,
                isDoubled: sub.isDoubled,
                basePoints: sub.basePoints,
                finalPoints: sub.finalPoints
              }
            ]
          };
        });
      }

      if (mode === 'local' || mode === 'daily') {
        setGameState({
          ...gameState,
          status: nextStatus,
          players: updatedPlayers,
          currentTurnIndex: nextTurnIndex,
          roundSubmissions: updatedSubmissions
        });
      } else {
        const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'rooms', roomCode);
        await updateDoc(roomRef, {
          status: nextStatus,
          players: updatedPlayers,
          currentTurnIndex: nextTurnIndex,
          roundSubmissions: updatedSubmissions
        });
      }

      setGuessInput('');
    } catch (err) {
      console.error('Submit turn error:', err);
      setTurnError('Error submitting answer. Try again.');
    } finally {
      setIsSubmittingTurn(false);
    }
  };

  const handleAdvanceFromReveal = async () => {
    if (!gameState || gameState.status !== 'reveal') return;

    const isFinalRound = gameState.currentRound >= gameState.totalRounds;

    if (isFinalRound) {
      if (mode === 'local' || mode === 'daily') {
        const finishedState = { ...gameState, status: 'finished' };
        setGameState(finishedState);
        if (mode === 'daily') {
          await recordDailySoloResult(finishedState);
        }
      } else {
        const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'rooms', roomCode);
        await updateDoc(roomRef, { status: 'finished' });
      }
      return;
    }

    const rotatedTurnOrder = [
      ...gameState.turnOrder.slice(1),
      gameState.turnOrder[0]
    ];

    const nextStateUpdates = {
      status: 'playing',
      currentRound: gameState.currentRound + 1,
      turnOrder: rotatedTurnOrder,
      currentTurnIndex: 0,
      roundSubmissions: []
    };

    if (mode === 'local' || mode === 'daily') {
      setGameState({ ...gameState, ...nextStateUpdates });
    } else {
      const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'rooms', roomCode);
      await updateDoc(roomRef, nextStateUpdates);
    }
  };

  const handlePlayAgain = async () => {
    if (!gameState) return;
    if (mode === 'daily') {
      await handleStartDailySolo();
      return;
    }

    const customCats = categoriesPool.filter((c) => c.isCustom);
    const builtinCats = categoriesPool.filter((c) => !c.isCustom).sort(() => Math.random() - 0.5);
    const chosenCategories = [...customCats, ...builtinCats].slice(0, 12);

    const resetPlayers = gameState.players.map((p) => ({
      ...p,
      score: 0,
      doublesRemaining: 2,
      maxDoubles: 2,
      history: []
    }));

    const resetUpdates = {
      status: 'playing',
      currentRound: 1,
      categories: chosenCategories,
      players: resetPlayers,
      turnOrder: resetPlayers.map((p) => p.id),
      currentTurnIndex: 0,
      roundSubmissions: []
    };

    if (mode === 'local') {
      setGameState({ ...gameState, ...resetUpdates });
    } else {
      const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'rooms', roomCode);
      await updateDoc(roomRef, resetUpdates);
    }
  };

  const copyRoomCode = () => {
    if (!roomCode) return;
    navigator.clipboard?.writeText(roomCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // --------------------------------------------------------------------------
  // RENDER HELPERS & MODALS
  // --------------------------------------------------------------------------
  const getTheme = (themeIndex) => PLAYER_THEMES[themeIndex % PLAYER_THEMES.length];

  const customCategoriesInPool = useMemo(
    () => categoriesPool.filter((c) => c.isCustom),
    [categoriesPool]
  );

  const renderUploadModal = () => {
    if (!showUploadModal) return null;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4">
        <div className="bg-slate-900 border border-amber-500/35 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-amber-500/20 rounded-xl text-amber-400">
                <Upload className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-white">Upload or Paste Top 15 Lists</h2>
                <p className="text-xs text-slate-400">
                  Upload a <span className="font-mono text-emerald-300">.csv</span>,{' '}
                  <span className="font-mono text-amber-300">.json</span>, or{' '}
                  <span className="font-mono text-amber-300">.txt</span> file, or paste a list #1–#15.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowUploadModal(false);
                setUploadStatus(null);
              }}
              className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* File Upload Dropzone + Sample CSV Download */}
          <div className="space-y-2.5">
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-700 hover:border-emerald-400/70 bg-slate-950/80 rounded-2xl p-5 cursor-pointer transition text-center">
              <FileText className="w-7 h-7 text-emerald-400 mb-2" />
              <span className="text-sm font-bold text-white">
                Choose a .CSV, .JSON, or .TXT file
              </span>
              <span className="text-xs text-slate-400 mt-1">
                CSV columns supported: <span className="font-mono text-slate-300">Category, Rank, Name, Aliases</span> (or <span className="font-mono text-slate-300">Rank, Name, Aliases</span>)
              </span>
              <input
                type="file"
                accept=".csv,text/csv,.json,.txt,.md"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            <div className="flex items-center justify-between bg-slate-950/90 border border-slate-800 rounded-xl px-3.5 py-2 text-xs">
              <span className="text-slate-400">
                Need a spreadsheet template? You can put multiple Top 15 categories in one CSV!
              </span>
              <button
                type="button"
                onClick={handleDownloadSampleCsv}
                className="text-emerald-400 hover:text-emerald-300 font-bold shrink-0 ml-2 underline"
              >
                Download Sample .CSV
              </button>
            </div>
          </div>

          {/* Paste List Form */}
          <form onSubmit={handleImportPastedList} className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-extrabold uppercase tracking-wider text-indigo-300">
                Or Paste a Top 15 List
              </label>
              <button
                type="button"
                onClick={() =>
                  setUploadTextInput(
                    `Title: Top 15 Pizza Toppings\nSubtitle: Classic pizzeria favorites\n1. Pepperoni | pep\n2. Mushrooms | shrooms\n3. Onions\n4. Sausage | italian sausage\n5. Bacon\n6. Black Olives | olives\n7. Green Peppers | bell peppers\n8. Pineapple | ham and pineapple\n9. Spinach\n10. Jalapenos | jalapeno\n11. Extra Cheese\n12. BBQ Chicken\n13. Garlic\n14. Anchovies\n15. Ham`
                  )
                }
                className="text-[11px] font-bold text-amber-400 hover:text-amber-300"
              >
                Load Sample Top 15
              </button>
            </div>
            <textarea
              rows={6}
              value={uploadTextInput}
              onChange={(e) => setUploadTextInput(e.target.value)}
              placeholder={`Title: Top 15 Movies of 2025\n1. Movie One | alias 1, alias 2\n2. Movie Two\n...`}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-amber-400 text-xs font-mono text-white placeholder-slate-600 focus:outline-none"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm transition"
            >
              Add Pasted Top 15 to Pool
            </button>
          </form>

          {uploadStatus && (
            <p
              className={`text-xs font-bold ${
                uploadStatus.type === 'success' ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {uploadStatus.text}
            </p>
          )}

          {/* Custom / Uploaded Lists Currently in Pool */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Custom & Uploaded Lists in Pool ({customCategoriesInPool.length})
            </div>
            {customCategoriesInPool.length === 0 ? (
              <div className="text-xs text-slate-500 bg-slate-950 border border-slate-800 rounded-xl p-3 text-center">
                No custom lists uploaded yet. The 26 built-in lists are active.
              </div>
            ) : (
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {customCategoriesInPool.map((cat) => (
                  <div
                    key={cat.id}
                    className="flex items-center justify-between bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs"
                  >
                    <div className="truncate pr-2">
                      <span className="font-bold text-white">{cat.title}</span>
                      <span className="text-slate-500 ml-2">({cat.items.length} items)</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveCustomCategory(cat.id)}
                      className="text-slate-500 hover:text-rose-400 p-1"
                      title="Remove list"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setShowUploadModal(false);
              setUploadStatus(null);
            }}
            className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition"
          >
            Done
          </button>
        </div>
      </div>
    );
  };

  const renderRulesModal = () => {
    if (!showRulesModal) return null;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4">
        <div className="bg-slate-900 border border-slate-700/90 rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[88vh] overflow-y-auto">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-amber-500/20 rounded-xl text-amber-400">
                <BookOpen className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-extrabold text-white">Game Rules & Scoring</h2>
            </div>
            <button
              type="button"
              onClick={() => setShowRulesModal(false)}
              className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
            <p>
              <strong className="text-white">12 Rounds & Sequential Turn Order:</strong> Each round reveals a Top 15 category. Players submit one answer in turn order and cannot pick an answer already claimed that round (including equivalent aliases).
            </p>
            <p>
              <strong className="text-white">Hidden Ranks Until All Lock In:</strong> Ranks and points stay hidden until every player submits their answer for the round.
            </p>
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5 space-y-1.5 text-xs">
              <div className="font-extrabold text-white uppercase tracking-wider">Scoring</div>
              <div className="flex justify-between text-emerald-400">
                <span>Ranks #1 – #10</span>
                <span className="font-bold">+1 to +10 pts (rank N = +N)</span>
              </div>
              <div className="flex justify-between text-rose-400">
                <span>Ranks #11 – #15 (Trap Zone)</span>
                <span className="font-bold">-5 pts</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Not on Top 15 List</span>
                <span className="font-bold">-3 pts</span>
              </div>
            </div>
            <p>
              <strong className="text-amber-300">2x Doubles & Auto-Double Rule:</strong> In 12-round multiplayer games, each player gets two <strong>2x</strong> multipliers. In the <strong>Daily Solo Challenge</strong> (3 rounds), you get one mandatory <strong>2x</strong> multiplier. Any unused doubles automatically apply to the final remaining rounds!
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowRulesModal(false)}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition"
          >
            Got It
          </button>
        </div>
      </div>
    );
  };

  const liveRulePreview = useMemo(() => {
    if (!ruleInputText.trim()) return null;
    return parseEquivalenceRuleLine(ruleInputText);
  }, [ruleInputText]);

  const renderSettingsModal = () => {
    if (!showSettingsModal) return null;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4">
        <div className="bg-slate-900 border border-indigo-500/35 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-indigo-500/20 rounded-xl text-indigo-400">
                <Sliders className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-white tracking-tight">
                  Answer Equivalence & Alias Settings
                </h2>
                <p className="text-xs text-slate-400">
                  Define alternate names & abbreviations like{' '}
                  <span className="font-mono text-amber-300">&ldquo;Grand Theft Auto = GTA&rdquo;</span>
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setShowSettingsModal(false);
                setRuleFormError('');
                setEditingRuleId(null);
                setRuleInputText('');
              }}
              className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSaveSingleRule} className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-extrabold uppercase tracking-wider text-indigo-300">
                {editingRuleId ? 'Edit Equivalence Rule' : 'Add Equivalence Rule'}
              </label>
              <button
                type="button"
                onClick={() => setRuleInputText('Grand Theft Auto = GTA, GTA V')}
                className="text-[11px] font-bold text-amber-400 hover:text-amber-300"
              >
                Insert Example: Grand Theft Auto = GTA
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={ruleInputText}
                onChange={(e) => {
                  setRuleInputText(e.target.value);
                  if (ruleFormError) setRuleFormError('');
                }}
                placeholder='e.g., Grand Theft Auto = GTA, GTA 5'
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-amber-400 text-sm font-semibold text-white placeholder-slate-500 focus:outline-none"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm transition shrink-0"
                >
                  {editingRuleId ? 'Update Rule' : 'Add Rule'}
                </button>
                {editingRuleId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingRuleId(null);
                      setRuleInputText('');
                      setRuleFormError('');
                    }}
                    className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-semibold"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>

            {liveRulePreview && !liveRulePreview.error && (
              <div className="text-xs bg-emerald-950/30 border border-emerald-500/30 text-emerald-300 px-3 py-2 rounded-xl flex flex-wrap items-center gap-1.5">
                <span className="font-bold">Preview:</span>
                <span className="font-extrabold text-white">{liveRulePreview.canonical}</span>
                <span>matches</span>
                {liveRulePreview.aliases.map((al, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/30 font-mono font-bold text-emerald-200"
                  >
                    {al}
                  </span>
                ))}
              </div>
            )}

            {ruleFormError && (
              <p className="text-xs font-bold text-rose-400">{ruleFormError}</p>
            )}
          </form>

          <details className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4">
            <summary className="text-xs font-extrabold uppercase tracking-wider text-slate-300 cursor-pointer select-none">
              Bulk Import Rules (One &ldquo;Name = Alias1, Alias2&rdquo; Per Line)
            </summary>
            <div className="mt-3 space-y-2.5">
              <textarea
                rows={3}
                value={bulkImportText}
                onChange={(e) => setBulkImportText(e.target.value)}
                placeholder={'Grand Theft Auto = GTA\nNew York City = NYC, NY\nUnited States = USA, US'}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-indigo-400 text-xs font-mono text-white placeholder-slate-600 focus:outline-none"
              />
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleApplyBulkRules}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-white transition"
                >
                  Import Lines
                </button>
                {bulkStatusMsg && (
                  <span
                    className={`text-xs font-semibold ${
                      bulkStatusMsg.type === 'success' ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {bulkStatusMsg.text}
                  </span>
                )}
              </div>
            </div>
          </details>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Active Equivalence Rules ({aliasRules.length})
              </h3>
              <button
                type="button"
                onClick={handleRestorePresetAliases}
                className="text-xs font-bold text-indigo-400 hover:text-indigo-300"
              >
                + Restore Starter Presets
              </button>
            </div>

            {aliasRules.length === 0 ? (
              <div className="text-center py-6 bg-slate-950 rounded-2xl border border-slate-800 text-xs text-slate-500">
                No custom equivalence rules configured yet.
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {aliasRules.map((rule) => (
                  <div
                    key={rule.id}
                    className="flex items-center justify-between gap-3 bg-slate-950 border border-slate-800 px-3.5 py-2.5 rounded-xl"
                  >
                    <div className="min-w-0 text-sm">
                      <span className="font-extrabold text-white">{rule.canonical}</span>
                      <span className="mx-2 font-mono font-bold text-amber-400">=</span>
                      <span className="text-indigo-200 font-medium">
                        {(rule.aliases || []).join(', ')}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStartEditRule(rule)}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteRule(rule.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-900"
                        title="Delete rule"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => {
              setShowSettingsModal(false);
              setRuleFormError('');
            }}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition shadow-lg shadow-indigo-600/25"
          >
            Done
          </button>
        </div>
      </div>
    );
  };

  // ==========================================================================
  // SCREEN 1: LANDING / HOME SCREEN
  // ==========================================================================
  if (screen === 'home') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute top-[-15%] left-[-10%] w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-[-15%] right-[-10%] w-[500px] h-[500px] bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

        <header className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <Crown className="w-6 h-6 text-slate-950" />
            </div>
            <span className="font-black text-lg tracking-wider uppercase bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
              Top 15 Showdown
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowUploadModal(true)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-sm font-semibold text-slate-200 transition"
            >
              <Upload className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">Upload Lists ({customCategoriesInPool.length})</span>
            </button>
            <button
              onClick={() => setShowSettingsModal(true)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-sm font-semibold text-slate-200 transition"
            >
              <Settings className="w-4 h-4 text-indigo-400" />
              <span className="hidden sm:inline">Aliases ({aliasRules.length})</span>
            </button>
            <button
              onClick={() => setShowRulesModal(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-sm font-semibold text-slate-200 transition"
            >
              <HelpCircle className="w-4 h-4 text-amber-400" />
              <span>Rules</span>
            </button>
          </div>
        </header>

        <main className="relative z-10 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 text-xs font-bold uppercase tracking-widest mb-6">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            12 Rounds • High-Stakes Trivia Strategy
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white max-w-3xl leading-[1.1]">
            Aim Deep in the{' '}
            <span className="bg-gradient-to-r from-amber-300 via-amber-400 to-orange-500 bg-clip-text text-transparent">
              Top 10.
            </span>{' '}
            Dodge the{' '}
            <span className="bg-gradient-to-r from-rose-400 to-red-500 bg-clip-text text-transparent">
              11–15 Trap.
            </span>
          </h1>

          <p className="mt-5 text-slate-400 text-base sm:text-lg max-w-2xl leading-relaxed">
            Name items on the Top 15 list without duplicating opponents. Rank #10 scores{' '}
            <span className="text-emerald-400 font-bold">+10 pts</span>, Rank #1 scores{' '}
            <span className="text-emerald-400 font-bold">+1 pt</span>, and Ranks 11–15 hit you for{' '}
            <span className="text-rose-400 font-bold">-5 pts</span>. Play solo in the{' '}
            <span className="text-emerald-400 font-bold">Daily 3-Round Challenge</span> or battle friends across 12 rounds!
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full max-w-5xl mt-10 text-left">
            {/* DAILY SINGLEPLAYER CARD */}
            <div className="bg-gradient-to-b from-emerald-950/35 to-slate-900/95 border border-emerald-500/40 hover:border-emerald-400 rounded-3xl p-6 sm:p-7 flex flex-col justify-between shadow-xl transition group">
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-black uppercase tracking-wider">
                    {getTodayDateKey()}
                  </span>
                </div>
                <h2 className="text-2xl font-extrabold text-white">Daily Solo Challenge</h2>
                <p className="text-slate-400 text-sm mt-2 leading-relaxed">
                  3 AI-generated Top 15 lists refreshed once per day—identical for every player. You must use your{' '}
                  <span className="text-amber-300 font-bold">1x Double</span> once before Round 3 ends!
                </p>

                <div className="mt-4">
                  <input
                    type="text"
                    maxLength={18}
                    placeholder="Your Solo Name (for leaderboard)"
                    value={dailyPlayerName}
                    onChange={(e) => setDailyPlayerName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-400"
                  />
                </div>
                {dailyError && (
                  <p className="text-xs text-rose-400 font-medium mt-2">{dailyError}</p>
                )}
              </div>

              <button
                onClick={handleStartDailySolo}
                disabled={isLoadingDaily}
                className="mt-6 w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 disabled:opacity-50 text-slate-950 font-black flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition"
              >
                {isLoadingDaily ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Loading Daily Lists...</span>
                  </>
                ) : (
                  <>
                    <User className="w-4 h-4" />
                    <span>Play Today&apos;s 3 Rounds</span>
                  </>
                )}
              </button>
            </div>

            {/* LOCAL PASS & PLAY CARD */}
            <div className="bg-slate-900/90 border border-slate-800 hover:border-indigo-500/60 rounded-3xl p-6 sm:p-7 flex flex-col justify-between shadow-xl transition group">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-400 mb-5 group-hover:scale-105 transition">
                  <Smartphone className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-extrabold text-white">Local Pass & Play</h2>
                <p className="text-slate-400 text-sm mt-2 leading-relaxed">
                  Play a 12-round showdown right away on one device with 2 to 8 players—no external server setup required.
                </p>
              </div>
              <button
                onClick={() => setScreen('local-setup')}
                className="mt-7 w-full py-3.5 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/25 transition"
              >
                <span>Setup Local Game</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* ONLINE MULTIPLAYER CARD */}
            <div className="bg-slate-900/90 border border-slate-800 hover:border-amber-500/60 rounded-3xl p-6 sm:p-7 flex flex-col justify-between shadow-xl transition">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-400 mb-5">
                  <Globe className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-extrabold text-white">Online Multiplayer</h2>
                <p className="text-slate-400 text-sm mt-2 leading-relaxed">
                  Create a live 4-letter room code and invite friends across devices for a 12-round match.
                </p>

                <div className="mt-4 space-y-2.5">
                  <input
                    type="text"
                    maxLength={18}
                    placeholder="Your Display Name"
                    value={onlinePlayerName}
                    onChange={(e) => setOnlinePlayerName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-amber-400"
                  />
                  <button
                    onClick={handleCreateOnlineRoom}
                    disabled={!authReady || isConnectingRoom}
                    className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-extrabold text-sm shadow-lg shadow-amber-500/20 transition disabled:opacity-50"
                  >
                    {isConnectingRoom ? 'Creating...' : 'Create Room'}
                  </button>

                  <div className="relative flex py-0.5 items-center">
                    <div className="flex-grow border-t border-slate-800"></div>
                    <span className="flex-shrink mx-3 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">or join code</span>
                    <div className="flex-grow border-t border-slate-800"></div>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={4}
                      placeholder="CODE"
                      value={joinRoomCodeInput}
                      onChange={(e) => setJoinRoomCodeInput(e.target.value.toUpperCase())}
                      className="w-24 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-center font-mono font-bold tracking-widest uppercase placeholder-slate-600 focus:outline-none focus:border-amber-400"
                    />
                    <button
                      onClick={handleJoinOnlineRoom}
                      disabled={!authReady || isConnectingRoom}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-sm transition disabled:opacity-50"
                    >
                      Join Room
                    </button>
                  </div>

                  {onlineError && (
                    <p className="text-xs text-rose-400 font-medium pt-1">{onlineError}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-5xl">
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-3.5 text-center">
              <div className="text-xs uppercase tracking-wider text-slate-400 font-bold">Ranks 1 – 10</div>
              <div className="text-lg font-black text-emerald-400 mt-0.5">+1 to +10 pts</div>
            </div>
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-3.5 text-center">
              <div className="text-xs uppercase tracking-wider text-slate-400 font-bold">Ranks 11 – 15</div>
              <div className="text-lg font-black text-rose-400 mt-0.5">-5 pts Trap</div>
            </div>
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-3.5 text-center">
              <div className="text-xs uppercase tracking-wider text-slate-400 font-bold">Off List</div>
              <div className="text-lg font-black text-slate-300 mt-0.5">-3 pts Miss</div>
            </div>
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-3.5 text-center">
              <div className="text-xs uppercase tracking-wider text-slate-400 font-bold">2x Multiplier</div>
              <div className="text-lg font-black text-amber-400 mt-0.5">1 Daily / 2 Multi</div>
            </div>
          </div>
        </main>

        <footer className="relative z-10 text-center py-4 text-xs text-slate-500">
          {categoriesPool.length} Top-15 Categories Loaded • {aliasRules.length} Name Equivalence Rules Active
        </footer>

        {renderUploadModal()}
        {renderSettingsModal()}
        {renderRulesModal()}
      </div>
    );
  }

  // ==========================================================================
  // SCREEN 2: LOCAL SETUP SCREEN
  // ==========================================================================
  if (screen === 'local-setup') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-8 flex flex-col items-center">
        <div className="max-w-3xl w-full space-y-6">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setScreen('home')}
              className="text-sm font-semibold text-slate-400 hover:text-white flex items-center gap-1.5"
            >
              ← Back to Home
            </button>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowUploadModal(true)}
                className="text-sm font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1.5"
              >
                <Upload className="w-4 h-4" /> Upload Lists ({customCategoriesInPool.length})
              </button>
              <button
                onClick={() => setShowSettingsModal(true)}
                className="text-sm font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5"
              >
                <Settings className="w-4 h-4" /> Name Aliases ({aliasRules.length})
              </button>
              <button
                onClick={() => setShowRulesModal(true)}
                className="text-sm font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1.5"
              >
                <HelpCircle className="w-4 h-4" /> Rules
              </button>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-white">Local Pass & Play Setup</h1>
              <p className="text-slate-400 text-sm mt-1">
                Configure 2 to 8 players. Tap a player badge to cycle their color & icon.
              </p>
            </div>

            <div className="space-y-3">
              {localDraftPlayers.map((player, index) => {
                const theme = getTheme(player.themeIndex);
                return (
                  <div
                    key={player.id}
                    className="flex items-center gap-3 bg-slate-950/90 border border-slate-800 p-3 rounded-2xl"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        updateLocalPlayer(player.id, {
                          themeIndex: (player.themeIndex + 1) % PLAYER_THEMES.length
                        })
                      }
                      title="Click to change avatar"
                      className={`w-11 h-11 rounded-xl ${theme.bg} flex items-center justify-center text-xl shadow-md shrink-0 hover:scale-105 transition`}
                    >
                      {theme.icon}
                    </button>

                    <div className="flex-1">
                      <label className="text-[11px] uppercase tracking-wider font-bold text-slate-500 block">
                        Seat #{index + 1}
                      </label>
                      <input
                        type="text"
                        maxLength={20}
                        value={player.name}
                        onChange={(e) => updateLocalPlayer(player.id, { name: e.target.value })}
                        placeholder={`Player ${index + 1}`}
                        className="w-full bg-transparent text-white font-bold text-base focus:outline-none border-b border-transparent focus:border-indigo-500 pb-0.5"
                      />
                    </div>

                    {localDraftPlayers.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeLocalPlayer(player.id)}
                        className="p-2 text-slate-500 hover:text-rose-400 rounded-xl hover:bg-slate-900 transition"
                        title="Remove player"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                );
              })}

              {localDraftPlayers.length < 8 && (
                <button
                  type="button"
                  onClick={addLocalPlayer}
                  className="w-full py-3 rounded-2xl border-2 border-dashed border-slate-800 hover:border-indigo-500/50 text-slate-400 hover:text-indigo-300 font-bold text-sm flex items-center justify-center gap-2 transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Player ({localDraftPlayers.length}/8)</span>
                </button>
              )}
            </div>

            {/* Custom Lists Upload Shortcut + AI Category Generator */}
            <div className="bg-indigo-950/30 border border-indigo-500/30 rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <h3 className="text-sm font-extrabold text-white">Custom & AI Top 15 Lists</h3>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowUploadModal(true)}
                    className="text-xs font-bold text-emerald-400 hover:text-emerald-300 underline"
                  >
                    Upload / Paste List
                  </button>
                  <span className="text-xs font-semibold text-indigo-300">
                    {categoriesPool.length} lists ready
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-400">
                Upload your own Top 15 list or generate one with AI for your 12 rounds.
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder="e.g., Top 15 Fast Food Chains in the US"
                  value={aiTopicInput}
                  onChange={(e) => setAiTopicInput(e.target.value)}
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={handleGenerateAiCategory}
                  disabled={isGeneratingAi || !aiTopicInput.trim()}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-sm flex items-center justify-center gap-2 transition shrink-0"
                >
                  {isGeneratingAi ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Generating...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-300" />
                      <span>Generate Top 15</span>
                    </>
                  )}
                </button>
              </div>
              {aiMessage && (
                <p
                  className={`text-xs font-semibold ${
                    aiMessage.type === 'success' ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {aiMessage.text}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={startLocalGame}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-lg flex items-center justify-center gap-2 shadow-xl shadow-amber-500/20 transition"
            >
              <Play className="w-5 h-5 fill-slate-950" />
              <span>Start 12-Round Showdown</span>
            </button>
          </div>
        </div>

        {renderUploadModal()}
        {renderSettingsModal()}
        {renderRulesModal()}
      </div>
    );
  }

  // ==========================================================================
  // SCREEN 3: ONLINE LOBBY SCREEN
  // ==========================================================================
  if (screen === 'online-lobby' && gameState) {
    const isHost = user?.uid === gameState.hostId;
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-8 flex flex-col items-center">
        <div className="max-w-3xl w-full space-y-6">
          <div className="flex items-center justify-between">
            <button
              onClick={() => {
                setScreen('home');
                setRoomCode('');
                setGameState(null);
              }}
              className="text-sm font-semibold text-slate-400 hover:text-white"
            >
              ← Leave Lobby
            </button>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowUploadModal(true)}
                className="text-sm font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1.5"
              >
                <Upload className="w-4 h-4" /> Upload Lists ({customCategoriesInPool.length})
              </button>
              <button
                onClick={() => setShowSettingsModal(true)}
                className="text-sm font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5"
              >
                <Settings className="w-4 h-4" /> Name Aliases ({aliasRules.length})
              </button>
              <button
                onClick={() => setShowRulesModal(true)}
                className="text-sm font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1.5"
              >
                <HelpCircle className="w-4 h-4" /> Rules
              </button>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="bg-slate-950 border border-amber-500/30 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-widest text-amber-400">
                  Online Room Code
                </div>
                <div className="text-4xl font-black font-mono tracking-[0.25em] text-white mt-1">
                  {gameState.roomCode}
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Share this 4-letter code so friends can join from any device.
                </p>
              </div>
              <button
                onClick={copyRoomCode}
                className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-sm flex items-center gap-2 transition"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-400">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-amber-400" />
                    <span>Copy Code</span>
                  </>
                )}
              </button>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-indigo-400" />
                  <span>Players in Lobby ({gameState.players.length}/8)</span>
                </h2>
                <button
                  onClick={handleCycleOnlineTheme}
                  className="text-xs font-bold text-indigo-400 hover:text-indigo-300"
                >
                  Change My Icon
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {gameState.players.map((p) => {
                  const theme = getTheme(p.themeIndex);
                  const isMe = p.id === user?.uid;
                  const isRoomHost = p.id === gameState.hostId;
                  return (
                    <div
                      key={p.id}
                      className={`flex items-center gap-3 p-3.5 rounded-2xl border ${
                        isMe
                          ? 'bg-indigo-950/30 border-indigo-500/50'
                          : 'bg-slate-950 border-slate-800'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl ${theme.bg} flex items-center justify-center text-lg shadow`}
                      >
                        {theme.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-white truncate flex items-center gap-1.5">
                          <span>{p.name}</span>
                          {isMe && (
                            <span className="text-[10px] uppercase bg-indigo-500/30 text-indigo-300 px-1.5 py-0.5 rounded font-extrabold">
                              You
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-400">
                          {isRoomHost ? 'Room Host' : 'Contender'}
                        </div>
                      </div>
                      {isRoomHost && <Crown className="w-4 h-4 text-amber-400 shrink-0" />}
                    </div>
                  );
                })}
              </div>
            </div>

            {isHost && (
              <div className="bg-indigo-950/30 border border-indigo-500/30 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <h3 className="text-sm font-extrabold text-white">AI Custom Category Generator</h3>
                  </div>
                  <span className="text-xs text-indigo-300">{categoriesPool.length} lists available</span>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="e.g., Top 15 Highest-Grossing Animated Movies"
                    value={aiTopicInput}
                    onChange={(e) => setAiTopicInput(e.target.value)}
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="button"
                    onClick={handleGenerateAiCategory}
                    disabled={isGeneratingAi || !aiTopicInput.trim()}
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-sm flex items-center justify-center gap-2 transition"
                  >
                    {isGeneratingAi ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-amber-300" />}
                    <span>Add AI List</span>
                  </button>
                </div>
                {aiMessage && (
                  <p className={`text-xs font-semibold ${aiMessage.type === 'success' ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {aiMessage.text}
                  </p>
                )}
              </div>
            )}

            {isHost ? (
              <button
                onClick={startOnlineGame}
                disabled={gameState.players.length < 2}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 disabled:opacity-40 text-slate-950 font-black text-lg flex items-center justify-center gap-2 shadow-xl shadow-amber-500/20 transition"
              >
                <Play className="w-5 h-5 fill-slate-950" />
                <span>
                  {gameState.players.length < 2
                    ? 'Waiting for at least 2 players...'
                    : `Start Match (${gameState.players.length} Players)`}
                </span>
              </button>
            ) : (
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-center text-sm text-slate-300 flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                <span>Waiting for host to start the 12-round game...</span>
              </div>
            )}
          </div>
        </div>

        {renderUploadModal()}
        {renderSettingsModal()}
        {renderRulesModal()}
      </div>
    );
  }

  // ==========================================================================
  // SCREEN 4: ACTIVE GAMEPLAY (PLAYING / REVEAL / FINISHED)
  // ==========================================================================
  if (screen === 'game' && gameState) {
    const currentCategory = gameState.categories[gameState.currentRound - 1];
    const sortedLeaderboard = [...gameState.players].sort((a, b) => b.score - a.score);
    const totalRoundsCount = gameState.totalRounds || 12;

    const isMyTurn =
      gameState.status === 'playing' &&
      activePlayer &&
      (mode === 'local' || mode === 'daily' || user?.uid === activePlayer.id);

    if (gameState.status === 'finished') {
      const topThree = sortedLeaderboard.slice(0, 3);
      const allPicks = gameState.players.flatMap((p) =>
        p.history.map((h) => ({ ...h, playerName: p.name, themeIndex: p.themeIndex }))
      );
      const bestSingleRound = [...allPicks].sort((a, b) => b.finalPoints - a.finalPoints)[0];
      const worstTrap = [...allPicks].sort((a, b) => a.finalPoints - b.finalPoints)[0];

      return (
        <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-8">
          <div className="max-w-5xl mx-auto space-y-8">
            <div className="text-center space-y-2 pt-2">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-extrabold uppercase tracking-widest">
                <Trophy className="w-4 h-4 text-amber-400" />
                {mode === 'daily'
                  ? `Daily Solo Challenge (${gameState.dailyDateKey}) • Complete`
                  : `${totalRoundsCount} Rounds Complete • Final Results`}
              </div>
              <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
                {mode === 'daily' ? 'Daily Solo Results' : 'Showdown Champions'}
              </h1>
            </div>

            {mode === 'daily' && topThree[0] ? (
              <div className="max-w-xl mx-auto bg-gradient-to-b from-emerald-500/20 via-slate-900 to-slate-900 border-2 border-emerald-400 rounded-3xl p-7 text-center shadow-2xl space-y-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400 text-slate-950 text-xs font-black uppercase tracking-wider">
                  <Calendar className="w-3.5 h-3.5" /> {gameState.dailyDateKey} Daily Run
                </div>
                <div className="text-2xl font-black text-white">{topThree[0].name}</div>
                <div className="text-5xl font-black text-emerald-400">
                  {topThree[0].score} <span className="text-lg font-bold text-emerald-200/80">pts</span>
                </div>
                <button
                  onClick={handleCopyDailyShare}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm font-bold text-white transition"
                >
                  {copiedDailyShare ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-400">Copied Daily Score!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4 text-amber-400" />
                      <span>Share Today&apos;s Score</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end pt-4">
                {topThree[1] && (
                  <div className="order-2 md:order-1 bg-slate-900 border border-slate-700 rounded-3xl p-6 text-center shadow-xl">
                    <div className="text-xs font-black uppercase tracking-widest text-slate-400 mb-2">
                      2nd Place
                    </div>
                    <div
                      className={`w-16 h-16 mx-auto rounded-2xl ${
                        getTheme(topThree[1].themeIndex).bg
                      } flex items-center justify-center text-3xl shadow-lg mb-3`}
                    >
                      {getTheme(topThree[1].themeIndex).icon}
                    </div>
                    <div className="text-xl font-extrabold text-white truncate">
                      {topThree[1].name}
                    </div>
                    <div className="text-3xl font-black text-slate-200 mt-1">
                      {topThree[1].score} <span className="text-sm font-bold text-slate-400">pts</span>
                    </div>
                  </div>
                )}

                {topThree[0] && (
                  <div className="order-1 md:order-2 bg-gradient-to-b from-amber-500/20 via-slate-900 to-slate-900 border-2 border-amber-400 rounded-3xl p-7 text-center shadow-2xl shadow-amber-500/15 relative">
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-amber-400 text-slate-950 px-4 py-1 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-1 shadow">
                      <Crown className="w-3.5 h-3.5" /> Champion
                    </div>
                    <div
                      className={`w-20 h-20 mx-auto rounded-2xl ${
                        getTheme(topThree[0].themeIndex).bg
                      } flex items-center justify-center text-4xl shadow-xl mt-2 mb-3`}
                    >
                      {getTheme(topThree[0].themeIndex).icon}
                    </div>
                    <div className="text-2xl font-black text-white truncate">
                      {topThree[0].name}
                    </div>
                    <div className="text-4xl font-black text-amber-400 mt-1">
                      {topThree[0].score} <span className="text-base font-bold text-amber-200/80">pts</span>
                    </div>
                  </div>
                )}

                {topThree[2] && (
                  <div className="order-3 bg-slate-900 border border-orange-900/60 rounded-3xl p-6 text-center shadow-xl">
                    <div className="text-xs font-black uppercase tracking-widest text-orange-400/80 mb-2">
                      3rd Place
                    </div>
                    <div
                      className={`w-16 h-16 mx-auto rounded-2xl ${
                        getTheme(topThree[2].themeIndex).bg
                      } flex items-center justify-center text-3xl shadow-lg mb-3`}
                    >
                      {getTheme(topThree[2].themeIndex).icon}
                    </div>
                    <div className="text-xl font-extrabold text-white truncate">
                      {topThree[2].name}
                    </div>
                    <div className="text-3xl font-black text-orange-300 mt-1">
                      {topThree[2].score} <span className="text-sm font-bold text-slate-400">pts</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {mode === 'daily' && dailyLeaderboard.length > 0 && (
              <div className="bg-slate-900 border border-emerald-500/30 rounded-3xl p-6 shadow-xl space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-emerald-400" />
                    <span>Today&apos;s Global Daily Leaderboard ({gameState.dailyDateKey})</span>
                  </h2>
                  <span className="text-xs text-slate-400">{dailyLeaderboard.length} player(s)</span>
                </div>
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {dailyLeaderboard.map((entry, idx) => (
                    <div
                      key={entry.playerId + idx}
                      className={`flex items-center justify-between px-4 py-2.5 rounded-xl border text-sm ${
                        entry.playerId === user?.uid
                          ? 'bg-emerald-950/40 border-emerald-500/50 text-white'
                          : 'bg-slate-950 border-slate-800 text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-black text-slate-400 w-6">#{idx + 1}</span>
                        <span className="font-bold">{entry.name}</span>
                      </div>
                      <span className="font-black text-emerald-400">{entry.score} pts</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
              <h2 className="text-lg font-extrabold text-white">
                {mode === 'daily' ? 'Your Run Breakdown' : 'Final Leaderboard & Stats'}
              </h2>
              <div className="space-y-2.5">
                {sortedLeaderboard.map((player, idx) => {
                  const theme = getTheme(player.themeIndex);
                  const top10Hits = player.history.filter(
                    (h) => h.matchedRank && h.matchedRank <= 10
                  ).length;
                  const trapsHit = player.history.filter(
                    (h) => h.matchedRank && h.matchedRank >= 11
                  ).length;
                  const doubledRounds = player.history
                    .filter((h) => h.isDoubled)
                    .map((h) => `R${h.round}`)
                    .join(', ');

                  return (
                    <div
                      key={player.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950 border border-slate-800 p-4 rounded-2xl"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-8 text-center font-black text-slate-400 text-lg">
                          #{idx + 1}
                        </div>
                        <div
                          className={`w-11 h-11 rounded-xl ${theme.bg} flex items-center justify-center text-xl shrink-0`}
                        >
                          {theme.icon}
                        </div>
                        <div>
                          <div className="font-extrabold text-white text-base">{player.name}</div>
                          <div className="text-xs text-slate-400 flex flex-wrap gap-x-3 gap-y-1 mt-0.5">
                            <span className="text-emerald-400 font-semibold">
                              {top10Hits} Top-10 Hits
                            </span>
                            <span className="text-rose-400 font-semibold">
                              {trapsHit} Traps (11–15)
                            </span>
                            <span className="text-amber-400 font-semibold">
                              2x Used: {doubledRounds || 'None'}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right font-black text-2xl text-white pl-11 sm:pl-0">
                        {player.score} <span className="text-xs font-bold text-slate-400">pts</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {bestSingleRound && worstTrap && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-emerald-950/30 border border-emerald-500/30 rounded-2xl p-5">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                    <Award className="w-4 h-4" /> Highest Single-Round Score
                  </div>
                  <div className="text-lg font-black text-white mt-1">
                    {bestSingleRound.playerName}: +{bestSingleRound.finalPoints} pts
                  </div>
                  <div className="text-xs text-emerald-200/80 mt-0.5">
                    Guessed &ldquo;{bestSingleRound.rawGuess}&rdquo; (Rank #{bestSingleRound.matchedRank}) in Round {bestSingleRound.round}
                    {bestSingleRound.isDoubled ? ' with 2x Double!' : ''}
                  </div>
                </div>

                <div className="bg-rose-950/30 border border-rose-500/30 rounded-2xl p-5">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                    <Flame className="w-4 h-4" /> Biggest Trap / Miss
                  </div>
                  <div className="text-lg font-black text-white mt-1">
                    {worstTrap.playerName}: {worstTrap.finalPoints} pts
                  </div>
                  <div className="text-xs text-rose-200/80 mt-0.5">
                    Guessed &ldquo;{worstTrap.rawGuess}&rdquo; (
                    {worstTrap.matchedRank ? `Rank #${worstTrap.matchedRank}` : 'Off List'}) in Round {worstTrap.round}
                    {worstTrap.isDoubled ? ' with 2x Double!' : ''}
                  </div>
                </div>
              </div>
            )}

            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
              <h3 className="text-lg font-extrabold text-white">{totalRoundsCount}-Round Recap</h3>
              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {gameState.categories.map((cat, rIdx) => {
                  const roundNum = rIdx + 1;
                  return (
                    <div
                      key={cat.id + roundNum}
                      className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase tracking-wider text-indigo-400">
                          Round {roundNum}
                        </span>
                        <span className="text-xs text-slate-500">{cat.subtitle}</span>
                      </div>
                      <div className="font-bold text-white text-sm">{cat.title}</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 pt-1">
                        {gameState.players.map((p) => {
                          const entry = p.history.find((h) => h.round === roundNum);
                          if (!entry) return null;
                          const isPositive = entry.finalPoints > 0;
                          return (
                            <div
                              key={p.id}
                              className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs"
                            >
                              <div className="font-bold text-slate-300 truncate">{p.name}</div>
                              <div className="text-white font-semibold truncate mt-0.5">
                                &ldquo;{entry.rawGuess}&rdquo;
                              </div>
                              <div className="flex items-center justify-between mt-1.5">
                                <span className="text-slate-400">
                                  {entry.matchedRank ? `#${entry.matchedRank}` : 'Miss'}
                                  {entry.isDoubled && (
                                    <span className="ml-1 text-amber-400 font-black">2x</span>
                                  )}
                                </span>
                                <span
                                  className={`font-black ${
                                    isPositive ? 'text-emerald-400' : 'text-rose-400'
                                  }`}
                                >
                                  {entry.finalPoints > 0 ? `+${entry.finalPoints}` : entry.finalPoints}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pb-8">
              {(mode === 'local' || mode === 'daily' || user?.uid === gameState.hostId) && (
                <button
                  onClick={handlePlayAgain}
                  className="flex-1 py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-lg flex items-center justify-center gap-2 shadow-xl shadow-amber-500/20 transition"
                >
                  <RotateCcw className="w-5 h-5" />
                  <span>
                    {mode === 'daily'
                      ? "Replay Today's Daily Challenge"
                      : 'Play Again (New 12 Categories)'}
                  </span>
                </button>
              )}
              <button
                onClick={() => {
                  setScreen('home');
                  setGameState(null);
                  setRoomCode('');
                }}
                className="py-4 px-8 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-base transition"
              >
                Exit to Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
        <header className="bg-slate-900/90 border-b border-slate-800 px-4 sm:px-6 py-3.5 sticky top-0 z-30 backdrop-blur-md">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="px-3 py-1 rounded-xl bg-indigo-600 text-white font-black text-sm tracking-wide">
                ROUND {gameState.currentRound} / {totalRoundsCount}
              </div>
              {mode === 'daily' && (
                <div className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>DAILY SOLO • {gameState.dailyDateKey}</span>
                </div>
              )}
              {mode === 'online' && (
                <div className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs font-mono font-bold text-amber-400">
                  ROOM: {roomCode}
                </div>
              )}
              {autoDoubleInfo.forced && (
                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-bold">
                  <Zap className="w-3.5 h-3.5" /> Mandatory 2x Double Active
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowUploadModal(true)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5 transition"
              >
                <Upload className="w-4 h-4 text-emerald-400" />
                <span className="hidden sm:inline">Lists ({customCategoriesInPool.length})</span>
              </button>
              <button
                onClick={() => setShowSettingsModal(true)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5 transition"
              >
                <Settings className="w-4 h-4 text-indigo-400" />
                <span className="hidden sm:inline">Aliases ({aliasRules.length})</span>
              </button>
              <button
                onClick={() => setShowRulesModal(true)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5 transition"
              >
                <HelpCircle className="w-4 h-4 text-amber-400" />
                <span>Scoring Rules</span>
              </button>
              <button
                onClick={() => {
                  setScreen('home');
                  setGameState(null);
                  setRoomCode('');
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-800/60 hover:bg-rose-950/60 hover:text-rose-300 text-xs font-semibold text-slate-400 transition"
              >
                Quit
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-gradient-to-br from-indigo-900/60 via-slate-900 to-slate-900 border border-indigo-500/40 rounded-3xl p-6 sm:p-7 shadow-2xl relative overflow-hidden">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-black uppercase tracking-widest text-indigo-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  Round {gameState.currentRound} Category
                </span>
                {gameState.status === 'playing' && (
                  <span className="text-xs font-bold text-slate-400">
                    Top 15 List
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                {currentCategory.title}
              </h1>
              <p className="text-sm text-indigo-200/75 mt-1">
                {currentCategory.subtitle}
              </p>
            </div>

            {gameState.status === 'playing' && activePlayer && (
              <div className="space-y-5">
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2.5">
                    Round {gameState.currentRound} Turn Order (Answers Hidden Until All Lock In)
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {gameState.turnOrder.map((pid, idx) => {
                      const p = gameState.players.find((pl) => pl.id === pid);
                      if (!p) return null;
                      const theme = getTheme(p.themeIndex);
                      const isCurrent = idx === gameState.currentTurnIndex;
                      const isDone = gameState.roundSubmissions.some((s) => s.playerId === pid);

                      return (
                        <div
                          key={pid + idx}
                          className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                            isCurrent
                              ? 'bg-amber-500/20 border-amber-400 text-white'
                              : isDone
                              ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                              : 'bg-slate-950 border-slate-800 text-slate-400'
                          }`}
                        >
                          <span>{theme.icon}</span>
                          <span>{p.name}</span>
                          {isCurrent && (
                            <span className="text-[10px] uppercase bg-amber-400 text-slate-950 px-1.5 py-0.5 rounded font-black">
                              Active
                            </span>
                          )}
                          {!isCurrent && isDone && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <EyeOff className="w-3.5 h-3.5 text-indigo-400" />
                      Claimed Answers This Round ({gameState.roundSubmissions.length}/{gameState.players.length})
                    </span>
                    <span className="text-[11px] text-slate-500 font-semibold">
                      Cannot duplicate claimed answers
                    </span>
                  </div>

                  {gameState.roundSubmissions.length === 0 ? (
                    <div className="text-xs text-slate-500 italic py-1">
                      No answers locked in yet. {activePlayer.name} opens the round!
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {gameState.roundSubmissions.map((sub, i) => {
                        const submitter = gameState.players.find((p) => p.id === sub.playerId);
                        return (
                          <div
                            key={sub.playerId + i}
                            className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs flex items-center gap-2"
                          >
                            <span className="font-bold text-slate-400">{submitter?.name}:</span>
                            <span className="font-extrabold text-white">&ldquo;{sub.rawGuess}&rdquo;</span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                              Rank Hidden
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-11 h-11 rounded-2xl ${
                          getTheme(activePlayer.themeIndex).bg
                        } flex items-center justify-center text-2xl shadow`}
                      >
                        {getTheme(activePlayer.themeIndex).icon}
                      </div>
                      <div>
                        <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
                          Current Turn
                        </div>
                        <div className="text-xl font-black text-white">{activePlayer.name}</div>
                      </div>
                    </div>
                    <div className="text-right text-xs text-slate-400">
                      Doubles Left:{' '}
                      <span className="font-black text-amber-400">
                        {activePlayer.doublesRemaining}/{activePlayer.maxDoubles ?? (mode === 'daily' ? 1 : 2)}
                      </span>
                    </div>
                  </div>

                  {isMyTurn ? (
                    <form onSubmit={handleSubmitGuess} className="space-y-4">
                      <div>
                        <input
                          type="text"
                          value={guessInput}
                          onChange={(e) => {
                            setGuessInput(e.target.value);
                            if (turnError) setTurnError('');
                          }}
                          placeholder="Type your Top 15 answer..."
                          className="w-full px-4 py-3.5 rounded-2xl bg-slate-950 border border-slate-700 focus:border-amber-400 text-white font-bold text-base placeholder-slate-500 focus:outline-none"
                          autoFocus
                        />
                        {turnError && (
                          <p className="text-xs font-bold text-rose-400 mt-2 flex items-center gap-1.5">
                            <AlertTriangle className="w-4 h-4 shrink-0" />
                            <span>{turnError}</span>
                          </p>
                        )}
                      </div>

                      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5 flex items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <div className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5">
                            <Zap className="w-3.5 h-3.5" />
                            <span>2x Round Multiplier</span>
                          </div>
                          <div className="text-xs text-slate-400">
                            {activePlayer.doublesRemaining <= 0
                              ? mode === 'daily'
                                ? 'You already used your 1 Daily 2x Double.'
                                : 'You have used both of your 2x Doubles.'
                              : autoDoubleInfo.forced
                              ? autoDoubleInfo.reason
                              : 'Optional: Double your points (or penalty) for this round.'}
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={activePlayer.doublesRemaining <= 0 || autoDoubleInfo.forced}
                          onClick={() => setDoubleToggle((prev) => !prev)}
                          className={`px-3.5 py-2 rounded-xl font-black text-xs transition shrink-0 flex items-center gap-1.5 ${
                            doubleToggle
                              ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                              : 'bg-slate-800 text-slate-300 hover:bg-slate-700 disabled:opacity-50'
                          }`}
                        >
                          {autoDoubleInfo.forced && <Lock className="w-3.5 h-3.5" />}
                          <span>{doubleToggle ? '2x ACTIVE' : 'Use 2x'}</span>
                        </button>
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmittingTurn}
                        className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 disabled:opacity-50 text-white font-black text-base flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/25 transition"
                      >
                        {isSubmittingTurn ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Locking In...</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Lock In Secret Answer</span>
                          </>
                        )}
                      </button>
                    </form>
                  ) : (
                    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm text-slate-300 flex items-center gap-2.5">
                      <Loader2 className="w-4 h-4 animate-spin text-amber-400 shrink-0" />
                      <span>Waiting for {activePlayer.name} to submit their answer...</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {gameState.status === 'reveal' && (
              <div className="space-y-6">
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-black text-white">
                      Round {gameState.currentRound} Results Revealed!
                    </h2>
                    <span className="text-xs font-bold text-indigo-300">
                      All {gameState.roundSubmissions.length} Answers Scored
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {gameState.roundSubmissions.map((sub, idx) => {
                      const player = gameState.players.find((p) => p.id === sub.playerId);
                      const theme = getTheme(player?.themeIndex ?? 0);
                      const isTop10 = sub.matchedRank !== null && sub.matchedRank <= 10;
                      const isTrap = sub.matchedRank !== null && sub.matchedRank >= 11;

                      return (
                        <div
                          key={sub.playerId + idx}
                          className={`p-4 rounded-2xl border-2 flex flex-col justify-between gap-3 ${
                            isTop10
                              ? 'bg-emerald-950/30 border-emerald-500/50'
                              : isTrap
                              ? 'bg-rose-950/40 border-rose-500/60'
                              : 'bg-slate-950 border-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-lg">{theme.icon}</span>
                              <span className="font-extrabold text-white text-sm">
                                {player?.name}
                              </span>
                            </div>
                            {sub.isDoubled && (
                              <span className="px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 text-xs font-black">
                                2x DOUBLE
                              </span>
                            )}
                          </div>

                          <div>
                            <div className="text-xs text-slate-400">Guessed:</div>
                            <div className="text-lg font-black text-white">
                              &ldquo;{sub.rawGuess}&rdquo;
                            </div>
                            {sub.matchedCanonicalName &&
                              normalizeText(sub.matchedCanonicalName) !== normalizeText(sub.rawGuess) && (
                                <div className="text-xs text-slate-400">
                                  Matched: <span className="text-slate-200 font-semibold">{sub.matchedCanonicalName}</span>
                                </div>
                              )}
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                            <div>
                              {isTop10 && (
                                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-400">
                                  <CheckCircle2 className="w-4 h-4" /> Rank #{sub.matchedRank} (Top 10 Hit!)
                                </span>
                              )}
                              {isTrap && (
                                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-rose-400">
                                  <ShieldAlert className="w-4 h-4" /> Rank #{sub.matchedRank} (11–15 Trap!)
                                </span>
                              )}
                              {!sub.matchedRank && (
                                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-slate-400">
                                  <XCircle className="w-4 h-4 text-rose-400" /> Not on Top 15 List
                                </span>
                              )}
                            </div>

                            <div
                              className={`text-2xl font-black ${
                                sub.finalPoints > 0 ? 'text-emerald-400' : 'text-rose-400'
                              }`}
                            >
                              {sub.finalPoints > 0 ? `+${sub.finalPoints}` : sub.finalPoints}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {(mode === 'local' || mode === 'daily' || user?.uid === gameState.hostId) ? (
                    <button
                      onClick={handleAdvanceFromReveal}
                      className="w-full py-4 mt-2 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-lg flex items-center justify-center gap-2 shadow-xl shadow-amber-500/20 transition"
                    >
                      <span>
                        {gameState.currentRound >= totalRoundsCount
                          ? mode === 'daily'
                            ? 'See Daily Solo Results'
                            : 'See Final Podium & Winner'
                          : `Continue to Round ${gameState.currentRound + 1}`}
                      </span>
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  ) : (
                    <div className="text-center text-xs text-slate-400 py-2">
                      Waiting for host to advance to the next round...
                    </div>
                  )}
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-extrabold text-white">
                      Official Top 15 List — {currentCategory.title}
                    </h3>
                    <div className="flex items-center gap-3 text-xs font-bold">
                      <span className="text-emerald-400">● #1–10 (+N pts)</span>
                      <span className="text-rose-400">● #11–15 (-5 pts Trap)</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {currentCategory.items.map((item) => {
                      const claimedSub = gameState.roundSubmissions.find(
                        (s) => s.matchedRank === item.rank
                      );
                      const claimedBy = claimedSub
                        ? gameState.players.find((p) => p.id === claimedSub.playerId)
                        : null;
                      const isTrapZone = item.rank >= 11;

                      return (
                        <div
                          key={item.rank}
                          className={`flex items-center justify-between p-3 rounded-xl border ${
                            claimedBy
                              ? isTrapZone
                                ? 'bg-rose-950/60 border-rose-500'
                                : 'bg-emerald-950/50 border-emerald-500'
                              : isTrapZone
                              ? 'bg-rose-950/15 border-rose-900/40'
                              : 'bg-slate-950 border-slate-800/90'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${
                                isTrapZone
                                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                  : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              }`}
                            >
                              {item.rank}
                            </span>
                            <span className="font-bold text-white text-sm truncate">
                              {item.name}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 shrink-0 pl-2">
                            {claimedBy ? (
                              <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-[11px] font-extrabold text-amber-300">
                                {claimedBy.name}
                              </span>
                            ) : (
                              <span className="text-[11px] font-semibold text-slate-600">
                                {isTrapZone ? '-5' : `+${item.rank}`}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl sticky top-20 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h2 className="text-base font-black text-white flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-400" />
                  <span>{mode === 'daily' ? 'Daily Run Status' : 'Live Standings'}</span>
                </h2>
                <span className="text-xs font-bold text-slate-400">
                  {totalRoundsCount - gameState.currentRound} rounds left after this
                </span>
              </div>

              <div className="space-y-2.5">
                {sortedLeaderboard.map((player, rankIdx) => {
                  const theme = getTheme(player.themeIndex);
                  const isTurnNow =
                    gameState.status === 'playing' && activePlayer?.id === player.id;
                  const forcedNext = checkAutoDoubleStatus(
                    gameState.currentRound,
                    player.doublesRemaining,
                    totalRoundsCount
                  ).forced;
                  const maxDoublesCount = player.maxDoubles ?? (mode === 'daily' ? 1 : 2);
                  const doubleSlots = Array.from({ length: maxDoublesCount }, (_, i) => i);

                  return (
                    <div
                      key={player.id}
                      className={`p-3 rounded-2xl border transition ${
                        isTurnNow
                          ? 'bg-indigo-950/40 border-indigo-400/60'
                          : 'bg-slate-950 border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-xs font-black text-slate-500 w-4">
                            {rankIdx + 1}.
                          </span>
                          <div
                            className={`w-9 h-9 rounded-xl ${theme.bg} flex items-center justify-center text-base shrink-0`}
                          >
                            {theme.icon}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-white text-sm truncate">
                              {player.name}
                            </div>
                            <div className="flex items-center gap-1 mt-0.5">
                              {doubleSlots.map((dSlot) => (
                                <span
                                  key={dSlot}
                                  className={`text-[10px] font-black px-1.5 py-0.2 rounded ${
                                    dSlot < player.doublesRemaining
                                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                      : 'bg-slate-900 text-slate-600 line-through'
                                  }`}
                                >
                                  2x
                                </span>
                              ))}
                              {forcedNext && gameState.status === 'playing' && (
                                <span className="text-[10px] text-amber-400 font-bold ml-1">
                                  Auto!
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-lg font-black text-white">{player.score}</div>
                          <div className="text-[10px] uppercase font-bold text-slate-500">pts</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="bg-slate-950/90 border border-slate-800/90 rounded-2xl p-3.5 text-xs space-y-1.5">
                <div className="font-extrabold text-slate-300">Scoring Quick Reference</div>
                <div className="flex justify-between text-emerald-400">
                  <span>Ranks #1 – #10</span>
                  <span className="font-bold">+1 to +10 pts</span>
                </div>
                <div className="flex justify-between text-rose-400">
                  <span>Ranks #11 – #15 (Trap)</span>
                  <span className="font-bold">-5 pts</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Not in Top 15</span>
                  <span className="font-bold">-3 pts</span>
                </div>
              </div>
            </div>
          </aside>
        </main>

        {renderUploadModal()}
        {renderSettingsModal()}
        {renderRulesModal()}
      </div>
    );
  }

  return null;
}
```[cite: 3]
