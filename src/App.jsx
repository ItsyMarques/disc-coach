import { useState, useRef, useCallback } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import {
  User, Users, UsersRound, ArrowLeft, Download, Printer,
  ChevronRight, CheckCircle, BarChart3, TrendingUp, Shield,
  Zap, Heart, Brain, Star, FileText, RefreshCw
} from 'lucide-react';

// ─── Leadtech Logo Component ───
const LeadtechLogo = ({ height = 22 }) => (
  <svg viewBox="0 0 320 60" height={height} fill="none" xmlns="http://www.w3.org/2000/svg">
    <text x="0" y="48" fontFamily="Manrope, sans-serif" fontWeight="800" fontSize="52" fill="#5b9a9a" letterSpacing="-1">leadtech</text>
    <text x="272" y="48" fontFamily="Manrope, sans-serif" fontWeight="800" fontSize="52" fill="#45464d">;</text>
  </svg>
);

// ─── Design System Tokens (from DESIGN.md) ───
// Surface hierarchy: no 1px borders, background shifts only
const DS = {
  surface: '#f7f9fb',                    // Level 0 — Base
  surface_container_low: '#f2f4f6',      // Level 1 — Sections
  surface_container_lowest: '#ffffff',   // Level 2 — Active Cards
  surface_bright: 'rgba(255,255,255,0.72)', // Level 3 — Glassmorphism
  surface_dim: '#eaecef',
  primary: '#000000',
  primary_container: '#131b2e',
  on_primary: '#ffffff',
  on_background: '#191c1e',
  on_surface_variant: '#45464d',
  outline_variant: '#c6c6cd',
  secondary_container: '#e8eaed',
  on_secondary_container: '#45464d',
  tertiary_highlight: '#3980f4',
  // DISC trait colors
  D: '#dc3545',
  I: '#f0932b',
  S: '#27ae60',
  C: '#3980f4',
  // Shadows (ambient, 6% opacity of on_surface)
  shadow_sm: '0 2px 8px rgba(25,28,30,0.04)',
  shadow_md: '0 8px 24px rgba(25,28,30,0.06)',
  shadow_lg: '0 20px 40px rgba(25,28,30,0.06)',
  // Glass
  glass_bg: 'rgba(255,255,255,0.72)',
  glass_blur: 'blur(16px)',
};

// ─── DISC Descriptors ───
const DISC_INFO = {
  D: {
    label: 'Dominance', icon: Zap, tagline: 'Results-oriented, decisive, competitive',
    strengths: ['Takes charge quickly', 'Focuses on results', 'Makes decisions fast', 'Thrives under pressure'],
    challenges: ['May overlook feelings', 'Can be too blunt', 'May take excessive risks', 'Impatient with process'],
    communication: 'Be direct and to the point. Focus on results and bottom line. Provide options, not orders.',
  },
  I: {
    label: 'Influence', icon: Heart, tagline: 'Enthusiastic, optimistic, collaborative',
    strengths: ['Motivates others', 'Creative problem solver', 'Builds relationships', 'Generates enthusiasm'],
    challenges: ['May lack follow-through', 'Can be disorganized', 'Avoids conflict', 'Overly optimistic'],
    communication: 'Be friendly and sociable. Allow time for discussion. Provide recognition and approval.',
  },
  S: {
    label: 'Steadiness', icon: Shield, tagline: 'Patient, reliable, team-oriented',
    strengths: ['Reliable & consistent', 'Great listener', 'Team player', 'Calming presence'],
    challenges: ['Resists change', 'Avoids confrontation', 'May be too accommodating', 'Slow to start'],
    communication: 'Be patient and sincere. Provide a stable environment. Give time to adjust to changes.',
  },
  C: {
    label: 'Conscientiousness', icon: Brain, tagline: 'Analytical, precise, systematic',
    strengths: ['High accuracy', 'Thorough analysis', 'Quality focused', 'Systematic approach'],
    challenges: ['Over-analyzes', 'Fear of being wrong', 'Too critical', 'Slow to decide'],
    communication: 'Provide data and details. Be precise and logical. Allow time for analysis.',
  },
};

