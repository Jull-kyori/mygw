'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { AnimatePresence, motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowDown, ArrowDownRight, ArrowUpRight, Award, Braces, Check, ChevronLeft, ChevronRight, Code2, Cpu, Database, FileText, Github, GraduationCap, Instagram, Linkedin, Mail, MapPin, Menu, Search, Send, Sparkles, Star, X, Terminal, Smartphone, Wifi, Layers, Volume2, VolumeX } from 'lucide-react';
import { site } from '@/config/site';
import { featuredProjects } from '@/config/featured';
import type { Project } from '@/types/github';

type Props = { projects: Project[]; profile: { public_repos: number; followers: number } | null; languages: string[]; isFallback: boolean };
const languageColors: Record<string, string> = { TypeScript: '#47a9eb', JavaScript: '#f2cc60', Python: '#8caaee', HTML: '#e78284', CSS: '#ca9ee6', 'C++': '#ef9f76', PHP: '#babbf1' };

/* ── Star Field Background ── */
function StarField({ reduced }: { reduced: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (reduced || typeof window === 'undefined') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize, { passive: true });
    // Keep the decorative layer cheap on high-resolution screens.
    const count = Math.min(Math.floor(window.innerWidth * 0.028), 60);
    type Star = { x: number; y: number; r: number; o: number; speed: number; twinkle: number; phase: number };
    const stars: Star[] = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight * 0.75,
      r: Math.random() * 1.1 + 0.2,
      o: Math.random() * 0.55 + 0.12,
      speed: Math.random() * 0.08 + 0.01,
      twinkle: Math.random() * 0.4 + 0.3,
      phase: Math.random() * Math.PI * 2,
    }));
    let t = 0;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      t += 0.012;
      stars.forEach((s) => {
        const opacity = s.o + Math.sin(t * s.twinkle + s.phase) * 0.18;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(210,200,255,${Math.max(0, Math.min(1, opacity))})`;
        ctx.fill();
        s.y -= s.speed;
        s.x += Math.sin(t * 0.8 + s.phase) * 0.14;
        if (s.y < -4) { s.y = window.innerHeight * 0.75; s.x = Math.random() * window.innerWidth; }
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, [reduced]);
  if (reduced) return null;
  return <canvas ref={canvasRef} className="star-field" aria-hidden="true" />;
}

/* ── Count-Up number on viewport enter ── */
function CountUp({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    if (reduceMotion) { setCount(target); return; }
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        const duration = 1200;
        const startTime = performance.now();
        const tick = (now: number) => {
          const progress = Math.min((now - startTime) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          setCount(Math.round(eased * target));
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    }, { threshold: 0.5 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [target, reduceMotion]);
  return <span ref={ref}>{count}{suffix}</span>;
}

/* ── Tooltip for tech nodes ── */
function TechTooltip({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <span className="tech-tooltip-wrap">
      {children}
      <span className="tech-tooltip" role="tooltip">{label}</span>
    </span>
  );
}

/* ── Shimmer "TERBUKA" badge ── */
function ShimmerBadge({ children }: { children: React.ReactNode }) {
  return <span className="shimmer-badge">{children}<span className="shimmer-sweep" aria-hidden="true" /></span>;
}
const experiences = [
  { date: 'Pengalaman', title: 'Magang — Bakesbangpol Ponorogo', text: 'Membantu pembaruan website instansi, merapikan tampilan publik, dan membangun dashboard admin untuk pengelolaan berita.', tags: ['Web Instansi', 'Dashboard Admin', 'CMS'], icon: Braces },
  { date: 'Riset & Eksplorasi', title: 'Pengembangan Proyek AI & IoT', text: 'Mengeksplorasi deteksi video deepfake berbasis deep learning serta merangkai prototipe perangkat cerdas menggunakan ESP32.', tags: ['Python', 'TensorFlow', 'ESP32'], icon: Cpu },
  { date: '2022 — sekarang', title: 'Universitas Muhammadiyah Ponorogo', text: 'Mahasiswa semester 7, Program Studi Informatika, Fakultas Teknik. Aktif membangun produk web full stack dan solusi digital.', tags: ['Informatika', 'Full Stack', 'Semester 7'], icon: GraduationCap },
];
const educationHighlights = [
  { title: 'Academic Path', text: <>Saya menempuh studi Informatika di <strong>Universitas Muhammadiyah Ponorogo</strong> sejak 2022, dengan fondasi pada pemrograman dan sistem informasi.</> },
  { title: 'Applied Learning', text: <>Pembelajaran saya lanjutkan lewat proyek nyata di bidang <strong>pengembangan web, machine learning, dan IoT</strong>.</> },
  { title: 'Purposeful Technology', text: <>Saya tertarik merancang solusi yang <strong>tepat guna, mudah dipahami, dan nyaman digunakan</strong>—bukan sekadar rumit secara teknis.</> },
];
const workflow = [
  { title: 'PAHAMI', label: '01 / RISET & DEFINISI', description: 'Memetakan kebutuhan pengguna, tujuan, dan batasan teknis sebelum memilih solusi.', detail: 'Berangkat dari masalah nyata—mulai dari kebutuhan informasi publik hingga eksperimen AI dan IoT.', tags: ['Riset', 'Kebutuhan', 'Perencanaan'] },
  { title: 'RANCANG', label: '02 / DESAIN & ARSITEKTUR', description: 'Menyusun alur, antarmuka, dan struktur sistem agar mudah dipakai serta dikembangkan.', detail: 'Menjaga pengalaman tetap ringkas, aksesibel, dan konsisten dari tampilan sampai struktur data.', tags: ['UI responsif', 'Arsitektur', 'Prototipe'] },
  { title: 'BANGUN', label: '03 / IMPLEMENTASI', description: 'Mengubah rancangan menjadi produk yang berfungsi, lalu menguji dan menyempurnakannya.', detail: 'Membangun web full stack, prototipe AI, dan integrasi perangkat dengan iterasi yang terukur.', tags: ['Web', 'AI', 'IoT'] },
];
const achievements = [
  { title: 'Magang Bakesbangpol Ponorogo', issuer: 'Pembaruan Web & Dashboard Admin', year: 'Pengalaman' },
  { title: 'Riset Deteksi Deepfake Video', issuer: 'AI · Python & TensorFlow', year: 'Proyek AI' },
  { title: 'Prototipe Sistem IoT ESP32', issuer: 'Otomasi & Sensor Cerdas', year: 'Hardware' },
];
const waveEase = [0.16, 1, 0.3, 1] as const;
const reveal = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 1.05, ease: waveEase } } };
const revealLeft = { hidden: { opacity: 0, x: -24 }, show: { opacity: 1, x: 0, transition: { duration: 1.05, ease: waveEase } } };
const revealRight = { hidden: { opacity: 0, x: 24 }, show: { opacity: 1, x: 0, transition: { duration: 1.05, ease: waveEase } } };
const revealScale = { hidden: { opacity: 0, scale: 0.95 }, show: { opacity: 1, scale: 1, transition: { duration: 1, ease: waveEase } } };
const revealVariants = { up: reveal, left: revealLeft, right: revealRight, scale: revealScale };
type CodePreview = { path: string; language: string; code: string };
const previewCache = new Map<string, CodePreview | null>();
const blurPlaceholder = 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=';
const heroCodeLines = ['const saya = {', '  nama: "Faza",', '  fokus: "Web · AI · IoT",', '  kampus: "UMPO"', '};'];

function TikTokIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
    </svg>
  );
}

function CustomCursor({ reduced }: { reduced: boolean }) {
  const [enabled, setEnabled] = useState(false);
  const [cursorState, setCursorState] = useState<'default' | 'interactive' | 'text'>('default');
  const [pressed, setPressed] = useState(false);
  const [visible, setVisible] = useState(false);
  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const ringX = useSpring(rawX, { stiffness: 170, damping: 26, mass: 0.6 });
  const ringY = useSpring(rawY, { stiffness: 170, damping: 26, mass: 0.6 });
  const dotX = useSpring(rawX, { stiffness: 520, damping: 34, mass: 0.2 });
  const dotY = useSpring(rawY, { stiffness: 520, damping: 34, mass: 0.2 });

  useEffect(() => {
    if (reduced || typeof window === 'undefined') return;
    const fine = window.matchMedia('(pointer: fine)');
    const sync = () => setEnabled(fine.matches);
    sync();
    fine.addEventListener('change', sync);
    return () => fine.removeEventListener('change', sync);
  }, [reduced]);

  useEffect(() => {
    if (!enabled) return;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      rawX.set(event.clientX);
      rawY.set(event.clientY);
      setVisible(true);
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('a, button, input, .project-card, .tech-tile, .filter-chip, .focus-row')) {
        setCursorState('interactive');
      } else if (target.closest('h1, h2, h3, .hover-word')) {
        setCursorState('text');
      } else {
        setCursorState('default');
      }
    };
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    const onLeave = () => setVisible(false);

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled, rawX, rawY]);

  if (!enabled || reduced) return null;
  return (
    <div className={`custom-cursor ${visible ? 'is-visible' : ''} is-${cursorState} ${pressed ? 'is-pressed' : ''}`} aria-hidden="true">
      <motion.span className="custom-cursor-ring" style={{ x: ringX, y: ringY }} />
      <motion.span className="custom-cursor-dot" style={{ x: dotX, y: dotY }} />
    </div>
  );
}

function MagneticLink({ href, children, className, reduced }: { href: string; children: React.ReactNode; className: string; reduced: boolean }) {
  const rawX = useMotionValue(0); const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 120, damping: 22, mass: 0.5 }); const y = useSpring(rawY, { stiffness: 120, damping: 22, mass: 0.5 });
  return <motion.a href={href} className={className} style={reduced ? undefined : { x, y }} onPointerMove={(event) => {
    if (reduced || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect(); rawX.set((event.clientX - rect.left - rect.width / 2) * 0.12); rawY.set((event.clientY - rect.top - rect.height / 2) * 0.16);
  }} onPointerLeave={() => { rawX.set(0); rawY.set(0); }}>{children}</motion.a>;
}

function CodeCard({ reduced }: { reduced: boolean }) {
  const [line, setLine] = useState(0); const [text, setText] = useState('');
  useEffect(() => {
    if (reduced) { setLine(heroCodeLines.length); setText(''); return; }
    let stopped = false; let timeout = 0; let index = 0; let lineIndex = 0;
    const type = () => {
      if (stopped) return;
      if (lineIndex >= heroCodeLines.length) { timeout = window.setTimeout(() => { lineIndex = 0; index = 0; setLine(0); setText(''); timeout = window.setTimeout(type, 900); }, 2600); return; }
      const current = heroCodeLines[lineIndex]; index += 1; setLine(lineIndex); setText(current.slice(0, index));
      if (index >= current.length) { lineIndex += 1; index = 0; timeout = window.setTimeout(type, 190); }
      else timeout = window.setTimeout(type, 34);
    };
    timeout = window.setTimeout(type, 950);
    return () => { stopped = true; window.clearTimeout(timeout); };
  }, [reduced]);
  return <Glass className="float-note note-code code-card" aria-label="Cuplikan kode perkenalan"> <span className="code-top"><i /><i /><i /><small>profil.js</small></span><code>{heroCodeLines.slice(0, line).map((item) => <span key={item}>{item}</span>)}<span>{text}<i className="typing-caret" /></span></code></Glass>;
}

type PaletteEntry = { group: string; label: string; icon: React.ReactNode; run: () => void };
function CommandPalette({ open, close, projects, navigate, chooseProject, copyEmail }: { open: boolean; close: () => void; projects: Project[]; navigate: (section: string) => void; chooseProject: (project: Project) => void; copyEmail: () => void }) {
  const [query, setQuery] = useState(''); const [selectedIndex, setSelectedIndex] = useState(0); const inputRef = useRef<HTMLInputElement>(null);
  const sections = ['Beranda', 'Tentang', 'Proyek', 'Proses', 'Kontak'];
  const entries: PaletteEntry[] = [
    ...sections.map((section) => ({ group: 'Navigasi', label: `Buka bagian ${section}`, icon: <ArrowDownRight size={15} />, run: () => navigate(section) })),
    ...projects.filter((project) => (project.displayName || project.name).toLowerCase().includes(query.toLowerCase())).slice(0, 5).map((project) => ({ group: 'Proyek', label: project.displayName || project.name, icon: <Layers size={15} />, run: () => chooseProject(project) })),
    ...(site.email ? [{ group: 'Aksi', label: 'Salin alamat email', icon: <Mail size={15} />, run: copyEmail }] : []),
    { group: 'Aksi', label: 'Buka GitHub', icon: <Github size={15} />, run: () => window.open(`https://github.com/${site.githubUsername}`, '_blank', 'noopener,noreferrer') },
    ...(site.instagram ? [{ group: 'Aksi', label: 'Buka Instagram', icon: <Instagram size={15} />, run: () => window.open(site.instagram, '_blank', 'noopener,noreferrer') }] : []),
    ...(site.tiktok ? [{ group: 'Aksi', label: 'Buka TikTok', icon: <TikTokIcon size={15} />, run: () => window.open(site.tiktok, '_blank', 'noopener,noreferrer') }] : []),
    ...(site.linkedin ? [{ group: 'Aksi', label: 'Buka LinkedIn', icon: <Linkedin size={15} />, run: () => window.open(site.linkedin, '_blank', 'noopener,noreferrer') }] : []),
  ].filter((entry) => entry.label.toLowerCase().includes(query.toLowerCase()));
  useEffect(() => { if (open) { setQuery(''); setSelectedIndex(0); window.setTimeout(() => inputRef.current?.focus(), 30); } }, [open]);
  useEffect(() => { setSelectedIndex(0); }, [query]);
  useEffect(() => {
    if (!open) return;
    const oldOverflow = document.body.style.overflow; const previousFocus = document.activeElement as HTMLElement | null; document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
      if (event.key === 'Tab') {
        const focusables = [...document.querySelectorAll<HTMLElement>('.palette input, .palette button')];
        if (focusables.length) { const first = focusables[0]; const last = focusables[focusables.length - 1]; if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); } }
      }
      if (event.key === 'ArrowDown') { event.preventDefault(); setSelectedIndex((index) => (index + 1) % Math.max(entries.length, 1)); }
      if (event.key === 'ArrowUp') { event.preventDefault(); setSelectedIndex((index) => (index - 1 + Math.max(entries.length, 1)) % Math.max(entries.length, 1)); }
      if (event.key === 'Enter' && entries[selectedIndex]) { event.preventDefault(); entries[selectedIndex].run(); close(); }
    };
    window.addEventListener('keydown', onKey); return () => { document.body.style.overflow = oldOverflow; window.removeEventListener('keydown', onKey); previousFocus?.focus(); };
  }, [open, close, entries, selectedIndex]);
  let position = -1;
  return <AnimatePresence>{open && <motion.div className="palette-backdrop" role="presentation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}><motion.div className="palette glass" role="dialog" aria-modal="true" aria-label="Pencarian cepat" initial={{ opacity: 0, y: 18, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.98 }}><label className="palette-search"><Search size={17} /><input ref={inputRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari bagian, proyek, atau aksi..." aria-label="Cari bagian, proyek, atau aksi" /><kbd>ESC</kbd></label><div className="palette-results" role="listbox">{entries.length ? [...new Set(entries.map((entry) => entry.group))].map((group) => <section key={group}><span className="card-eyebrow">{group}</span>{entries.filter((entry) => entry.group === group).map((entry) => { position += 1; const itemIndex = position; return <button key={`${group}-${entry.label}`} role="option" aria-selected={selectedIndex === itemIndex} className="palette-option" onMouseEnter={() => setSelectedIndex(itemIndex)} onClick={() => { entry.run(); close(); }}>{entry.icon}<span>{entry.label}</span><ArrowUpRight size={13} /></button>; })}</section>) : <p className="palette-empty">Tidak ada hasil yang cocok.</p>}</div><div className="palette-hint"><span>↑ ↓ pilih</span><span>↵ buka</span><span>esc tutup</span></div></motion.div></motion.div>}</AnimatePresence>;
}

function Glass({ children, className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) { return <div className={`glass ${className}`} {...props}>{children}</div>; }
function usePointerGlow() {
  return { onPointerMove: (event: React.PointerEvent<HTMLElement> | React.MouseEvent<HTMLElement>) => { const rect = event.currentTarget.getBoundingClientRect(); event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`); event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`); } };
}
function SectionHeading({ eyebrow, title, copy, direction = 'up' }: { eyebrow: string; title: React.ReactNode; copy?: string; direction?: 'up' | 'left' | 'right' | 'scale' }) {
  const reduceMotion = useReducedMotion();
  return <motion.div variants={revealVariants[direction]} initial={reduceMotion ? false : 'hidden'} whileInView={reduceMotion ? undefined : 'show'} viewport={{ once: true, amount: 0.25 }} className="section-heading"><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{copy && <p>{copy}</p>}</motion.div>;
}

function ProjectCard({ project, onOpen, index, dimmed = false }: { project: Project; onOpen: (project: Project) => void; index: number; dimmed?: boolean }) {
  const pointer = usePointerGlow();
  const [hovered, setHovered] = useState(false);
  const [preview, setPreview] = useState<CodePreview | null | undefined>(() => previewCache.get(project.name));
  const hoverTimer = useRef<number | null>(null);
  const reduceMotion = useReducedMotion();
  const name = project.displayName || project.name.replace(/[-_]/g, ' ').replace(/\b\p{L}/gu, (letter) => letter.toUpperCase());
  const description = project.displayDescription || project.description;
  const featured = project.featured || featuredProjects.some((item) => item.repo.toLowerCase() === project.name.toLowerCase());
  const cardVariants = {
    hidden: { opacity: 0, x: 58, y: 0, scale: 0.98 },
    show: { opacity: 1, x: 0, y: 0, scale: 1, transition: { duration: 0.84, ease: waveEase, delay: Math.min(index * 0.12, 0.6) } },
    exit: { opacity: 0, x: -42, y: 0, scale: 0.975, transition: { duration: 0.34, ease: [0.4, 0, 1, 1], delay: Math.min(index * 0.035, 0.14) } },
  };

  useEffect(() => () => { if (hoverTimer.current) window.clearTimeout(hoverTimer.current); }, []);

  const handleEnter = () => {
    if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => {
      setHovered(true);
      if (previewCache.has(project.name)) {
        setPreview(previewCache.get(project.name));
        return;
      }
      fetch(`/api/projects/${encodeURIComponent(project.name)}/preview`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data: CodePreview | null) => {
          previewCache.set(project.name, data);
          setPreview(data);
        })
        .catch(() => {
          previewCache.set(project.name, null);
          setPreview(null);
        });
    }, 130);
  };

  const handleLeave = (event: React.MouseEvent<HTMLElement>) => {
    if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    setHovered(false);
    event.currentTarget.style.removeProperty('--tilt-x');
    event.currentTarget.style.removeProperty('--tilt-y');
  };

  return <motion.article layout layoutId={`project-${project.id}`} variants={cardVariants} initial={reduceMotion ? false : 'hidden'} whileInView={reduceMotion ? undefined : 'show'} exit={reduceMotion ? { opacity: 0, transition: { duration: 0.15 } } : 'exit'} viewport={{ once: false, amount: 0.15 }} className={`project-card glass glow ${featured ? 'featured-card' : ''} ${dimmed ? 'project-dimmed' : ''}`} {...pointer}
    onMouseEnter={handleEnter}
    onMouseMove={(event) => { pointer.onPointerMove(event); if (reduceMotion) return; const rect = event.currentTarget.getBoundingClientRect(); const x = (event.clientX - rect.left) / rect.width - 0.5; const y = (event.clientY - rect.top) / rect.height - 0.5; event.currentTarget.style.setProperty('--px', `${x * 12}px`); event.currentTarget.style.setProperty('--py', `${y * 8}px`); const visual = event.currentTarget.querySelector<HTMLElement>('.project-visual'); if (visual) { const visualRect = visual.getBoundingClientRect(); visual.style.setProperty('--spot-x', `${event.clientX - visualRect.left}px`); visual.style.setProperty('--spot-y', `${event.clientY - visualRect.top}px`); } }}
    onMouseLeave={(event) => { handleLeave(event); const visual = event.currentTarget.querySelector<HTMLElement>('.project-visual'); visual?.style.removeProperty('--spot-x'); visual?.style.removeProperty('--spot-y'); }}>
    <button className="card-open" onClick={() => onOpen(project)} aria-label={`Lihat detail ${name}`}><span className="project-visual" aria-hidden="true">{project.image ? <img src={project.image} alt="" loading="lazy" /> : <span className={`project-visual-art visual-${index % 3}`}><i>{String(index + 1).padStart(2, '0')}</i><b>{(project.language || 'WEB').slice(0, 3).toUpperCase()}</b><span /></span>}<span className="project-index">{String(index + 1).padStart(2, '0')}</span><span className="card-arrow"><ArrowUpRight size={18} /></span></span>
      {featured && <span className="featured-label"><Sparkles size={12} /> Pilihan</span>}
      <h3>{name}</h3>{description && <p>{description}</p>}
      <div className="project-meta"><span><i className="language-dot" style={{ backgroundColor: languageColors[project.language || ''] || '#a5a5be' }} />{project.language || 'Eksplorasi'}</span><span><Star size={14} />{project.stargazers_count}</span><span>{new Date(project.updated_at).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })}</span></div>
      <div className="topic-list">{project.topics?.slice(0, 3).map((topic) => <span key={topic}>{topic}</span>)}</div>
    </button>
    <AnimatePresence>{hovered && (
      <motion.div className="project-hover-preview" initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.97 }} transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }} aria-hidden="true">
        <div className="preview-bar"><span className="preview-dots"><i /><i /><i /></span><small>{preview?.path || (project.image ? 'Pratinjau visual' : `${project.language || 'Repository'} · ${project.stargazers_count}★`)}</small><span className="preview-badge">{preview?.language || project.language || 'Preview'}</span></div>
        {project.image && <img className="preview-thumb" src={project.image} alt="" />}
        {preview?.code ? (
          <pre className="preview-code"><code>{preview.code.split('\n').slice(0, 6).join('\n')}</code></pre>
        ) : !project.image ? (
          <div className="preview-summary"><p>{description || 'Eksplorasi proyek & kode sumber di GitHub.'}</p><span>Klik kartu untuk ringkasan README & statistik bahasa ↗</span></div>
        ) : null}
      </motion.div>
    )}</AnimatePresence>
    <div className="card-actions"><a href={project.html_url} target="_blank" rel="noreferrer" onClick={(event) => event.stopPropagation()}>Kode <ArrowUpRight size={14} /></a>{(project.displayDemo || project.homepage) && <a href={project.displayDemo || project.homepage || '#'} target="_blank" rel="noreferrer">Demo <ArrowUpRight size={14} /></a>}</div>
  </motion.article>;
}