// ─── Ipsative Questions (forced-choice) ───
const IPSATIVE_QUESTIONS = [
  { id: 1, prompt: 'When starting a new project, I tend to...', options: [
    { trait: 'D', text: 'Take charge and set the direction immediately' },
    { trait: 'I', text: 'Rally the team and build excitement' },
    { trait: 'S', text: 'Plan carefully and ensure everyone is comfortable' },
    { trait: 'C', text: 'Research thoroughly before taking any action' },
  ]},
  { id: 2, prompt: 'In meetings, I am usually the one who...', options: [
    { trait: 'D', text: 'Drives the agenda and pushes for decisions' },
    { trait: 'I', text: 'Keeps energy up and encourages participation' },
    { trait: 'S', text: 'Listens attentively and supports others\' ideas' },
    { trait: 'C', text: 'Asks probing questions and checks data' },
  ]},
  { id: 3, prompt: 'When facing conflict, I prefer to...', options: [
    { trait: 'D', text: 'Address it head-on and resolve it quickly' },
    { trait: 'I', text: 'Find a compromise that makes everyone happy' },
    { trait: 'S', text: 'Smooth things over and maintain harmony' },
    { trait: 'C', text: 'Analyze the root cause objectively' },
  ]},
  { id: 4, prompt: 'I am most motivated by...', options: [
    { trait: 'D', text: 'Challenges, competition, and winning' },
    { trait: 'I', text: 'Recognition, fun, and social interaction' },
    { trait: 'S', text: 'Stability, loyalty, and helping others' },
    { trait: 'C', text: 'Accuracy, expertise, and quality work' },
  ]},
  { id: 5, prompt: 'Under pressure, I tend to...', options: [
    { trait: 'D', text: 'Become more forceful and demanding' },
    { trait: 'I', text: 'Become more talkative and emotional' },
    { trait: 'S', text: 'Become more quiet and withdrawn' },
    { trait: 'C', text: 'Become more critical and analytical' },
  ]},
  { id: 6, prompt: 'My ideal work environment is...', options: [
    { trait: 'D', text: 'Fast-paced with autonomy and authority' },
    { trait: 'I', text: 'Collaborative, open, and energetic' },
    { trait: 'S', text: 'Stable, predictable, and supportive' },
    { trait: 'C', text: 'Structured, organized, and detail-oriented' },
  ]},
  { id: 7, prompt: 'When communicating, I value...', options: [
    { trait: 'D', text: 'Being direct, brief, and results-focused' },
    { trait: 'I', text: 'Being expressive, enthusiastic, and persuasive' },
    { trait: 'S', text: 'Being warm, patient, and a good listener' },
    { trait: 'C', text: 'Being precise, factual, and well-prepared' },
  ]},
  { id: 8, prompt: 'My biggest strength is...', options: [
    { trait: 'D', text: 'Getting things done and driving results' },
    { trait: 'I', text: 'Inspiring people and generating ideas' },
    { trait: 'S', text: 'Being dependable and creating team cohesion' },
    { trait: 'C', text: 'Ensuring quality and catching errors' },
  ]},
  { id: 9, prompt: 'When making decisions, I rely on...', options: [
    { trait: 'D', text: 'Gut instinct and speed' },
    { trait: 'I', text: 'Input from others and intuition' },
    { trait: 'S', text: 'Consensus and proven approaches' },
    { trait: 'C', text: 'Data, logic, and thorough analysis' },
  ]},
  { id: 10, prompt: 'Others would describe me as...', options: [
    { trait: 'D', text: 'Bold, ambitious, and competitive' },
    { trait: 'I', text: 'Charismatic, optimistic, and fun' },
    { trait: 'S', text: 'Calm, patient, and trustworthy' },
    { trait: 'C', text: 'Meticulous, logical, and thorough' },
  ]},
  { id: 11, prompt: 'When leading a team, I focus on...', options: [
    { trait: 'D', text: 'Setting ambitious goals and holding people accountable' },
    { trait: 'I', text: 'Creating a positive culture and motivating the team' },
    { trait: 'S', text: 'Building trust and ensuring everyone feels valued' },
    { trait: 'C', text: 'Establishing clear processes and quality standards' },
  ]},
  { id: 12, prompt: 'My approach to change is...', options: [
    { trait: 'D', text: 'Embrace it — change brings opportunity' },
    { trait: 'I', text: 'Get excited about the possibilities' },
    { trait: 'S', text: 'Need time to adjust and understand the reasons' },
    { trait: 'C', text: 'Evaluate the risks and plan carefully' },
  ]},
];

// ─── Normative Questions (Likert scale) ───
const NORMATIVE_QUESTIONS = [
  { id: 1, trait: 'D', text: 'I enjoy competing and winning.' },
  { id: 2, trait: 'I', text: 'I am naturally enthusiastic and optimistic.' },
  { id: 3, trait: 'S', text: 'I prefer a stable and predictable environment.' },
  { id: 4, trait: 'C', text: 'I pay close attention to details and accuracy.' },
  { id: 5, trait: 'D', text: 'I prefer to be in charge and make decisions.' },
  { id: 6, trait: 'I', text: 'I find it easy to start conversations with strangers.' },
  { id: 7, trait: 'S', text: 'I am a good listener and enjoy helping others.' },
  { id: 8, trait: 'C', text: 'I follow rules and procedures carefully.' },
  { id: 9, trait: 'D', text: 'I take risks to get results.' },
  { id: 10, trait: 'I', text: 'I express my feelings openly and easily.' },
  { id: 11, trait: 'S', text: 'I value loyalty and long-term relationships.' },
  { id: 12, trait: 'C', text: 'I think through all possible outcomes before acting.' },
  { id: 13, trait: 'D', text: 'I am direct and straightforward in my communication.' },
  { id: 14, trait: 'I', text: 'I enjoy working in groups and brainstorming together.' },
  { id: 15, trait: 'S', text: 'I avoid confrontation whenever possible.' },
  { id: 16, trait: 'C', text: 'I hold myself and others to high standards.' },
  { id: 17, trait: 'D', text: 'I get impatient with slow processes.' },
  { id: 18, trait: 'I', text: 'I am good at persuading and influencing others.' },
  { id: 19, trait: 'S', text: 'I am patient and willing to wait for the right moment.' },
  { id: 20, trait: 'C', text: 'I prefer working independently on complex problems.' },
];

const LIKERT_OPTIONS = [
  { value: 1, label: 'Strongly Disagree' },
  { value: 2, label: 'Disagree' },
  { value: 3, label: 'Neutral' },
  { value: 4, label: 'Agree' },
  { value: 5, label: 'Strongly Agree' },
];

// ─── Utility ───
function calcDominantTrait(scores) {
  return Object.entries(scores).reduce((a, b) => (b[1] > a[1] ? b : a))[0];
}
function normalizeScores(scores) {
  const total = Object.values(scores).reduce((a, b) => a + b, 0);
  if (total === 0) return { D: 25, I: 25, S: 25, C: 25 };
  return Object.fromEntries(Object.entries(scores).map(([k, v]) => [k, Math.round((v / total) * 100)]));
}