function ProjectListRow({ project, onOpen, index, dimmed = false }: { project: Project; onOpen: (project: Project) => void; index: number; dimmed?: boolean }) {
  const reduceMotion = useReducedMotion();
  const name = project.displayName || project.name.replace(/[-_]/g, ' ').replace(/\b\p{L}/gu, (letter) => letter.toUpperCase());
  const description = project.displayDescription || project.description;
  return (
    <motion.div layout variants={reveal} initial={reduceMotion ? false : 'hidden'} whileInView={reduceMotion ? undefined : 'show'} viewport={{ once: true, amount: 0.15 }} className={`project-list-row ${dimmed ? 'project-dimmed' : ''}`}>
      <button className="project-list-main" onClick={() => onOpen(project)} aria-label={`Lihat detail ${name}`}>
        <span className="project-list-index">{String(index + 1).padStart(2, '0')}</span>
        <div className="project-list-info">
          <b>{name}</b>
          {description && <small>{description}</small>}
        </div>
        <div className="project-list-meta">
          <span className="project-list-lang"><i className="language-dot" style={{ backgroundColor: languageColors[project.language || ''] || '#a5a5be' }} />{project.language || 'Eksplorasi'}</span>
          <span className="project-list-stars"><Star size={12} /> {project.stargazers_count}</span>
        </div>
      </button>
      <div className="project-list-actions">
        <a href={project.html_url} target="_blank" rel="noreferrer" aria-label={`Kode ${name}`}>Kode <ArrowUpRight size={13} /></a>
        {(project.displayDemo || project.homepage) && <a href={project.displayDemo || project.homepage || '#'} target="_blank" rel="noreferrer" aria-label={`Demo ${name}`}>Demo <ArrowUpRight size={13} /></a>}
      </div>
    </motion.div>
  );
}

function ProjectModal({ project, close }: { project: Project; close: () => void }) {
  const [details, setDetails] = useState<{ readme: string; languages: Record<string, number>; ok?: boolean } | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const projectName = project.displayName || project.name;
  useEffect(() => {
    let active = true;
    fetch(`/api/repo/${encodeURIComponent(project.name)}`).then((response) => response.json()).then((data) => { if (active) setDetails(data); }).catch(() => { if (active) setDetails({ readme: '', languages: {}, ok: false }); });
    return () => { active = false; };
  }, [project.name]);
  useEffect(() => {
    const oldOverflow = document.body.style.overflow; const previousFocus = document.activeElement as HTMLElement | null; document.body.style.overflow = 'hidden';
    modalRef.current?.querySelector<HTMLElement>('button')?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
      if (event.key === 'Tab' && modalRef.current) {
        const focusables = [...modalRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')];
        if (!focusables.length) return;
        const first = focusables[0]; const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = oldOverflow; window.removeEventListener('keydown', onKey); previousFocus?.focus(); };
  }, [close]);
  const total = Object.values(details?.languages || {}).reduce((sum, value) => sum + value, 0);
  return <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
    <motion.div ref={modalRef} layoutId={`project-${project.id}`} className="modal modal-compact glass" initial={{ y: 20, scale: 0.94, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: 14, scale: 0.95, opacity: 0 }} transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }} role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <button className="icon-button modal-close" onClick={close} aria-label="Tutup detail"><X size={16} /></button>
      <span className="eyebrow">DETAIL PROYEK</span>
      <h2 id="modal-title">{projectName}</h2>
      {(project.displayDescription || project.description) && <p className="modal-compact-desc">{project.displayDescription || project.description}</p>}
      <div className="modal-meta"><span><i className="language-dot" style={{ backgroundColor: languageColors[project.language || ''] || '#a5a5be' }} /> {project.language || 'Eksplorasi'}</span><span><Star size={12} /> {project.stargazers_count}</span><span>{new Date(project.updated_at).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })}</span></div>
      <div className="modal-block"><h3>Ringkasan</h3>{details ? <p className="modal-compact-readme">{details.readme || (details.ok === false ? 'Informasi tambahan belum tersedia saat ini.' : 'Ringkasan README belum tersedia.')}</p> : <div className="skeleton-line" />}</div>
      {total > 0 && <div className="modal-block"><h3>Bahasa</h3><div className="language-bars">{Object.entries(details!.languages).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([language, bytes]) => <div key={language}><div><span>{language}</span><span>{Math.round(bytes / total * 100)}%</span></div><i><b style={{ width: `${bytes / total * 100}%`, background: languageColors[language] || '#a78bfa' }} /></i></div>)}</div></div>}
      <div className="modal-actions"><a className="button button-primary" href={project.html_url} target="_blank" rel="noreferrer">Kode <ArrowUpRight size={15} /></a>{(project.displayDemo || project.homepage) && <a className="button button-glass" href={project.displayDemo || project.homepage || '#'} target="_blank" rel="noreferrer">Demo <ArrowUpRight size={15} /></a>}</div>
    </motion.div>
  </motion.div>;
}

export default function Portfolio({ projects, profile, languages, isFallback }: Props) {
  const [introVisible, setIntroVisible] = useState(true);
  const [loaderPortal, setLoaderPortal] = useState<HTMLElement | null>(null);
  const [musicPlaying, setMusicPlaying] = useState(false); const [musicBlocked, setMusicBlocked] = useState(false); const [spectrumTone, setSpectrumTone] = useState<'light' | 'dark'>('light'); const musicAudioRef = useRef<HTMLAudioElement>(null); const audioContextRef = useRef<AudioContext | null>(null); const bassFilterRef = useRef<BiquadFilterNode | null>(null);
  const [active, setActive] = useState('Beranda'); const [filter, setFilter] = useState('Semua'); const [search, setSearch] = useState(''); const [selected, setSelected] = useState<Project | null>(null);
  const [copied, setCopied] = useState(false); const [role, setRole] = useState(0); const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false); const [activeTech, setActiveTech] = useState<string | null>(null); const [techCategory, setTechCategory] = useState<string>('Semua'); const [activeProcess, setActiveProcess] = useState(0); const [processDirection, setProcessDirection] = useState(1); const [aboutSlide, setAboutSlide] = useState(0); const [educationPoint, setEducationPoint] = useState(0); const [showTop, setShowTop] = useState(false); const [wibTime, setWibTime] = useState(''); const [cvOpen, setCvOpen] = useState(false); const [msgName, setMsgName] = useState(''); const [msgText, setMsgText] = useState(''); const timelineRef = useRef<HTMLDivElement>(null); const projectRailRef = useRef<HTMLDivElement>(null); const projectSectionRef = useRef<HTMLElement>(null); const processSectionRef = useRef<HTMLElement>(null); const contactSectionRef = useRef<HTMLElement>(null); const projectSectionInView = useInView(projectSectionRef, { amount: 0.12 }); const processSectionInView = useInView(processSectionRef, { amount: 0.12 }); const contactSectionInView = useInView(contactSectionRef, { amount: 0.12 }); const projectDrag = useRef({ startX: 0, scrollLeft: 0, moved: false, suppressClick: false }); const aboutTouchStart = useRef<number | null>(null); const processTouchStart = useRef<number | null>(null);
  const handleProjectPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    projectDrag.current = { startX: event.clientX, scrollLeft: event.currentTarget.scrollLeft, moved: false, suppressClick: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const handleProjectPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const delta = event.clientX - projectDrag.current.startX;
    if (Math.abs(delta) > 5) projectDrag.current.moved = true;
    if (projectDrag.current.moved) {
      event.preventDefault();
      event.currentTarget.scrollLeft = projectDrag.current.scrollLeft - delta;
    }
  };
  const handleProjectPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const didMove = projectDrag.current.moved;
    projectDrag.current.suppressClick = didMove;
    event.currentTarget.releasePointerCapture(event.pointerId);
    if (didMove) window.setTimeout(() => { projectDrag.current.suppressClick = false; }, 0);
  };
  const handleProjectClickCapture = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!projectDrag.current.suppressClick) return;
    event.preventDefault();
    event.stopPropagation();
    projectDrag.current.suppressClick = false;
  };
  const handleHeroPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType !== 'mouse') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const offsetX = (event.clientX - bounds.left) / bounds.width - 0.5;
    const offsetY = (event.clientY - bounds.top) / bounds.height - 0.5;
    event.currentTarget.style.setProperty('--hero-parallax-x', `${offsetX * 14}px`);
    event.currentTarget.style.setProperty('--hero-parallax-y', `${offsetY * 10}px`);
    event.currentTarget.style.setProperty('--spot-x', `${((offsetX + 0.5) * 100).toFixed(1)}%`);
    event.currentTarget.style.setProperty('--spot-y', `${((offsetY + 0.5) * 100).toFixed(1)}%`);
  };
  const resetHeroPointer = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty('--hero-parallax-x', '0px');
    event.currentTarget.style.setProperty('--hero-parallax-y', '0px');
    event.currentTarget.style.setProperty('--spot-x', '50%');
    event.currentTarget.style.setProperty('--spot-y', '50%');
  };
  const enableBassBoost = async (audio: HTMLAudioElement) => {
    if (typeof window === 'undefined' || !window.AudioContext) return;
    let context = audioContextRef.current;
    if (!context) {
      context = new AudioContext();
      const source = context.createMediaElementSource(audio);
      const bass = context.createBiquadFilter();
      bass.type = 'lowshelf';
      bass.frequency.value = 110;
      bass.gain.value = 6;
      const compressor = context.createDynamicsCompressor();
      compressor.threshold.value = -9;
      compressor.knee.value = 12;
      compressor.ratio.value = 3;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.24;
      source.connect(bass);
      bass.connect(compressor);
      compressor.connect(context.destination);
      audioContextRef.current = context;
      bassFilterRef.current = bass;
    }
    if (context.state === 'suspended') await context.resume();
  };
  const reduceMotion = useReducedMotion();
  const { scrollYProgress: pageScrollProgress } = useScroll();
  const smoothPageScrollProgress = useSpring(pageScrollProgress, { stiffness: 85, damping: 24, restDelta: 0.001 });
  useEffect(() => { setLoaderPortal(document.body); }, []);
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('.portfolio-shell section[id], .portfolio-shell footer.site-footer'));
    if (!sections.length || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver((entries) => {
      const current = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!current) return;
      const section = current.target as HTMLElement;
      setSpectrumTone(section.id === 'tentang' || section.id === 'proses' || section.tagName === 'FOOTER' ? 'dark' : 'light');
    }, { rootMargin: '-44% 0px -44% 0px', threshold: [0, 0.5, 1] });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const audio = musicAudioRef.current;
    if (!audio) return;
    let fadeTimer: number | undefined;
    const startWithFade = () => {
      audio.volume = 0.08;
      audio.play().then(() => {
        setMusicPlaying(true);
        setMusicBlocked(false);
        const startedAt = performance.now();
        fadeTimer = window.setInterval(() => {
          const progress = Math.min((performance.now() - startedAt) / 3200, 1);
          audio.volume = 0.12 + progress * 0.78;
          if (progress >= 1 && fadeTimer !== undefined) window.clearInterval(fadeTimer);
        }, 80);
      }).catch(() => setMusicBlocked(true));
    };
    startWithFade();
    return () => { if (fadeTimer !== undefined) window.clearInterval(fadeTimer); audio.pause(); };
  }, []);
  useEffect(() => {
    const audio = musicAudioRef.current;
    if (!audio) return;
    const enableOnFirstGesture = (event: Event) => {
      if (event.target instanceof Element && event.target.closest('.music-toggle')) return;
      void enableBassBoost(audio).catch(() => undefined);
      window.removeEventListener('pointerdown', enableOnFirstGesture);
      window.removeEventListener('keydown', enableOnFirstGesture);
    };
    window.addEventListener('pointerdown', enableOnFirstGesture);
    window.addEventListener('keydown', enableOnFirstGesture);
    return () => {
      window.removeEventListener('pointerdown', enableOnFirstGesture);
      window.removeEventListener('keydown', enableOnFirstGesture);
    };
  }, []);
  useEffect(() => {
    if (!musicBlocked) return;
    const audio = musicAudioRef.current;
    if (!audio) return;
    let fadeTimer: number | undefined;
    const resumeAfterGesture = (event: Event) => {
      if (event.target instanceof Element && event.target.closest('.music-toggle')) return;
      audio.volume = 0.08;
      audio.play().then(() => {
        setMusicPlaying(true);
        setMusicBlocked(false);
        const startedAt = performance.now();
        fadeTimer = window.setInterval(() => {
          const progress = Math.min((performance.now() - startedAt) / 3200, 1);
          audio.volume = 0.12 + progress * 0.78;
          if (progress >= 1 && fadeTimer !== undefined) window.clearInterval(fadeTimer);
        }, 80);
      }).catch(() => setMusicBlocked(true));
    };
    window.addEventListener('pointerdown', resumeAfterGesture);
    window.addEventListener('keydown', resumeAfterGesture);
    return () => {
      window.removeEventListener('pointerdown', resumeAfterGesture);
      window.removeEventListener('keydown', resumeAfterGesture);
      if (fadeTimer !== undefined) window.clearInterval(fadeTimer);
    };
  }, [musicBlocked]);
  const toggleMusic = async () => {
    const audio = musicAudioRef.current;
    if (!audio) return;
    try { await enableBassBoost(audio); } catch { /* Continue playback without enhanced bass if Web Audio is unavailable. */ }
    if (audio.paused) {
      audio.volume = 0.9;
      try { await audio.play(); setMusicPlaying(true); setMusicBlocked(false); }
      catch { setMusicBlocked(true); }
    } else { audio.pause(); setMusicPlaying(false); }
  };
  useEffect(() => {
    document.documentElement.style.overflow = 'hidden';
    const timer = window.setTimeout(() => {
      setIntroVisible(false);
      document.documentElement.style.overflow = '';
    }, reduceMotion ? 900 : 2800);
    return () => {
      window.clearTimeout(timer);
      document.documentElement.style.overflow = '';
    };
  }, [reduceMotion]);
  const aboutMotionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: aboutProgress } = useScroll({ target: aboutMotionRef, offset: ['start end', 'end start'] });
  const aboutLeftX = useTransform(aboutProgress, reduceMotion ? [0, 1] : [0, 0.34, 0.76, 1], reduceMotion ? [0, 0] : [-112, 0, 0, -80]);
  const aboutRightX = useTransform(aboutProgress, reduceMotion ? [0, 1] : [0, 0.34, 0.76, 1], reduceMotion ? [0, 0] : [56, 0, 0, 40]);
  const aboutRightOpacity = useTransform(aboutProgress, reduceMotion ? [0, 1] : [0, 0.34, 0.76, 1], reduceMotion ? [1, 1] : [0, 1, 1, 0.35]);
  const [typedAboutTitle, setTypedAboutTitle] = useState('/ABOUT');
  useEffect(() => {
    const title = ['/ABOUT', '/EDUCATION', '/EXPERIENCE'][aboutSlide];
    if (reduceMotion) { setTypedAboutTitle(title); return; }
    setTypedAboutTitle('');
    let character = 0;
    const timer = window.setInterval(() => {
      character += 1;
      setTypedAboutTitle(title.slice(0, character));
      if (character >= title.length) window.clearInterval(timer);
    }, 65);
    return () => window.clearInterval(timer);
  }, [aboutSlide, reduceMotion]);
  const { scrollYProgress: journeyProgress } = useScroll({ target: timelineRef, offset: ['start 70%', 'end 70%'] });
  const journeyScale = useSpring(useTransform(journeyProgress, [0, 1], [0, 1]), { stiffness: 55, damping: 22 });
  const roles = ['Pengembang Full Stack', 'Penjelajah Data & AI', 'Perakit IoT']; const links = ['Beranda', 'Tentang', 'Proyek', 'Proses', 'Kontak'];
  useEffect(() => {
    const updateClock = () => setWibTime(new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).format(new Date()));
    updateClock();
    const clockTimer = window.setInterval(updateClock, 30000);
    const onScroll = () => {
      const next = window.scrollY > 420;
      setShowTop((current) => current === next ? current : next);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.clearInterval(clockTimer); window.removeEventListener('scroll', onScroll); };
  }, []);
  useEffect(() => {
    const onShortcut = (event: KeyboardEvent) => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setPaletteOpen((open) => !open); } };
    window.addEventListener('keydown', onShortcut); return () => window.removeEventListener('keydown', onShortcut);
  }, []);
  useEffect(() => {
    // Hentikan pergantian otomatis saat pengunjung meminta gerakan yang lebih sedikit.
    if (reduceMotion) return;
    const timer = window.setInterval(() => setRole((current) => (current + 1) % roles.length), 2900);
    return () => window.clearInterval(timer);
  }, [reduceMotion, roles.length]);
  useEffect(() => { const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) setActive(entry.target.id === 'beranda' ? 'Beranda' : entry.target.id === 'tentang' ? 'Tentang' : entry.target.id === 'proyek' ? 'Proyek' : entry.target.id === 'proses' ? 'Proses' : 'Kontak'); }), { rootMargin: '-35% 0px -55% 0px' }); ['beranda', 'tentang', 'proyek', 'proses', 'kontak'].forEach((id) => { const element = document.getElementById(id); if (element) observer.observe(element); }); return () => observer.disconnect(); }, []);
  const filters = useMemo(() => ['Semua', ...new Set([...languages, ...projects.flatMap((project) => project.topics || [])])], [languages, projects]);
  const visibleProjects = useMemo(() => projects.filter((project) => (filter === 'Semua' || project.language === filter || project.topics?.includes(filter.toLowerCase())) && `${project.name} ${project.displayName || ''} ${project.description || ''} ${(project.topics || []).join(' ')}`.toLowerCase().includes(search.toLowerCase())), [projects, filter, search]);
  // GitHub mengurutkan proyek pilihan lebih dulu, lalu proyek populer.
  const featuredProjectsList = visibleProjects;
  const technologyGroups = [
    { title: 'Web depan', icon: Code2, tone: 'lilac', items: ['HTML', 'CSS', 'JavaScript', 'React', 'Next.js', 'Tailwind CSS'] },
    { title: 'Web belakang', icon: Database, tone: 'blue', items: ['Node.js', 'Express', 'PHP', 'MySQL'] },
    { title: 'Data dan AI', icon: Sparkles, tone: 'pink', items: ['Python', 'TensorFlow', 'Keras', 'Google Colab'] },
    { title: 'Perangkat', icon: Cpu, tone: 'mint', items: ['Android Java/Kotlin', 'ESP32', 'Arduino'] },
  ];
  const technologyIcon = (technology: string) => /android|mobile/i.test(technology) ? Smartphone : /iot|esp|arduino/i.test(technology) ? Wifi : /database|mysql|sql/i.test(technology) ? Database : /ai|tensor|keras|python/i.test(technology) ? Sparkles : /node|express|php/i.test(technology) ? Terminal : /react|next|tailwind|html|css|javascript/i.test(technology) ? Code2 : Braces;
  const usesTechnology = (project: Project, technology: string) => [project.language || '', ...(project.topics || []), ...(project.tech || [])].some((item) => item.toLowerCase() === technology.toLowerCase() || item.toLowerCase().includes(technology.toLowerCase()));
  const selectProcess = (index: number) => { if (index < 0 || index >= workflow.length || index === activeProcess) return; setProcessDirection(index > activeProcess ? 1 : -1); setActiveProcess(index); };
  const topLanguage = Object.entries(projects.reduce<Record<string, number>>((counts, project) => { if (project.language) counts[project.language] = (counts[project.language] || 0) + 1; return counts; }, {})).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Python';
  async function copyEmail() { if (!site.email) return; try { await navigator.clipboard.writeText(site.email); setCopied(true); window.setTimeout(() => setCopied(false), 2200); } catch { window.location.href = `mailto:${site.email}`; } }
  return <main data-theme="gelap" className="portfolio-shell">
    <audio ref={musicAudioRef} src="/music/Ariana%20Grande%20-%20bye%20x%20Into%20You%20%5BAltare%20Remix%5D%20Extended%20Remix%20(1).mp3" loop preload="none" aria-label="Musik latar Ariana Grande — bye x Into You, Altare Remix" />
    {loaderPortal && createPortal(<>
      <motion.div className="scroll-progress" aria-hidden="true" style={{ scaleX: smoothPageScrollProgress, backgroundColor: spectrumTone === 'dark' ? '#fff' : '#111' }} />
      <AnimatePresence>{introVisible && <motion.div className="portfolio-intro-loader" role="status" aria-label="Memuat portofolio Faza Ilmal Mughni" initial={{ opacity: 1, scale: 1, filter: 'blur(0px)' }} exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.025, filter: 'blur(8px)' }} transition={{ duration: reduceMotion ? 0.2 : 1.05, ease: [0.76, 0, 0.24, 1] }}><div className="intro-loader-content"><div className="intro-loader-lockup"><span className="intro-loader-mark">FM</span><span className="intro-loader-identity"><b>FAZA IM</b><small>PORTFOLIO</small></span></div><div className="intro-loader-progress"><span className="intro-loader-track"><i /></span><span className="intro-loader-progress-label">LOADING</span></div></div></motion.div>}</AnimatePresence>
    </>, loaderPortal)}
    <div className="ambient"><span /><span /><span /><span /></div><div className="bg-grid-pattern" aria-hidden="true" /><div className="bg-ornaments" aria-hidden="true"><span className="ornament-ring ring-1" /><span className="ornament-ring ring-2" /><span className="ornament-cross cross-1">+</span><span className="ornament-cross cross-2">✦</span></div><div className="noise" />
    <header className="site-header"><a href="#beranda" className="brand"><span className="brand-mark" aria-label="Faza Mughni">FM</span><span>Faza<span className="brand-last"> Mughni</span></span></a><nav className={`nav-pill ${menuOpen ? 'nav-open' : ''}`} aria-label="Navigasi utama">{links.map((label) => <a href={`#${label === 'Beranda' ? 'beranda' : label.toLowerCase()}`} key={label} onClick={() => setMenuOpen(false)} className={active === label ? 'active' : ''}><span className="nav-label">{label}</span></a>)}</nav><div className="header-actions"><button className="icon-button search-toggle" onClick={() => setPaletteOpen(true)} aria-label="Buka pencarian cepat"><Search size={16} /></button><button type="button" className="icon-button music-toggle" onClick={toggleMusic} aria-label={musicPlaying ? 'Matikan musik latar' : musicBlocked ? 'Putar musik latar, autoplay diblokir' : 'Putar musik latar'} aria-pressed={musicPlaying} title="Ariana Grande — bye x Into You (Altare Remix)">{musicPlaying ? <Volume2 size={16} /> : <VolumeX size={16} />}</button><MagneticLink className="button button-primary header-cta" href="#kontak" reduced={Boolean(reduceMotion)}>HIRE ME <ArrowUpRight size={14} /></MagneticLink><button className="icon-button menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Buka navigasi">{menuOpen ? <X size={20} /> : <Menu size={20} />}</button></div><div data-tone={spectrumTone} className={`music-spectrum ${musicPlaying ? 'is-playing' : ''}`} aria-hidden="true">{Array.from({ length: 35 }, (_, index) => <i key={index} style={{ animationDelay: `${index * 35}ms` }} />)}</div></header>

    <section className="hero section-wrap" id="beranda"><motion.div className="hero-copy" initial={reduceMotion ? false : 'hidden'} animate="show" variants={{ show: { transition: { staggerChildren: reduceMotion ? 0 : 0.12 } } }}><motion.div variants={reveal} className="status-pill"><span className="status-dot" /><ShimmerBadge>TERBUKA UNTUK KOLABORASI</ShimmerBadge></motion.div><motion.p variants={reveal} className="hero-kicker hover-word">Halo, saya</motion.p><motion.h1 variants={reveal} className="hover-word">Faza Ilmal<br /><span className="gradient-text">Mughni<span className="hero-period">.</span></span></motion.h1><motion.div variants={reveal} className="role-line"><span className="role-prefix">Saya seorang</span><AnimatePresence mode="wait"><motion.span key={role} className="role-value" initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10 }} transition={{ duration: reduceMotion ? 0 : 0.32 }}>{roles[role]}</motion.span></AnimatePresence></motion.div><motion.p variants={reveal} className="hero-description">Merancang pengalaman web yang bermakna, mengeksplorasi AI, dan menghubungkan ide digital dengan dunia nyata.</motion.p><motion.div variants={reveal} className="hero-actions"><MagneticLink href="#proyek" className="button button-primary" reduced={Boolean(reduceMotion)}>Jelajahi proyek <ArrowDownRight size={17} /></MagneticLink><MagneticLink href="#kontak" className="button button-glass" reduced={Boolean(reduceMotion)}>Mari terhubung <ArrowUpRight size={16} /></MagneticLink>{site.cvUrl ? <a href={site.cvUrl} target="_blank" rel="noreferrer" className="button button-glass"><FileText size={15} /> Unduh CV</a> : <button type="button" className="button button-glass" onClick={() => setCvOpen(true)}><FileText size={15} /> Ringkasan CV</button>}</motion.div><motion.div variants={reveal} className="social-links"><a className="hover-underline" href={`https://github.com/${site.githubUsername}`} target="_blank" rel="noreferrer"><Github size={16} /> GitHub <ArrowUpRight size={12} /></a>{site.instagram && <a className="hover-underline" href={site.instagram} target="_blank" rel="noreferrer"><Instagram size={16} /> Instagram <ArrowUpRight size={12} /></a>}{site.tiktok && <a className="hover-underline" href={site.tiktok} target="_blank" rel="noreferrer"><TikTokIcon size={16} /> TikTok <ArrowUpRight size={12} /></a>}{site.email && <a className="hover-underline" href={`mailto:${site.email}`}><Mail size={16} /> Email <ArrowUpRight size={12} /></a>}{site.linkedin && <a className="hover-underline" href={site.linkedin} target="_blank" rel="noreferrer"><Linkedin size={16} /> LinkedIn <ArrowUpRight size={12} /></a>}</motion.div><motion.div variants={reveal} className="hero-highlights"><div><span>FOKUS</span><b>Full Stack · AI · IoT</b></div><div><span>BASIS</span><b>Ponorogo, Indonesia</b></div><div><span>PROYEK</span><b>{projects.length}+ Repository</b></div></motion.div></motion.div>
		<motion.div className="hero-art" onPointerMove={handleHeroPointerMove} onPointerLeave={resetHeroPointer} initial={reduceMotion ? false : { opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: reduceMotion ? 0 : 0.3, duration: reduceMotion ? 0 : 0.8 }}><div className="orbit orbit-one" /><div className="orbit orbit-two" /><Glass className="hero-orb"><div className="orb-top"><span className="orb-spark"><Sparkles size={15} /></span><span>RUANG EKSPLORASI</span></div><div className="orb-glyph profile-photo-wrap"><Image src="/profile-removebg-preview.png" alt="Foto profil Faza Ilmal Mughni tanpa background" width={768} height={1024} priority className="profile-photo" /></div><div className="orb-bottom"><div><span>BERBASIS</span><b>Rasa ingin tahu</b></div><ArrowDownRight size={18} /></div></Glass><CodeCard reduced={Boolean(reduceMotion)} /><Glass className="float-note note-ai"><span className="ai-dot" /><span>AI + IoT</span></Glass><div className="art-caption">PONOROGO, ID <span>·</span> {wibTime ? `${wibTime} WIB` : new Date().getFullYear()}</div></motion.div>
      <a href="#tentang" className="scroll-cue"><span>GULIR UNTUK MENJELAJAH</span><ArrowDown size={14} /></a></section>

    <section className="section-wrap about-section" id="tentang"><span className="editorial-section-index" aria-hidden="true">02/05</span><SectionHeading direction="left" eyebrow="SEDIKIT TENTANG SAYA" title={<>Teknologi dengan<br /><span className="gradient-text">tujuan yang berarti.</span></>} copy="Saya suka memecah persoalan menjadi pengalaman digital yang terasa sederhana, berguna, dan dekat dengan kehidupan sehari-hari." />
      <motion.div ref={aboutMotionRef} className="about-hud" initial={reduceMotion ? false : 'hidden'} whileInView={reduceMotion ? undefined : 'show'} viewport={{ once: true, amount: 0.15 }} variants={{ show: { transition: { staggerChildren: reduceMotion ? 0 : 0.1 } } }}>
        <motion.div style={{ x: aboutRightX, opacity: aboutRightOpacity }} initial={false}><div className="about-core">
          <div className="hud-header"><span className="card-eyebrow">01 / PROFIL INTI</span><span className="hud-badge"><i className="status-dot" /> AKTIF · SEMESTER 7</span></div>
          <motion.h3 key={aboutSlide} className="about-page-title" style={{ x: aboutLeftX }} initial={false}>{typedAboutTitle}<span className="about-type-caret" aria-hidden="true" /></motion.h3>
          <div className="about-abstract" aria-hidden="true"><span className="abstract-ring abstract-ring-one" /><span className="abstract-ring abstract-ring-two" /><span className="abstract-cross abstract-cross-one">+</span><span className="abstract-cross abstract-cross-two">+</span><b>FM</b><small>PONOROGO · ID</small></div>
          <div className="about-slide-content" onTouchStart={(event) => { aboutTouchStart.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={(event) => { if (aboutTouchStart.current === null) return; const delta = event.changedTouches[0].clientX - aboutTouchStart.current; if (Math.abs(delta) > 45) setAboutSlide((current) => Math.max(0, Math.min(2, current + (delta < 0 ? 1 : -1)))); aboutTouchStart.current = null; }}>
            <AnimatePresence mode="wait" initial={false}><motion.div key={aboutSlide} className="about-slide-panel" initial={reduceMotion ? false : { opacity: 0, x: 32 }} animate={{ opacity: 1, x: 0 }} exit={reduceMotion ? undefined : { opacity: 0, x: -24 }} transition={{ duration: reduceMotion ? 0 : 0.32 }}>{aboutSlide === 0 ? <><p><strong>Saya Faza Ilmal Mughni</strong>, mahasiswa Teknik Informatika dari Ponorogo yang senang ngulik kode, arsitektur web, dan proyek seputar <em>machine learning</em>. Saya percaya solusi teknologi yang baik tidak harus selalu rumit, asalkan tepat guna dan nyaman dipakai. Senang bisa berkenalan di sini.</p><div className="about-social-links"><a href={`https://github.com/${site.githubUsername}`} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={13} /></a>{site.linkedin && <a href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={13} /></a>}</div></> : aboutSlide === 1 ? <div className="education-slider" aria-label="Sorotan pendidikan"><div className="education-slider-top"><span className="education-year">2022 — SEKARANG</span><span className="education-index">0{educationPoint + 1} / 03</span></div><h4>Universitas Muhammadiyah Ponorogo</h4><div className="education-progress" aria-hidden="true"><span style={{ transform: `scaleX(${(educationPoint + 1) / educationHighlights.length})` }} /></div><AnimatePresence mode="wait" initial={false}><motion.div key={educationPoint} className="education-highlight" initial={reduceMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, y: -8 }} transition={{ duration: reduceMotion ? 0 : 0.28 }}><span>{educationHighlights[educationPoint].title}</span><p>{educationHighlights[educationPoint].text}</p></motion.div></AnimatePresence><div className="education-points" role="tablist" aria-label="Poin pendidikan">{educationHighlights.map((point, index) => <button key={point.title} type="button" role="tab" aria-selected={educationPoint === index} aria-label={`Poin ${index + 1}: ${point.title}`} onClick={() => setEducationPoint(index)}><span>{point.title}</span><i /></button>)}</div></div> : <p className="about-experience-copy">Saat magang di <strong>Bakesbangpol Ponorogo</strong>, saya membantu pembaruan website instansi dan dashboard admin. Saya juga mengeksplorasi machine learning untuk deteksi deepfake serta prototipe IoT berbasis ESP32.</p>}</motion.div></AnimatePresence>
          </div>
          <div className="about-slide-controls"><div className="about-slide-dots">{['About', 'Education', 'Experience'].map((label, index) => <button key={label} type="button" aria-label={`Show ${label}`} aria-current={aboutSlide === index ? 'step' : undefined} onClick={() => setAboutSlide(index)}><span>0{index + 1}</span>{label}</button>)}</div><div className="about-slide-arrows"><button type="button" aria-label="Previous slide" disabled={aboutSlide === 0} onClick={() => setAboutSlide((slide) => Math.max(0, slide - 1))}><ChevronLeft size={16} /></button><button type="button" aria-label="Next slide" disabled={aboutSlide === 2} onClick={() => setAboutSlide((slide) => Math.min(2, slide + 1))}><ChevronRight size={16} /></button></div></div>
          <div className="about-telemetry">
            <div><span>DOMISILI</span><b><MapPin size={12} /> Ponorogo, ID</b></div>
            <div><span>REPOSITORY</span><b><Github size={12} /> {profile?.public_repos ?? projects.length}+ Publik</b></div>
            <div><span>BAHASA UTAMA</span><b><Code2 size={12} /> {topLanguage}</b></div>
          </div>
          <div className="about-core-foot"><span className="about-signature">faza<span>.</span>dev</span><span className="language-visual" aria-hidden="true"><i /><i /><i /><i /><i /></span></div>
        </div></motion.div>
        <motion.div variants={revealRight}><Glass className="about-focus-hud glow" {...usePointerGlow()}>
          <div className="hud-header"><span className="card-eyebrow">02 / BIDANG EKSPLORASI</span><span className="hud-tag">UMPO · FT</span></div>
          <div className="focus-row"><span className="focus-icon focus-web"><Code2 size={16} /></span><div><b>Web full stack</b><small>Dari ide ke produk digital modern</small></div><ArrowUpRight size={15} /></div>
          <div className="focus-row"><span className="focus-icon focus-ai"><Sparkles size={16} /></span><div><b>Data & kecerdasan buatan</b><small>Deteksi video deepfake & visi komputer</small></div><ArrowUpRight size={15} /></div>
          <div className="focus-row"><span className="focus-icon focus-iot"><Cpu size={16} /></span><div><b>Internet of Things</b><small>ESP32, sensor, dan perangkat cerdas</small></div><ArrowUpRight size={15} /></div>
        </Glass></motion.div>
      </motion.div></section>

    <div className="portfolio-ticker" aria-label="Fokus: produk digital, web, AI, dan IoT"><div aria-hidden="true">{Array.from({ length: 4 }, (_, index) => <span className="ticker-group" key={index}>PRODUK DIGITAL <i>✳</i> WEB FULL STACK <i>✳</i> AI & DATA <i>✳</i> INTERNET OF THINGS <i>✳</i></span>)}</div></div>

    <div className="section-divider" aria-hidden="true"><i /><span>✦</span><i /></div>

    <section ref={projectSectionRef} className="section-wrap projects-section" id="proyek"><motion.div className="project-heading" initial={false} animate={reduceMotion ? { opacity: 1, x: 0 } : projectSectionInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -56 }} transition={{ duration: reduceMotion ? 0 : .78, ease: [.22, 1, .36, 1] }}><SectionHeading direction="scale" eyebrow="" title="Proyek Terpilih" copy="Web, AI, dan IoT yang saya rancang dan bangun." /><a className="projects-contact-orb" href="#kontak">GET IN<br />TOUCH <ArrowUpRight size={16} /></a></motion.div>
      {isFallback && <div className="fallback-note"><span className="status-dot" /> Data contoh ditampilkan. Isi username GitHub di src/config/site.ts untuk memuat proyek asli.</div>}
      <div className="mac-project-window"><div className="mac-window-titlebar"><div className="mac-window-controls" aria-hidden="true"><i /><i /><i /></div><span className="mac-window-label"><Github size={13} /> GitHub Repositories</span><span className="mac-window-spacer" /></div>
      <div className="project-tools"><div className="filter-list" role="group" aria-label="Filter proyek">{filters.map((item) => <button key={item} className={`filter-chip ${filter === item ? 'selected' : ''}`} onClick={() => setFilter(item)}>{item}</button>)}</div><label className="search-box"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari proyek..." aria-label="Cari proyek" /><kbd>Ctrl / ⌘ K</kbd></label></div>
      {featuredProjectsList.length > 0 && <><motion.div className="works-carousel-head" initial={false} animate={reduceMotion ? { opacity: 1, x: 0 } : projectSectionInView ? { opacity: 1, x: 0 } : { opacity: 0, x: 56 }} transition={{ duration: reduceMotion ? 0 : .78, delay: reduceMotion || !projectSectionInView ? 0 : .2, ease: [.22, 1, .36, 1] }}><span className="projects-subheading">SELECTED WORKS</span><div className="works-carousel-controls"><button type="button" aria-label="Karya sebelumnya" onClick={() => projectRailRef.current?.scrollBy({ left: -420, behavior: 'smooth' })}><ChevronLeft size={18} /></button><button type="button" aria-label="Karya selanjutnya" onClick={() => projectRailRef.current?.scrollBy({ left: 420, behavior: 'smooth' })}><ChevronRight size={18} /></button></div></motion.div><motion.div layout ref={projectRailRef} className="featured-bento-grid works-carousel" onPointerDown={handleProjectPointerDown} onPointerMove={handleProjectPointerMove} onPointerUp={handleProjectPointerUp} onPointerCancel={handleProjectPointerUp} onClickCapture={handleProjectClickCapture}><AnimatePresence mode="sync">{featuredProjectsList.map((project, index) => <ProjectCard key={project.id} project={project} index={index} onOpen={setSelected} dimmed={Boolean(activeTech && !usesTechnology(project, activeTech))} />)}</AnimatePresence></motion.div></>}
      {visibleProjects.length === 0 && <div className="empty-state glass">Belum ada proyek yang cocok. Coba kata kunci lain, ya.</div>}</div><p className="project-footnote">Daftar proyek tersinkron otomatis dari GitHub setiap satu jam <span>↗</span></p></section>

    <div className="section-divider" aria-hidden="true"><i /><span>✦</span><i /></div>

    <section className="section-wrap skills-section" id="keahlian"><SectionHeading direction="right" eyebrow="PERANGKAT DI MEJA KERJA" title={<>Teknologi sebagai<br /><span className="gradient-text">alat untuk berkarya.</span></>} copy="Pilih node teknologi untuk menyoroti proyek terkait pada jendela repositori di atas." />
      <motion.div variants={revealScale} initial={reduceMotion ? false : 'hidden'} whileInView={reduceMotion ? undefined : 'show'} viewport={{ once: true, amount: 0.2 }}>
        <Glass className="tech-console glow" {...usePointerGlow()}>
          <div className="tech-console-head">
            <div className="tech-console-status"><span className="status-dot" /><span>TECH MATRIX // {technologyGroups.reduce((sum, g) => sum + g.items.length, 0)} NODE AKTIF</span></div>
            <div className="tech-tabs" role="tablist" aria-label="Kategori teknologi">
              {['Semua', ...technologyGroups.map((g) => g.title)].map((cat) => (
                <button key={cat} role="tab" aria-selected={techCategory === cat} className={`tech-tab ${techCategory === cat ? 'is-active' : ''}`} onClick={() => setTechCategory(cat)}>{cat}</button>
              ))}
            </div>
          </div>
          <div className="tech-constellation">
            {technologyGroups.filter((group) => techCategory === 'Semua' || group.title === techCategory).flatMap((group) =>
              group.items.map((item, itemIndex) => {
                const TechIcon = technologyIcon(item);
                const selectedTech = activeTech === item;
                return (
                  <button key={item} className={`tech-node tone-${group.tone} ${selectedTech ? 'is-selected' : ''}`} aria-pressed={selectedTech} onClick={() => setActiveTech(selectedTech ? null : item)} style={{ ['--phase' as string]: `${itemIndex * -0.25}s` }}>
                    <TechTooltip label={`${group.title} — klik untuk filter proyek`}>
                    <span className="tech-node-icon"><TechIcon size={15} /></span>
                    </TechTooltip>
                    <span className="tech-node-body"><b>{item}</b><small>{group.title}</small></span>
                    <i className="tech-node-pulse" aria-hidden="true" />
                  </button>
                );
              })
            )}
          </div>
          <div className="tech-console-foot">
            <span>{activeTech ? `Filter aktif: ${activeTech} (${projects.filter((p) => usesTechnology(p, activeTech)).length} proyek cocok)` : 'Klik salah satu teknologi untuk menyoroti proyek terkait'}</span>
            {activeTech && <button className="clear-tech-inline" onClick={() => setActiveTech(null)}>Reset <X size={12} /></button>}
          </div>
        </Glass>
      </motion.div>
    </section>

    <div className="section-divider" aria-hidden="true"><i /><span>✦</span><i /></div>

    <section className="section-wrap journey-section" id="perjalanan"><div className="journey-layout"><div className="journey-aside"><SectionHeading direction="left" eyebrow="LANGKAH YANG MEMBENTUK" title={<>Perjalanan yang<br /><span className="gradient-text">masih berlangsung.</span></>} copy="Setiap tahap belajar, magang, dan eksperimen membentuk cara saya merancang solusi yang rapi dan berdampak." /><motion.div variants={revealScale} initial={reduceMotion ? false : 'hidden'} whileInView={reduceMotion ? undefined : 'show'} viewport={{ once: true, amount: 0.25 }}><Glass className="journey-summary glow" {...usePointerGlow()}><span className="card-eyebrow">SAAT INI</span><h3>Menjembatani kode, data, dan perangkat nyata.</h3><p>Fokus menyelesaikan studi Informatika sembari membangun portofolio proyek web, AI, dan IoT yang siap digunakan.</p><div className="journey-metrics"><div><strong><CountUp target={experiences.length} /></strong><span>Fase utama</span></div><div><strong><CountUp target={projects.length} suffix="+" /></strong><span>Karya publik</span></div></div></Glass></motion.div></div><div className="timeline" ref={timelineRef}><motion.span className="timeline-progress" style={{ scaleY: journeyScale }} />{experiences.map((item, index) => { const Icon = item.icon; return <motion.div key={item.title} variants={reveal} initial={reduceMotion ? false : { opacity: 0, x: index % 2 ? 34 : -34 }} whileInView={reduceMotion ? undefined : { opacity: 1, x: 0 }} transition={{ duration: reduceMotion ? 0 : 0.55, delay: reduceMotion ? 0 : index * 0.08 }} viewport={{ once: true, amount: 0.45 }} className="timeline-item"><div className="timeline-rail"><motion.span className="timeline-dot" whileInView={reduceMotion ? undefined : { scale: 1.25, boxShadow: '0 0 18px rgba(193,166,255,.85)' }} viewport={{ once: true }} /><span className="timeline-line" /></div><Glass className="timeline-card glow" {...usePointerGlow()}><span className="card-eyebrow">{item.date}</span><span className="timeline-icon"><Icon size={18} /></span><h3 className="hover-word">{item.title}</h3><p>{item.text}</p>{item.tags && <div className="timeline-tags">{item.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}<span className="timeline-number">0{index + 1}</span></Glass></motion.div>; })}</div></div>
      <div className="achievements-strip" aria-label="Pencapaian dan fokus utama">
        {achievements.map((item) => (
          <div key={item.title} className="achievement-pill glass">
            <span className="achievement-icon"><Award size={15} /></span>
            <div><b>{item.title}</b><small>{item.issuer}</small></div>
            <span className="achievement-year">{item.year}</span>
          </div>
        ))}
      </div>
    </section>

    <motion.section ref={processSectionRef} className="section-wrap process-section" id="proses" aria-labelledby="process-title" initial={false} animate={reduceMotion ? { opacity: 1, x: 0, y: 0 } : processSectionInView ? { opacity: 1, x: 0, y: 0 } : { opacity: 0, x: 42, y: 18 }} transition={{ duration: reduceMotion ? 0 : .92, ease: [.22, 1, .36, 1] }}>
      <div className="process-intro"><span className="eyebrow">DARI MASALAH MENJADI SOLUSI</span><h2 id="process-title">Cara saya<br />membangun sesuatu.</h2><p>Proses yang jelas, tetap fleksibel mengikuti kebutuhan proyek.</p></div>
      <div className="process-layout">
        <div className="process-steps" role="tablist" aria-label="Tahapan kerja">
          {workflow.map((step, index) => <button key={step.title} type="button" id={`process-tab-${index}`} role="tab" tabIndex={activeProcess === index ? 0 : -1} aria-selected={activeProcess === index} aria-controls="process-panel" className={activeProcess === index ? 'is-active' : ''} onClick={() => selectProcess(index)} onKeyDown={(event) => { let next = index; if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % workflow.length; else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + workflow.length) % workflow.length; else if (event.key === 'Home') next = 0; else if (event.key === 'End') next = workflow.length - 1; else return; event.preventDefault(); selectProcess(next); document.getElementById(`process-tab-${next}`)?.focus(); }}><span>0{index + 1}</span><b>{step.title}</b><ArrowUpRight size={17} /></button>)}
        </div>
        <AnimatePresence mode="wait" initial={false}>
        <motion.div key={activeProcess} id="process-panel" role="tabpanel" aria-labelledby={`process-tab-${activeProcess}`} className="process-panel" onTouchStart={(event) => { processTouchStart.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={(event) => { if (processTouchStart.current === null) return; const delta = event.changedTouches[0].clientX - processTouchStart.current; if (Math.abs(delta) > 55) selectProcess(activeProcess + (delta < 0 ? 1 : -1)); processTouchStart.current = null; }} initial={reduceMotion ? false : { opacity: 0, x: processDirection * 28, scale: .985 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: processDirection * -22, scale: .99 }} transition={{ duration: reduceMotion ? 0 : .42, ease: [.22, 1, .36, 1] }}>
          <span className="eyebrow">{workflow[activeProcess].label}</span><h3>{workflow[activeProcess].description}</h3><p>{workflow[activeProcess].detail}</p><div className="process-tags">{workflow[activeProcess].tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
          <div className={`process-visual process-visual-${activeProcess}`} aria-hidden="true"><span className="visual-window"><i /><i /><i /></span><span className="visual-line visual-line-one" /><span className="visual-line visual-line-two" /><span className="visual-line visual-line-three" /><span className="visual-accent">{activeProcess === 0 ? '01' : activeProcess === 1 ? 'UI' : '{ }'}</span></div>
        </motion.div>
        </AnimatePresence>
      </div>
    </motion.section>

    <div className="section-divider" aria-hidden="true"><i /><span>✦</span><i /></div>

    <section ref={contactSectionRef} className="section-wrap contact-section" id="kontak"><Glass className="contact-panel glow" {...usePointerGlow()}><div className="contact-orbit" /><motion.div className="contact-copy" initial={false} animate={reduceMotion ? { opacity: 1, x: 0 } : contactSectionInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -44 }} transition={{ duration: reduceMotion ? 0 : .8, ease: [.22, 1, .36, 1] }}><span className="eyebrow">ADA IDE MENARIK?</span><h2 className="hover-word">Mari buat sesuatu<br /><span className="gradient-text">yang berarti.</span></h2><p>Terbuka untuk kolaborasi, obrolan teknologi, atau sekadar bertukar ide. Kirim pesan cepat atau hubungi lewat kanal di samping.</p>
      <form className="quick-contact-form" onSubmit={(event) => { event.preventDefault(); const subject = encodeURIComponent(`Halo Faza — dari ${msgName || 'Pengunjung Portofolio'}`); const body = encodeURIComponent(msgText || 'Halo Faza, saya tertarik untuk berkolaborasi.'); window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`; }}>
        <div className="quick-form-row">
          <input type="text" placeholder="Nama Anda" value={msgName} onChange={(e) => setMsgName(e.target.value)} aria-label="Nama Anda" />
          <input type="text" placeholder="Tulis pesan singkat..." value={msgText} onChange={(e) => setMsgText(e.target.value)} aria-label="Pesan singkat" required />
        </div>
        <div className="quick-form-actions">
          <button type="submit" className="button button-primary"><Send size={14} /> Kirim Pesan</button>
          {site.email && <button type="button" className="button button-glass" onClick={copyEmail}>{copied ? <><Check size={15} /> Tersalin</> : <><Mail size={15} /> Salin Email</>}</button>}
        </div>
      </form>
      {copied && <span className="copy-toast" role="status">Email tersalin</span>}</motion.div><motion.div className="contact-links" initial={false} animate={reduceMotion ? { opacity: 1, x: 0 } : contactSectionInView ? { opacity: 1, x: 0 } : { opacity: 0, x: 44 }} transition={{ duration: reduceMotion ? 0 : .8, delay: reduceMotion || !contactSectionInView ? 0 : .16, ease: [.22, 1, .36, 1] }}><span className="card-eyebrow">TEMUKAN SAYA DI</span><div className="contact-links-grid"><a className="contact-card link-github" href={`https://github.com/${site.githubUsername}`} target="_blank" rel="noreferrer"><span><Github size={18} /></span><div><b>GitHub</b><small>@{site.githubUsername}</small></div><ArrowUpRight size={16} /></a>{site.instagram && <a className="contact-card link-ig" href={site.instagram} target="_blank" rel="noreferrer"><span><Instagram size={18} /></span><div><b>Instagram</b><small>{site.instagramHandle || 'Lihat profil'}</small></div><ArrowUpRight size={16} /></a>}{site.tiktok && <a className="contact-card link-tiktok" href={site.tiktok} target="_blank" rel="noreferrer"><span><TikTokIcon size={18} /></span><div><b>TikTok</b><small>{site.tiktokHandle || 'Konten & eksplorasi'}</small></div><ArrowUpRight size={16} /></a>}{site.email && <a className="contact-card link-email" href={`mailto:${site.email}`}><span><Mail size={18} /></span><div><b>Email</b><small>{site.email}</small></div><ArrowUpRight size={16} /></a>}{site.linkedin && <a className="contact-card link-linkedin" href={site.linkedin} target="_blank" rel="noreferrer"><span><Linkedin size={18} /></span><div><b>LinkedIn</b><small>Terhubung secara profesional</small></div><ArrowUpRight size={16} /></a>}</div></motion.div></Glass></section>
    <div className="footer-wave" aria-hidden="true">
      <svg className="wave-layer wave-back" viewBox="0 0 2880 64" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M0,32 C240,60 480,4 720,32 C960,60 1200,4 1440,32 C1680,60 1920,4 2160,32 C2400,60 2640,4 2880,32 L2880,64 L0,64 Z" fill="rgba(185,162,255,0.05)" />
      </svg>
      <svg className="wave-layer wave-front" viewBox="0 0 2880 64" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M0,42 C360,14 720,62 1080,34 C1260,20 1380,48 1440,42 C1800,14 2160,62 2520,34 C2700,20 2820,48 2880,42 L2880,64 L0,64 Z" fill="rgba(100,220,215,0.045)" />
      </svg>
    </div>
    <footer className="site-footer">
      <div className="footer-columns">
        <div className="footer-column"><span className="footer-label">MENU</span><a href="#beranda">Beranda</a><a href="#tentang">Tentang</a><a href="#proyek">Proyek</a><a href="#proses">Proses</a><a href="#kontak">Kontak</a></div>
        <div className="footer-column"><span className="footer-label">FOKUS</span><a href="#proyek">Web Development</a><a href="#proyek">AI &amp; Machine Learning</a><a href="#proyek">IoT &amp; Embedded Systems</a></div>
        <div className="footer-column footer-contact-column"><span className="footer-label">KONTAK</span>{site.email && <a href={`mailto:${site.email}`}>Email <ArrowUpRight size={13} /></a>}<a href={`https://github.com/${site.githubUsername}`} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={13} /></a>{site.linkedin && <a href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={13} /></a>}<p>Ponorogo, Indonesia<br />Terbuka untuk kolaborasi.</p></div>
      </div>
      <a className="footer-wordmark" href="#beranda" aria-label="Faza IM — kembali ke atas">FAZA <span>IM</span></a>
      <div className="footer-bottom"><small>© {new Date().getFullYear()} FAZA ILMAL MUGHNI</small><span>Dibuat dengan rasa ingin tahu dari Ponorogo</span><a className="back-top" href="#beranda">Kembali ke atas <ArrowUpRight size={14} /></a></div>
    </footer>
    <AnimatePresence>{showTop && <motion.a href="#beranda" className="floating-top-btn glass" initial={{ opacity: 0, y: 14, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.9 }} whileHover={reduceMotion ? undefined : { y: -3, scale: 1.08, transition: { type: 'spring', stiffness: 360, damping: 18 } }} whileTap={reduceMotion ? undefined : { scale: 0.92 }} aria-label="Kembali ke atas"><ArrowDown size={15} style={{ transform: 'rotate(180deg)' }} /></motion.a>}</AnimatePresence>
    <AnimatePresence>{selected && <ProjectModal project={selected} close={() => setSelected(null)} />}</AnimatePresence>
    <AnimatePresence>{cvOpen && (
      <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => { if (e.target === e.currentTarget) setCvOpen(false); }}>
        <motion.div className="modal modal-compact glass cv-modal" initial={{ y: 20, scale: 0.94, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: 14, scale: 0.95, opacity: 0 }} role="dialog" aria-modal="true" aria-label="Ringkasan CV">
          <button className="icon-button modal-close" onClick={() => setCvOpen(false)} aria-label="Tutup CV"><X size={16} /></button>
          <span className="eyebrow">CURRICULUM VITAE</span>
          <h2>{site.name}</h2>
          <p className="modal-compact-desc">{site.role} · Ponorogo, Jawa Timur</p>
          <div className="modal-block"><h3>Pendidikan</h3><p className="modal-compact-readme">S1 Teknik Informatika — Universitas Muhammadiyah Ponorogo (2022 — Sekarang, Semester 7).</p></div>
          <div className="modal-block"><h3>Pengalaman & Fokus</h3><p className="modal-compact-readme">Magang di Bakesbangpol Ponorogo (Web & Admin CMS), Pengembangan Web Full Stack (React/Next.js/Node.js), AI (Deteksi Deepfake), dan IoT (ESP32).</p></div>
          <div className="modal-actions"><button type="button" className="button button-primary" onClick={() => window.print()}><FileText size={15} /> Cetak / Simpan PDF</button><a className="button button-glass" href={`https://github.com/${site.githubUsername}`} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={15} /></a></div>
        </motion.div>
      </motion.div>
    )}</AnimatePresence>
    <CommandPalette open={paletteOpen} close={() => setPaletteOpen(false)} projects={projects} navigate={(section) => { const id = section === 'Beranda' ? 'beranda' : section.toLowerCase(); document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); setPaletteOpen(false); }} chooseProject={setSelected} copyEmail={copyEmail} />
  </main>;
}