// ═══════════════════════════════════════════════
// ─── Main App Component ───
// ═══════════════════════════════════════════════
export default function App() {
  const [screen, setScreen] = useState('home');
  const [chartType, setChartType] = useState('bar');
  const [assessmentType, setAssessmentType] = useState(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [profileName, setProfileName] = useState('');
  const [compareSelection, setCompareSelection] = useState([]);

  const profilesRef = useRef([]);

  const goHome = () => {
    setScreen('home'); setAssessmentType(null); setCurrentQ(0);
    setAnswers({}); setResult(null); setProfileName(''); setCompareSelection([]);
  };

  const startAssessment = (type) => {
    setAssessmentType(type); setCurrentQ(0); setAnswers({}); setResult(null); setScreen('assessment');
  };

  const handleIpsativeAnswer = (questionId, trait) => {
    const newAnswers = { ...answers, [questionId]: trait };
    setAnswers(newAnswers);
    if (currentQ < IPSATIVE_QUESTIONS.length - 1) {
      setTimeout(() => setCurrentQ(currentQ + 1), 300);
    } else {
      const scores = { D: 0, I: 0, S: 0, C: 0 };
      Object.values(newAnswers).forEach((t) => { scores[t] += 1; });
      setResult(normalizeScores(scores)); setScreen('result');
    }
  };

  const handleNormativeAnswer = (questionId, value) => {
    setAnswers({ ...answers, [questionId]: value });
  };

  const submitNormative = () => {
    const scores = { D: 0, I: 0, S: 0, C: 0 };
    NORMATIVE_QUESTIONS.forEach((q) => { scores[q.trait] += (answers[q.id] || 3); });
    setResult(normalizeScores(scores)); setScreen('result');
  };

  const saveProfile = () => {
    if (!profileName.trim() || !result) return;
    profilesRef.current = [
      ...profilesRef.current,
      { id: Date.now(), name: profileName.trim(), scores: result, date: new Date().toLocaleDateString() },
    ];
    setProfileName('');
  };

  const toggleCompare = (id) => {
    setCompareSelection((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 4 ? [...prev, id] : prev
    );
  };

  const exportPDF = () => window.print();

  const exportMarkdown = useCallback(() => {
    let md = '# DISC Assessment Report\n\n';
    if (screen === 'result' && result) {
      const dominant = calcDominantTrait(result);
      const info = DISC_INFO[dominant];
      md += `## Profile: ${profileName || 'Unnamed'}\n`;
      md += `**Dominant Style:** ${info.label} (${dominant})\n\n`;
      md += `### Scores\n| Trait | Score |\n|-------|-------|\n`;
      Object.entries(result).forEach(([t, s]) => { md += `| ${DISC_INFO[t].label} (${t}) | ${s}% |\n`; });
      md += `\n### Strengths\n${info.strengths.map((s) => `- ${s}`).join('\n')}\n`;
      md += `\n### Challenges\n${info.challenges.map((c) => `- ${c}`).join('\n')}\n`;
      md += `\n### Communication Tips\n${info.communication}\n`;
    } else if (screen === 'compare') {
      md += '## Profile Comparison\n\n';
      const selected = profilesRef.current.filter((p) => compareSelection.includes(p.id));
      md += `| Trait | ${selected.map((p) => p.name).join(' | ')} |\n`;
      md += `|-------|${selected.map(() => '-------').join('|')}|\n`;
      ['D', 'I', 'S', 'C'].forEach((t) => {
        md += `| ${DISC_INFO[t].label} | ${selected.map((p) => `${p.scores[t]}%`).join(' | ')} |\n`;
      });
    } else if (screen === 'team') {
      md += '## Team Report\n\n';
      const all = profilesRef.current;
      if (all.length > 0) {
        const avg = { D: 0, I: 0, S: 0, C: 0 };
        all.forEach((p) => { ['D', 'I', 'S', 'C'].forEach((t) => { avg[t] += p.scores[t]; }); });
        ['D', 'I', 'S', 'C'].forEach((t) => { avg[t] = Math.round(avg[t] / all.length); });
        md += `**Team Size:** ${all.length}\n\n`;
        md += `| Trait | Average |\n|-------|-------|\n`;
        Object.entries(avg).forEach(([t, s]) => { md += `| ${DISC_INFO[t].label} | ${s}% |\n`; });
        md += `\n### Members\n`;
        all.forEach((p) => { md += `- ${p.name}: ${calcDominantTrait(p.scores)}-dominant\n`; });
      }
    }
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'disc-report.md'; a.click();
    URL.revokeObjectURL(url);
  }, [screen, result, profileName, compareSelection]);

  // ─── Design System Styles ───
  // Typography: Manrope for display/headlines, Inter for body
  // Surface hierarchy: no borders, background shifts
  // Shadows: ambient, extra-diffused
  const s = {
    app: {
      minHeight: '100vh', background: DS.surface, color: DS.on_background,
      fontFamily: "'Inter', system-ui, sans-serif",
    },
    header: {
      background: `linear-gradient(135deg, ${DS.primary}, ${DS.primary_container})`,
      color: DS.on_primary, padding: '14px 32px',
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    },
    headerLeft: {
      display: 'flex', alignItems: 'center', gap: 16,
    },
    btn: (variant = 'primary') => {
      const base = {
        border: 'none', cursor: 'pointer', fontFamily: "'Inter', sans-serif",
        fontWeight: 600, fontSize: '0.875rem', display: 'inline-flex',
        alignItems: 'center', gap: 6, transition: 'all 0.2s',
      };
      if (variant === 'primary') return {
        ...base, background: `linear-gradient(135deg, ${DS.primary}, ${DS.primary_container})`,
        color: DS.on_primary, padding: '10px 22px', borderRadius: '0.75rem',
        boxShadow: DS.shadow_sm,
      };
      if (variant === 'secondary') return {
        ...base, background: DS.secondary_container, color: DS.on_secondary_container,
        padding: '10px 22px', borderRadius: '0.75rem',
      };
      if (variant === 'ghost') return {
        ...base, background: 'rgba(255,255,255,0.12)', color: '#fff',
        padding: '7px 14px', borderRadius: '0.5rem',
      };
      if (variant === 'chip') return {
        ...base, background: DS.secondary_container, color: DS.on_secondary_container,
        padding: '6px 16px', borderRadius: 9999, fontSize: '0.8rem',
      };
      return base;
    },
    // Cards: Level 2 surface, no border, ambient shadow
    card: {
      background: DS.surface_container_lowest, borderRadius: '0.75rem',
      padding: 28, boxShadow: DS.shadow_sm, border: 'none',
    },
    // Section backgrounds: Level 1
    section: {
      background: DS.surface_container_low, borderRadius: '0.75rem', padding: 28,
    },
    container: { maxWidth: 920, margin: '0 auto', padding: '32px 20px' },
    badge: (bg) => ({
      display: 'inline-block', background: bg, color: '#fff',
      padding: '4px 14px', borderRadius: 9999, fontSize: '0.75rem',
      fontWeight: 600, fontFamily: "'Inter', sans-serif",
    }),
    // Typography helpers
    displayLg: { fontFamily: "'Manrope', sans-serif", fontSize: '3.5rem', fontWeight: 800, letterSpacing: '-0.02em', color: DS.on_background, lineHeight: 1.1 },
    headlineMd: { fontFamily: "'Manrope', sans-serif", fontSize: '1.75rem', fontWeight: 700, letterSpacing: '-0.01em', color: DS.on_background },
    headlineSm: { fontFamily: "'Manrope', sans-serif", fontSize: '1.25rem', fontWeight: 700, color: DS.on_background },
    bodySm: { fontFamily: "'Inter', sans-serif", fontSize: '0.8rem', color: DS.on_surface_variant },
    label: { fontFamily: "'Inter', sans-serif", fontSize: '0.875rem', color: DS.on_surface_variant },
    // Ghost border for inputs (15% opacity outline_variant)
    inputGhost: `0 0 0 1px rgba(198,198,205,0.15)`,
  };

  // ═══════════════════════════════════════
  // ─── RENDER: Header ───
  // ═══════════════════════════════════════
  const renderHeader = () => (
    <div style={s.header} className="no-print">
      <div style={s.headerLeft}>
        {screen !== 'home' && (
          <button onClick={goHome} style={s.btn('ghost')}>
            <ArrowLeft size={16} /> Home
          </button>
        )}
        <LeadtechLogo height={20} />
        <span style={{ opacity: 0.4, margin: '0 4px', fontWeight: 300 }}>|</span>
        <span style={{ fontFamily: "'Manrope', sans-serif", fontWeight: 600, fontSize: '0.95rem', opacity: 0.9, letterSpacing: '-0.01em' }}>DISC Coach</span>
      </div>
      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <button onClick={exportPDF} style={s.btn('ghost')} title="Print / PDF">
          <Printer size={15} />
        </button>
        <button onClick={exportMarkdown} style={s.btn('ghost')} title="Export Markdown">
          <Download size={15} />
        </button>
      </div>
    </div>
  );

  // ═══════════════════════════════════════
  // ─── RENDER: Chart ───
  // ═══════════════════════════════════════
  const renderChart = (scores, height = 300) => {
    const data = Object.entries(scores).map(([trait, value]) => ({
      trait: `${DISC_INFO[trait].label} (${trait})`, short: trait, value, fill: DS[trait],
    }));
    return (
      <div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 16, justifyContent: 'center' }} className="no-print">
          <button onClick={() => setChartType('bar')} style={s.btn(chartType === 'bar' ? 'primary' : 'chip')}>
            <BarChart3 size={14} /> Bar
          </button>
          <button onClick={() => setChartType('radar')} style={s.btn(chartType === 'radar' ? 'primary' : 'chip')}>
            <TrendingUp size={14} /> Radar
          </button>
        </div>
        <ResponsiveContainer width="100%" height={height}>
          {chartType === 'bar' ? (
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(198,198,205,0.2)" />
              <XAxis dataKey="short" tick={{ fontFamily: 'Manrope', fontWeight: 600, fontSize: 13 }} />
              <YAxis domain={[0, 100]} tick={{ fontFamily: 'Inter', fontSize: 12 }} />
              <Tooltip formatter={(v) => `${v}%`} contentStyle={{ borderRadius: 8, border: 'none', boxShadow: DS.shadow_md, fontFamily: 'Inter' }} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {data.map((entry, i) => (<rect key={i} fill={entry.fill} />))}
              </Bar>
            </BarChart>
          ) : (
            <RadarChart data={data}>
              <PolarGrid stroke="rgba(198,198,205,0.3)" />
              <PolarAngleAxis dataKey="short" tick={{ fontFamily: 'Manrope', fontWeight: 600, fontSize: 13 }} />
              <PolarRadiusAxis domain={[0, 100]} tick={{ fontFamily: 'Inter', fontSize: 11 }} />
              <Radar name="Score" dataKey="value" stroke={DS.tertiary_highlight} fill={DS.tertiary_highlight} fillOpacity={0.15} />
            </RadarChart>
          )}
        </ResponsiveContainer>
      </div>
    );
  };

  // ═══════════════════════════════════════
  // ─── SCREEN: Home ───
  // ═══════════════════════════════════════
  const renderHome = () => (
    <div style={s.container}>
      <div style={{ textAlign: 'center', marginBottom: 56 }}>
        <h1 style={{ ...s.displayLg, marginBottom: 12 }}>DISC Coach</h1>
        <p style={{ ...s.label, fontSize: '1.05rem', maxWidth: 480, margin: '0 auto', lineHeight: 1.6 }}>
          Understand behavioral styles, improve communication, and build stronger teams
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20, marginBottom: 56 }}>
        {[
          { icon: User, title: 'Individual Assessment', desc: 'Take a DISC assessment to discover your behavioral style and communication preferences', action: 'Start', onClick: () => setScreen('choose-format') },
          { icon: Users, title: 'Compare Profiles', desc: 'Compare up to 4 profiles side by side to understand interaction dynamics', action: 'Compare', onClick: () => setScreen('compare') },
          { icon: UsersRound, title: 'Team Report', desc: 'Aggregate all saved profiles to see team composition and dynamics', action: 'View Team', onClick: () => setScreen('team') },
        ].map(({ icon: Icon, title, desc, action, onClick }) => (
          <div key={title} style={{ ...s.card, cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
            onClick={onClick}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = DS.shadow_md; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = DS.shadow_sm; }}>
            <div style={{ width: 44, height: 44, borderRadius: '0.5rem', background: DS.surface_container_low, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
              <Icon size={22} color={DS.on_surface_variant} />
            </div>
            <h3 style={{ ...s.headlineSm, marginBottom: 8 }}>{title}</h3>
            <p style={{ ...s.label, lineHeight: 1.55, marginBottom: 20 }}>{desc}</p>
            <div style={{ color: DS.tertiary_highlight, fontWeight: 600, fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: 4, fontFamily: "'Inter', sans-serif" }}>
              {action} <ChevronRight size={15} />
            </div>
          </div>
        ))}
      </div>

      {profilesRef.current.length > 0 && (
        <div style={s.section}>
          <h3 style={{ ...s.headlineSm, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileText size={18} /> Saved Profiles ({profilesRef.current.length})
          </h3>
          <div style={{ display: 'grid', gap: 8 }}>
            {profilesRef.current.map((p) => {
              const dominant = calcDominantTrait(p.scores);
              return (
                <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', background: DS.surface_container_lowest, borderRadius: '0.5rem' }}>
                  <div>
                    <span style={{ fontWeight: 600, fontFamily: "'Manrope', sans-serif" }}>{p.name}</span>
                    <span style={{ ...s.bodySm, marginLeft: 10 }}>{p.date}</span>
                  </div>
                  <span style={s.badge(DS[dominant])}>{DISC_INFO[dominant].label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  // ═══════════════════════════════════════
  // ─── SCREEN: Choose Format ───
  // ═══════════════════════════════════════
  const renderChooseFormat = () => (
    <div style={s.container}>
      <h2 style={{ ...s.headlineMd, textAlign: 'center', marginBottom: 36 }}>Choose Assessment Format</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
        {[
          { icon: Star, title: 'Ipsative (Forced Choice)', desc: `Choose the option that best describes you from each set of 4 statements. Quick and intuitive — ${IPSATIVE_QUESTIONS.length} questions.`, time: '~3 min', onClick: () => startAssessment('ipsative') },
          { icon: TrendingUp, title: 'Normative (Likert Scale)', desc: `Rate how much you agree with each statement on a 5-point scale. More nuanced — ${NORMATIVE_QUESTIONS.length} questions.`, time: '~5 min', onClick: () => startAssessment('normative') },
        ].map(({ icon: Icon, title, desc, time, onClick }) => (
          <div key={title} style={{ ...s.card, cursor: 'pointer', transition: 'transform 0.2s' }}
            onClick={onClick}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-3px)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; }}>
            <Icon size={28} color={DS.on_surface_variant} />
            <h3 style={{ ...s.headlineSm, margin: '18px 0 10px' }}>{title}</h3>
            <p style={{ ...s.label, lineHeight: 1.6 }}>{desc}</p>
            <div style={{ marginTop: 18 }}>
              <span style={s.badge(DS.primary)}>{time}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // ═══════════════════════════════════════
  // ─── SCREEN: Ipsative Assessment ───
  // ═══════════════════════════════════════
  const renderIpsativeAssessment = () => {
    const q = IPSATIVE_QUESTIONS[currentQ];
    const progress = ((currentQ + 1) / IPSATIVE_QUESTIONS.length) * 100;
    return (
      <div style={s.container}>
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, ...s.bodySm }}>
            <span>Question {currentQ + 1} of {IPSATIVE_QUESTIONS.length}</span>
            <span style={{ fontFamily: "'Manrope', sans-serif", fontWeight: 700 }}>{Math.round(progress)}%</span>
          </div>
          <div style={{ height: 4, background: DS.surface_container_low, borderRadius: 2 }}>
            <div style={{ height: '100%', width: `${progress}%`, background: `linear-gradient(90deg, ${DS.primary}, ${DS.primary_container})`, borderRadius: 2, transition: 'width 0.3s' }} />
          </div>
        </div>
        <div style={s.card}>
          <h3 style={{ ...s.headlineSm, marginBottom: 24, lineHeight: 1.4 }}>{q.prompt}</h3>
          <div style={{ display: 'grid', gap: 10 }}>
            {q.options.map((opt) => {
              const selected = answers[q.id] === opt.trait;
              return (
                <button key={opt.trait} onClick={() => handleIpsativeAnswer(q.id, opt.trait)}
                  style={{
                    textAlign: 'left', padding: '16px 20px', borderRadius: '0.5rem',
                    border: 'none',
                    background: selected ? DS.surface_container_low : DS.surface_container_lowest,
                    boxShadow: selected ? `inset 0 0 0 2px ${DS.tertiary_highlight}` : s.inputGhost,
                    cursor: 'pointer', fontSize: '0.9rem', lineHeight: 1.5,
                    transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 14,
                    fontFamily: "'Inter', sans-serif", color: DS.on_background,
                  }}>
                  <div style={{
                    width: 18, height: 18, borderRadius: '50%', flexShrink: 0,
                    border: `2px solid ${selected ? DS.tertiary_highlight : DS.outline_variant}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    {selected && <div style={{ width: 8, height: 8, borderRadius: '50%', background: DS.tertiary_highlight }} />}
                  </div>
                  {opt.text}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // ═══════════════════════════════════════
  // ─── SCREEN: Normative Assessment ───
  // ═══════════════════════════════════════
  const renderNormativeAssessment = () => {
    const answeredCount = Object.keys(answers).length;
    const progress = (answeredCount / NORMATIVE_QUESTIONS.length) * 100;
    const allAnswered = answeredCount === NORMATIVE_QUESTIONS.length;

    return (
      <div style={s.container}>
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, ...s.bodySm }}>
            <span>{answeredCount} of {NORMATIVE_QUESTIONS.length} answered</span>
            <span style={{ fontFamily: "'Manrope', sans-serif", fontWeight: 700 }}>{Math.round(progress)}%</span>
          </div>
          <div style={{ height: 4, background: DS.surface_container_low, borderRadius: 2 }}>
            <div style={{ height: '100%', width: `${progress}%`, background: `linear-gradient(90deg, ${DS.primary}, ${DS.primary_container})`, borderRadius: 2, transition: 'width 0.3s' }} />
          </div>
        </div>
        <div style={{ display: 'grid', gap: 12 }}>
          {NORMATIVE_QUESTIONS.map((q) => (
            <div key={q.id} style={{ ...s.card, padding: 22 }}>
              <p style={{ marginBottom: 14, fontWeight: 500, fontFamily: "'Inter', sans-serif", color: DS.on_background }}>{q.id}. {q.text}</p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {LIKERT_OPTIONS.map((opt) => (
                  <button key={opt.value} onClick={() => handleNormativeAnswer(q.id, opt.value)}
                    style={{
                      ...s.btn(answers[q.id] === opt.value ? 'primary' : 'chip'),
                      padding: '6px 14px', fontSize: '0.78rem',
                    }}>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        {allAnswered && (
          <div style={{ textAlign: 'center', marginTop: 32 }}>
            <button onClick={submitNormative} style={{ ...s.btn('primary'), padding: '14px 44px', fontSize: '1rem' }}>
              <CheckCircle size={18} /> View Results
            </button>
          </div>
        )}
      </div>
    );
  };

  // ═══════════════════════════════════════
  // ─── SCREEN: Result ───
  // ═══════════════════════════════════════
  const renderResult = () => {
    if (!result) return null;
    const dominant = calcDominantTrait(result);
    const info = DISC_INFO[dominant];
    const Icon = info.icon;

    return (
      <div style={s.container}>
        <div style={{ ...s.card, textAlign: 'center', marginBottom: 28 }}>
          <div style={{ width: 56, height: 56, borderRadius: '50%', background: DS[dominant], display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px' }}>
            <Icon size={28} color="#fff" />
          </div>
          <h2 style={{ ...s.headlineMd, marginBottom: 6 }}>Your Dominant Style: {info.label}</h2>
          <p style={{ ...s.label, fontSize: '1rem' }}>{info.tagline}</p>
        </div>

        {/* Score Badges — Manrope for numbers */}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 28 }}>
          {Object.entries(result).map(([t, val]) => (
            <div key={t} style={{ textAlign: 'center', padding: '14px 22px', background: DS.surface_container_lowest, borderRadius: '0.75rem', minWidth: 100, boxShadow: DS.shadow_sm }}>
              <div style={{ fontFamily: "'Manrope', sans-serif", fontSize: '1.75rem', fontWeight: 800, color: DS[t] }}>{val}%</div>
              <div style={s.bodySm}>{DISC_INFO[t].label}</div>
            </div>
          ))}
        </div>

        <div style={{ ...s.card, marginBottom: 28 }}>
          <h3 style={{ ...s.headlineSm, marginBottom: 18 }}>Score Distribution</h3>
          {renderChart(result)}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20, marginBottom: 28 }}>
          <div style={s.card}>
            <h3 style={{ ...s.headlineSm, marginBottom: 14, color: DS.S }}>Strengths</h3>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {info.strengths.map((str, i) => (
                <li key={i} style={{ padding: '10px 0', display: 'flex', alignItems: 'center', gap: 10, ...s.label, background: i % 2 === 0 ? 'transparent' : DS.surface_container_low, borderRadius: '0.25rem', paddingLeft: 8, paddingRight: 8 }}>
                  <CheckCircle size={15} color={DS.S} /> {str}
                </li>
              ))}
            </ul>
          </div>
          <div style={s.card}>
            <h3 style={{ ...s.headlineSm, marginBottom: 14, color: DS.D }}>Growth Areas</h3>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {info.challenges.map((ch, i) => (
                <li key={i} style={{ padding: '10px 0', display: 'flex', alignItems: 'center', gap: 10, ...s.label, background: i % 2 === 0 ? 'transparent' : DS.surface_container_low, borderRadius: '0.25rem', paddingLeft: 8, paddingRight: 8 }}>
                  <RefreshCw size={15} color={DS.I} /> {ch}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div style={{ ...s.card, marginBottom: 28 }}>
          <h3 style={{ ...s.headlineSm, marginBottom: 12 }}>Communication Tips</h3>
          <p style={{ ...s.label, lineHeight: 1.75, fontSize: '0.925rem' }}>{info.communication}</p>
        </div>

        <div style={{ ...s.section, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <input value={profileName} onChange={(e) => setProfileName(e.target.value)} placeholder="Enter name to save profile..."
            style={{
              flex: 1, padding: '11px 16px', borderRadius: '0.5rem',
              border: 'none', background: DS.surface_container_lowest,
              boxShadow: s.inputGhost,
              fontSize: '0.9rem', outline: 'none', minWidth: 200,
              fontFamily: "'Inter', sans-serif", color: DS.on_background,
              transition: 'box-shadow 0.2s',
            }}
            onFocus={(e) => { e.target.style.boxShadow = `0 0 0 2px ${DS.tertiary_highlight}`; }}
            onBlur={(e) => { e.target.style.boxShadow = s.inputGhost; }} />
          <button onClick={saveProfile} disabled={!profileName.trim()}
            style={{ ...s.btn(profileName.trim() ? 'primary' : 'secondary'), cursor: profileName.trim() ? 'pointer' : 'not-allowed', opacity: profileName.trim() ? 1 : 0.5 }}>
            Save Profile
          </button>
        </div>
      </div>
    );
  };

  // ═══════════════════════════════════════
  // ─── SCREEN: Compare ───
  // ═══════════════════════════════════════
  const renderCompare = () => {
    const profiles = profilesRef.current;
    const selected = profiles.filter((p) => compareSelection.includes(p.id));

    return (
      <div style={s.container}>
        <h2 style={{ ...s.headlineMd, marginBottom: 28 }}>Compare Profiles</h2>
        {profiles.length < 2 ? (
          <div style={{ ...s.card, textAlign: 'center', padding: 48 }}>
            <Users size={44} color={DS.on_surface_variant} style={{ opacity: 0.4 }} />
            <p style={{ marginTop: 18, ...s.label, fontSize: '1rem' }}>
              You need at least 2 saved profiles to compare. Take some assessments first!
            </p>
            <button onClick={() => setScreen('choose-format')} style={{ ...s.btn('primary'), marginTop: 20 }}>
              Take Assessment
            </button>
          </div>
        ) : (
          <>
            <div style={{ ...s.section, marginBottom: 24 }}>
              <h3 style={{ ...s.headlineSm, marginBottom: 14 }}>Select profiles to compare (up to 4):</h3>
              <div style={{ display: 'grid', gap: 8 }}>
                {profiles.map((p) => {
                  const isSelected = compareSelection.includes(p.id);
                  const dom = calcDominantTrait(p.scores);
                  return (
                    <button key={p.id} onClick={() => toggleCompare(p.id)}
                      style={{
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        padding: '14px 18px', background: isSelected ? DS.surface_container_lowest : DS.surface_container_low,
                        border: 'none', borderRadius: '0.5rem', cursor: 'pointer', textAlign: 'left',
                        boxShadow: isSelected ? `inset 0 0 0 2px ${DS.tertiary_highlight}` : 'none',
                        transition: 'all 0.15s',
                      }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 22, height: 22, borderRadius: 6, border: `2px solid ${isSelected ? DS.tertiary_highlight : DS.outline_variant}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {isSelected && <CheckCircle size={14} color={DS.tertiary_highlight} />}
                        </div>
                        <span style={{ fontWeight: 600, fontFamily: "'Manrope', sans-serif" }}>{p.name}</span>
                      </div>
                      <span style={s.badge(DS[dom])}>{dom}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {selected.length >= 2 && (
              <>
                <div style={{ ...s.card, marginBottom: 24, overflowX: 'auto' }}>
                  <h3 style={{ ...s.headlineSm, marginBottom: 18 }}>Score Comparison</h3>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>
                        <th style={{ textAlign: 'left', padding: '12px 16px', ...s.label, fontWeight: 600 }}>Trait</th>
                        {selected.map((p) => (
                          <th key={p.id} style={{ textAlign: 'center', padding: '12px 16px', fontFamily: "'Manrope', sans-serif", fontWeight: 600, fontSize: '0.875rem' }}>{p.name}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {['D', 'I', 'S', 'C'].map((t, ri) => (
                        <tr key={t} style={{ background: ri % 2 === 0 ? 'transparent' : DS.surface_container_low }}>
                          <td style={{ padding: '14px 16px', fontWeight: 600, fontFamily: "'Manrope', sans-serif", fontSize: '0.9rem' }}>
                            <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: DS[t], marginRight: 10 }} />
                            {DISC_INFO[t].label}
                          </td>
                          {selected.map((p) => (
                            <td key={p.id} style={{ textAlign: 'center', padding: '14px 16px', fontWeight: 700, fontFamily: "'Manrope', sans-serif", color: DS[t], fontSize: '1rem' }}>
                              {p.scores[t]}%
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div style={s.card}>
                  <h3 style={{ ...s.headlineSm, marginBottom: 18 }}>Visual Comparison</h3>
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={['D', 'I', 'S', 'C'].map((t) => {
                      const row = { trait: t };
                      selected.forEach((p) => { row[p.name] = p.scores[t]; });
                      return row;
                    })}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(198,198,205,0.2)" />
                      <XAxis dataKey="trait" tick={{ fontFamily: 'Manrope', fontWeight: 600, fontSize: 13 }} />
                      <YAxis domain={[0, 100]} tick={{ fontFamily: 'Inter', fontSize: 12 }} />
                      <Tooltip formatter={(v) => `${v}%`} contentStyle={{ borderRadius: 8, border: 'none', boxShadow: DS.shadow_md, fontFamily: 'Inter' }} />
                      <Legend wrapperStyle={{ fontFamily: 'Inter', fontSize: 13 }} />
                      {selected.map((p, i) => {
                        const fills = [DS.primary, DS.tertiary_highlight, DS.D, DS.S];
                        return <Bar key={p.id} dataKey={p.name} fill={fills[i % fills.length]} radius={[4, 4, 0, 0]} />;
                      })}
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}
          </>
        )}
      </div>
    );
  };

  // ═══════════════════════════════════════
  // ─── SCREEN: Team ───
  // ═══════════════════════════════════════
  const renderTeam = () => {
    const profiles = profilesRef.current;

    if (profiles.length === 0) {
      return (
        <div style={s.container}>
          <h2 style={{ ...s.headlineMd, marginBottom: 28 }}>Team Report</h2>
          <div style={{ ...s.card, textAlign: 'center', padding: 48 }}>
            <UsersRound size={44} color={DS.on_surface_variant} style={{ opacity: 0.4 }} />
            <p style={{ marginTop: 18, ...s.label, fontSize: '1rem' }}>
              No profiles saved yet. Take assessments and save profiles to generate a team report.
            </p>
            <button onClick={() => setScreen('choose-format')} style={{ ...s.btn('primary'), marginTop: 20 }}>
              Take Assessment
            </button>
          </div>
        </div>
      );
    }

    const avg = { D: 0, I: 0, S: 0, C: 0 };
    profiles.forEach((p) => { ['D', 'I', 'S', 'C'].forEach((t) => { avg[t] += p.scores[t]; }); });
    ['D', 'I', 'S', 'C'].forEach((t) => { avg[t] = Math.round(avg[t] / profiles.length); });

    const distribution = { D: 0, I: 0, S: 0, C: 0 };
    profiles.forEach((p) => { distribution[calcDominantTrait(p.scores)] += 1; });

    return (
      <div style={s.container}>
        <h2 style={{ ...s.headlineMd, marginBottom: 28 }}>Team Report ({profiles.length} members)</h2>

        <div style={{ ...s.card, marginBottom: 24 }}>
          <h3 style={{ ...s.headlineSm, marginBottom: 18 }}>Team Average Profile</h3>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 24 }}>
            {Object.entries(avg).map(([t, val]) => (
              <div key={t} style={{ textAlign: 'center', padding: '14px 22px', background: DS.surface_container_low, borderRadius: '0.75rem', minWidth: 100 }}>
                <div style={{ fontFamily: "'Manrope', sans-serif", fontSize: '1.75rem', fontWeight: 800, color: DS[t] }}>{val}%</div>
                <div style={s.bodySm}>{DISC_INFO[t].label}</div>
              </div>
            ))}
          </div>
          {renderChart(avg)}
        </div>

        <div style={{ ...s.section, marginBottom: 24 }}>
          <h3 style={{ ...s.headlineSm, marginBottom: 18 }}>Dominant Style Distribution</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            {['D', 'I', 'S', 'C'].map((t) => (
              <div key={t} style={{ textAlign: 'center', padding: 18, borderRadius: '0.75rem', background: DS.surface_container_lowest }}>
                <div style={{ fontFamily: "'Manrope', sans-serif", fontSize: '2.25rem', fontWeight: 800, color: DS[t] }}>{distribution[t]}</div>
                <div style={s.bodySm}>{DISC_INFO[t].label}</div>
                <div style={{ ...s.bodySm, fontSize: '0.7rem' }}>{Math.round((distribution[t] / profiles.length) * 100)}%</div>
              </div>
            ))}
          </div>
        </div>

        <div style={s.card}>
          <h3 style={{ ...s.headlineSm, marginBottom: 18 }}>Team Members</h3>
          <div style={{ display: 'grid', gap: 8 }}>
            {profiles.map((p, i) => {
              const dom = calcDominantTrait(p.scores);
              return (
                <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', background: i % 2 === 0 ? DS.surface_container_low : 'transparent', borderRadius: '0.5rem' }}>
                  <div>
                    <span style={{ fontWeight: 600, fontFamily: "'Manrope', sans-serif" }}>{p.name}</span>
                    <span style={{ ...s.bodySm, marginLeft: 10 }}>{p.date}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    {['D', 'I', 'S', 'C'].map((t) => (
                      <span key={t} style={{ fontSize: '0.7rem', color: DS[t], fontWeight: 700, fontFamily: "'Manrope', sans-serif" }}>{t}:{p.scores[t]}</span>
                    ))}
                    <span style={s.badge(DS[dom])}>{dom}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // ═══════════════════════════════════════
  // ─── MAIN RENDER ───
  // ═══════════════════════════════════════
  return (
    <div style={s.app}>
      <style>{`
        @media print { .no-print { display: none !important; } }
        button:hover { opacity: 0.92; }
        ::selection { background: ${DS.secondary_container}; }
        * { box-sizing: border-box; }
      `}</style>
      {renderHeader()}
      {screen === 'home' && renderHome()}
      {screen === 'choose-format' && renderChooseFormat()}
      {screen === 'assessment' && assessmentType === 'ipsative' && renderIpsativeAssessment()}
      {screen === 'assessment' && assessmentType === 'normative' && renderNormativeAssessment()}
      {screen === 'result' && renderResult()}
      {screen === 'compare' && renderCompare()}
      {screen === 'team' && renderTeam()}
    </div>
  );
}
