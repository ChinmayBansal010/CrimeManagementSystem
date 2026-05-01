import { useState, useEffect, useRef, useId } from "react";

/*
  MANAV RACHNA POLICE DEPARTMENT
  Crime Management & Complaint Filing System  v4.0
  ─────────────────────────────────────────────────
  Aesthetic Direction: Classified Intelligence Terminal
  Typography: Playfair Display (authority serif) + DM Mono (data precision)
  Palette: Obsidian · Classified Red · Brass Gold · Ice White
  Hallmark: Animated login with particle grid, staggered reveals, live terminal feel
*/

const FONTS =
    "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700;800&family=DM+Mono:wght@300;400;500&family=Manrope:wght@300;400;500;600;700;800&display=swap";

/* ── Tokens ──────────────────────────────────────── */
const C = {
    bg: "#05070e",
    deep: "#030508",
    panel: "#080c18",
    card: "#0c1020",
    cardB: "#0f1428",
    border: "#141c30",
    borderM: "#1c2640",
    borderH: "#253050",
    red: "#cc1f3a",
    redL: "#e8293f",
    redD: "#8c1226",
    gold: "#c4973c",
    goldL: "#e0b85a",
    goldD: "#8a6820",
    blue: "#1a5eb8",
    blueL: "#2474e0",
    cyan: "#0fa8b8",
    cyanL: "#14c8dc",
    green: "#0e9060",
    greenL: "#12b878",
    amber: "#c07818",
    amberL: "#e09020",
    slate: "#3a4c70",
    slateL: "#5a6c90",
    text: "#d8e0f0",
    textM: "#6a7a9c",
    textD: "#303a50",
    white: "#eef0fa",
    surface: "#090b16",
};

/* ── Status & Priority Colors ─────────────────────── */
// All data is loaded from PostgreSQL - no hardcoded values

const STATUS_C = { "Open": C.amberL, "Under Investigation": C.blueL, "Closed": C.textD, "Cold": C.slate, "Referred": C.slateL };
const PRI_C = { Low: C.greenL, Normal: C.blueL, High: C.amberL, Critical: C.red };
const THREAT_C = { Unknown: C.textD, Low: C.greenL, Medium: C.amberL, High: C.amberL, Extreme: C.red };
const BAIL_C = { Pending: C.amberL, Granted: C.greenL, Denied: C.red, Revoked: C.slateL };
const EVID_SC = { Secured: C.greenL, Analyzed: C.blueL, Submitted: C.amberL, Released: C.textM, Destroyed: C.red };

const RANKS = {
    "Director General": { short: "DGP", color: C.redL },
    "Inspector General": { short: "IGP", color: C.red },
    "Deputy Inspector General": { short: "DIG", color: C.redD },
    "Superintendent": { short: "SP", color: C.goldL },
    "Deputy Superintendent": { short: "DSP", color: C.gold },
    "Inspector": { short: "INSP", color: C.blueL },
    "Sub-Inspector": { short: "SI", color: C.cyanL },
    "Assistant Sub-Inspector": { short: "ASI", color: C.cyan },
    "Head Constable": { short: "HC", color: C.greenL },
    "Constable": { short: "CT", color: C.slateL },
    "Commissioner": { short: "CP", color: C.redL },
};

const INIT_CASES = [];
const INIT_OFFICERS = [];
const INIT_SUSPECTS = [];
const INIT_EVIDENCE = [];
const INIT_ARRESTS = [];
const INIT_VICTIMS = [];
const INIT_WITNESSES = [];
const API_BASE = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api").replace(/\/$/, "");
const SESSION_STORAGE_KEY = "crime_management_officer_session";
const APP_NAME = "MR Police CMS";
const APP_SUBTITLE = "Manav Rachna Police Department";
const DEMO_CREDENTIALS = [
    { badge: "MUM002", password: "Police@123", label: "Mumbai Central", access: "Inspector" },
    { badge: "MUM101", password: "Police@123", label: "Mumbai East", access: "Deputy Superintendent" },
    { badge: "PUN002", password: "Police@123", label: "Pune", access: "Sub-Inspector" },
    { badge: "DEL001", password: "Police@123", label: "Delhi Command", access: "Deputy Superintendent" },
];

async function apiFetch(path, { method = "GET", token, body } = {}) {
    const response = await fetch(`${API_BASE}${path}`, {
        method,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
    });

    const payload = await response.json();
    if (!response.ok || !payload.success) {
        const error = new Error(payload.error || "Request failed");
        error.status = response.status;
        throw error;
    }

    return payload;
}

function useIsMobile(breakpoint = 780) {
    const [isMobile, setIsMobile] = useState(() =>
        typeof window !== "undefined" ? window.innerWidth <= breakpoint : false
    );

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth <= breakpoint);
        handleResize();
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, [breakpoint]);

    return isMobile;
}

function AppMark({ size = 32 }) {
    const shieldId = useId();
    const coreId = useId();
    return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true" style={{ display: "block" }}>
            <defs>
                <linearGradient id={shieldId} x1="12" y1="8" x2="52" y2="58" gradientUnits="userSpaceOnUse">
                    <stop stopColor={C.goldL} />
                    <stop offset="0.55" stopColor={C.redL} />
                    <stop offset="1" stopColor={C.redD} />
                </linearGradient>
                <linearGradient id={coreId} x1="32" y1="18" x2="32" y2="48" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#fff3cf" />
                    <stop offset="1" stopColor={C.gold} />
                </linearGradient>
            </defs>
            <path d="M32 5 52 13v15c0 14.8-7.98 24.87-20 31-12.02-6.13-20-16.2-20-31V13L32 5Z" fill={`${C.card}E6`} stroke={`${C.goldL}99`} strokeWidth="2" />
            <path d="M32 10.5 47 16.4v11.2c0 11.38-5.87 19.2-15 24.17-9.13-4.97-15-12.79-15-24.17V16.4l15-5.9Z" fill={`url(#${shieldId})`} />
            <path d="m32 20 3.1 6.52 7.16.87-5.28 4.71 1.43 6.91L32 35.56l-6.41 3.45 1.43-6.91-5.28-4.71 7.16-.87L32 20Z" fill={`url(#${coreId})`} />
            <path d="M24 45c2.38-3.22 5.03-4.83 8-4.83S37.62 41.78 40 45" stroke="#fff3cf" strokeLinecap="round" strokeWidth="2.2" />
            <circle cx="32" cy="31.2" r="2.6" fill={`${C.card}CC`} />
        </svg>
    );
}

function getCapabilities(rankLevel = 0) {
    return {
        canManageCases: rankLevel >= 4,
        canManageOfficers: rankLevel >= 6,
        canManageRecords: rankLevel >= 3,
    };
}

function mapWorkspaceCases(rows = []) {
    return rows.map((row) => ({
        id: row.case_id,
        num: row.case_number,
        title: row.title,
        desc: row.description || "",
        status: row.status,
        priority: row.priority,
        date: row.incident_date,
        reportedDate: row.reported_date,
        updatedAt: row.updated_at,
        type: row.crime_type,
        officer: row.lead_officer,
        loc: row.location,
        role: row.officer_role,
    }));
}

function mapWorkspaceOfficers(rows = []) {
    return rows.map((row) => ({
        id: row.officer_id,
        badge: row.badge_number,
        name: `${row.first_name} ${row.last_name}`,
        rank: row.rank_name,
        status: row.status,
        email: row.email || "",
        phone: row.phone || "",
        since: row.hire_date || "",
        cases: Number(row.active_cases || 0),
    }));
}

function mapWorkspaceSuspects(rows = []) {
    return rows.map((row) => ({
        id: row.suspect_id,
        name: `${row.first_name} ${row.last_name}`,
        alias: row.alias || "",
        threat: row.threat_level,
        arrested: row.is_arrested,
        arrestDate: row.arrest_date,
        phone: row.phone || "",
        desc: row.physical_desc || "",
        history: row.criminal_history || "",
        caseNums: row.case_numbers || [],
        caseNum: row.case_numbers?.[0] || "",
    }));
}

function mapWorkspaceEvidence(rows = []) {
    return rows.map((row) => ({
        id: row.evidence_id,
        caseNum: row.case_number,
        type: row.evidence_type,
        desc: row.description,
        date: row.collected_date,
        status: row.status,
        storage: row.storage_location || "",
        chain: row.chain_of_custody || "",
        by: row.collected_by,
    }));
}

function mapWorkspaceArrests(rows = []) {
    return rows.map((row) => ({
        id: row.arrest_id,
        suspect: row.suspect_name,
        caseNum: row.case_number,
        date: row.arrest_date,
        charges: row.charges || "",
        bail: row.bail_status,
        officer: row.arresting_officer,
    }));
}

function mapWorkspaceVictims(rows = []) {
    return rows.map((row) => ({
        id: row.victim_id,
        name: `${row.first_name} ${row.last_name}`,
        caseNum: row.case_number,
        injury: row.injury_level,
        type: row.victim_type,
        phone: row.phone || "",
    }));
}

function mapWorkspaceWitnesses(rows = []) {
    return rows.map((row) => ({
        id: row.witness_id,
        name: `${row.first_name} ${row.last_name}`,
        caseNum: row.case_number,
        statement: row.statement || "",
        date: row.statement_date,
        credibility: row.credibility_rating || 0,
        anonymous: row.is_anonymous,
        protectionNeeded: row.protection_needed,
    }));
}

const PRIORITY_WEIGHT = { Low: 1, Normal: 2, High: 3, Critical: 4 };
const THREAT_WEIGHT = { Unknown: 1, Low: 2, Medium: 3, High: 4, Extreme: 5 };
const STATUS_WEIGHT = { Open: 3, "Under Investigation": 2, Referred: 1, Cold: 1, Closed: 0 };

function safeDateValue(value) {
    if (!value) return null;
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function daysSince(value) {
    const parsed = safeDateValue(value);
    if (!parsed) return 0;
    return Math.max(0, Math.floor((Date.now() - parsed.getTime()) / 86400000));
}

function formatDateLabel(value, options = { day: "2-digit", month: "short", year: "numeric" }) {
    const parsed = safeDateValue(value);
    return parsed ? parsed.toLocaleDateString("en-IN", options) : "Unavailable";
}

function formatRelativeAge(value) {
    const age = daysSince(value);
    if (!age) return "today";
    if (age === 1) return "1 day ago";
    if (age < 30) return `${age} days ago`;
    const months = Math.floor(age / 30);
    return months === 1 ? "1 month ago" : `${months} months ago`;
}

function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}

function buildWorkspaceInsights({ cases, officers, suspects, evidence, arrests, victims, witnesses }) {
    const related = {};
    cases.forEach((item) => {
        related[item.num] = {
            suspects: 0,
            evidence: 0,
            arrests: 0,
            victims: 0,
            witnesses: 0,
        };
    });

    suspects.forEach((item) => {
        (item.caseNums || []).forEach((caseNum) => {
            if (related[caseNum]) related[caseNum].suspects += 1;
        });
    });
    evidence.forEach((item) => {
        if (related[item.caseNum]) related[item.caseNum].evidence += 1;
    });
    arrests.forEach((item) => {
        if (related[item.caseNum]) related[item.caseNum].arrests += 1;
    });
    victims.forEach((item) => {
        if (related[item.caseNum]) related[item.caseNum].victims += 1;
    });
    witnesses.forEach((item) => {
        if (related[item.caseNum]) related[item.caseNum].witnesses += 1;
    });

    const enrichedCases = cases.map((item) => {
        const counts = related[item.num] || { suspects: 0, evidence: 0, arrests: 0, victims: 0, witnesses: 0 };
        const ageDays = daysSince(item.date);
        const score = clamp(
            (PRIORITY_WEIGHT[item.priority] || 1) * 22 +
            (STATUS_WEIGHT[item.status] || 0) * 12 +
            (counts.suspects * 5) +
            (counts.evidence * 4) +
            (counts.arrests * 4) +
            (counts.victims * 3) +
            (counts.witnesses * 3) +
            (item.status !== "Closed" ? Math.min(ageDays, 60) / 2 : 0),
            8,
            100
        );

        return {
            ...item,
            counts,
            ageDays,
            urgency: Math.round(score),
            stale: item.status !== "Closed" && ageDays > 21,
            summary: item.desc || `${item.type} incident at ${item.loc}`,
        };
    });

    const caseMap = enrichedCases.reduce((acc, item) => {
        acc[item.num] = item;
        return acc;
    }, {});

    const alerts = [
        ...enrichedCases
            .filter((item) => item.status !== "Closed" && item.priority === "Critical")
            .map((item) => ({
                id: `critical-case-${item.id}`,
                tone: "critical",
                tab: "cases",
                target: item.num,
                label: "Critical case needs command attention",
                title: item.title,
                detail: `${item.num} · ${item.loc} · ${formatRelativeAge(item.date)}`,
            })),
        ...suspects
            .filter((item) => !item.arrested && THREAT_WEIGHT[item.threat] >= 4)
            .map((item) => ({
                id: `suspect-${item.id}`,
                tone: "critical",
                tab: "suspects",
                target: item.name,
                label: "High-risk suspect remains at large",
                title: item.name,
                detail: `${item.threat} threat${item.caseNums?.length ? ` · linked to ${item.caseNums.length} case(s)` : ""}`,
            })),
        ...evidence
            .filter((item) => item.status === "Secured" && daysSince(item.date) > 10)
            .map((item) => ({
                id: `evidence-${item.id}`,
                tone: "warning",
                tab: "cases",
                target: item.caseNum,
                label: "Evidence awaiting analysis",
                title: item.type,
                detail: `${item.caseNum} · secured ${formatRelativeAge(item.date)}`,
            })),
        ...arrests
            .filter((item) => item.bail === "Pending")
            .map((item) => ({
                id: `arrest-${item.id}`,
                tone: "info",
                tab: "cases",
                target: item.caseNum,
                label: "Pending bail review",
                title: item.suspect,
                detail: `${item.caseNum} · ${formatDateLabel(item.date)}`,
            })),
        ...witnesses
            .filter((item) => item.protectionNeeded || item.credibility <= 3)
            .map((item) => ({
                id: `witness-${item.id}`,
                tone: item.protectionNeeded ? "warning" : "info",
                tab: "cases",
                target: item.caseNum,
                label: item.protectionNeeded ? "Witness protection attention required" : "Low-credibility testimony flagged",
                title: item.name,
                detail: `${item.caseNum} · credibility ${item.credibility}/10`,
            })),
    ]
        .sort((a, b) => {
            const toneWeight = { critical: 3, warning: 2, info: 1 };
            return (toneWeight[b.tone] || 0) - (toneWeight[a.tone] || 0);
        })
        .slice(0, 10);

    const timeline = [
        ...enrichedCases.map((item) => ({
            id: `case-${item.id}`,
            when: safeDateValue(item.updatedAt || item.reportedDate || item.date),
            kind: "Case",
            tone: PRI_C[item.priority] || C.textD,
            title: item.title,
            detail: `${item.num} · ${item.status}`,
            tab: "cases",
            target: item.num,
        })),
        ...evidence.map((item) => ({
            id: `e-${item.id}`,
            when: safeDateValue(item.date),
            kind: "Evidence",
            tone: EVID_SC[item.status] || C.textD,
            title: item.type,
            detail: `${item.caseNum} · ${item.status}`,
            tab: "cases",
            target: item.caseNum,
        })),
        ...arrests.map((item) => ({
            id: `a-${item.id}`,
            when: safeDateValue(item.date),
            kind: "Arrest",
            tone: BAIL_C[item.bail] || C.textD,
            title: item.suspect,
            detail: `${item.caseNum} · bail ${item.bail}`,
            tab: "cases",
            target: item.caseNum,
        })),
        ...witnesses.map((item) => ({
            id: `w-${item.id}`,
            when: safeDateValue(item.date),
            kind: "Witness",
            tone: item.protectionNeeded ? C.amberL : C.blueL,
            title: item.name,
            detail: `${item.caseNum} · credibility ${item.credibility}/10`,
            tab: "cases",
            target: item.caseNum,
        })),
    ]
        .filter((entry) => entry.when)
        .sort((a, b) => b.when - a.when)
        .slice(0, 12);

    const workload = [...officers].sort((a, b) => b.cases - a.cases).slice(0, 6);
    const hotspots = [...enrichedCases].sort((a, b) => b.urgency - a.urgency).slice(0, 5);

    const searchIndex = [
        ...enrichedCases.map((item) => ({
            id: `case-${item.id}`,
            entity: "Case",
            title: item.title,
            subtitle: `${item.num} · ${item.type} · ${item.loc}`,
            meta: `${item.status} · ${item.priority}`,
            tab: "cases",
            target: item.num,
            tone: PRI_C[item.priority] || C.textD,
            query: [item.num, item.title, item.type, item.officer, item.loc, item.summary].join(" ").toLowerCase(),
        })),
        ...officers.map((item) => ({
            id: `officer-${item.id}`,
            entity: "Officer",
            title: item.name,
            subtitle: `${item.badge} · ${item.rank}`,
            meta: `${item.status} · ${item.cases} active cases`,
            tab: "officers",
            target: item.name,
            tone: (RANKS[item.rank] || RANKS.Constable).color,
            query: [item.badge, item.name, item.rank, item.status, item.email, item.phone].join(" ").toLowerCase(),
        })),
        ...suspects.map((item) => ({
            id: `suspect-${item.id}`,
            entity: "Suspect",
            title: item.name,
            subtitle: `${item.alias || "No alias"} · ${item.threat} threat`,
            meta: item.arrested ? "In custody" : "At large",
            tab: "suspects",
            target: item.name,
            tone: THREAT_C[item.threat] || C.textD,
            query: [item.name, item.alias, item.threat, item.desc, item.history, ...(item.caseNums || [])].join(" ").toLowerCase(),
        })),
        ...evidence.map((item) => ({
            id: `evidence-${item.id}`,
            entity: "Evidence",
            title: item.type,
            subtitle: `${item.caseNum} · ${item.status}`,
            meta: item.storage || "Storage not recorded",
            tab: "cases",
            target: item.caseNum,
            tone: EVID_SC[item.status] || C.textD,
            query: [item.caseNum, item.type, item.desc, item.storage, item.by].join(" ").toLowerCase(),
        })),
    ];

    return {
        caseMap,
        enrichedCases,
        alerts,
        timeline,
        workload,
        hotspots,
        searchIndex,
        summary: {
            openCases: enrichedCases.filter((item) => item.status === "Open").length,
            activeCases: enrichedCases.filter((item) => item.status === "Under Investigation").length,
            criticalCases: enrichedCases.filter((item) => item.priority === "Critical" && item.status !== "Closed").length,
            staleCases: enrichedCases.filter((item) => item.stale).length,
            atLarge: suspects.filter((item) => !item.arrested).length,
            evidenceBacklog: evidence.filter((item) => item.status === "Secured").length,
            witnessProtection: witnesses.filter((item) => item.protectionNeeded).length,
            avgWorkload: workload.length ? Math.round(workload.reduce((sum, item) => sum + item.cases, 0) / workload.length) : 0,
        },
    };
}

/* ══════════════════════════════════════════════════════════════
   GLOBAL CSS  — animations, resets, utility
══════════════════════════════════════════════════════════════ */
const CSS = `
@import url('${FONTS}');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
html,body,#root{height:100%;}
body{background:${C.bg};color:${C.text};font-family:'Manrope',sans-serif;-webkit-font-smoothing:antialiased;overflow-x:hidden;}
input,select,textarea,button{font-family:'Manrope',sans-serif;}
::-webkit-scrollbar{width:3px;}
::-webkit-scrollbar-track{background:transparent;}
::-webkit-scrollbar-thumb{background:${C.border};border-radius:2px;}

/* ── Core keyframes ── */
@keyframes fadeUp{from{opacity:0;transform:translateY(24px);}to{opacity:1;transform:translateY(0);}}
@keyframes fadeIn{from{opacity:0;}to{opacity:1;}}
@keyframes slideRight{from{opacity:0;transform:translateX(-20px);}to{opacity:1;transform:translateX(0);}}
@keyframes scaleUp{from{opacity:0;transform:scale(.94);}to{opacity:1;transform:scale(1);}}
@keyframes zoomFade{from{opacity:0;transform:scale(1.04);}to{opacity:1;transform:scale(1);}}

/* ── Login specific ── */
@keyframes loginPanelIn{from{opacity:0;transform:translateX(-40px);}to{opacity:1;transform:translateX(0);}}
@keyframes loginFormIn{from{opacity:0;transform:translateY(30px) scale(.97);}to{opacity:1;transform:translateY(0) scale(1);}}
@keyframes gridFloat{0%,100%{transform:translateY(0);}50%{transform:translateY(-8px);}}
@keyframes scanBar{0%{top:-4px;opacity:.6;}100%{top:100%;opacity:0;}}
@keyframes logoReveal{
  0%{clip-path:inset(0 100% 0 0);}
  100%{clip-path:inset(0 0% 0 0);}
}
@keyframes borderDraw{
  0%{stroke-dashoffset:400;}
  100%{stroke-dashoffset:0;}
}
@keyframes glow{0%,100%{box-shadow:0 0 12px ${C.red}40;}50%{box-shadow:0 0 24px ${C.red}70;}}
@keyframes shimmerLine{0%{transform:translateX(-100%);}100%{transform:translateX(300%);}}
@keyframes pulseDot{0%,100%{opacity:1;transform:scale(1);}50%{opacity:.5;transform:scale(.85);}}
@keyframes countUp{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}
@keyframes barFill{from{width:0;}to{width:var(--pct,0%);}}
@keyframes rowIn{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}
@keyframes popIn{from{opacity:0;transform:scale(.92);}to{opacity:1;transform:scale(1);}}
@keyframes atLargePulse{0%,100%{border-color:${C.red}60;}50%{border-color:${C.red}20;}}
@keyframes toastIn{from{opacity:0;transform:translateY(-16px);}to{opacity:1;transform:translateY(0);}}
@keyframes orbitDrift{0%,100%{transform:translate3d(0,0,0) rotate(0deg);}33%{transform:translate3d(8px,-12px,0) rotate(6deg);}66%{transform:translate3d(-10px,10px,0) rotate(-6deg);}}
@keyframes panelFloat{0%,100%{transform:translateY(0);}50%{transform:translateY(-6px);}}
@keyframes pulseRing{0%{transform:scale(.92);opacity:.22;}70%{transform:scale(1.18);opacity:0;}100%{transform:scale(1.18);opacity:0;}}
@keyframes traceSweep{0%{transform:translateX(-120%);}100%{transform:translateX(220%);}}
@keyframes cardBreath{0%,100%{transform:translateY(0) scale(1);}50%{transform:translateY(-4px) scale(1.006);}}

/* ── Utility ── */
.fu{animation:fadeUp .4s cubic-bezier(.22,1,.36,1) both;}
.fu1{animation:fadeUp .4s .07s cubic-bezier(.22,1,.36,1) both;}
.fu2{animation:fadeUp .4s .14s cubic-bezier(.22,1,.36,1) both;}
.fu3{animation:fadeUp .4s .21s cubic-bezier(.22,1,.36,1) both;}
.fu4{animation:fadeUp .4s .28s cubic-bezier(.22,1,.36,1) both;}
.fu5{animation:fadeUp .4s .35s cubic-bezier(.22,1,.36,1) both;}
.fu6{animation:fadeUp .4s .42s cubic-bezier(.22,1,.36,1) both;}
.fi{animation:fadeIn .4s ease both;}
.sr{animation:slideRight .4s cubic-bezier(.22,1,.36,1) both;}
.sc{animation:scaleUp .35s cubic-bezier(.22,1,.36,1) both;}

.card-h{transition:transform .22s ease,border-color .22s ease,box-shadow .22s ease;}
.card-h:hover{transform:translateY(-3px);box-shadow:0 14px 44px rgba(0,0,0,.55)!important;border-color:${C.borderM}!important;}

.btn-h{transition:all .18s ease;}
.btn-h:hover{filter:brightness(1.1);transform:translateY(-1px);}
.btn-h:active{transform:translateY(0);filter:brightness(.95);}

.nav-li{transition:all .2s ease;}
.nav-li:hover{background:rgba(196,151,60,.07)!important;color:${C.goldL}!important;border-left-color:${C.goldD}!important;}

.fi-f{transition:border-color .2s,box-shadow .2s,background .2s;}
.fi-f:focus{border-color:${C.gold}!important;box-shadow:0 0 0 3px rgba(196,151,60,.14)!important;outline:none;background:${C.cardB}!important;}

.row-h:hover{background:rgba(26,94,184,.05)!important;}
.at-large{animation:atLargePulse 2.5s ease-in-out infinite;}

@media (max-width: 1100px){
  .login-shell{flex-direction:column;}
  .login-brand-panel,.login-form-panel{width:100% !important;}
  .login-form-inner{max-width:100% !important;width:100% !important;}
  .dashboard-grid-3{grid-template-columns:1fr !important;}
  .dashboard-grid-2{grid-template-columns:1fr !important;}
}

@media (max-width: 900px){
  .login-shell{flex-direction:column;}
  .login-brand-panel{display:none !important;}
  .login-form-panel{padding:40px 32px !important;min-height:100dvh;display:flex !important;align-items:center !important;justify-content:center !important;}
  .login-form-inner{max-width:480px !important;width:100% !important;}
  .login-form-card{padding:28px 24px !important;}
}

@media (max-width: 780px){
  .app-shell{flex-direction:column;}
  .app-sidebar{width:100% !important;height:auto;overflow:visible !important;border-right:none !important;border-bottom:1px solid ${C.border};}
  .app-sidebar-nav{display:flex !important;gap:8px;overflow-x:auto !important;overflow-y:hidden !important;padding:10px !important;scrollbar-width:none;}
  .app-sidebar-nav::-webkit-scrollbar{display:none;}
  .app-sidebar-nav .nav-li{width:auto !important;flex:0 0 auto;justify-content:center !important;margin-bottom:0 !important;padding:10px 12px !important;}
  .app-main{padding:18px 14px 28px !important;}
  .workspace-topbar,.section-head,.dashboard-head,.panel-header,.modal-header{flex-direction:column !important;align-items:stretch !important;}
  .workspace-topbar-meta,.workspace-topbar-actions,.dashboard-head-meta{width:100% !important;align-items:flex-start !important;justify-content:flex-start !important;text-align:left !important;}
  .workspace-search{width:100% !important;min-width:0 !important;}
  .login-form-panel{padding:32px 16px !important;min-height:100vh;display:flex !important;align-items:center !important;justify-content:center !important;}
  .login-form-inner{max-width:100% !important;width:100% !important;}
  .login-form-card{padding:24px 16px !important;}
  .modal-overlay{padding:12px !important;align-items:flex-end !important;}
  .modal-content{max-height:calc(100vh - 24px) !important;padding:20px 16px !important;border-radius:6px !important;}
  .mobile-action-row{flex-direction:column !important;}
  .mobile-action-row > *{width:100% !important;}
  .table-wrap table{min-width:720px;}
  .signal-card{min-height:auto !important;}
  .toast-banner{left:12px !important;right:12px !important;top:12px !important;max-width:none !important;}
}

@media (max-width: 640px){
  .app-main{padding:14px 10px 24px !important;}
  .workspace-topbar{gap:10px !important;}
  .login-form-panel{padding:24px 12px !important;}
  .login-form-card{padding:20px 12px !important;}
  .login-form-inner{max-width:100% !important;width:100% !important;}
  .modal-content{padding:18px 14px !important;}
}

@media (max-width: 480px){
  .app-main{padding:12px 8px 20px !important;}
  .login-form-panel{padding:20px 12px !important;min-height:auto;min-height:100dvh;}
  .login-form-inner{max-width:100% !important;width:100% !important;}
  .login-form-card{padding:16px 12px !important;}
  .modal-content{padding:16px 12px !important;}
  h1{font-size:24px !important;}
  h2{font-size:22px !important;}
  p{font-size:13px !important;}
}
`;

/* ══════════════════════════════════════════════════════════════
   ANIMATED NUMBER
══════════════════════════════════════════════════════════════ */
function AnimNum({ val, dur = 900 }) {
    const [n, setN] = useState(0);
    useEffect(() => {
        let s = 0, step = val / (dur / 16);
        const t = setInterval(() => { s += step; if (s >= val) { setN(val); clearInterval(t); } else setN(Math.floor(s)); }, 16);
        return () => clearInterval(t);
    }, [dur, val]);
    return <>{n}</>;
}

/* ── Particle canvas for login ───────────────────── */
function ParticleCanvas({ compact = false }) {
    const ref = useRef(null);
    useEffect(() => {
        const c = ref.current; if (!c) return;
        const ctx = c.getContext("2d");
        const resize = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
        resize(); window.addEventListener("resize", resize);
        const pointCount = compact ? 32 : 70;
        const drift = compact ? .18 : .25;
        const linkDistance = compact ? 72 : 100;
        const pts = Array.from({ length: pointCount }, () => ({
            x: Math.random() * c.width, y: Math.random() * c.height,
            vx: (Math.random() - .5) * drift, vy: (Math.random() - .5) * drift,
            r: Math.random() * 1.2 + .3, a: Math.random() * .4 + .05,
            col: Math.random() > .6 ? [196, 151, 60] : [204, 31, 58],
        }));
        let raf;
        const draw = () => {
            ctx.clearRect(0, 0, c.width, c.height);
            pts.forEach(p => {
                p.x += p.vx; p.y += p.vy;
                if (p.x < 0) p.x = c.width; if (p.x > c.width) p.x = 0;
                if (p.y < 0) p.y = c.height; if (p.y > c.height) p.y = 0;
                ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${p.col},${p.a})`; ctx.fill();
            });
            for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
                const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y, d = Math.sqrt(dx * dx + dy * dy);
                if (d < linkDistance) {
                    ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y);
                    ctx.strokeStyle = `rgba(26,94,184,${.1 * (1 - d / linkDistance)})`; ctx.lineWidth = .4; ctx.stroke();
                }
            }
            raf = requestAnimationFrame(draw);
        };
        draw(); return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
    }, [compact]);
    return <canvas ref={ref} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} />;
}

/* ══════════════════════════════════════════════════════════════
   LOGIN PAGE  — cinematic two-panel
══════════════════════════════════════════════════════════════ */
function LoginPage({ onLogin }) {
    const [badge, setBadge] = useState("");
    const [pass, setPass] = useState("");
    const [showP, setShowP] = useState(false);
    const [err, setErr] = useState("");
    const [loading, setLoading] = useState(false);
    const [phase, setPhase] = useState(0); // 0=idle,1=checking,2=ok,3=fail
    const viewportWidth = typeof window !== "undefined" ? window.innerWidth : 1280;
    const compactLogin = viewportWidth <= 900;
    const phoneLogin = viewportWidth <= 480;
    const statusTone = phase === 2 ? C.greenL : phase === 3 ? C.redL : phase === 1 ? C.goldL : C.blueL;
    const statusLabel = phase === 2 ? "Access granted" : phase === 3 ? "Verification failed" : phase === 1 ? "Verifying credentials" : "Secure channel ready";
    const loginSignals = [
        { label: "Case Feed", value: "Live", tone: C.greenL, sub: "Department data bridge online" },
        { label: "Audit Trail", value: "Tracked", tone: C.goldL, sub: "Every sign-in is recorded" },
        { label: "Role Scope", value: "Enforced", tone: C.blueL, sub: "Workspace visibility is rank-aware" },
    ];
    const loginMetrics = [
        { label: "Identity Validation", pct: 96, tone: C.goldL },
        { label: "Workspace Sync", pct: 88, tone: C.blueL },
        { label: "Incident Feed", pct: 92, tone: C.redL },
    ];
    const accessLayers = ["End-to-end audit", "Rank scoped access", "Rapid field login"];

    /* scan-line animation for the left panel */
    const [scanY, setScanY] = useState(-4);
    useEffect(() => {
        const id = setInterval(() => setScanY(y => y >= 100 ? -4 : y + .3), 30);
        return () => clearInterval(id);
    }, []);

    const applyDemoCredentials = ({ badge: demoBadge, password }) => {
        setBadge(demoBadge);
        setPass(password);
        setErr("");
    };

    const attempt = async () => {
        setErr(""); if (!badge || !pass) { setErr("Both fields are required."); return; }
        setLoading(true); setPhase(1);
        
        try {
            const response = await fetch(`${API_BASE}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ badge_number: badge.toUpperCase(), password: pass })
            });
            
            const data = await response.json();
            
            if (data.success) {
                setPhase(2);
                setTimeout(() => {
                    onLogin({
                        officerId: data.officer.officer_id,
                        badge: data.officer.badge_number,
                        name: `${data.officer.first_name} ${data.officer.last_name}`,
                        rank: data.officer.rank_name,
                        rankLevel: data.officer.rank_level,
                        dept: data.officer.department_name,
                        deptId: data.officer.department_id,
                        token: data.token,
                        email: data.officer.email,
                        phone: data.officer.phone
                    });
                }, 700);
            } else {
                setPhase(3);
                setErr(data.error || "Invalid credentials. Access denied.");
                setLoading(false);
                setTimeout(() => setPhase(0), 1800);
            }
        } catch {
            setPhase(3);
            setErr("Connection error. Please check if the backend server is running.");
            setLoading(false);
            setTimeout(() => setPhase(0), 1800);
        }
    };

    const borderCol = phase === 2 ? C.greenL : phase === 3 ? C.red : C.gold;

    return (
        <div className="login-shell" style={{ minHeight: "100vh", display: "flex", background: C.bg, overflow: "hidden", position: "relative" }}>
            <style>{`
        @keyframes scanLine{0%{top:-4px;}100%{top:100%;}}
        @keyframes shimmer{0%{transform:translateX(-200%);}100%{transform:translateX(200%);}}
        @keyframes hexFloat{0%,100%{transform:translateY(0) rotate(0deg);}50%{transform:translateY(-12px) rotate(3deg);}}
        @keyframes ringPulse{0%,100%{transform:scale(1);opacity:.3;}50%{transform:scale(1.08);opacity:.12;}}
        @keyframes formSlide{from{opacity:0;transform:translateY(28px);}to{opacity:1;transform:translateY(0);}}
        @keyframes panelSlide{from{opacity:0;transform:translateX(-32px);}to{opacity:1;transform:translateX(0);}}
        @keyframes sealSpin{from{transform:rotate(0);}to{transform:rotate(360deg);}}
        @keyframes typeIn{from{width:0;opacity:0;}to{width:100%;opacity:1;}}
        @keyframes badgeGlow{0%,100%{box-shadow:0 0 0 0 rgba(196,151,60,.4);}50%{box-shadow:0 0 0 10px rgba(196,151,60,0);}}
        @keyframes alertDrift{0%,100%{transform:translate3d(0,0,0);}50%{transform:translate3d(0,-4px,0);}}
      `}</style>

            {/* Subtle grid background */}
            <div style={{
                position: "absolute", inset: 0, opacity: .025,
                backgroundImage: `linear-gradient(${C.borderM} 1px,transparent 1px),linear-gradient(90deg,${C.borderM} 1px,transparent 1px)`,
                backgroundSize: "48px 48px", pointerEvents: "none"
            }} />

            {/* LEFT  — Institutional Branding */}
            <div className="login-brand-panel" style={{
                width: "48%", position: "relative", overflow: "hidden",
                background: `linear-gradient(155deg,${C.panel} 0%,${C.deep} 60%,#0a0c18 100%)`,
                borderRight: `1px solid ${C.border}`, display: "flex", flexDirection: "column",
                justifyContent: "space-between", padding: window.innerWidth <= 900 ? "32px 24px" : "52px 56px",
                animation: "panelSlide .7s cubic-bezier(.22,1,.36,1) both"
            }}>

                <ParticleCanvas />

                {/* Scan line */}
                <div style={{
                    position: "absolute", left: 0, right: 0, height: 2, pointerEvents: "none", zIndex: 2,
                    background: `linear-gradient(90deg,transparent,${C.gold}50,transparent)`,
                    top: `${scanY}%`, opacity: .5
                }} />

                {/* Diagonal decorative stripe */}
                <div style={{
                    position: "absolute", right: -40, top: -40, width: 180, height: 180,
                    background: `linear-gradient(135deg,${C.red}15,transparent)`,
                    transform: "rotate(45deg)", borderRadius: 8, pointerEvents: "none"
                }} />
                {[
                    { top: "14%", right: "12%", size: 92, tone: C.goldL, delay: "0s" },
                    { top: "48%", right: "18%", size: 58, tone: C.blueL, delay: ".9s" },
                    { bottom: "18%", right: "8%", size: 74, tone: C.redL, delay: ".35s" },
                ].map((orb, i) => (
                    <div
                        key={i}
                        style={{
                            position: "absolute",
                            top: orb.top,
                            right: orb.right,
                            bottom: orb.bottom,
                            width: orb.size,
                            height: orb.size,
                            borderRadius: 18,
                            border: `1px solid ${orb.tone}28`,
                            background: `linear-gradient(180deg, ${orb.tone}14, transparent)`,
                            boxShadow: `0 0 40px ${orb.tone}10`,
                            backdropFilter: "blur(1px)",
                            animation: `orbitDrift ${7 + i * 1.5}s ease-in-out ${orb.delay} infinite`
                        }}
                    >
                        <div style={{
                            position: "absolute",
                            inset: 10,
                            borderRadius: 14,
                            border: `1px solid ${orb.tone}20`
                        }} />
                    </div>
                ))}

                {/* Header */}
                <div style={{ position: "relative", zIndex: 1 }}>
                    {/* Seal */}
                    <div style={{ display: "flex", alignItems: "center", gap: window.innerWidth <= 900 ? 12 : 20, marginBottom: window.innerWidth <= 900 ? 32 : 48 }}>
                        <div style={{ position: "relative", width: window.innerWidth <= 900 ? 48 : 64, height: window.innerWidth <= 900 ? 48 : 64, flexShrink: 0 }}>
                            <div style={{
                                position: "absolute", inset: 0, border: `2px solid ${C.gold}30`, borderRadius: "50%",
                                animation: "ringPulse 3s ease-in-out infinite"
                            }} />
                            <div style={{
                                width: "100%", height: "100%", border: `1.5px solid ${C.gold}60`, borderRadius: "50%",
                                display: "flex", alignItems: "center", justifyContent: "center",
                                background: `radial-gradient(circle,${C.gold}12,transparent 70%)`,
                                animation: "badgeGlow 3s ease-in-out infinite"
                            }}>
                                <AppMark size={window.innerWidth <= 900 ? 24 : 36} />
                            </div>
                        </div>
                        <div style={{ animation: "panelSlide .8s .15s cubic-bezier(.22,1,.36,1) both" }}>
                            <div style={{
                                fontFamily: "'DM Mono',monospace", fontSize: window.innerWidth <= 900 ? 7 : 9, color: C.gold,
                                letterSpacing: 3, textTransform: "uppercase", marginBottom: 6
                            }}>
                                Government of Haryana
                            </div>
                            <div style={{
                                fontFamily: "'Playfair Display',serif", fontSize: window.innerWidth <= 900 ? 16 : 22, fontWeight: 700,
                                color: C.white, lineHeight: 1.15
                            }}>
                                Manav Rachna<br />Police Department
                            </div>
                        </div>
                    </div>

                    {/* Red accent bar */}
                    <div style={{
                        height: 2, width: 56, background: `linear-gradient(90deg,${C.red},${C.redD})`,
                        borderRadius: 1, marginBottom: 32, animation: "panelSlide .9s .25s ease both"
                    }} />

                    <h1 style={{
                        fontFamily: "'Playfair Display',serif", 
                        fontSize: window.innerWidth <= 900 ? (window.innerWidth <= 480 ? 28 : 32) : 42, 
                        fontWeight: 800,
                        color: C.white, lineHeight: 1.15, marginBottom: 20, letterSpacing: -.5,
                        animation: "panelSlide .9s .3s cubic-bezier(.22,1,.36,1) both"
                    }}>
                        Crime Management<br />
                        <span style={{ color: C.goldL }}>&</span> Complaint<br />System
                    </h1>

                    <p style={{
                        color: C.textM, fontSize: window.innerWidth <= 900 ? 10 : 12, lineHeight: 1.9, maxWidth: window.innerWidth <= 900 ? 280 : 340,
                        fontFamily: "'DM Mono',monospace",
                        animation: "panelSlide 1s .4s cubic-bezier(.22,1,.36,1) both"
                    }}>
                        Restricted terminal. Authorised officers only.<br />
                        All sessions are logged and audited under the<br />
                        Information Technology Act, 2000.
                    </p>

                    <div style={{
                        marginTop: 28,
                        display: "grid",
                        gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                        gap: 10,
                        maxWidth: 420,
                        animation: "panelSlide 1s .48s cubic-bezier(.22,1,.36,1) both"
                    }}>
                        {loginSignals.map((item, index) => (
                            <div key={item.label} style={{
                                padding: "12px 12px 13px",
                                borderRadius: 10,
                                border: `1px solid ${item.tone}24`,
                                background: `linear-gradient(180deg, ${item.tone}12, rgba(12,16,32,.88))`,
                                animation: `panelFloat ${4.5 + index * .6}s ease-in-out ${index * .25}s infinite`
                            }}>
                                <div style={{
                                    color: item.tone,
                                    fontSize: 8,
                                    letterSpacing: 1.3,
                                    textTransform: "uppercase",
                                    fontFamily: "'DM Mono',monospace",
                                    marginBottom: 8
                                }}>{item.label}</div>
                                <div style={{ color: C.white, fontSize: 15, fontWeight: 700, marginBottom: 5 }}>{item.value}</div>
                                <div style={{ color: C.textD, fontSize: 9, lineHeight: 1.5 }}>{item.sub}</div>
                            </div>
                        ))}
                    </div>

                    <div style={{
                        marginTop: 24,
                        maxWidth: 420,
                        padding: "14px 16px",
                        borderRadius: 12,
                        border: `1px solid ${C.borderM}`,
                        background: "rgba(8,12,24,.72)",
                        boxShadow: "0 18px 44px rgba(0,0,0,.22)",
                        animation: "panelSlide 1.05s .56s cubic-bezier(.22,1,.36,1) both"
                    }}>
                        <div style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            marginBottom: 12
                        }}>
                            <span style={{ color: C.textM, fontSize: 9, fontFamily: "'DM Mono',monospace", letterSpacing: 1.4, textTransform: "uppercase" }}>
                                Access Readiness
                            </span>
                            <span style={{ color: statusTone, fontSize: 9, fontFamily: "'DM Mono',monospace", letterSpacing: 1.2, textTransform: "uppercase" }}>
                                {statusLabel}
                            </span>
                        </div>
                        <div style={{ display: "grid", gap: 10 }}>
                            {loginMetrics.map((metric) => (
                                <div key={metric.label}>
                                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                                        <span style={{ color: C.textM, fontSize: 10 }}>{metric.label}</span>
                                        <span style={{ color: metric.tone, fontSize: 10, fontFamily: "'DM Mono',monospace" }}>{metric.pct}%</span>
                                    </div>
                                    <div style={{
                                        height: 7,
                                        borderRadius: 999,
                                        overflow: "hidden",
                                        background: `${C.surface}dd`,
                                        border: `1px solid ${C.border}80`
                                    }}>
                                        <div style={{
                                            "--pct": `${metric.pct}%`,
                                            width: `${metric.pct}%`,
                                            height: "100%",
                                            borderRadius: 999,
                                            background: `linear-gradient(90deg, ${metric.tone}90, ${metric.tone})`,
                                            animation: "barFill .9s cubic-bezier(.22,1,.36,1) both"
                                        }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div style={{
                        marginTop: 18,
                        display: "flex",
                        gap: 8,
                        flexWrap: "wrap",
                        maxWidth: 420,
                        animation: "panelSlide 1.08s .62s cubic-bezier(.22,1,.36,1) both"
                    }}>
                        {accessLayers.map((item, index) => (
                            <span key={item} style={{
                                padding: "7px 10px",
                                borderRadius: 999,
                                border: `1px solid ${C.borderM}`,
                                background: `${C.cardB}cc`,
                                color: index === 0 ? C.goldL : index === 1 ? C.blueL : C.textM,
                                fontSize: 9,
                                fontFamily: "'DM Mono',monospace",
                                letterSpacing: 1,
                                textTransform: "uppercase"
                            }}>
                                {item}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Bottom info strip */}
                <div style={{
                    position: "relative", zIndex: 1,
                    animation: "panelSlide 1s .5s cubic-bezier(.22,1,.36,1) both"
                }}>
                    <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 24 }}>
                        {[
                            ["SYSTEM", "CMS v4.0 — RESTRICTED"],
                            ["JURISDICTION", "Faridabad District, Haryana"],
                            ["CLASSIFICATION", "CONFIDENTIAL"],
                            ["LAST UPDATED", "April 2026"],
                        ].map(([k, v]) => (
                            <div key={k} style={{
                                display: "flex", justifyContent: "space-between",
                                padding: "7px 0", borderBottom: `1px solid ${C.border}20`
                            }}>
                                <span style={{
                                    color: C.textD, fontSize: 9, fontFamily: "'DM Mono',monospace",
                                    letterSpacing: 1.5
                                }}>{k}</span>
                                <span style={{
                                    color: k === "CLASSIFICATION" ? C.red : C.textM, fontSize: 9,
                                    fontFamily: "'DM Mono',monospace",
                                    fontWeight: k === "CLASSIFICATION" ? 500 : 400
                                }}>{v}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* RIGHT — Auth Form */}
            <div className="login-form-panel" style={{
                flex: 1, display: "flex", alignItems: "center", justifyContent: "center",
                padding: window.innerWidth <= 900 ? 20 : 40, background: compactLogin ? "transparent" : C.bg, position: "relative", minHeight: "100vh"
            }}>

                {compactLogin && (
                    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
                        <div style={{
                            position: "absolute", inset: 0, opacity: .06,
                            backgroundImage: `linear-gradient(${C.borderM} 1px,transparent 1px),linear-gradient(90deg,${C.borderM} 1px,transparent 1px)`,
                            backgroundSize: phoneLogin ? "34px 34px" : "40px 40px"
                        }} />
                        <ParticleCanvas compact />
                        <div style={{
                            position: "absolute", inset: 0,
                            background: `radial-gradient(circle at 16% 14%,${C.gold}18,transparent 24%),radial-gradient(circle at 84% 22%,${C.red}20,transparent 26%),radial-gradient(circle at 70% 80%,${C.blue}18,transparent 28%),linear-gradient(180deg,rgba(5,7,14,.2) 0%,rgba(5,7,14,.66) 54%,rgba(5,7,14,.92) 100%)`
                        }} />
                        <div style={{
                            position: "absolute", top: `${scanY}%`, left: 0, right: 0, height: 2,
                            background: `linear-gradient(90deg,transparent,${C.gold}55,transparent)`, opacity: .4
                        }} />
                        <div style={{
                            position: "absolute", top: phoneLogin ? 24 : 36, right: phoneLogin ? 16 : 24,
                            opacity: .16, transform: `rotate(12deg) scale(${phoneLogin ? 1.1 : 1.3})`
                        }}>
                            <AppMark size={phoneLogin ? 72 : 84} />
                        </div>
                        <div style={{
                            position: "absolute", left: phoneLogin ? -30 : -10, bottom: phoneLogin ? 86 : 72,
                            width: phoneLogin ? 120 : 150, height: phoneLogin ? 120 : 150, borderRadius: "50%",
                            background: `radial-gradient(circle,${C.red}18,transparent 72%)`, filter: "blur(14px)", opacity: .45
                        }} />
                    </div>
                )}

                {/* Radial glow */}
                <div style={{
                    position: "absolute", width: 400, height: 400, borderRadius: "50%",
                    background: `radial-gradient(circle,${C.red}08,transparent 70%)`,
                    top: "50%", left: "50%", transform: "translate(-50%,-50%)", pointerEvents: "none"
                }} />

                <div className="login-form-inner" style={{
                    width: "100%", maxWidth: window.innerWidth <= 900 ? "100%" : 420, 
                    animation: "formSlide .6s .3s cubic-bezier(.22,1,.36,1) both",
                    position: "relative", padding: window.innerWidth <= 640 ? "0 8px" : "0"
                }}>

                    {compactLogin && (
                        <div style={{
                            marginBottom: 18,
                            display: "flex",
                            alignItems: "center",
                            gap: 12,
                            padding: phoneLogin ? "10px 12px" : "12px 14px",
                            border: `1px solid ${C.borderM}`,
                            borderRadius: 8,
                            background: "rgba(8,12,24,.68)",
                            backdropFilter: "blur(10px)",
                            boxShadow: "0 12px 32px rgba(0,0,0,.35)"
                        }}>
                            <div style={{
                                width: phoneLogin ? 38 : 42,
                                height: phoneLogin ? 38 : 42,
                                borderRadius: 10,
                                border: `1px solid ${C.gold}45`,
                                background: `linear-gradient(180deg,${C.cardB},${C.panel})`,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                flexShrink: 0
                            }}>
                                <AppMark size={phoneLogin ? 22 : 24} />
                            </div>
                            <div style={{ minWidth: 0 }}>
                                <div style={{
                                    color: C.white,
                                    fontSize: phoneLogin ? 12 : 13,
                                    fontWeight: 700,
                                    letterSpacing: .2
                                }}>{APP_NAME}</div>
                                <div style={{
                                    color: C.textD,
                                    fontSize: 9,
                                    fontFamily: "'DM Mono',monospace",
                                    letterSpacing: 1.2,
                                    textTransform: "uppercase"
                                }}>{APP_SUBTITLE}</div>
                            </div>
                        </div>
                    )}

                    {compactLogin && (
                        <div style={{
                            display: "flex",
                            gap: 8,
                            flexWrap: "wrap",
                            marginBottom: 16
                        }}>
                            {loginSignals.map((item) => (
                                <div key={item.label} style={{
                                    flex: "1 1 112px",
                                    minWidth: phoneLogin ? 96 : 112,
                                    padding: phoneLogin ? "9px 10px" : "10px 12px",
                                    borderRadius: 10,
                                    border: `1px solid ${item.tone}22`,
                                    background: "rgba(8,12,24,.58)",
                                    backdropFilter: "blur(8px)",
                                    boxShadow: "0 10px 24px rgba(0,0,0,.18)"
                                }}>
                                    <div style={{
                                        color: item.tone,
                                        fontSize: 8,
                                        fontFamily: "'DM Mono',monospace",
                                        letterSpacing: 1.1,
                                        textTransform: "uppercase",
                                        marginBottom: 6
                                    }}>{item.label}</div>
                                    <div style={{ color: C.white, fontSize: 12, fontWeight: 700, marginBottom: 3 }}>{item.value}</div>
                                    <div style={{ color: C.textD, fontSize: 9, lineHeight: 1.4 }}>{item.sub}</div>
                                </div>
                            ))}
                        </div>
                    )}

                    <div style={{ marginBottom: 36 }}>
                        <div style={{
                            fontFamily: "'DM Mono',monospace", fontSize: window.innerWidth <= 480 ? 8 : 9, letterSpacing: 2.5,
                            textTransform: "uppercase", color: C.textD, marginBottom: 12, display: "flex",
                            alignItems: "center", gap: 8
                        }}>
                            <div style={{
                                width: 6, height: 6, borderRadius: "50%", background: phase === 2 ? C.greenL : C.red,
                                animation: "pulseDot 1.5s ease-in-out infinite"
                            }} />
                            Officer Authentication Portal
                        </div>
                        <h2 style={{
                            fontFamily: "'Playfair Display',serif", 
                            fontSize: window.innerWidth <= 900 ? (window.innerWidth <= 480 ? 24 : 28) : 34, 
                            fontWeight: 700,
                            color: C.white, margin: 0, letterSpacing: -.4
                        }}>Secure Login</h2>
                        <p style={{
                            color: C.textM, fontSize: window.innerWidth <= 480 ? 10 : 11, marginTop: 8, fontFamily: "'DM Mono',monospace",
                            letterSpacing: .3
                        }}>Enter your department badge and password</p>
                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
                            {accessLayers.map((item, index) => (
                                <span key={item} style={{
                                    padding: "6px 10px",
                                    borderRadius: 999,
                                    background: `${C.cardB}d8`,
                                    border: `1px solid ${C.borderM}`,
                                    color: index === 0 ? C.goldL : index === 1 ? C.blueL : C.textM,
                                    fontSize: 8,
                                    fontFamily: "'DM Mono',monospace",
                                    letterSpacing: 1,
                                    textTransform: "uppercase"
                                }}>
                                    {item}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Form card */}
                    <div className="login-form-card" style={{
                        background: C.card,
                        border: `1.5px solid ${borderCol}40`,
                        borderTop: `2px solid ${borderCol}`,
                        borderRadius: 8, 
                        padding: window.innerWidth <= 480 ? "20px 16px" : window.innerWidth <= 900 ? "24px 20px" : "28px",
                        transition: "border-color .4s ease",
                        boxShadow: `0 24px 60px rgba(0,0,0,.6),0 0 0 1px ${C.border}`,
                        position: "relative",
                        overflow: "hidden",
                        animation: compactLogin ? "none" : "cardBreath 6.5s ease-in-out infinite"
                    }}>

                        <div style={{
                            position: "absolute",
                            left: 0,
                            right: 0,
                            top: 0,
                            height: 1,
                            background: `linear-gradient(90deg,transparent,${borderCol},transparent)`,
                            opacity: .8
                        }} />
                        <div style={{
                            position: "absolute",
                            inset: 0,
                            pointerEvents: "none",
                            opacity: .55
                        }}>
                            <div style={{
                                position: "absolute",
                                top: 0,
                                bottom: 0,
                                width: "32%",
                                background: `linear-gradient(90deg,transparent,${statusTone}16,transparent)`,
                                animation: "traceSweep 5.5s linear infinite"
                            }} />
                        </div>

                        <div style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 12,
                            marginBottom: 18,
                            paddingBottom: 14,
                            borderBottom: `1px solid ${C.border}bb`,
                            position: "relative"
                        }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                <div style={{ position: "relative", width: 10, height: 10 }}>
                                    <span style={{
                                        position: "absolute",
                                        inset: 0,
                                        borderRadius: "50%",
                                        background: statusTone
                                    }} />
                                    <span style={{
                                        position: "absolute",
                                        inset: -4,
                                        borderRadius: "50%",
                                        border: `1px solid ${statusTone}50`,
                                        animation: "pulseRing 1.8s ease-out infinite"
                                    }} />
                                </div>
                                <div>
                                    <div style={{ color: C.white, fontSize: 11, fontWeight: 700 }}>{statusLabel}</div>
                                    <div style={{ color: C.textD, fontSize: 9, fontFamily: "'DM Mono',monospace", letterSpacing: 1 }}>
                                        AUTH CHANNEL MONITOR
                                    </div>
                                </div>
                            </div>
                            <div style={{
                                color: statusTone,
                                fontSize: 9,
                                fontFamily: "'DM Mono',monospace",
                                letterSpacing: 1.2,
                                textTransform: "uppercase",
                                textAlign: "right"
                            }}>
                                {phase === 1 ? "Scanning records" : phase === 2 ? "Session unlock" : phase === 3 ? "Retry required" : "Awaiting badge"}
                            </div>
                        </div>

                        {/* Shimmer on success */}
                        {phase === 2 && <div style={{ position: "absolute", inset: 0, borderRadius: 8, overflow: "hidden", pointerEvents: "none" }}>
                            <div style={{
                                position: "absolute", top: 0, bottom: 0, width: "60%",
                                background: `linear-gradient(90deg,transparent,${C.greenL}08,transparent)`,
                                animation: "shimmer .8s ease both"
                            }} />
                        </div>}

                        {/* Badge input */}
                        <div style={{ marginBottom: 16 }}>
                            <label style={{
                                display: "block", fontFamily: "'DM Mono',monospace", fontSize: window.innerWidth <= 480 ? 8 : 9,
                                color: C.textD, letterSpacing: 1.8, textTransform: "uppercase", marginBottom: 8
                            }}>
                                Badge Number *
                            </label>
                            <div style={{ position: "relative" }}>
                                <input className="fi-f" type="text" value={badge}
                                    onChange={e => setBadge(e.target.value)}
                                    onKeyDown={e => e.key === "Enter" && attempt()}
                                    placeholder="e.g. MRP001"
                                    disabled={loading}
                                    style={{
                                        width: "100%", background: C.surface, border: `1px solid ${C.border}`,
                                        borderRadius: 5, 
                                        padding: window.innerWidth <= 480 ? "13px 14px 13px 44px" : "11px 14px 11px 40px", 
                                        color: C.white, fontSize: window.innerWidth <= 480 ? 15 : 14,
                                        fontFamily: "'DM Mono',monospace", letterSpacing: 2, textTransform: "uppercase"
                                    }} />
                                <div style={{
                                    position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)",
                                    width: 16, height: 16, border: `1.5px solid ${C.textD}`, borderRadius: "50%",
                                    display: "flex", alignItems: "center", justifyContent: "center"
                                }}>
                                    <div style={{ width: 4, height: 4, background: C.textD, borderRadius: "50%" }} />
                                </div>
                            </div>
                        </div>

                        {/* Password input */}
                        <div style={{ marginBottom: 22, position: "relative" }}>
                            <label style={{
                                display: "block", fontFamily: "'DM Mono',monospace", fontSize: window.innerWidth <= 480 ? 8 : 9,
                                color: C.textD, letterSpacing: 1.8, textTransform: "uppercase", marginBottom: 8
                            }}>
                                Password *
                            </label>
                            <input className="fi-f" type={showP ? "text" : "password"} value={pass}
                                onChange={e => setPass(e.target.value)}
                                onKeyDown={e => e.key === "Enter" && attempt()}
                                placeholder="Department password"
                                disabled={loading}
                                style={{
                                    width: "100%", background: C.surface, border: `1px solid ${C.border}`,
                                    borderRadius: 5, 
                                    padding: window.innerWidth <= 480 ? "13px 46px 13px 14px" : "11px 46px 11px 14px", 
                                    color: C.white, fontSize: window.innerWidth <= 480 ? 15 : 13
                                }} />
                            <button onClick={() => setShowP(s => !s)} tabIndex={-1}
                                style={{
                                    position: "absolute", right: 12, bottom: 11, background: "none", border: "none",
                                    color: C.textD, cursor: "pointer", fontFamily: "'DM Mono',monospace", fontSize: 9,
                                    letterSpacing: 1, textTransform: "uppercase", padding: "2px 4px",
                                    transition: "color .2s"
                                }}
                                onMouseEnter={e => e.target.style.color = C.goldL}
                                onMouseLeave={e => e.target.style.color = C.textD}>
                                {showP ? "HIDE" : "SHOW"}
                            </button>
                        </div>

                        {/* Error */}
                        {err && (
                            <div className="sc" style={{
                                background: `${C.red}10`, border: `1px solid ${C.red}40`,
                                borderRadius: 4, padding: window.innerWidth <= 480 ? "8px 12px" : "10px 14px", marginBottom: 18
                            }}>
                                <span style={{ color: C.redL, fontSize: window.innerWidth <= 480 ? 10 : 11, fontFamily: "'DM Mono',monospace" }}>{err}</span>
                            </div>
                        )}

                        {/* Submit */}
                        <button className="btn-h" onClick={attempt} disabled={loading}
                            style={{
                                width: "100%", background: phase === 2
                                    ? `linear-gradient(135deg,${C.green},${C.greenL})`
                                    : `linear-gradient(135deg,${C.red},${C.redD})`,
                                color: "#fff", border: "none", borderRadius: 5, 
                                padding: window.innerWidth <= 480 ? "15px" : "13px",
                                fontSize: 12, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer",
                                letterSpacing: 1.5, textTransform: "uppercase", fontFamily: "'DM Mono',monospace",
                                boxShadow: `0 6px 24px ${C.red}35`, transition: "all .3s ease",
                                animation: phase === 2 ? "glow .6s ease" : phase === 1 ? "glow 1s ease-in-out infinite" : "none",
                                minHeight: window.innerWidth <= 480 ? 48 : 44
                            }}>
                            {phase === 1 ? "AUTHENTICATING..." : phase === 2 ? "ACCESS GRANTED" : "AUTHENTICATE"}
                        </button>

                        <div style={{
                            marginTop: 14,
                            display: "grid",
                            gridTemplateColumns: phoneLogin ? "1fr" : "repeat(3, minmax(0, 1fr))",
                            gap: 8
                        }}>
                            {loginMetrics.map((metric) => (
                                <div key={metric.label} style={{
                                    padding: "9px 10px",
                                    borderRadius: 8,
                                    background: `${C.surface}d4`,
                                    border: `1px solid ${C.border}`,
                                    animation: "alertDrift 4.5s ease-in-out infinite"
                                }}>
                                    <div style={{ color: C.textD, fontSize: 8, fontFamily: "'DM Mono',monospace", letterSpacing: 1, textTransform: "uppercase", marginBottom: 6 }}>
                                        {metric.label}
                                    </div>
                                    <div style={{ color: metric.tone, fontSize: 12, fontWeight: 700 }}>{metric.pct}%</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Credentials hint */}
                    <div style={{
                        marginTop: window.innerWidth <= 480 ? 14 : 18, 
                        padding: window.innerWidth <= 480 ? 12 : 14, 
                        background: `${C.gold}07`,
                        border: `1px solid ${C.gold}18`, borderRadius: 5
                    }}>
                        <div style={{
                            fontFamily: "'DM Mono',monospace", fontSize: window.innerWidth <= 480 ? 8 : 9, color: C.textD,
                            letterSpacing: 1, marginBottom: 6, textTransform: "uppercase"
                        }}>Seeded Access Profiles</div>
                        <div style={{ color: C.textM, fontSize: window.innerWidth <= 480 ? 8 : 9, fontFamily: "'DM Mono',monospace", marginBottom: 10, lineHeight: 1.6 }}>
                            All seeded officers use the default password <span style={{ color: C.gold }}>Police@123</span>.
                        </div>
                        <div style={{
                            display: "grid",
                            gridTemplateColumns: compactLogin ? "1fr" : "repeat(3, minmax(0, 1fr))",
                            gap: 8,
                            marginBottom: 10
                        }}>
                            {loginSignals.map((item) => (
                                <div key={item.label} style={{
                                    padding: "8px 9px",
                                    borderRadius: 7,
                                    border: `1px solid ${item.tone}24`,
                                    background: `${item.tone}10`
                                }}>
                                    <div style={{ color: item.tone, fontSize: 8, fontFamily: "'DM Mono',monospace", letterSpacing: 1, textTransform: "uppercase", marginBottom: 4 }}>
                                        {item.label}
                                    </div>
                                    <div style={{ color: C.textM, fontSize: 9, lineHeight: 1.45 }}>{item.sub}</div>
                                </div>
                            ))}
                        </div>
                        <div style={{ display: "grid", gap: 8, gridTemplateColumns: window.innerWidth <= 640 ? "1fr" : "1fr" }}>
                            {DEMO_CREDENTIALS.map((cred) => (
                                <button
                                    key={cred.badge}
                                    type="button"
                                    onClick={() => applyDemoCredentials(cred)}
                                    style={{
                                        background: `${C.surface}cc`,
                                        border: `1px solid ${C.border}`,
                                        borderRadius: 5,
                                        padding: window.innerWidth <= 480 ? "12px 10px" : "10px 12px",
                                        textAlign: "left",
                                        cursor: "pointer",
                                        transition: "all .2s ease",
                                        minHeight: window.innerWidth <= 480 ? 44 : "auto"
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.borderColor = C.gold;
                                        e.currentTarget.style.transform = "translateY(-1px)";
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.borderColor = C.border;
                                        e.currentTarget.style.transform = "translateY(0)";
                                    }}
                                >
                                    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", flexWrap: window.innerWidth <= 480 ? "wrap" : "nowrap" }}>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontFamily: "'DM Mono',monospace", fontSize: 10, color: C.gold, letterSpacing: 1.2 }}>
                                                {cred.badge}
                                            </div>
                                            <div style={{ color: C.textM, fontSize: 10, marginTop: 2 }}>
                                                {cred.label} · {cred.access}
                                            </div>
                                        </div>
                                        <div style={{ color: C.textD, fontSize: 8, fontFamily: "'DM Mono',monospace", letterSpacing: 1.4, textTransform: "uppercase", whiteSpace: "nowrap" }}>
                                            Use Demo
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div style={{
                        marginTop: 14,
                        display: "flex",
                        gap: 8,
                        flexWrap: "wrap",
                        justifyContent: compactLogin ? "flex-start" : "center"
                    }}>
                        {["Encrypted session", "Tamper-evident audit", "Role based workspace"].map((item, index) => (
                            <span key={item} style={{
                                padding: "6px 9px",
                                borderRadius: 999,
                                border: `1px solid ${C.borderM}`,
                                background: `${C.cardB}b8`,
                                color: index === 0 ? C.greenL : index === 1 ? C.goldL : C.blueL,
                                fontSize: 8,
                                fontFamily: "'DM Mono',monospace",
                                letterSpacing: .9,
                                textTransform: "uppercase"
                            }}>
                                {item}
                            </span>
                        ))}
                    </div>

                    <p style={{
                        color: C.textD, fontSize: window.innerWidth <= 480 ? 8 : 9, textAlign: "center", marginTop: 18,
                        fontFamily: "'DM Mono',monospace", letterSpacing: .5, lineHeight: 1.8
                    }}>
                        Unauthorised access is a cognisable offence under IT Act 2000.<br />
                        Sessions are monitored. Misuse will be prosecuted.
                    </p>
                </div>
            </div>
        </div>
    );
}

/* ══════════════════════════════════════════════════════════════
   SHARED UI PRIMITIVES
══════════════════════════════════════════════════════════════ */
function Badge({ label, color = C.textD }) {
    return (
        <span style={{
            background: `${color}14`, color, border: `1px solid ${color}30`,
            padding: "2px 9px", borderRadius: 3, fontSize: 10, fontWeight: 500,
            letterSpacing: .6, fontFamily: "'DM Mono',monospace",
            textTransform: "uppercase", whiteSpace: "nowrap", display: "inline-block"
        }}>
            {label}
        </span>
    );
}

function StatusPill({ label, color }) {
    return (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
            <span style={{
                width: 5, height: 5, borderRadius: "50%", background: color,
                boxShadow: `0 0 5px ${color}80`, animation: "pulseDot 2s ease-in-out infinite"
            }} />
            <span style={{
                color, fontSize: 10, fontWeight: 600, letterSpacing: .5,
                fontFamily: "'DM Mono',monospace", textTransform: "uppercase"
            }}>{label}</span>
        </span>
    );
}

function SectionHead({ title, sub, cta }) {
    return (
        <div className="modal-overlay" style={{
            display: "flex", justifyContent: "space-between", alignItems: "flex-end",
            marginBottom: 24, paddingBottom: 16, borderBottom: `1px solid ${C.border}`
        }}>
            <div>
                <h2 style={{
                    fontFamily: "'Playfair Display',serif", fontSize: 26, fontWeight: 700,
                    color: C.white, letterSpacing: -.2, margin: 0
                }}>{title}</h2>
                {sub && <p style={{
                    color: C.textM, fontSize: 10, marginTop: 5,
                    fontFamily: "'DM Mono',monospace", letterSpacing: .3
                }}>{sub}</p>}
            </div>
            {cta}
        </div>
    );
}

function MiniStat({ label, value, tone = C.textD, sub }) {
    return (
        <div style={{
            minWidth: 130,
            flex: "1 1 130px",
            padding: "12px 14px",
            borderRadius: 10,
            border: `1px solid ${tone}24`,
            background: `linear-gradient(180deg, ${tone}10, ${C.cardB})`,
            boxShadow: "inset 0 1px 0 rgba(255,255,255,.02)"
        }}>
            <div style={{
                color: tone,
                fontSize: 9,
                fontFamily: "'DM Mono',monospace",
                letterSpacing: 1.2,
                textTransform: "uppercase",
                marginBottom: 7
            }}>{label}</div>
            <div style={{ color: C.white, fontSize: 20, fontWeight: 700, lineHeight: 1 }}>{value}</div>
            {sub && <div style={{ color: C.textD, fontSize: 10, marginTop: 6 }}>{sub}</div>}
        </div>
    );
}

const toolbarFieldStyle = {
    background: C.surface,
    border: `1px solid ${C.border}`,
    borderRadius: 5,
    padding: "9px 13px",
    color: C.text,
    fontSize: 12,
};

function ToolbarInput({ value, onChange, placeholder, minWidth = 220 }) {
    return (
        <input
            className="fi-f"
            placeholder={placeholder}
            value={value}
            onChange={e => onChange(e.target.value)}
            style={{ ...toolbarFieldStyle, flex: 1, minWidth }}
        />
    );
}

function ToolbarSelect({ value, onChange, options, minWidth = 160 }) {
    return (
        <select
            className="fi-f"
            value={value}
            onChange={e => onChange(e.target.value)}
            style={{ ...toolbarFieldStyle, minWidth, color: value ? C.text : C.textM }}
        >
            {options.map((option) => (
                typeof option === "string"
                    ? <option key={option} value={option}>{option}</option>
                    : <option key={option.v} value={option.v}>{option.l}</option>
            ))}
        </select>
    );
}

function TextSnippet({ text, fallback = "No details logged.", limit = 88 }) {
    const value = String(text || "").trim();
    const output = value.length > limit ? `${value.slice(0, limit).trim()}...` : value;
    return <span style={{ color: value ? C.textM : C.textD, fontSize: 11, lineHeight: 1.5 }}>{value ? output : fallback}</span>;
}

function CaseTags({ items = [] }) {
    const tags = items.filter(Boolean);
    if (!tags.length) {
        return <span style={{ color: C.textD, fontSize: 10, fontFamily: "'DM Mono',monospace" }}>Unlinked</span>;
    }

    return (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {tags.map((item) => (
                <Badge key={item} label={item} color={C.goldL} />
            ))}
        </div>
    );
}

function CredibilityMeter({ value }) {
    const score = Math.min(10, Math.max(0, Number(value) || 0));
    return (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ display: "flex", gap: 2 }}>
                {Array.from({ length: 10 }).map((_, i) => (
                    <div key={i} style={{
                        width: 6,
                        height: 10,
                        borderRadius: 1,
                        background: i < score ? C.blueL : C.border
                    }} />
                ))}
            </div>
            <span style={{ color: C.textD, fontSize: 10, fontFamily: "'DM Mono',monospace" }}>{score}/10</span>
        </div>
    );
}

function Lbl({ children, required }) {
    return (
        <label style={{
            display: "block", color: C.textD, fontSize: 9, fontWeight: 500,
            letterSpacing: 1.6, textTransform: "uppercase", fontFamily: "'DM Mono',monospace", marginBottom: 6
        }}>
            {children}{required && <span style={{ color: C.red, marginLeft: 3 }}>*</span>}
        </label>
    );
}

const fieldStyle = {
    width: "100%",
    background: `linear-gradient(180deg, ${C.cardB}, ${C.surface})`,
    border: `1px solid ${C.borderM}`,
    borderRadius: 10,
    padding: "12px 14px",
    color: C.text,
    fontSize: 13,
    boxShadow: "inset 0 1px 0 rgba(255,255,255,.02)",
};

function Inp({ label, value, onChange, type = "text", placeholder = "", required }) {
    return (
        <div style={{ marginBottom: 14 }}>
            <Lbl required={required}>{label}</Lbl>
            <input className="fi-f" type={type} value={value}
                onChange={e => onChange(e.target.value)} placeholder={placeholder}
                style={fieldStyle} />
        </div>
    );
}

function Sel({ label, value, onChange, opts, required }) {
    return (
        <div style={{ marginBottom: 14 }}>
            <Lbl required={required}>{label}</Lbl>
            <select className="fi-f" value={value} onChange={e => onChange(e.target.value)}
                style={{ ...fieldStyle, cursor: "pointer" }}>
                {opts.map(o => typeof o === "string"
                    ? <option key={o} value={o}>{o}</option>
                    : <option key={o.v} value={o.v}>{o.l}</option>)}
            </select>
        </div>
    );
}

function Txta({ label, value, onChange, placeholder = "", rows = 3 }) {
    return (
        <div style={{ marginBottom: 14 }}>
            <Lbl>{label}</Lbl>
            <textarea className="fi-f" value={value} onChange={e => onChange(e.target.value)}
                placeholder={placeholder} rows={rows}
                style={{ ...fieldStyle, resize: "vertical", lineHeight: 1.6 }} />
        </div>
    );
}

function Btn({ children, onClick, variant = "primary", size = "md", full, type = "button" }) {
    const V = {
        primary: {
            background: `linear-gradient(135deg,${C.redL},${C.redD})`,
            color: "#fff",
            border: "1px solid transparent",
            boxShadow: `0 14px 34px ${C.red}25`
        },
        navy: {
            background: `linear-gradient(135deg,${C.cardB},${C.panel})`,
            color: C.white,
            border: `1px solid ${C.borderM}`,
            boxShadow: "0 10px 24px rgba(0,0,0,.22)"
        },
        ghost: {
            background: `${C.cardB}aa`,
            color: C.text,
            border: `1px solid ${C.borderM}`,
            boxShadow: "0 8px 18px rgba(0,0,0,.15)"
        },
        danger: {
            background: `linear-gradient(135deg, ${C.red}20, ${C.redD}18)`,
            color: C.redL,
            border: `1px solid ${C.red}24`
        },
        success: {
            background: `linear-gradient(135deg, ${C.green}20, ${C.greenL}14)`,
            color: C.greenL,
            border: `1px solid ${C.green}26`
        },
        gold: {
            background: `linear-gradient(135deg, ${C.gold}22, ${C.goldD}18)`,
            color: C.goldL,
            border: `1px solid ${C.gold}24`
        },
    };
    const S = {
        sm: { padding: "7px 14px", fontSize: 10 },
        md: { padding: "10px 20px", fontSize: 12 },
        lg: { padding: "13px 28px", fontSize: 13 }
    };
    return (
        <button className="btn-h" type={type} onClick={onClick}
            style={{
                ...V[variant],
                ...S[size],
                borderRadius: 999,
                fontWeight: 700,
                cursor: "pointer",
                letterSpacing: .7,
                textTransform: "uppercase",
                fontFamily: "'DM Mono',monospace",
                width: full ? "100%" : "auto",
                transition: "all .18s ease"
            }}>
            {children}
        </button>
    );
}

function Modal({ title, sub, onClose, children, w = 580 }) {
    return (
        <div style={{
            position: "fixed", inset: 0, background: "rgba(3,5,8,.9)",
            backdropFilter: "blur(6px)", zIndex: 2000, display: "flex",
            alignItems: "center", justifyContent: "center", padding: 20,
            animation: "fadeIn .25s ease both"
        }}>
            <div className="sc modal-content" style={{
                background: C.card, border: `1px solid ${C.borderM}`,
                borderTop: `2px solid ${C.red}`, borderRadius: 8, padding: 32,
                width: "100%", maxWidth: w, maxHeight: "90vh", overflowY: "auto",
                boxShadow: "0 40px 100px rgba(0,0,0,.75)"
            }}>
                <div className="modal-header" style={{
                    display: "flex", justifyContent: "space-between", alignItems: "flex-start",
                    marginBottom: 24, paddingBottom: 18, borderBottom: `1px solid ${C.border}`
                }}>
                    <div>
                        <h3 style={{
                            fontFamily: "'Playfair Display',serif", color: C.white, margin: 0,
                            fontSize: 20, fontWeight: 700
                        }}>{title}</h3>
                        {sub && <p style={{
                            color: C.textD, fontSize: 9, marginTop: 4,
                            fontFamily: "'DM Mono',monospace", letterSpacing: .5
                        }}>{sub}</p>}
                    </div>
                    <button onClick={onClose}
                        style={{
                            background: `${C.surface}f0`, border: `1px solid ${C.borderM}`, color: C.textM,
                            width: 34, height: 34, borderRadius: 999, cursor: "pointer", fontSize: 14,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            transition: "all .2s", flexShrink: 0, marginLeft: 16, lineHeight: 1
                        }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = C.red; e.currentTarget.style.color = C.redL; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.color = C.textM; }}>
                        ×
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
}

function DataTable({ cols, rows, renderRow, empty = "No records found." }) {
    return (
        <div className="table-wrap" style={{ overflowX: "auto" }}>
            {!rows.length
                ? <div style={{
                    padding: "52px", textAlign: "center", color: C.textD, fontSize: 11,
                    fontFamily: "'DM Mono',monospace", letterSpacing: .5, borderTop: `1px solid ${C.border}`
                }}>
                    {empty}
                </div>
                : <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                        <tr style={{ background: `${C.surface}80` }}>
                            {cols.map(c => (
                                <th key={c} style={{
                                    padding: "10px 16px", color: C.textD, fontSize: 9, fontWeight: 500,
                                    letterSpacing: 1.5, textTransform: "uppercase", textAlign: "left",
                                    borderBottom: `1px solid ${C.border}`, fontFamily: "'DM Mono',monospace",
                                    whiteSpace: "nowrap"
                                }}>{c}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row, i) => (
                            <tr key={i} className="row-h"
                                style={{
                                    borderBottom: `1px solid ${C.border}15`,
                                    animation: `rowIn .3s ${i * .04}s both`, transition: "background .14s"
                                }}>
                                {renderRow(row)}
                            </tr>
                        ))}
                    </tbody>
                </table>
            }
        </div>
    );
}

const Td = ({ children, mono }) => (
    <td style={{
        padding: "12px 16px", color: C.text, fontSize: 12, verticalAlign: "middle",
        fontFamily: mono ? "'DM Mono',monospace" : undefined
    }}>
        {children}
    </td>
);

function ProgressBar({ pct, color }) {
    const [w, setW] = useState(0);
    useEffect(() => { const t = setTimeout(() => setW(pct), 80); return () => clearTimeout(t); }, [pct]);
    return (
        <div style={{ background: C.surface, borderRadius: 2, height: 4, overflow: "hidden" }}>
            <div style={{
                background: color, height: "100%", borderRadius: 2,
                width: `${w}%`, transition: "width 1.1s cubic-bezier(.22,1,.36,1)",
                boxShadow: `0 0 7px ${color}50`
            }} />
        </div>
    );
}

function LiveClock() {
    const [t, setT] = useState(new Date());
    useEffect(() => { const id = setInterval(() => setT(new Date()), 1000); return () => clearInterval(id); }, []);
    return (
        <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 13, color: C.gold, letterSpacing: 2 }}>
            {t.toLocaleTimeString("en-IN", { hour12: false })}
        </span>
    );
}

function ScopeBadge({ scope }) {
    const isDepartment = scope === "department";
    return (
        <span style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "5px 10px",
            borderRadius: 999,
            border: `1px solid ${isDepartment ? C.blue : C.gold}40`,
            background: `${isDepartment ? C.blue : C.gold}10`,
            color: isDepartment ? C.blueL : C.goldL,
            fontSize: 9,
            fontFamily: "'DM Mono',monospace",
            letterSpacing: 1.2,
            textTransform: "uppercase"
        }}>
            {isDepartment ? "Department Scope" : "Assigned Scope"}
        </span>
    );
}

function SignalCard({ label, value, sub, color = C.blueL }) {
    return (
        <div className="card-h signal-card" style={{
            background: `linear-gradient(140deg,${C.card},${C.cardB})`,
            border: `1px solid ${C.border}`,
            borderRadius: 8,
            padding: "18px 18px 16px",
            minHeight: 118,
            position: "relative",
            overflow: "hidden"
        }}>
            <div className="signal-card-orb" style={{
                position: "absolute",
                inset: "auto -20px -20px auto",
                width: 84,
                height: 84,
                borderRadius: "50%",
                background: `${color}12`,
                filter: "blur(2px)",
            }} />
            <div className="signal-card-label" style={{
                color: C.textD,
                fontSize: 8,
                letterSpacing: 1.8,
                textTransform: "uppercase",
                fontFamily: "'DM Mono',monospace",
                marginBottom: 8
            }}>{label}</div>
            <div className="panel-header" style={{
                color,
                fontFamily: "'Playfair Display',serif",
                fontSize: 32,
                fontWeight: 700,
                lineHeight: 1
            }}>{value}</div>
            <div style={{ color: C.textM, fontSize: 11, marginTop: 8, lineHeight: 1.5 }}>{sub}</div>
        </div>
    );
}

function FilterChip({ label, active, onClick, color = C.goldL }) {
    return (
        <button onClick={onClick} style={{
            border: `1px solid ${active ? color : C.borderM}`,
            background: active ? `${color}16` : `${C.surface}d0`,
            color: active ? color : C.textM,
            borderRadius: 999,
            padding: "7px 12px",
            fontSize: 10,
            letterSpacing: 1,
            textTransform: "uppercase",
            cursor: "pointer",
            fontFamily: "'DM Mono',monospace",
            transition: "all .18s ease"
        }}>
            {label}
        </button>
    );
}

function IntelligencePanel({ title, sub, action, children }) {
    return (
        <div className="section-head" style={{
            background: `linear-gradient(140deg,${C.card},${C.cardB})`,
            border: `1px solid ${C.border}`,
            borderRadius: 8,
            overflow: "hidden"
        }}>
            <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: 14,
                padding: "16px 18px",
                borderBottom: `1px solid ${C.border}`
            }}>
                <div>
                    <div style={{
                        color: C.white,
                        fontSize: 17,
                        fontWeight: 600,
                        fontFamily: "'Playfair Display',serif",
                        marginBottom: 4
                    }}>{title}</div>
                    {sub && <div style={{
                        color: C.textD,
                        fontSize: 9,
                        fontFamily: "'DM Mono',monospace",
                        letterSpacing: .8
                    }}>{sub}</div>}
                </div>
                {action}
            </div>
            <div style={{ padding: 18 }}>{children}</div>
        </div>
    );
}

function OperationsModule({ officer, insights, query, setQuery, onJump, onComplaint }) {
    const results = query.trim()
        ? insights.searchIndex.filter((entry) => entry.query.includes(query.trim().toLowerCase())).slice(0, 8)
        : insights.searchIndex.slice(0, 6);

    return (
        <div>
            <SectionHead
                title="Mission Control"
                sub={`${insights.alerts.length} active attention items · ${insights.timeline.length} recent operational updates`}
                cta={onComplaint ? <Btn onClick={onComplaint}>File Complaint</Btn> : null}
            />

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 12, marginBottom: 18 }}>
                <SignalCard label="Critical Exposure" value={insights.summary.criticalCases} sub={`${insights.summary.staleCases} stale investigations still open`} color={C.redL} />
                <SignalCard label="At-Large Watchlist" value={insights.summary.atLarge} sub={`${insights.summary.witnessProtection} witness protection flags`} color={C.amberL} />
                <SignalCard label="Evidence Backlog" value={insights.summary.evidenceBacklog} sub="Secured items still awaiting forensic progression" color={C.blueL} />
                <SignalCard label="Team Load" value={insights.summary.avgWorkload} sub={`${officer.dept || "Department"} average cases across busiest officers`} color={C.goldL} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 14, marginBottom: 18 }}>
                <IntelligencePanel title="Unified Search" sub="Jump across cases, officers, suspects, and evidence from one place">
                    <input
                        className="fi-f"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search case number, officer badge, suspect alias, evidence description..."
                        style={{
                            width: "100%",
                            background: `linear-gradient(180deg, ${C.cardB}, ${C.surface})`,
                            border: `1px solid ${C.borderM}`,
                            borderRadius: 12,
                            padding: "13px 15px",
                            color: C.text,
                            fontSize: 13,
                            marginBottom: 14
                        }}
                    />
                    <div style={{ display: "grid", gap: 10 }}>
                        {results.map((entry) => (
                            <button
                                key={entry.id}
                                onClick={() => onJump(entry.tab, entry.target)}
                                style={{
                                    textAlign: "left",
                                    padding: "14px 15px",
                                    borderRadius: 8,
                                    border: `1px solid ${C.border}`,
                                    background: `${C.surface}d0`,
                                    cursor: "pointer",
                                    transition: "all .18s ease"
                                }}
                            >
                                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 6 }}>
                                    <span style={{ color: entry.tone, fontSize: 10, fontFamily: "'DM Mono',monospace", letterSpacing: 1.1, textTransform: "uppercase" }}>{entry.entity}</span>
                                    <span style={{ color: C.textD, fontSize: 9, fontFamily: "'DM Mono',monospace" }}>{entry.meta}</span>
                                </div>
                                <div style={{ color: C.white, fontWeight: 600, fontSize: 13, marginBottom: 4 }}>{entry.title}</div>
                                <div style={{ color: C.textM, fontSize: 11, lineHeight: 1.5 }}>{entry.subtitle}</div>
                            </button>
                        ))}
                        {!results.length && (
                            <div style={{ padding: "20px 10px", color: C.textD, fontSize: 11, fontFamily: "'DM Mono',monospace" }}>
                                No indexed records match the current search.
                            </div>
                        )}
                    </div>
                </IntelligencePanel>

                <IntelligencePanel
                    title="Action Queue"
                    sub="Prioritized signals generated from case urgency, threat levels, custody, and evidence backlog"
                    action={<Badge label={`${insights.alerts.length} alerts`} color={insights.alerts.length ? C.redL : C.textD} />}
                >
                    <div style={{ display: "grid", gap: 10 }}>
                        {insights.alerts.map((alert) => {
                            const tone = alert.tone === "critical" ? C.redL : alert.tone === "warning" ? C.amberL : C.blueL;
                            return (
                                <button
                                    key={alert.id}
                                    onClick={() => onJump(alert.tab, alert.target)}
                                    style={{
                                        textAlign: "left",
                                        padding: "12px 13px",
                                        borderRadius: 8,
                                        border: `1px solid ${tone}24`,
                                        background: `${tone}10`,
                                        cursor: "pointer"
                                    }}
                                >
                                    <div style={{ color: tone, fontSize: 9, fontFamily: "'DM Mono',monospace", letterSpacing: 1.2, textTransform: "uppercase", marginBottom: 5 }}>
                                        {alert.label}
                                    </div>
                                    <div style={{ color: C.white, fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{alert.title}</div>
                                    <div style={{ color: C.textM, fontSize: 11, lineHeight: 1.5 }}>{alert.detail}</div>
                                </button>
                            );
                        })}
                        {!insights.alerts.length && (
                            <div style={{ color: C.textD, fontSize: 11, fontFamily: "'DM Mono',monospace" }}>
                                No urgent attention items are currently flagged in this workspace.
                            </div>
                        )}
                    </div>
                </IntelligencePanel>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 14 }}>
                <IntelligencePanel title="Hot Cases" sub="Highest urgency cases based on age, priority, status, and linked activity">
                    <div style={{ display: "grid", gap: 10 }}>
                        {insights.hotspots.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => onJump("cases", item.num)}
                                style={{
                                    textAlign: "left",
                                    padding: "13px 14px",
                                    borderRadius: 8,
                                    border: `1px solid ${C.border}`,
                                    background: `${C.surface}d0`,
                                    cursor: "pointer"
                                }}
                            >
                                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 7 }}>
                                    <span style={{ color: C.gold, fontSize: 10, fontFamily: "'DM Mono',monospace" }}>{item.num}</span>
                                    <Badge label={`Heat ${item.urgency}`} color={item.urgency >= 75 ? C.redL : item.urgency >= 55 ? C.amberL : C.blueL} />
                                </div>
                                <div style={{ color: C.white, fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{item.title}</div>
                                <div style={{ color: C.textM, fontSize: 11, lineHeight: 1.5 }}>
                                    {item.type} · {item.loc} · {item.counts.evidence} evidence · {item.counts.suspects} suspects
                                </div>
                            </button>
                        ))}
                    </div>
                </IntelligencePanel>

                <IntelligencePanel title="Recent Timeline" sub="Newest activity signals across cases, evidence, arrests, and witness statements">
                    <div style={{ display: "grid", gap: 12 }}>
                        {insights.timeline.map((entry) => (
                            <button
                                key={entry.id}
                                onClick={() => onJump(entry.tab, entry.target)}
                                style={{
                                    textAlign: "left",
                                    display: "grid",
                                    gridTemplateColumns: "12px 1fr",
                                    gap: 12,
                                    background: "transparent",
                                    border: "none",
                                    padding: 0,
                                    cursor: "pointer"
                                }}
                            >
                                <div style={{ display: "flex", justifyContent: "center" }}>
                                    <span style={{
                                        marginTop: 5,
                                        width: 8,
                                        height: 8,
                                        borderRadius: "50%",
                                        background: entry.tone,
                                        boxShadow: `0 0 10px ${entry.tone}70`
                                    }} />
                                </div>
                                <div style={{ paddingBottom: 10, borderBottom: `1px solid ${C.border}35` }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 4 }}>
                                        <span style={{ color: entry.tone, fontSize: 9, fontFamily: "'DM Mono',monospace", letterSpacing: 1.1, textTransform: "uppercase" }}>{entry.kind}</span>
                                        <span style={{ color: C.textD, fontSize: 9, fontFamily: "'DM Mono',monospace" }}>{formatDateLabel(entry.when)}</span>
                                    </div>
                                    <div style={{ color: C.white, fontWeight: 600, fontSize: 12, marginBottom: 4 }}>{entry.title}</div>
                                    <div style={{ color: C.textM, fontSize: 11 }}>{entry.detail}</div>
                                </div>
                            </button>
                        ))}
                    </div>
                </IntelligencePanel>

                <IntelligencePanel title="Officer Loadout" sub="Quick look at the heaviest active caseloads in the department">
                    <div style={{ display: "grid", gap: 12 }}>
                        {insights.workload.map((item) => {
                            const pct = clamp(item.cases * 12.5, 0, 100);
                            const tone = item.cases >= 6 ? C.redL : item.cases >= 4 ? C.amberL : C.greenL;
                            return (
                                <div key={item.id} style={{ paddingBottom: 10, borderBottom: `1px solid ${C.border}35` }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 6 }}>
                                        <div>
                                            <div style={{ color: C.white, fontSize: 12, fontWeight: 600 }}>{item.name}</div>
                                            <div style={{ color: C.textD, fontSize: 9, fontFamily: "'DM Mono',monospace" }}>{item.badge} · {item.rank}</div>
                                        </div>
                                        <Badge label={`${item.cases} active`} color={tone} />
                                    </div>
                                    <ProgressBar pct={pct} color={tone} />
                                </div>
                            );
                        })}
                    </div>
                </IntelligencePanel>
            </div>
        </div>
    );
}

/* ══════════════════════════════════════════════════════════════
   COMPLAINT FORM  (4-step)
══════════════════════════════════════════════════════════════ */
function ComplaintForm({ officer, onClose, onSubmit }) {
    const [step, setStep] = useState(1);
    const blank = {
        cName: "", cPhone: "", cAddr: "",
        iDate: "", iTime: "", iLoc: "", crime: "Theft", desc: "",
        injury: "None", damage: "No",
        sKnown: "No", sDetails: "", witnesses: "",
    };
    const [f, setF] = useState(blank);
    const U = (k, v) => setF(x => ({ ...x, [k]: v }));

    const genNum = () => `MRP/${new Date().getFullYear()}/${String(Math.floor(Math.random() * 900) + 100)}`;

    const steps = ["Complainant", "Incident", "Suspect & Witness", "Review"];
    const done = async () => {
        const num = genNum();
        if (await onSubmit({ ...f, num, filedBy: officer.name, badge: officer.badge })) {
            onClose();
        }
    };

    return (
        <Modal title="File Complaint" sub={`Filed by: ${officer.name}  |  Badge: ${officer.badge}`} onClose={onClose} w={640}>
            {/* Step tabs */}
            <div style={{
                display: "flex", gap: 0, marginBottom: 26, background: C.surface,
                borderRadius: 5, overflow: "hidden", border: `1px solid ${C.border}`
            }}>
                {steps.map((s, i) => (
                    <div key={i} onClick={() => i + 1 <= step && setStep(i + 1)}
                        style={{
                            flex: 1, padding: "10px 6px", textAlign: "center", cursor: i + 1 <= step ? "pointer" : "default",
                            background: step === i + 1 ? `linear-gradient(135deg,${C.red},${C.redD})` : "transparent",
                            color: step === i + 1 ? "#fff" : i + 1 < step ? C.gold : C.textD,
                            fontSize: 8, fontWeight: 600, letterSpacing: 1, fontFamily: "'DM Mono',monospace",
                            textTransform: "uppercase", borderRight: i < 3 ? `1px solid ${C.border}` : "none",
                            transition: "all .2s"
                        }}>
                        <div style={{ marginBottom: 2, opacity: .7 }}>{String(i + 1).padStart(2, "0")}</div>
                        {s}
                    </div>
                ))}
            </div>

            {step === 1 && (
                <div className="fu">
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                        <Inp label="Full Name" required value={f.cName} onChange={v => U("cName", v)} placeholder="Complainant's full name" />
                        <Inp label="Contact Number" required value={f.cPhone} onChange={v => U("cPhone", v)} placeholder="10-digit mobile" />
                    </div>
                    <Txta label="Residential Address" value={f.cAddr} onChange={v => U("cAddr", v)} placeholder="Full address with PIN code" rows={3} />
                    <div className="mobile-action-row" style={{ display: "flex", gap: 12, marginTop: 8 }}>
                        <Btn onClick={() => setStep(2)}>Next</Btn>
                        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
                    </div>
                </div>
            )}

            {step === 2 && (
                <div className="fu">
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                        <Inp label="Incident Date" type="date" required value={f.iDate} onChange={v => U("iDate", v)} />
                        <Inp label="Approximate Time" type="time" value={f.iTime} onChange={v => U("iTime", v)} />
                    </div>
                    <Inp label="Incident Location" required value={f.iLoc} onChange={v => U("iLoc", v)} placeholder="Area, street, landmark" />
                    <Sel label="Nature of Offence" required value={f.crime} onChange={v => U("crime", v)}
                        opts={["Theft", "Robbery", "Assault", "Cybercrime", "Fraud", "Narcotics", "Murder", "Kidnapping", "Sexual Offence", "Extortion", "Property Dispute", "Traffic Offence", "Other"]} />
                    <Txta label="Incident Description" value={f.desc} onChange={v => U("desc", v)}
                        placeholder="Describe events chronologically. Include what happened, who was involved, what was lost or damaged, and any other relevant details..." rows={5} />
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                        <Sel label="Injury Sustained" value={f.injury} onChange={v => U("injury", v)}
                            opts={["None", "Minor", "Moderate", "Serious", "Critical"]} />
                        <Sel label="Property Damage" value={f.damage} onChange={v => U("damage", v)}
                            opts={["No", "Minor", "Significant", "Total Loss"]} />
                    </div>
                    <div className="mobile-action-row" style={{ display: "flex", gap: 12, marginTop: 8 }}>
                        <Btn onClick={() => setStep(3)}>Next</Btn>
                        <Btn variant="ghost" onClick={() => setStep(1)}>Back</Btn>
                    </div>
                </div>
            )}

            {step === 3 && (
                <div className="fu">
                    <Sel label="Suspect Identity Known?" value={f.sKnown} onChange={v => U("sKnown", v)}
                        opts={["No", "Yes — Name known", "Yes — Seen but not identified", "Partial description available"]} />
                    {f.sKnown !== "No" && (
                        <Txta label="Suspect Details" value={f.sDetails} onChange={v => U("sDetails", v)}
                            placeholder="Name, physical description, last seen location, vehicle, etc." rows={3} />
                    )}
                    <Txta label="Witness Information (if any)" value={f.witnesses} onChange={v => U("witnesses", v)}
                        placeholder="Witness name, contact number, relationship to incident..." rows={3} />
                    <div className="mobile-action-row" style={{ display: "flex", gap: 12, marginTop: 8 }}>
                        <Btn onClick={() => setStep(4)}>Review</Btn>
                        <Btn variant="ghost" onClick={() => setStep(2)}>Back</Btn>
                    </div>
                </div>
            )}

            {step === 4 && (
                <div className="fu">
                    <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 5, padding: 20, marginBottom: 18 }}>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 16 }}>
                            {[["Complainant", f.cName], ["Contact", f.cPhone], ["Date", f.iDate], ["Type", f.crime],
                            ["Location", f.iLoc], ["Injury", f.injury]].map(([k, v]) => (
                                <div key={k}>
                                    <div style={{
                                        color: C.textD, fontSize: 8, fontFamily: "'DM Mono',monospace",
                                        letterSpacing: 1.2, marginBottom: 3, textTransform: "uppercase"
                                    }}>{k}</div>
                                    <div style={{ color: C.text, fontSize: 12 }}>{v || "—"}</div>
                                </div>
                            ))}
                        </div>
                        <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 14 }}>
                            <div style={{
                                color: C.textD, fontSize: 8, fontFamily: "'DM Mono',monospace",
                                letterSpacing: 1.2, marginBottom: 5, textTransform: "uppercase"
                            }}>Description</div>
                            <div style={{ color: C.textM, fontSize: 12, lineHeight: 1.7 }}>{f.desc || "—"}</div>
                        </div>
                    </div>
                    <div style={{
                        background: `${C.gold}07`, border: `1px solid ${C.gold}20`, borderRadius: 5,
                        padding: 12, marginBottom: 20
                    }}>
                        <p style={{ color: C.textM, fontSize: 10, fontFamily: "'DM Mono',monospace", margin: 0, lineHeight: 1.8 }}>
                            By submitting, Officer {officer.name} ({officer.badge}) certifies this information is accurate. A unique case number will be generated.
                        </p>
                    </div>
                    <div className="mobile-action-row" style={{ display: "flex", gap: 12 }}>
                        <Btn onClick={done}>File Complaint Officially</Btn>
                        <Btn variant="ghost" onClick={() => setStep(3)}>Back</Btn>
                    </div>
                </div>
            )}
        </Modal>
    );
}

/* ══════════════════════════════════════════════════════════════
   DASHBOARD
══════════════════════════════════════════════════════════════ */
function Dashboard({ officer, workspaceScope, cases, officers, suspects, arrests, evidence, victims, witnesses, onComplaint }) {
    const open = cases.filter(c => c.status === "Open").length;
    const active = cases.filter(c => c.status === "Under Investigation").length;
    const closed = cases.filter(c => c.status === "Closed").length;
    const crit = cases.filter(c => c.priority === "Critical").length;
    const custody = suspects.filter(s => s.arrested).length;

    const byType = {};
    cases.forEach(c => { byType[c.type] = (byType[c.type] || 0) + 1; });
    const typeArr = Object.entries(byType).sort((a, b) => b[1] - a[1]);
    const maxT = Math.max(...typeArr.map(x => x[1]), 1);
    const COLS = [C.red, C.amberL, C.blueL, C.greenL, C.slateL, C.gold, C.textM];
    const priorityQueue = [...cases]
        .sort((a, b) => {
            const priorityWeight = { Critical: 4, High: 3, Normal: 2, Low: 1 };
            return (priorityWeight[b.priority] || 0) - (priorityWeight[a.priority] || 0);
        })
        .slice(0, 5);

    return (
        <div>
            {/* Header */}
            <div className="fu dashboard-head" style={{
                display: "flex", justifyContent: "space-between", alignItems: "flex-start",
                marginBottom: 28, paddingBottom: 20, borderBottom: `1px solid ${C.border}`
            }}>
                <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                        <div style={{
                            width: 6, height: 6, borderRadius: "50%", background: C.greenL,
                            animation: "pulseDot 1.8s ease-in-out infinite"
                        }} />
                        <span style={{
                            color: C.textD, fontSize: 9, fontFamily: "'DM Mono',monospace",
                            letterSpacing: 2, textTransform: "uppercase"
                        }}>
                            Live — Command Dashboard — Manav Rachna PD
                        </span>
                    </div>
                    <h2 style={{
                        fontFamily: "'Playfair Display',serif", fontSize: 30, fontWeight: 700,
                        color: C.white, letterSpacing: -.3, margin: 0
                    }}>Operations Overview</h2>
                    <p style={{ color: C.textM, fontSize: 11, marginTop: 5, fontFamily: "'DM Mono',monospace" }}>
                        {officer?.dept || "Officer Workspace"} · {cases.length} accessible cases
                    </p>
                </div>
                <div className="dashboard-head-meta" style={{ textAlign: "right", display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-end" }}>
                    <ScopeBadge scope={workspaceScope} />
                    <LiveClock />
                    <div style={{ color: C.textD, fontSize: 9, fontFamily: "'DM Mono',monospace" }}>
                        {new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                    </div>
                    {onComplaint && <Btn onClick={onComplaint}>File Complaint</Btn>}
                </div>
            </div>

            {/* Stats — 6 cards */}
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 22 }}>
                {[
                    ["Total Cases", cases.length, C.blueL, `${open} open`],
                    ["Investigations", active, C.amberL, "active"],
                    ["Critical", crit, C.red, "urgent"],
                    ["Officers", officers.length, C.gold, "enrolled"],
                    ["Arrests", arrests.length, C.greenL, `${custody} in custody`],
                    ["Evidence", evidence.length, C.slateL, "items logged"],
                ].map(([label, val, col, sub], i) => (
                    <div key={label} className="card-h fu"
                        style={{
                            animationDelay: `${i * .06}s`, flex: 1, minWidth: 130,
                            background: `linear-gradient(140deg,${C.card},${C.cardB})`,
                            border: `1px solid ${C.border}`, borderLeft: `2px solid ${col}`,
                            borderRadius: 6, padding: "20px 22px", position: "relative", overflow: "hidden"
                        }}>
                        <div style={{
                            position: "absolute", top: 0, right: 0, bottom: 0, width: 60,
                            background: `linear-gradient(to left,${col}06,transparent)`, pointerEvents: "none"
                        }} />
                        <div style={{
                            color: C.textD, fontSize: 8, fontWeight: 500, letterSpacing: 2,
                            textTransform: "uppercase", fontFamily: "'DM Mono',monospace", marginBottom: 8
                        }}>{label}</div>
                        <div style={{ color: col, fontFamily: "'Playfair Display',serif", fontSize: 36, fontWeight: 700, lineHeight: 1 }}>
                            <AnimNum val={val} />
                        </div>
                        <div style={{ color: C.textD, fontSize: 9, marginTop: 6, fontFamily: "'DM Mono',monospace" }}>{sub}</div>
                    </div>
                ))}
            </div>

            {/* Three chart panels */}
            <div className="dashboard-grid-3" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, marginBottom: 18 }}>

                {/* Status */}
                <div className="card-h fu2" style={{
                    background: `linear-gradient(140deg,${C.card},${C.cardB})`,
                    border: `1px solid ${C.border}`, borderRadius: 6, padding: 22
                }}>
                    <div style={{
                        fontFamily: "'Playfair Display',serif", fontWeight: 600, fontSize: 15,
                        color: C.white, marginBottom: 18
                    }}>Case Status</div>
                    {[["Open", open, C.amberL], ["Investigating", active, C.blueL], ["Closed", closed, C.textD]].map(([s, n, col]) => (
                        <div key={s} style={{ marginBottom: 14 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                                <span style={{ color: C.textM, fontSize: 10, fontFamily: "'DM Mono',monospace" }}>{s}</span>
                                <span style={{ color: col, fontWeight: 600, fontSize: 11, fontFamily: "'DM Mono',monospace" }}>{n}</span>
                            </div>
                            <ProgressBar pct={cases.length ? n / cases.length * 100 : 0} color={col} />
                        </div>
                    ))}
                </div>

                {/* Crime Types */}
                <div className="card-h fu3" style={{
                    background: `linear-gradient(140deg,${C.card},${C.cardB})`,
                    border: `1px solid ${C.border}`, borderRadius: 6, padding: 22
                }}>
                    <div style={{
                        fontFamily: "'Playfair Display',serif", fontWeight: 600, fontSize: 15,
                        color: C.white, marginBottom: 18
                    }}>Crime Distribution</div>
                    {typeArr.slice(0, 6).map(([type, cnt], i) => (
                        <div key={type} style={{ marginBottom: 11 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                                <span style={{ color: C.textM, fontSize: 9, fontFamily: "'DM Mono',monospace" }}>{type}</span>
                                <span style={{ color: COLS[i], fontWeight: 600, fontSize: 9, fontFamily: "'DM Mono',monospace" }}>{cnt}</span>
                            </div>
                            <ProgressBar pct={cnt / maxT * 100} color={COLS[i]} />
                        </div>
                    ))}
                </div>

                {/* Quick Intel */}
                <div className="card-h fu4" style={{
                    background: `linear-gradient(140deg,${C.card},${C.cardB})`,
                    border: `1px solid ${C.border}`, borderRadius: 6, padding: 22
                }}>
                    <div style={{
                        fontFamily: "'Playfair Display',serif", fontWeight: 600, fontSize: 15,
                        color: C.white, marginBottom: 18
                    }}>Intelligence Summary</div>
                    {[
                        ["Suspects Registered", suspects.length, C.amberL],
                        ["In Custody", custody, C.greenL],
                        ["At Large", suspects.length - custody, C.red],
                        ["Victims Recorded", victims.length, C.blueL],
                        ["Witnesses Logged", witnesses.length, C.slateL],
                    ].map(([label, val, col]) => (
                        <div key={label} style={{
                            display: "flex", justifyContent: "space-between", alignItems: "center",
                            padding: "8px 0", borderBottom: `1px solid ${C.border}18`
                        }}>
                            <span style={{ color: C.textM, fontSize: 10, fontFamily: "'DM Mono',monospace" }}>{label}</span>
                            <span style={{ color: col, fontWeight: 600, fontFamily: "'DM Mono',monospace", fontSize: 14 }}>{val}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="dashboard-grid-2" style={{ display: "grid", gridTemplateColumns: "1.2fr .8fr", gap: 14 }}>
                <div className="fu5" style={{
                    background: `linear-gradient(140deg,${C.card},${C.cardB})`,
                    border: `1px solid ${C.border}`, borderRadius: 6, overflow: "hidden"
                }}>
                    <div style={{
                        padding: "14px 22px", borderBottom: `1px solid ${C.border}`,
                        display: "flex", justifyContent: "space-between", alignItems: "center"
                    }}>
                        <span style={{ fontFamily: "'Playfair Display',serif", fontWeight: 600, fontSize: 15, color: C.white }}>
                            Recent Cases
                        </span>
                        <span style={{ color: C.textD, fontSize: 8, fontFamily: "'DM Mono',monospace", letterSpacing: 1 }}>
                            SHOWING {Math.min(6, cases.length)}/{cases.length}
                        </span>
                    </div>
                    <DataTable cols={["Case Number", "Title", "Type", "Status", "Priority", "Lead Officer", "Date"]}
                        rows={cases.slice(0, 6)}
                        renderRow={c => [
                            <Td key="n" mono><span style={{ color: C.gold, fontWeight: 600 }}>{c.num}</span></Td>,
                            <Td key="t"><span style={{ fontWeight: 500, fontSize: 12 }}>{c.title}</span></Td>,
                            <Td key="ty"><span style={{ color: C.textM }}>{c.type}</span></Td>,
                            <Td key="s"><StatusPill label={c.status} color={STATUS_C[c.status]} /></Td>,
                            <Td key="p"><Badge label={c.priority} color={PRI_C[c.priority]} /></Td>,
                            <Td key="o"><span style={{ color: C.text, fontSize: 12 }}>{c.officer}</span></Td>,
                            <Td key="d" mono><span style={{ color: C.textD, fontSize: 10 }}>{c.date}</span></Td>,
                        ]} />
                </div>

                <div className="fu6" style={{
                    background: `linear-gradient(140deg,${C.card},${C.cardB})`,
                    border: `1px solid ${C.border}`, borderRadius: 6, padding: 22
                }}>
                    <div style={{
                        display: "flex", justifyContent: "space-between", alignItems: "center",
                        marginBottom: 18
                    }}>
                        <span style={{ fontFamily: "'Playfair Display',serif", fontWeight: 600, fontSize: 15, color: C.white }}>
                            Operational Focus
                        </span>
                        <Badge label={`${crit} critical`} color={crit ? C.red : C.textD} />
                    </div>
                    <div style={{ display: "grid", gap: 10 }}>
                        {priorityQueue.map((entry) => (
                            <div key={entry.id} style={{
                                padding: "12px 14px",
                                borderRadius: 5,
                                background: `${C.surface}d0`,
                                border: `1px solid ${C.border}`
                            }}>
                                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 6 }}>
                                    <span style={{ color: C.gold, fontFamily: "'DM Mono',monospace", fontSize: 9 }}>{entry.num}</span>
                                    <Badge label={entry.priority} color={PRI_C[entry.priority] || C.textD} />
                                </div>
                                <div style={{ color: C.white, fontSize: 12, fontWeight: 600, marginBottom: 5 }}>{entry.title}</div>
                                <div style={{ color: C.textM, fontSize: 10, lineHeight: 1.6 }}>
                                    {entry.type} · {entry.loc}
                                </div>
                            </div>
                        ))}
                        {!priorityQueue.length && (
                            <div style={{ color: C.textD, fontSize: 11, fontFamily: "'DM Mono',monospace" }}>
                                No active case priorities in the current workspace.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ══════════════════════════════════════════════════════════════
   CASES
══════════════════════════════════════════════════════════════ */
function CasesModule({ cases, officers, onSaveCase, onDeleteCase, canEdit, insights, focusRecord, clearFocus }) {
    const [show, setShow] = useState(false);
    const [ed, setEd] = useState(null);
    const [selectedCaseNum, setSelectedCaseNum] = useState("");
    const [filt, setFilt] = useState({ status: "", priority: "", q: "", sort: "urgency" });
    const blank = { num: "", title: "", desc: "", status: "Open", priority: "Normal", date: "", type: "Theft", officer: "", loc: "" };
    const [f, setF] = useState(blank);
    const U = (k, v) => setF(x => ({ ...x, [k]: v }));

    const sourceRows = insights?.enrichedCases?.length
        ? insights.enrichedCases
        : cases.map((item) => ({ ...item, counts: { suspects: 0, evidence: 0, arrests: 0, victims: 0, witnesses: 0 }, urgency: PRIORITY_WEIGHT[item.priority] * 20, stale: false, summary: item.desc || item.title }));

    useEffect(() => {
        if (focusRecord?.tab !== "cases" || !focusRecord.target) return;
        setFilt((current) => ({ ...current, q: focusRecord.target }));
        setSelectedCaseNum(focusRecord.target);
        clearFocus?.();
    }, [focusRecord, clearFocus]);

    let rows = sourceRows.filter((item) => {
        const query = filt.q.trim().toLowerCase();
        return (!filt.status || item.status === filt.status) &&
            (!filt.priority || item.priority === filt.priority) &&
            (!query || [item.title, item.num, item.type, item.officer, item.loc, item.summary].join(" ").toLowerCase().includes(query));
    });

    rows = [...rows].sort((a, b) => {
        if (filt.sort === "priority") return (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0);
        if (filt.sort === "recent") return (safeDateValue(b.updatedAt || b.date)?.getTime() || 0) - (safeDateValue(a.updatedAt || a.date)?.getTime() || 0);
        if (filt.sort === "title") return a.title.localeCompare(b.title);
        return (b.urgency || 0) - (a.urgency || 0);
    });

    useEffect(() => {
        if (!rows.length) {
            setSelectedCaseNum("");
            return;
        }
        if (!rows.some((item) => item.num === selectedCaseNum)) {
            setSelectedCaseNum(rows[0].num);
        }
    }, [rows, selectedCaseNum]);

    const selectedCase = rows.find((item) => item.num === selectedCaseNum) || rows[0] || null;
    const save = async () => {
        if (await onSaveCase(f, ed)) {
            setShow(false);
            setEd(null);
            setF(blank);
        }
    };
    const del = async (id) => { if (confirm("Delete case record?")) await onDeleteCase(id); };
    const edit = (item) => {
        setF({
            num: item.num,
            title: item.title,
            desc: item.desc || "",
            status: item.status,
            priority: item.priority,
            date: item.date || "",
            type: item.type,
            officer: item.officer,
            loc: item.loc,
        });
        setEd(item.id);
        setShow(true);
    };

    const summary = insights?.summary || {
        openCases: rows.filter((item) => item.status === "Open").length,
        activeCases: rows.filter((item) => item.status === "Under Investigation").length,
        criticalCases: rows.filter((item) => item.priority === "Critical" && item.status !== "Closed").length,
        staleCases: rows.filter((item) => item.stale).length,
    };

    return (
        <div>
            <SectionHead
                title="Cases Registry"
                sub={`${rows.length} operational case files visible in the current scope`}
                cta={canEdit ? <Btn onClick={() => { setF(blank); setEd(null); setShow(true); }}>Register Case</Btn> : null}
            />

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 18 }}>
                <SignalCard label="Open" value={summary.openCases} sub="Fresh cases waiting for movement" color={C.amberL} />
                <SignalCard label="Investigating" value={summary.activeCases} sub="Active investigative workload" color={C.blueL} />
                <SignalCard label="Critical" value={summary.criticalCases} sub="Highest-priority records" color={C.redL} />
                <SignalCard label="Stale" value={summary.staleCases} sub="Open cases older than 3 weeks" color={C.goldL} />
            </div>

            <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
                {["", "Open", "Under Investigation", "Closed", "Cold", "Referred"].map((status) => (
                    <FilterChip
                        key={status || "all"}
                        label={status || "All statuses"}
                        active={filt.status === status}
                        onClick={() => setFilt((current) => ({ ...current, status }))}
                        color={status ? (STATUS_C[status] || C.goldL) : C.goldL}
                    />
                ))}
            </div>

            <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
                <input
                    className="fi-f"
                    placeholder="Search title, case number, offence type, location, or officer..."
                    value={filt.q}
                    onChange={e => setFilt(current => ({ ...current, q: e.target.value }))}
                    style={{
                        flex: 1,
                        minWidth: 240,
                        background: C.surface,
                        border: `1px solid ${C.border}`,
                        borderRadius: 10,
                        padding: "11px 13px",
                        color: C.text,
                        fontSize: 12
                    }}
                />
                <select className="fi-f" value={filt.priority}
                    onChange={e => setFilt(current => ({ ...current, priority: e.target.value }))}
                    style={{
                        background: C.surface,
                        border: `1px solid ${C.border}`,
                        borderRadius: 10,
                        padding: "11px 13px",
                        color: filt.priority ? C.text : C.textM,
                        fontSize: 12
                    }}>
                    {["", "Low", "Normal", "High", "Critical"].map((option) => <option key={option} value={option}>{option || "All priorities"}</option>)}
                </select>
                <select className="fi-f" value={filt.sort}
                    onChange={e => setFilt(current => ({ ...current, sort: e.target.value }))}
                    style={{
                        background: C.surface,
                        border: `1px solid ${C.border}`,
                        borderRadius: 10,
                        padding: "11px 13px",
                        color: C.text,
                        fontSize: 12
                    }}>
                    <option value="urgency">Sort by heat</option>
                    <option value="recent">Sort by recent activity</option>
                    <option value="priority">Sort by priority</option>
                    <option value="title">Sort alphabetically</option>
                </select>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 14 }}>
                <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden" }}>
                    <DataTable
                        cols={["Case No.", "Title", "Status", "Priority", "Heat", "Linked", "Actions"]}
                        rows={rows}
                        renderRow={item => [
                            <Td key="n" mono><span style={{ color: C.gold, fontWeight: 600 }}>{item.num}</span></Td>,
                            <Td key="t">
                                <button onClick={() => setSelectedCaseNum(item.num)} style={{ background: "transparent", border: "none", padding: 0, color: "inherit", textAlign: "left", cursor: "pointer" }}>
                                    <div style={{ color: C.white, fontWeight: 600, marginBottom: 4 }}>{item.title}</div>
                                    <div style={{ color: C.textD, fontSize: 10 }}>{item.type} · {item.loc}</div>
                                </button>
                            </Td>,
                            <Td key="s"><StatusPill label={item.status} color={STATUS_C[item.status]} /></Td>,
                            <Td key="p"><Badge label={item.priority} color={PRI_C[item.priority]} /></Td>,
                            <Td key="h"><Badge label={`${item.urgency}`} color={item.urgency >= 75 ? C.redL : item.urgency >= 55 ? C.amberL : C.blueL} /></Td>,
                            <Td key="l">
                                <span style={{ color: C.textM, fontSize: 11, lineHeight: 1.5 }}>
                                    {item.counts.suspects}S · {item.counts.evidence}E · {item.counts.witnesses}W
                                </span>
                            </Td>,
                            <Td key="a"><div style={{ display: "flex", gap: 8 }}>
                                <Btn size="sm" variant="ghost" onClick={() => setSelectedCaseNum(item.num)}>Inspect</Btn>
                                {canEdit && <Btn size="sm" variant="navy" onClick={() => edit(item)}>Edit</Btn>}
                                {canEdit && <Btn size="sm" variant="danger" onClick={() => del(item.id)}>Delete</Btn>}
                            </div></Td>,
                        ]}
                    />
                </div>

                <IntelligencePanel
                    title={selectedCase ? selectedCase.title : "Case Inspector"}
                    sub={selectedCase ? `${selectedCase.num} · ${selectedCase.type} · ${selectedCase.loc}` : "Select a case to inspect its operational context"}
                    action={selectedCase ? <Badge label={`Heat ${selectedCase.urgency}`} color={selectedCase.urgency >= 75 ? C.redL : selectedCase.urgency >= 55 ? C.amberL : C.blueL} /> : null}
                >
                    {selectedCase ? (
                        <div style={{ display: "grid", gap: 16 }}>
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
                                {[
                                    ["Status", selectedCase.status, STATUS_C[selectedCase.status] || C.textD],
                                    ["Priority", selectedCase.priority, PRI_C[selectedCase.priority] || C.textD],
                                    ["Lead Officer", selectedCase.officer, C.goldL],
                                    ["Officer Role", selectedCase.role || "Assigned", C.blueL],
                                ].map(([label, value, color]) => (
                                    <div key={label} style={{ background: `${C.surface}cc`, border: `1px solid ${C.border}`, borderRadius: 8, padding: "11px 12px" }}>
                                        <div style={{ color: C.textD, fontSize: 8, letterSpacing: 1.2, textTransform: "uppercase", fontFamily: "'DM Mono',monospace", marginBottom: 5 }}>{label}</div>
                                        <div style={{ color, fontSize: 12, fontWeight: 600 }}>{value}</div>
                                    </div>
                                ))}
                            </div>

                            <div style={{ background: `${C.surface}cc`, border: `1px solid ${C.border}`, borderRadius: 8, padding: "14px 15px" }}>
                                <div style={{ color: C.textD, fontSize: 8, letterSpacing: 1.2, textTransform: "uppercase", fontFamily: "'DM Mono',monospace", marginBottom: 7 }}>Narrative</div>
                                <div style={{ color: C.textM, fontSize: 12, lineHeight: 1.7 }}>{selectedCase.summary}</div>
                            </div>

                            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10 }}>
                                {[
                                    ["Suspects", selectedCase.counts.suspects],
                                    ["Evidence", selectedCase.counts.evidence],
                                    ["Arrests", selectedCase.counts.arrests],
                                    ["Victims", selectedCase.counts.victims],
                                    ["Witnesses", selectedCase.counts.witnesses],
                                    ["Case Age", `${selectedCase.ageDays || 0}d`],
                                ].map(([label, value]) => (
                                    <div key={label} style={{ background: `${C.surface}cc`, border: `1px solid ${C.border}`, borderRadius: 8, padding: "12px 10px", textAlign: "center" }}>
                                        <div style={{ color: C.textD, fontSize: 8, letterSpacing: 1.2, textTransform: "uppercase", fontFamily: "'DM Mono',monospace", marginBottom: 6 }}>{label}</div>
                                        <div style={{ color: C.white, fontFamily: "'Playfair Display',serif", fontSize: 24, lineHeight: 1 }}>{value}</div>
                                    </div>
                                ))}
                            </div>

                            <div style={{ background: `${selectedCase.stale ? C.amberL : C.blueL}12`, border: `1px solid ${(selectedCase.stale ? C.amberL : C.blueL)}25`, borderRadius: 8, padding: "13px 14px" }}>
                                <div style={{ color: selectedCase.stale ? C.amberL : C.blueL, fontSize: 9, letterSpacing: 1.2, textTransform: "uppercase", fontFamily: "'DM Mono',monospace", marginBottom: 6 }}>
                                    Recommended next move
                                </div>
                                <div style={{ color: C.textM, fontSize: 12, lineHeight: 1.7 }}>
                                    {selectedCase.priority === "Critical"
                                        ? "Escalate review, verify assigned resources, and ensure the latest evidence and witness actions are moving today."
                                        : selectedCase.stale
                                            ? "This case has cooled operationally. Re-open the evidence trail, verify witness status, and confirm whether reassignment is needed."
                                            : "Case activity looks healthy. Keep evidence, witness follow-up, and arrest posture aligned with the current objective."}
                                </div>
                            </div>

                            <div style={{ color: C.textD, fontSize: 10, fontFamily: "'DM Mono',monospace", lineHeight: 1.8 }}>
                                Incident date: {formatDateLabel(selectedCase.date)}<br />
                                Last operational update: {formatDateLabel(selectedCase.updatedAt || selectedCase.reportedDate || selectedCase.date)}<br />
                                Access role: {selectedCase.role || "Assigned"}
                            </div>
                        </div>
                    ) : (
                        <div style={{ color: C.textD, fontSize: 11, fontFamily: "'DM Mono',monospace" }}>
                            No records match the current filters.
                        </div>
                    )}
                </IntelligencePanel>
            </div>

            {show && canEdit && (
                <Modal title={ed ? "Edit Case" : "Register Case"} sub="Manav Rachna Police Department" onClose={() => { setShow(false); setEd(null); }}>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                        <Inp label="Case Number" required value={f.num} onChange={v => U("num", v)} placeholder="MRP/2024/XXX" />
                        <Inp label="Incident Date" type="date" value={f.date} onChange={v => U("date", v)} />
                    </div>
                    <Inp label="Case Title" required value={f.title} onChange={v => U("title", v)} placeholder="Descriptive title" />
                    <Txta label="Case Narrative" value={f.desc} onChange={v => U("desc", v)} placeholder="What happened, who is involved, and what needs attention next?" rows={4} />
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                        <Sel label="Offence Type" required value={f.type} onChange={v => U("type", v)}
                            opts={["Murder", "Robbery", "Cybercrime", "Narcotics", "Financial Fraud", "Theft", "Extortion", "Traffic Offence", "Assault", "Other"]} />
                        <Sel label="Status" value={f.status} onChange={v => U("status", v)}
                            opts={["Open", "Under Investigation", "Closed", "Cold", "Referred"]} />
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                        <Sel label="Priority" value={f.priority} onChange={v => U("priority", v)} opts={["Low", "Normal", "High", "Critical"]} />
                        <Sel label="Lead Officer" value={f.officer} onChange={v => U("officer", v)} opts={[{ v: "", l: "Select officer" }, ...officers.map((o) => ({ v: o.name, l: `${o.name} - ${RANKS[o.rank]?.short || o.rank}` }))]} />
                    </div>
                    <Inp label="Location" value={f.loc} onChange={v => U("loc", v)} placeholder="Incident address" />
                    <div className="mobile-action-row" style={{ display: "flex", gap: 12, marginTop: 8 }}>
                        <Btn onClick={save}>Save Record</Btn>
                        <Btn variant="ghost" onClick={() => { setShow(false); setEd(null); }}>Cancel</Btn>
                    </div>
                </Modal>
            )}
        </div>
    );
}

/* ══════════════════════════════════════════════════════════════
   OFFICERS
══════════════════════════════════════════════════════════════ */
function OfficersModule({ officers, onSaveOfficer, onDeleteOfficer, canEdit }) {
    const [show, setShow] = useState(false);
    const [ed, setEd] = useState(null);
    const [filt, setFilt] = useState({ q: "", status: "" });
    const blank = { badge: "", name: "", rank: "Inspector", status: "Active", email: "", phone: "", since: "", cases: 0 };
    const [f, setF] = useState(blank);
    const U = (k, v) => setF(x => ({ ...x, [k]: v }));
    const rows = officers.filter((o) =>
        (!filt.status || o.status === filt.status) &&
        (!filt.q ||
            o.name.toLowerCase().includes(filt.q.toLowerCase()) ||
            o.badge.toLowerCase().includes(filt.q.toLowerCase()) ||
            o.rank.toLowerCase().includes(filt.q.toLowerCase()))
    );

    const save = async () => {
        if (await onSaveOfficer(f, ed)) {
            setShow(false); setEd(null); setF(blank);
        }
    };
    const del = async (id) => { if (confirm("Remove officer?")) await onDeleteOfficer(id); };
    const edit = o => { setF({ ...o }); setEd(o.id); setShow(true); };

    return (
        <div>
            <SectionHead title="Officers Roster"
                sub={`${rows.length} visible — ${officers.filter(o => o.status === "Active").length} on active duty`}
                cta={canEdit ? <Btn onClick={() => { setF(blank); setEd(null); setShow(true); }}>Enrol Officer</Btn> : null} />

            <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
                <input className="fi-f" placeholder="Search badge, name, or rank..."
                    value={filt.q} onChange={e => setFilt((x) => ({ ...x, q: e.target.value }))}
                    style={{
                        flex: 1, minWidth: 220, background: C.surface, border: `1px solid ${C.border}`,
                        borderRadius: 5, padding: "9px 13px", color: C.text, fontSize: 12
                    }} />
                <select className="fi-f" value={filt.status}
                    onChange={e => setFilt((x) => ({ ...x, status: e.target.value }))}
                    style={{
                        background: C.surface, border: `1px solid ${C.border}`, borderRadius: 5,
                        padding: "9px 13px", color: filt.status ? C.text : C.textM, fontSize: 12
                    }}>
                    {["", "Active", "Suspended", "Retired", "Deceased"].map((option) => (
                        <option key={option} value={option}>{option || "All statuses"}</option>
                    ))}
                </select>
            </div>

            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 6, overflow: "hidden" }}>
                <DataTable cols={["Badge", "Officer", "Rank", "Status", "Email", "Phone", "Cases", "Actions"]} rows={rows}
                    renderRow={o => {
                        const meta = RANKS[o.rank] || RANKS["Constable"];
                        const init = o.name.split(" ").map(n => n[0]).join("").slice(0, 2);
                        return [
                            <Td key="b" mono><span style={{ color: C.gold, fontWeight: 600 }}>{o.badge}</span></Td>,
                            <Td key="n">
                                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                    <div style={{
                                        width: 30, height: 30, borderRadius: 4, background: `${meta.color}15`,
                                        border: `1px solid ${meta.color}35`, display: "flex", alignItems: "center",
                                        justifyContent: "center", fontSize: 10, fontWeight: 700, color: meta.color,
                                        fontFamily: "'DM Mono',monospace", flexShrink: 0
                                    }}>{init}</div>
                                    <span style={{ fontWeight: 500 }}>{o.name}</span>
                                </div>
                            </Td>,
                            <Td key="r"><Badge label={meta.short} color={meta.color} /></Td>,
                            <Td key="s"><StatusPill label={o.status} color={o.status === "Active" ? C.greenL : C.textD} /></Td>,
                            <Td key="e" mono><span style={{ color: C.textM, fontSize: 10 }}>{o.email}</span></Td>,
                            <Td key="p" mono><span style={{ color: C.textM, fontSize: 10 }}>{o.phone}</span></Td>,
                            <Td key="c"><span style={{ color: C.amberL, fontWeight: 600, fontFamily: "'DM Mono',monospace" }}>{o.cases}</span></Td>,
                            <Td key="a"><div style={{ display: "flex", gap: 8 }}>
                                {canEdit && <Btn size="sm" variant="navy" onClick={() => edit(o)}>Edit</Btn>}
                                {canEdit && <Btn size="sm" variant="danger" onClick={() => del(o.id)}>Remove</Btn>}
                            </div></Td>,
                        ];
                    }} />
            </div>

            {show && canEdit && (
                <Modal title={ed ? "Edit Officer" : "Enrol Officer"} onClose={() => { setShow(false); setEd(null); }}>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                        <Inp label="Badge Number" required value={f.badge} onChange={v => U("badge", v)} placeholder="MRP00X" />
                        <Sel label="Status" value={f.status} onChange={v => U("status", v)} opts={["Active", "Suspended", "Retired", "Deceased"]} />
                    </div>
                    <Inp label="Full Name" required value={f.name} onChange={v => U("name", v)} placeholder="Full legal name" />
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                        <Sel label="Rank" value={f.rank} onChange={v => U("rank", v)}
                            opts={["Constable", "Head Constable", "Sub-Inspector", "Inspector", "Deputy Superintendent", "Superintendent", "Commissioner"]} />
                        <Inp label="Date of Enrolment" type="date" value={f.since} onChange={v => U("since", v)} />
                    </div>
                    <Inp label="Official Email" value={f.email} onChange={v => U("email", v)} placeholder="badge@mrp.gov.in" />
                    <Inp label="Contact Number" value={f.phone} onChange={v => U("phone", v)} placeholder="10-digit number" />
                    <div className="mobile-action-row" style={{ display: "flex", gap: 12, marginTop: 8 }}>
                        <Btn onClick={save}>Save</Btn>
                        <Btn variant="ghost" onClick={() => { setShow(false); setEd(null); }}>Cancel</Btn>
                    </div>
                </Modal>
            )}
        </div>
    );
}

/* ══════════════════════════════════════════════════════════════
   SUSPECTS
══════════════════════════════════════════════════════════════ */
function SuspectsModule({ suspects, onSaveSuspect, onDeleteSuspect, canEdit }) {
    const [show, setShow] = useState(false);
    const [ed, setEd] = useState(null);
    const [filt, setFilt] = useState({ q: "", status: "", threat: "" });
    const blank = { name: "", caseNum: "", alias: "", threat: "Medium", arrested: false, phone: "", desc: "", history: "" };
    const [f, setF] = useState(blank);
    const U = (k, v) => setF(x => ({ ...x, [k]: v }));
    const rows = suspects.filter((s) =>
        (!filt.status ||
            (filt.status === "custody" && s.arrested) ||
            (filt.status === "at-large" && !s.arrested)) &&
        (!filt.threat || s.threat === filt.threat) &&
        (!filt.q ||
            s.name.toLowerCase().includes(filt.q.toLowerCase()) ||
            s.alias.toLowerCase().includes(filt.q.toLowerCase()) ||
            s.threat.toLowerCase().includes(filt.q.toLowerCase()) ||
            s.phone.toLowerCase().includes(filt.q.toLowerCase()) ||
            s.desc.toLowerCase().includes(filt.q.toLowerCase()) ||
            s.history.toLowerCase().includes(filt.q.toLowerCase()) ||
            (s.caseNums || []).some((caseNum) => caseNum.toLowerCase().includes(filt.q.toLowerCase())))
    );
    const highRiskCount = suspects.filter((s) => ["High", "Extreme"].includes(s.threat)).length;

    const save = async () => {
        if (!String(f.caseNum || "").trim()) {
            alert("Case Number is required to link the suspect.");
            return;
        }

        if (await onSaveSuspect(f, ed)) {
            setShow(false); setEd(null); setF(blank);
        }
    };
    const del = async (id) => { if (confirm("Delete record?")) await onDeleteSuspect(id); };
    const edit = s => { setF({ ...s }); setEd(s.id); setShow(true); };

    return (
        <div>
            <SectionHead title="Suspects Database"
                sub={`${rows.length} visible — ${suspects.filter(s => s.arrested).length} in custody — ${suspects.filter(s => !s.arrested).length} at large`}
                cta={canEdit ? <Btn onClick={() => { setF(blank); setEd(null); setShow(true); }}>Add Suspect</Btn> : null} />
            <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
                <MiniStat label="Visible" value={rows.length} tone={C.blueL} sub="Current workspace results" />
                <MiniStat label="In Custody" value={suspects.filter(s => s.arrested).length} tone={C.greenL} sub="Arrest executed" />
                <MiniStat label="At Large" value={suspects.filter(s => !s.arrested).length} tone={C.redL} sub="Requires field attention" />
                <MiniStat label="High Risk" value={highRiskCount} tone={C.amberL} sub="High or extreme threat" />
            </div>
            <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
                <ToolbarInput
                    placeholder="Search suspect, alias, case, description, or phone..."
                    value={filt.q}
                    onChange={(value) => setFilt((x) => ({ ...x, q: value }))}
                />
                <ToolbarSelect
                    value={filt.status}
                    onChange={(value) => setFilt((x) => ({ ...x, status: value }))}
                    options={[
                        { v: "", l: "All statuses" },
                        { v: "custody", l: "In custody" },
                        { v: "at-large", l: "At large" },
                    ]}
                />
                <ToolbarSelect
                    value={filt.threat}
                    onChange={(value) => setFilt((x) => ({ ...x, threat: value }))}
                    options={[{ v: "", l: "All threat levels" }, "Unknown", "Low", "Medium", "High", "Extreme"]}
                    minWidth={170}
                />
            </div>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 6, overflow: "hidden" }}>
                <DataTable cols={["Suspect", "Linked Case", "Threat", "Status", "Field Intel", "Contact", "Actions"]} rows={rows}
                    empty="No suspects match the current filters."
                    renderRow={s => [
                        <Td key="n">
                            <div style={{ display: "grid", gap: 4 }}>
                                <span style={{ fontWeight: 500 }}>{s.name}</span>
                                <span style={{ color: C.textD, fontSize: 10, fontStyle: s.alias ? "italic" : "normal" }}>
                                    {s.alias ? `Alias: ${s.alias}` : "No alias recorded"}
                                </span>
                            </div>
                        </Td>,
                        <Td key="c"><CaseTags items={s.caseNums} /></Td>,
                        <Td key="t"><Badge label={s.threat} color={THREAT_C[s.threat]} /></Td>,
                        <Td key="s">
                            {s.arrested
                                ? <StatusPill label="In Custody" color={C.greenL} />
                                : <span className="at-large" style={{
                                    display: "inline-flex", alignItems: "center", gap: 5,
                                    border: "1px solid", borderRadius: 3, padding: "2px 9px", fontSize: 9, fontWeight: 600,
                                    fontFamily: "'DM Mono',monospace", letterSpacing: .6, color: C.redL, textTransform: "uppercase"
                                }}>
                                    At Large
                                </span>}
                        </Td>,
                        <Td key="d">
                            <div style={{ display: "grid", gap: 5 }}>
                                <TextSnippet text={s.desc} fallback="Physical description unavailable." limit={76} />
                                <TextSnippet text={s.history} fallback="No criminal history recorded." limit={70} />
                            </div>
                        </Td>,
                        <Td key="p" mono>
                            <div style={{ display: "grid", gap: 4 }}>
                                <span style={{ color: s.phone ? C.textM : C.textD, fontSize: 11 }}>{s.phone || "No contact logged"}</span>
                                <span style={{ color: C.textD, fontSize: 9 }}>
                                    {s.arrestDate ? `Arrest date ${formatDateLabel(s.arrestDate)}` : "No arrest date recorded"}
                                </span>
                            </div>
                        </Td>,
                        <Td key="a"><div style={{ display: "flex", gap: 8 }}>
                            {canEdit && <Btn size="sm" variant="navy" onClick={() => edit(s)}>Edit</Btn>}
                            {canEdit && <Btn size="sm" variant="danger" onClick={() => del(s.id)}>Delete</Btn>}
                        </div></Td>,
                    ]} />
            </div>
            {show && canEdit && (
                <Modal title={ed ? "Edit Suspect" : "Add Suspect"} sub="Link each suspect to an active case" onClose={() => { setShow(false); setEd(null); }}>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                        <Inp label="Full Name" required value={f.name} onChange={v => U("name", v)} placeholder="Legal full name" />
                        <Inp label="Case Number" required value={f.caseNum} onChange={v => U("caseNum", v)} placeholder="MRP/2024/XXX" />
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                        <Inp label="Alias" value={f.alias} onChange={v => U("alias", v)} placeholder="Known alias" />
                        <Sel label="Threat Level" value={f.threat} onChange={v => U("threat", v)} opts={["Unknown", "Low", "Medium", "High", "Extreme"]} />
                        <Inp label="Phone" value={f.phone} onChange={v => U("phone", v)} placeholder="If known" />
                    </div>
                    <Txta label="Physical Description" value={f.desc} onChange={v => U("desc", v)} placeholder="Height, build, marks, scars..." rows={3} />
                    <Txta label="Criminal History" value={f.history} onChange={v => U("history", v)} placeholder="Prior offences and convictions" rows={3} />
                    <div style={{ marginBottom: 14 }}>
                        <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", color: C.text, fontSize: 12 }}>
                            <input type="checkbox" checked={f.arrested} onChange={e => U("arrested", e.target.checked)}
                                style={{ accentColor: C.gold, width: 14, height: 14 }} />
                            Currently in custody
                        </label>
                    </div>
                    <div className="mobile-action-row" style={{ display: "flex", gap: 12 }}>
                        <Btn onClick={save}>Save</Btn>
                        <Btn variant="ghost" onClick={() => { setShow(false); setEd(null); }}>Cancel</Btn>
                    </div>
                </Modal>
            )}
        </div>
    );
}

/* ══════════════════════════════════════════════════════════════
   EVIDENCE
══════════════════════════════════════════════════════════════ */
function EvidenceModule({ evidence, onSaveEvidence, onDeleteEvidence, canEdit }) {
    const [show, setShow] = useState(false);
    const [ed, setEd] = useState(null);
    const [filt, setFilt] = useState({ q: "", status: "", type: "" });
    const blank = { caseNum: "", type: "Physical", desc: "", date: "", status: "Secured", storage: "", chain: "", by: "" };
    const [f, setF] = useState(blank);
    const U = (k, v) => setF(x => ({ ...x, [k]: v }));
    const rows = evidence.filter((item) =>
        (!filt.status || item.status === filt.status) &&
        (!filt.type || item.type === filt.type) &&
        (!filt.q ||
            item.caseNum.toLowerCase().includes(filt.q.toLowerCase()) ||
            item.type.toLowerCase().includes(filt.q.toLowerCase()) ||
            item.desc.toLowerCase().includes(filt.q.toLowerCase()) ||
            item.storage.toLowerCase().includes(filt.q.toLowerCase()) ||
            item.by.toLowerCase().includes(filt.q.toLowerCase()) ||
            item.chain.toLowerCase().includes(filt.q.toLowerCase()))
    );
    const securedCount = evidence.filter((item) => item.status === "Secured").length;
    const analyzedCount = evidence.filter((item) => item.status === "Analyzed").length;
    const submittedCount = evidence.filter((item) => item.status === "Submitted").length;
    const save = async () => {
        if (await onSaveEvidence(f, ed)) {
            setShow(false); setEd(null); setF(blank);
        }
    };
    const del = async (id) => { if (confirm("Delete evidence?")) await onDeleteEvidence(id); };
    const edit = e => { setF({ ...e }); setEd(e.id); setShow(true); };
    return (
        <div>
            <SectionHead title="Evidence Locker"
                sub={`${evidence.length} items logged — chain-of-custody maintained`}
                cta={canEdit ? <Btn onClick={() => { setF(blank); setEd(null); setShow(true); }}>Log Evidence</Btn> : null} />
            <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
                <MiniStat label="Visible" value={rows.length} tone={C.blueL} sub="Items in current view" />
                <MiniStat label="Secured" value={securedCount} tone={C.greenL} sub="Storage confirmed" />
                <MiniStat label="Analyzed" value={analyzedCount} tone={C.cyanL} sub="Forensic review complete" />
                <MiniStat label="Submitted" value={submittedCount} tone={C.amberL} sub="Forwarded to case file" />
            </div>
            <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
                <ToolbarInput
                    placeholder="Search case, evidence type, storage, officer, or chain notes..."
                    value={filt.q}
                    onChange={(value) => setFilt((x) => ({ ...x, q: value }))}
                />
                <ToolbarSelect
                    value={filt.status}
                    onChange={(value) => setFilt((x) => ({ ...x, status: value }))}
                    options={[{ v: "", l: "All statuses" }, "Secured", "Analyzed", "Submitted", "Released", "Destroyed"]}
                />
                <ToolbarSelect
                    value={filt.type}
                    onChange={(value) => setFilt((x) => ({ ...x, type: value }))}
                    options={[{ v: "", l: "All types" }, "Physical", "Digital", "Documentary", "Biological", "Forensic"]}
                    minWidth={170}
                />
            </div>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 6, overflow: "hidden" }}>
                <DataTable cols={["Evidence", "Case", "Collected", "Status", "Storage & Chain", "Actions"]} rows={rows}
                    empty="No evidence items match the current filters."
                    renderRow={e => [
                        <Td key="t">
                            <div style={{ display: "grid", gap: 5 }}>
                                <Badge label={e.type} color={C.slateL} />
                                <TextSnippet text={e.desc} fallback="Description pending." limit={78} />
                            </div>
                        </Td>,
                        <Td key="case" mono>
                            <div style={{ display: "grid", gap: 4 }}>
                                <span style={{ color: C.gold, fontSize: 11 }}>{e.caseNum}</span>
                                <span style={{ color: C.textD, fontSize: 9 }}>{formatRelativeAge(e.date)}</span>
                            </div>
                        </Td>,
                        <Td key="c" mono>
                            <div style={{ display: "grid", gap: 4 }}>
                                <span style={{ color: C.textD, fontSize: 10 }}>{formatDateLabel(e.date)}</span>
                                <span style={{ color: C.textM, fontSize: 10 }}>{e.by || "Collector not logged"}</span>
                            </div>
                        </Td>,
                        <Td key="s"><StatusPill label={e.status} color={EVID_SC[e.status] || C.textD} /></Td>,
                        <Td key="st">
                            <div style={{ display: "grid", gap: 5 }}>
                                <TextSnippet text={e.storage} fallback="Storage location pending." limit={54} />
                                <TextSnippet text={e.chain} fallback="No chain-of-custody notes." limit={58} />
                            </div>
                        </Td>,
                        <Td key="a"><div style={{ display: "flex", gap: 8 }}>
                            {canEdit && <Btn size="sm" variant="navy" onClick={() => edit(e)}>Edit</Btn>}
                            {canEdit && <Btn size="sm" variant="danger" onClick={() => del(e.id)}>Delete</Btn>}
                        </div></Td>,
                    ]} />
            </div>
            {show && canEdit && (
                <Modal title={ed ? "Update Evidence" : "Log Evidence"} sub="Maintain storage and chain-of-custody detail" onClose={() => { setShow(false); setEd(null); }}>
                    <Inp label="Case Number" required value={f.caseNum || ""} onChange={v => U("caseNum", v)} placeholder="MUMU-2024-001" />
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                        <Sel label="Type" value={f.type} onChange={v => U("type", v)} opts={["Physical", "Digital", "Documentary", "Biological", "Forensic"]} />
                        <Sel label="Status" value={f.status} onChange={v => U("status", v)} opts={["Secured", "Analyzed", "Submitted", "Released", "Destroyed"]} />
                    </div>
                    <Txta label="Description" value={f.desc} onChange={v => U("desc", v)} placeholder="Describe the item in detail" rows={3} />
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                        <Inp label="Date Collected" type="date" value={f.date} onChange={v => U("date", v)} />
                        <Inp label="Collected By" value={f.by} onChange={v => U("by", v)} placeholder="Officer name and badge" />
                    </div>
                    <Inp label="Storage Location" value={f.storage} onChange={v => U("storage", v)} placeholder="Room / vault / server" />
                    <Txta label="Chain of Custody Notes" value={f.chain} onChange={v => U("chain", v)} placeholder="Seal number, transfer notes, lab submission trail..." rows={3} />
                    <div className="mobile-action-row" style={{ display: "flex", gap: 12, marginTop: 8 }}>
                        <Btn onClick={save}>Save</Btn>
                        <Btn variant="ghost" onClick={() => { setShow(false); setEd(null); }}>Cancel</Btn>
                    </div>
                </Modal>
            )}
        </div>
    );
}

/* ══════════════════════════════════════════════════════════════
   ARRESTS
══════════════════════════════════════════════════════════════ */
function ArrestsModule({ arrests, onSaveArrest, onDeleteArrest, canEdit }) {
    const [show, setShow] = useState(false);
    const [ed, setEd] = useState(null);
    const [filt, setFilt] = useState({ q: "", bail: "" });
    const blank = { suspect: "", caseNum: "", date: "", charges: "", bail: "Pending", officer: "" };
    const [f, setF] = useState(blank);
    const U = (k, v) => setF(x => ({ ...x, [k]: v }));
    const rows = arrests.filter((item) =>
        (!filt.bail || item.bail === filt.bail) &&
        (!filt.q ||
            item.suspect.toLowerCase().includes(filt.q.toLowerCase()) ||
            item.caseNum.toLowerCase().includes(filt.q.toLowerCase()) ||
            item.charges.toLowerCase().includes(filt.q.toLowerCase()) ||
            item.officer.toLowerCase().includes(filt.q.toLowerCase()))
    );
    const pendingBail = arrests.filter((item) => item.bail === "Pending").length;
    const deniedBail = arrests.filter((item) => item.bail === "Denied" || item.bail === "Revoked").length;
    const grantedBail = arrests.filter((item) => item.bail === "Granted").length;
    const save = async () => {
        if (await onSaveArrest(f, ed)) {
            setShow(false); setEd(null); setF(blank);
        }
    };
    const del = async (id) => { if (confirm("Delete arrest record?")) await onDeleteArrest(id); };
    const edit = a => { setF({ ...a }); setEd(a.id); setShow(true); };
    return (
        <div>
            <SectionHead title="Arrests & Bail"
                sub={`${arrests.length} arrest records on file`}
                cta={canEdit ? <Btn onClick={() => { setF(blank); setEd(null); setShow(true); }}>Log Arrest</Btn> : null} />
            <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
                <MiniStat label="Visible" value={rows.length} tone={C.blueL} sub="Filtered arrest records" />
                <MiniStat label="Pending Bail" value={pendingBail} tone={C.amberL} sub="Awaiting hearing" />
                <MiniStat label="Bail Granted" value={grantedBail} tone={C.greenL} sub="Conditional release" />
                <MiniStat label="Bail Denied" value={deniedBail} tone={C.redL} sub="Denied or revoked" />
            </div>
            <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
                <ToolbarInput
                    placeholder="Search suspect, case number, charges, or arresting officer..."
                    value={filt.q}
                    onChange={(value) => setFilt((x) => ({ ...x, q: value }))}
                />
                <ToolbarSelect
                    value={filt.bail}
                    onChange={(value) => setFilt((x) => ({ ...x, bail: value }))}
                    options={[{ v: "", l: "All bail outcomes" }, "Pending", "Granted", "Denied", "Revoked"]}
                    minWidth={170}
                />
            </div>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 6, overflow: "hidden" }}>
                <DataTable cols={["Arrested Suspect", "Case", "Custody Event", "Charges", "Bail", "Actions"]} rows={rows}
                    empty="No arrest records match the current filters."
                    renderRow={a => [
                        <Td key="s">
                            <div style={{ display: "grid", gap: 4 }}>
                                <span style={{ fontWeight: 500 }}>{a.suspect}</span>
                                <span style={{ color: C.textD, fontSize: 10 }}>{a.officer || "Arresting officer not logged"}</span>
                            </div>
                        </Td>,
                        <Td key="c" mono>
                            <div style={{ display: "grid", gap: 4 }}>
                                <span style={{ color: C.gold, fontSize: 11 }}>{a.caseNum}</span>
                                <span style={{ color: C.textD, fontSize: 9 }}>{formatRelativeAge(a.date)}</span>
                            </div>
                        </Td>,
                        <Td key="d" mono>
                            <div style={{ display: "grid", gap: 4 }}>
                                <span style={{ color: C.textD, fontSize: 10 }}>{formatDateLabel(a.date)}</span>
                                <span style={{ color: C.textM, fontSize: 10 }}>Logged under active custody workflow</span>
                            </div>
                        </Td>,
                        <Td key="ch"><TextSnippet text={a.charges} fallback="Charges not specified." limit={92} /></Td>,
                        <Td key="b"><Badge label={a.bail} color={BAIL_C[a.bail] || C.textD} /></Td>,
                        <Td key="a"><div style={{ display: "flex", gap: 8 }}>
                            {canEdit && <Btn size="sm" variant="navy" onClick={() => edit(a)}>Edit</Btn>}
                            {canEdit && <Btn size="sm" variant="danger" onClick={() => del(a.id)}>Delete</Btn>}
                        </div></Td>,
                    ]} />
            </div>
            {show && canEdit && (
                <Modal title={ed ? "Edit Arrest Record" : "Log Arrest Record"} sub="Capture bail status and arrest chain clearly" onClose={() => { setShow(false); setEd(null); }}>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                        <Inp label="Suspect Name" required value={f.suspect} onChange={v => U("suspect", v)} placeholder="Full name" />
                        <Inp label="Case Number" required value={f.caseNum} onChange={v => U("caseNum", v)} placeholder="MRP/2024/XXX" />
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                        <Inp label="Arrest Date" type="date" value={f.date} onChange={v => U("date", v)} />
                        <Sel label="Bail Status" value={f.bail} onChange={v => U("bail", v)} opts={["Pending", "Granted", "Denied", "Revoked"]} />
                    </div>
                    <Inp label="Charges" value={f.charges} onChange={v => U("charges", v)} placeholder="IPC sections and charges" />
                    <Inp label="Arresting Officer" value={f.officer} onChange={v => U("officer", v)} placeholder="Officer name and badge" />
                    <div className="mobile-action-row" style={{ display: "flex", gap: 12, marginTop: 8 }}>
                        <Btn onClick={save}>Save</Btn>
                        <Btn variant="ghost" onClick={() => setShow(false)}>Cancel</Btn>
                    </div>
                </Modal>
            )}
        </div>
    );
}

/* ══════════════════════════════════════════════════════════════
   VICTIMS
══════════════════════════════════════════════════════════════ */
function VictimsModule({ victims, onSaveVictim, onDeleteVictim, canEdit }) {
    const [show, setShow] = useState(false);
    const [ed, setEd] = useState(null);
    const blank = { name: "", caseNum: "", injury: "None", type: "Individual", phone: "" };
    const [f, setF] = useState(blank);
    const U = (k, v) => setF(x => ({ ...x, [k]: v }));
    const save = async () => {
        if (await onSaveVictim(f, ed)) {
            setShow(false); setEd(null); setF(blank);
        }
    };
    const del = async (id) => { if (confirm("Delete record?")) await onDeleteVictim(id); };
    const edit = v => { setF({ ...v }); setEd(v.id); setShow(true); };
    const INJ = { None: C.textD, Minor: C.amberL, Moderate: C.amberL, Serious: C.red, Critical: C.red, Fatal: C.red };
    return (
        <div>
            <SectionHead title="Victims Register"
                sub={`${victims.length} victim records on file`}
                cta={canEdit ? <Btn onClick={() => { setF(blank); setEd(null); setShow(true); }}>Add Victim</Btn> : null} />
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 6, overflow: "hidden" }}>
                <DataTable cols={["Name", "Case No.", "Injury Level", "Type", "Phone", "Actions"]} rows={victims}
                    renderRow={v => [
                        <Td key="n"><span style={{ fontWeight: 500 }}>{v.name}</span></Td>,
                        <Td key="c" mono><span style={{ color: C.gold, fontSize: 11 }}>{v.caseNum}</span></Td>,
                        <Td key="i"><Badge label={v.injury} color={INJ[v.injury] || C.textD} /></Td>,
                        <Td key="t"><Badge label={v.type} color={C.slateL} /></Td>,
                        <Td key="p" mono><span style={{ color: C.textM, fontSize: 11 }}>{v.phone}</span></Td>,
                        <Td key="a"><div style={{ display: "flex", gap: 8 }}>
                            {canEdit && <Btn size="sm" variant="navy" onClick={() => edit(v)}>Edit</Btn>}
                            {canEdit && <Btn size="sm" variant="danger" onClick={() => del(v.id)}>Delete</Btn>}
                        </div></Td>,
                    ]} />
            </div>
            {show && canEdit && (
                <Modal title={ed ? "Edit Victim Record" : "Add Victim Record"} onClose={() => { setShow(false); setEd(null); }}>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                        <Inp label="Full Name" required value={f.name} onChange={v => U("name", v)} placeholder="Victim's full name" />
                        <Inp label="Case Number" required value={f.caseNum} onChange={v => U("caseNum", v)} placeholder="MRP/2024/XXX" />
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                        <Sel label="Injury Level" value={f.injury} onChange={v => U("injury", v)} opts={["None", "Minor", "Moderate", "Serious", "Critical", "Fatal"]} />
                        <Sel label="Victim Type" value={f.type} onChange={v => U("type", v)} opts={["Individual", "Organisation", "Government", "Property"]} />
                    </div>
                    <Inp label="Contact Number" value={f.phone} onChange={v => U("phone", v)} placeholder="Phone if available" />
                    <div className="mobile-action-row" style={{ display: "flex", gap: 12, marginTop: 8 }}>
                        <Btn onClick={save}>Save</Btn>
                        <Btn variant="ghost" onClick={() => setShow(false)}>Cancel</Btn>
                    </div>
                </Modal>
            )}
        </div>
    );
}

/* ══════════════════════════════════════════════════════════════
   WITNESSES
══════════════════════════════════════════════════════════════ */
function WitnessesModule({ witnesses, onSaveWitness, onDeleteWitness, canEdit }) {
    const [show, setShow] = useState(false);
    const [ed, setEd] = useState(null);
    const [filt, setFilt] = useState({ q: "", anonymous: "", credibility: "" });
    const blank = { name: "", caseNum: "", statement: "", date: "", credibility: 5, anonymous: false };
    const [f, setF] = useState(blank);
    const U = (k, v) => setF(x => ({ ...x, [k]: v }));
    const rows = witnesses.filter((item) =>
        (!filt.anonymous ||
            (filt.anonymous === "yes" && item.anonymous) ||
            (filt.anonymous === "no" && !item.anonymous)) &&
        (!filt.credibility ||
            (filt.credibility === "high" && item.credibility >= 8) ||
            (filt.credibility === "mid" && item.credibility >= 5 && item.credibility < 8) ||
            (filt.credibility === "low" && item.credibility < 5)) &&
        (!filt.q ||
            item.name.toLowerCase().includes(filt.q.toLowerCase()) ||
            item.caseNum.toLowerCase().includes(filt.q.toLowerCase()) ||
            item.statement.toLowerCase().includes(filt.q.toLowerCase()))
    );
    const anonymousCount = witnesses.filter((item) => item.anonymous).length;
    const protectedCount = witnesses.filter((item) => item.protectionNeeded).length;
    const avgCredibility = witnesses.length
        ? (witnesses.reduce((sum, item) => sum + (Number(item.credibility) || 0), 0) / witnesses.length).toFixed(1)
        : "0.0";
    const save = async () => {
        if (await onSaveWitness(f, ed)) {
            setShow(false); setEd(null); setF(blank);
        }
    };
    const del = async (id) => { if (confirm("Delete record?")) await onDeleteWitness(id); };
    const edit = w => { setF({ ...w }); setEd(w.id); setShow(true); };
    return (
        <div>
            <SectionHead title="Witness Records"
                sub={`${witnesses.length} witness statements logged`}
                cta={canEdit ? <Btn onClick={() => { setF(blank); setEd(null); setShow(true); }}>Add Witness</Btn> : null} />
            <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
                <MiniStat label="Visible" value={rows.length} tone={C.blueL} sub="Statements in current view" />
                <MiniStat label="Protected" value={protectedCount} tone={C.amberL} sub="Witness protection flagged" />
                <MiniStat label="Anonymous" value={anonymousCount} tone={C.goldL} sub="Identity hidden" />
                <MiniStat label="Avg Credibility" value={avgCredibility} tone={C.cyanL} sub="Across all witness records" />
            </div>
            <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
                <ToolbarInput
                    placeholder="Search witness, case number, or statement summary..."
                    value={filt.q}
                    onChange={(value) => setFilt((x) => ({ ...x, q: value }))}
                />
                <ToolbarSelect
                    value={filt.anonymous}
                    onChange={(value) => setFilt((x) => ({ ...x, anonymous: value }))}
                    options={[
                        { v: "", l: "All identities" },
                        { v: "yes", l: "Anonymous" },
                        { v: "no", l: "Named witness" },
                    ]}
                    minWidth={170}
                />
                <ToolbarSelect
                    value={filt.credibility}
                    onChange={(value) => setFilt((x) => ({ ...x, credibility: value }))}
                    options={[
                        { v: "", l: "All credibility bands" },
                        { v: "high", l: "High credibility (8-10)" },
                        { v: "mid", l: "Mid credibility (5-7)" },
                        { v: "low", l: "Low credibility (<5)" },
                    ]}
                    minWidth={190}
                />
            </div>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 6, overflow: "hidden" }}>
                <DataTable cols={["Witness", "Case", "Statement", "Credibility", "Protection", "Actions"]} rows={rows}
                    empty="No witness statements match the current filters."
                    renderRow={w => [
                        <Td key="n">
                            <div style={{ display: "grid", gap: 4 }}>
                                <span style={{ fontWeight: 500 }}>{w.name}</span>
                                <span style={{ color: C.textD, fontSize: 10 }}>
                                    {w.anonymous ? "Identity redacted in field reports" : "Identity available to assigned officers"}
                                </span>
                            </div>
                        </Td>,
                        <Td key="c" mono>
                            <div style={{ display: "grid", gap: 4 }}>
                                <span style={{ color: C.gold, fontSize: 11 }}>{w.caseNum}</span>
                                <span style={{ color: C.textD, fontSize: 9 }}>{formatDateLabel(w.date)}</span>
                            </div>
                        </Td>,
                        <Td key="s"><TextSnippet text={w.statement} fallback="Statement summary not recorded." limit={96} /></Td>,
                        <Td key="cr"><CredibilityMeter value={w.credibility} /></Td>,
                        <Td key="an">
                            <div style={{ display: "grid", gap: 6 }}>
                                <Badge label={w.anonymous ? "Anonymous" : "Named"} color={w.anonymous ? C.amberL : C.textD} />
                                <span style={{ color: C.textD, fontSize: 9 }}>
                                    {w.protectionNeeded ? "Protection required" : "No active protection request"}
                                </span>
                            </div>
                        </Td>,
                        <Td key="a"><div style={{ display: "flex", gap: 8 }}>
                            {canEdit && <Btn size="sm" variant="navy" onClick={() => edit(w)}>Edit</Btn>}
                            {canEdit && <Btn size="sm" variant="danger" onClick={() => del(w.id)}>Delete</Btn>}
                        </div></Td>,
                    ]} />
            </div>
            {show && canEdit && (
                <Modal title={ed ? "Edit Witness Record" : "Add Witness Record"} sub="Capture anonymity and credibility with the statement" onClose={() => { setShow(false); setEd(null); }}>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                        <Inp label="Witness Name" required value={f.name} onChange={v => U("name", v)} placeholder="Full name or ANONYMOUS" />
                        <Inp label="Case Number" required value={f.caseNum} onChange={v => U("caseNum", v)} placeholder="MRP/2024/XXX" />
                    </div>
                    <Txta label="Statement Summary" value={f.statement} onChange={v => U("statement", v)} placeholder="Summary of testimony..." rows={3} />
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                        <Inp label="Statement Date" type="date" value={f.date} onChange={v => U("date", v)} />
                        <Inp label="Credibility (1-10)" type="number" value={String(f.credibility)} onChange={v => U("credibility", Math.min(10, Math.max(1, parseInt(v) || 1)))} placeholder="1-10" />
                    </div>
                    <div style={{ marginBottom: 14 }}>
                        <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", color: C.text, fontSize: 12 }}>
                            <input type="checkbox" checked={f.anonymous} onChange={e => U("anonymous", e.target.checked)}
                                style={{ accentColor: C.gold, width: 14, height: 14 }} />
                            Identity protected — anonymous witness
                        </label>
                    </div>
                    <div className="mobile-action-row" style={{ display: "flex", gap: 12 }}>
                        <Btn onClick={save}>Save</Btn>
                        <Btn variant="ghost" onClick={() => setShow(false)}>Cancel</Btn>
                    </div>
                </Modal>
            )}
        </div>
    );
}

/* ══════════════════════════════════════════════════════════════
   ROOT APP
══════════════════════════════════════════════════════════════ */
export default function App() {
    useEffect(() => {
        document.title = APP_NAME;
    }, []);

    useEffect(() => {
        const el = document.createElement("style");
        el.innerHTML = CSS;
        document.head.appendChild(el);
        return () => document.head.removeChild(el);
    }, []);

    const [officer, setOfficer] = useState(() => {
        try {
            const stored = localStorage.getItem(SESSION_STORAGE_KEY);
            return stored ? JSON.parse(stored) : null;
        } catch {
            return null;
        }
    });
    const [tab, setTab] = useState("dashboard");
    const isMobile = useIsMobile();
    const [collapsed, setCollapsed] = useState(false);
    const [cases, setCases] = useState(INIT_CASES);
    const [officers, setOfficers] = useState(INIT_OFFICERS);
    const [suspects, setSuspects] = useState(INIT_SUSPECTS);
    const [evidence, setEvidence] = useState(INIT_EVIDENCE);
    const [arrests, setArrests] = useState(INIT_ARRESTS);
    const [victims, setVictims] = useState(INIT_VICTIMS);
    const [witnesses, setWitnesses] = useState(INIT_WITNESSES);
    const [showComplaint, setShowComplaint] = useState(false);
    const [toast, setToast] = useState(null);
    const [workspaceLoading, setWorkspaceLoading] = useState(false);
    const [workspaceScope, setWorkspaceScope] = useState("assigned");
    const [commandQuery, setCommandQuery] = useState("");
    const [focusRecord, setFocusRecord] = useState(null);
    const [lastSync, setLastSync] = useState(null);

    useEffect(() => {
        setCollapsed(isMobile);
    }, [isMobile]);

    const notify = (msg, type = "ok") => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3500);
    };

    const applyWorkspaceData = (payload) => {
        setWorkspaceScope(payload.data.scope || "assigned");
        setCases(mapWorkspaceCases(payload.data.cases));
        setOfficers(mapWorkspaceOfficers(payload.data.officers));
        setSuspects(mapWorkspaceSuspects(payload.data.suspects));
        setEvidence(mapWorkspaceEvidence(payload.data.evidence));
        setArrests(mapWorkspaceArrests(payload.data.arrests));
        setVictims(mapWorkspaceVictims(payload.data.victims));
        setWitnesses(mapWorkspaceWitnesses(payload.data.witnesses));
        setLastSync(new Date());
    };

    const clearSession = () => {
        localStorage.removeItem(SESSION_STORAGE_KEY);
        setOfficer(null);
        setTab("dashboard");
        setWorkspaceScope("assigned");
        setCases(INIT_CASES);
        setOfficers(INIT_OFFICERS);
        setSuspects(INIT_SUSPECTS);
        setEvidence(INIT_EVIDENCE);
        setArrests(INIT_ARRESTS);
        setVictims(INIT_VICTIMS);
        setWitnesses(INIT_WITNESSES);
        setCommandQuery("");
        setFocusRecord(null);
        setLastSync(null);
    };

    const loadWorkspace = async ({ silent = false } = {}) => {
        if (!officer?.officerId || !officer?.token) return false;

        if (!silent) {
            setWorkspaceLoading(true);
        }

        try {
            const payload = await apiFetch(`/officers/${officer.officerId}/workspace`, {
                token: officer.token,
            });

            applyWorkspaceData(payload);
            return true;
        } catch (err) {
            if (err.status === 401 || err.status === 403) {
                clearSession();
            }

            notify(err.message || "Failed to load workspace data", "err");
            return false;
        } finally {
            if (!silent) {
                setWorkspaceLoading(false);
            }
        }
    };

    const runCrud = async (request, successMessage) => {
        try {
            await request();
            const refreshed = await loadWorkspace({ silent: true });
            if (!refreshed && officer?.officerId && officer?.token) {
                return false;
            }
            notify(successMessage);
            return true;
        } catch (err) {
            if (err.status === 401 || err.status === 403) {
                clearSession();
            }
            notify(err.message || "Request failed", "err");
            return false;
        }
    };

    useEffect(() => {
        if (officer) {
            localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(officer));
        } else {
            localStorage.removeItem(SESSION_STORAGE_KEY);
        }
    }, [officer]);

    useEffect(() => {
        if (!officer?.officerId || !officer?.token) return;

        let active = true;

        const load = async () => {
            setWorkspaceLoading(true);
            try {
                const payload = await apiFetch(`/officers/${officer.officerId}/workspace`, {
                    token: officer.token,
                });

                if (!active) return;
                applyWorkspaceData(payload);
            } catch (err) {
                if (!active) return;

                if (err.status === 401 || err.status === 403) {
                    clearSession();
                }

                notify(err.message || "Failed to load workspace data", "err");
            } finally {
                if (active) setWorkspaceLoading(false);
            }
        };

        load();
        return () => { active = false; };
    }, [officer?.officerId, officer?.token]);

    const capabilities = getCapabilities(officer?.rankLevel);
    const insights = buildWorkspaceInsights({ cases, officers, suspects, evidence, arrests, victims, witnesses });

    const clearFocus = () => setFocusRecord(null);
    const jumpTo = (nextTab, target = "") => {
        setTab(nextTab);
        setCommandQuery(target || "");
        if (target) {
            setFocusRecord({ tab: nextTab, target, stamp: Date.now() });
        }
    };

    const handleCaseSave = async (form, id) => {
        return runCrud(() => apiFetch(id ? `/cases/${id}` : "/cases", {
            method: id ? "PUT" : "POST",
            token: officer.token,
            body: { ...form, desc: form.desc || form.title },
        }), id ? "Case updated" : "Case created");
    };

    const handleCaseDelete = async (id) => {
        return runCrud(() => apiFetch(`/cases/${id}`, {
            method: "DELETE",
            token: officer.token,
        }), "Case deleted");
    };

    const handleOfficerSave = async (form, id) => {
        return runCrud(() => apiFetch(id ? `/officers/${id}` : "/officers", {
            method: id ? "PUT" : "POST",
            token: officer.token,
            body: form,
        }), id ? "Officer updated" : "Officer enrolled");
    };

    const handleOfficerDelete = async (id) => {
        return runCrud(() => apiFetch(`/officers/${id}`, {
            method: "DELETE",
            token: officer.token,
        }), "Officer retired");
    };

    const handleSuspectSave = async (form, id) => {
        return runCrud(() => apiFetch(id ? `/suspects/${id}` : "/suspects", {
            method: id ? "PUT" : "POST",
            token: officer.token,
            body: form,
        }), id ? "Suspect updated" : "Suspect created");
    };

    const handleSuspectDelete = async (id) => {
        return runCrud(() => apiFetch(`/suspects/${id}`, {
            method: "DELETE",
            token: officer.token,
        }), "Suspect deleted");
    };

    const handleEvidenceSave = async (form, id) => {
        return runCrud(() => apiFetch(id ? `/evidence/${id}` : "/evidence", {
            method: id ? "PUT" : "POST",
            token: officer.token,
            body: form,
        }), id ? "Evidence updated" : "Evidence logged");
    };

    const handleEvidenceDelete = async (id) => {
        return runCrud(() => apiFetch(`/evidence/${id}`, {
            method: "DELETE",
            token: officer.token,
        }), "Evidence deleted");
    };

    const handleArrestSave = async (form, id) => {
        return runCrud(() => apiFetch(id ? `/arrests/${id}` : "/arrests", {
            method: id ? "PUT" : "POST",
            token: officer.token,
            body: form,
        }), id ? "Arrest updated" : "Arrest logged");
    };

    const handleArrestDelete = async (id) => {
        return runCrud(() => apiFetch(`/arrests/${id}`, {
            method: "DELETE",
            token: officer.token,
        }), "Arrest deleted");
    };

    const handleVictimSave = async (form, id) => {
        return runCrud(() => apiFetch(id ? `/victims/${id}` : "/victims", {
            method: id ? "PUT" : "POST",
            token: officer.token,
            body: form,
        }), id ? "Victim updated" : "Victim created");
    };

    const handleVictimDelete = async (id) => {
        return runCrud(() => apiFetch(`/victims/${id}`, {
            method: "DELETE",
            token: officer.token,
        }), "Victim deleted");
    };

    const handleWitnessSave = async (form, id) => {
        return runCrud(() => apiFetch(id ? `/witnesses/${id}` : "/witnesses", {
            method: id ? "PUT" : "POST",
            token: officer.token,
            body: form,
        }), id ? "Witness updated" : "Witness created");
    };

    const handleWitnessDelete = async (id) => {
        return runCrud(() => apiFetch(`/witnesses/${id}`, {
            method: "DELETE",
            token: officer.token,
        }), "Witness deleted");
    };

    const handleComplaint = async (data) => {
        const created = await runCrud(() => apiFetch("/cases", {
            method: "POST",
            token: officer.token,
            body: {
                num: data.num,
                title: `Complaint - ${data.crime}: ${data.cName}`,
                status: "Open",
                priority: "Normal",
                date: data.iDate || new Date().toISOString().split("T")[0],
                type: data.crime,
                officer: officer.name,
                loc: data.iLoc,
                desc: data.desc,
            },
        }), `Complaint filed. Case number: ${data.num}`);
        if (created) {
            jumpTo("cases", data.num);
        }
        /*
        setCases(cs => [...cs, {
            id: Date.now(), num: data.num,
            title: `Complaint — ${data.crime}: ${data.cName}`,
            status: "Open", priority: "Normal", date: data.iDate || new Date().toISOString().split("T")[0],
            type: data.crime, officer: data.filedBy, loc: data.iLoc,
        }]);
        notify(`Complaint filed. Case number: ${data.num}`);
        setTab("cases");
        */
        return created;
    };

    if (!officer) return <LoginPage onLogin={setOfficer} />;

    const NAV = [
        { id: "dashboard", label: "Dashboard" },
        { id: "operations", label: "Mission Control" },
        { id: "cases", label: "Cases" },
        { id: "officers", label: "Officers" },
        { id: "suspects", label: "Suspects" },
        { id: "evidence", label: "Evidence" },
        { id: "arrests", label: "Arrests" },
        { id: "victims", label: "Victims" },
        { id: "witnesses", label: "Witnesses" },
    ];

    const rankMeta = RANKS[officer.rank] || RANKS["Constable"];

    return (
        <div className="app-shell" style={{ minHeight: "100vh", display: "flex", background: C.bg, overflow: "hidden" }}>

            {/* Toast */}
            {toast && (
                <div className="sc toast-banner" style={{
                    position: "fixed", top: 20, right: 20, zIndex: 3000,
                    background: C.card, border: `1px solid ${toast.type === "ok" ? C.green : C.red}50`,
                    borderLeft: `3px solid ${toast.type === "ok" ? C.greenL : C.red}`,
                    borderRadius: 5, padding: "12px 20px", maxWidth: 380,
                    boxShadow: "0 8px 32px rgba(0,0,0,.5)", animation: "toastIn .35s ease both"
                }}>
                    <span style={{
                        color: toast.type === "ok" ? C.greenL : C.redL, fontSize: 11,
                        fontFamily: "'DM Mono',monospace"
                    }}>{toast.msg}</span>
                </div>
            )}

            {/* SIDEBAR */}
            <aside className="app-sidebar" style={{
                width: collapsed ? 52 : 210,
                background: `linear-gradient(180deg,${C.panel} 0%,${C.bg} 100%)`,
                borderRight: `1px solid ${C.border}`, display: "flex", flexDirection: "column",
                transition: "width .26s cubic-bezier(.22,1,.36,1)", flexShrink: 0,
                position: "relative", zIndex: 10, overflow: "hidden"
            }}>

                {/* Logo */}
                <div className="login-form-inner" style={{
                    padding: collapsed ? "14px 10px" : "18px 18px",
                    borderBottom: `1px solid ${C.border}`, flexShrink: 0, overflow: "hidden"
                }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{
                            width: 28, height: 28, border: `1.5px solid ${C.gold}60`, borderRadius: 4,
                            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                            background: `${C.gold}08`
                        }}>
                            <AppMark size={16} />
                        </div>
                        {!collapsed && (
                            <div style={{ animation: "slideRight .3s ease both", overflow: "hidden" }}>
                                <div style={{
                                    fontFamily: "'Playfair Display',serif", fontSize: 11, color: C.gold,
                                    fontWeight: 600, whiteSpace: "nowrap"
                                }}>{APP_NAME}</div>
                                <div style={{
                                    fontFamily: "'DM Mono',monospace", fontSize: 8, color: C.textD,
                                    letterSpacing: 1, whiteSpace: "nowrap"
                                }}>{APP_SUBTITLE.toUpperCase()}</div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Nav */}
                <nav className="app-sidebar-nav" style={{ padding: "10px 6px", flex: 1, overflowY: "auto", overflowX: "hidden" }}>
                    {NAV.map((n, i) => {
                        const active = tab === n.id;
                        return (
                            <button key={n.id} className="nav-li"
                                onClick={() => setTab(n.id)}
                                title={collapsed ? n.label : undefined}
                                style={{
                                    animationDelay: `${i * .04}s`, animation: `slideRight .35s ${i * .04}s both`,
                                    width: "100%", display: "flex", alignItems: "center",
                                    gap: collapsed ? 0 : 10, padding: collapsed ? "9px 10px" : "9px 12px",
                                    justifyContent: collapsed ? "center" : "flex-start",
                                    borderRadius: 4,
                                    background: active ? `${C.red}10` : "transparent",
                                    borderLeft: active ? `2px solid ${C.red}` : "2px solid transparent",
                                    color: active ? C.redL : C.textM,
                                    fontWeight: active ? 600 : 400, fontSize: 11, cursor: "pointer",
                                    marginBottom: 2, overflow: "hidden", whiteSpace: "nowrap",
                                    transition: "all .2s", letterSpacing: .4,
                                    fontFamily: "'DM Mono',monospace", textTransform: "uppercase"
                                }}>
                                {!collapsed && <span>{n.label}</span>}
                                {collapsed && <span style={{
                                    fontFamily: "'DM Mono',monospace", fontSize: 8,
                                    color: active ? C.redL : C.textD
                                }}>{n.label.slice(0, 3).toUpperCase()}</span>}
                            </button>
                        );
                    })}
                </nav>

                {/* Collapse toggle */}
                <button className="sidebar-collapse-toggle" onClick={() => setCollapsed(c => !c)}
                    style={{
                        margin: "0 10px 10px", padding: "9px", borderRadius: 999,
                        background: `${C.cardB}cc`, border: `1px solid ${C.borderM}`, color: C.textM,
                        cursor: "pointer", fontSize: 9, transition: "all .2s",
                        fontFamily: "'DM Mono',monospace", letterSpacing: 1,
                        boxShadow: "0 10px 24px rgba(0,0,0,.2)"
                    }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = C.gold; e.currentTarget.style.color = C.gold; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = C.borderM; e.currentTarget.style.color = C.textM; }}>
                    {collapsed ? ">>" : "<<"}
                </button>

                {/* Officer chip */}
                {!collapsed && (
                    <div className="officer-chip" style={{
                        padding: "12px 16px", borderTop: `1px solid ${C.border}`, flexShrink: 0,
                        animation: "slideRight .4s ease both"
                    }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                            <div style={{
                                width: 28, height: 28, borderRadius: 4, flexShrink: 0,
                                background: `${rankMeta.color}15`, border: `1px solid ${rankMeta.color}35`,
                                display: "flex", alignItems: "center", justifyContent: "center",
                                fontSize: 9, fontWeight: 700, color: rankMeta.color, fontFamily: "'DM Mono',monospace"
                            }}>
                                {officer.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                            </div>
                            <div style={{ overflow: "hidden" }}>
                                <div style={{
                                    color: C.text, fontWeight: 600, fontSize: 11, whiteSpace: "nowrap",
                                    overflow: "hidden", textOverflow: "ellipsis"
                                }}>{officer.name}</div>
                                <div style={{
                                    color: rankMeta.color, fontSize: 8, fontFamily: "'DM Mono',monospace",
                                    letterSpacing: .5
                                }}>{rankMeta.short} — {officer.badge}</div>
                            </div>
                        </div>
                        <button onClick={clearSession} className="btn-h"
                            style={{
                                width: "100%", background: `${C.cardB}cc`, border: `1px solid ${C.borderM}`,
                                borderRadius: 999, padding: "9px 12px", color: C.textM, cursor: "pointer",
                                fontSize: 8, fontFamily: "'DM Mono',monospace", letterSpacing: 1.5,
                                textTransform: "uppercase", transition: "all .2s"
                            }}
                            onMouseEnter={e => { e.currentTarget.style.borderColor = C.red; e.currentTarget.style.color = C.redL; }}
                            onMouseLeave={e => { e.currentTarget.style.borderColor = C.borderM; e.currentTarget.style.color = C.textM; }}>
                            Sign Out
                        </button>
                    </div>
                )}
            </aside>

            {/* MAIN */}
            <main className="app-main" style={{ flex: 1, overflowY: "auto", padding: "28px 32px", position: "relative" }}>
                {workspaceLoading && (
                    <div className="login-form-card" style={{
                        marginBottom: 16,
                        padding: "10px 14px",
                        border: `1px solid ${C.border}`,
                        borderLeft: `3px solid ${C.gold}`,
                        borderRadius: 5,
                        background: `${C.card}ee`,
                        color: C.goldL,
                        fontSize: 10,
                        fontFamily: "'DM Mono',monospace",
                        letterSpacing: 1,
                        textTransform: "uppercase"
                    }}>
                        Loading officer workspace...
                    </div>
                )}
                {/* Top bar */}
                <div className="workspace-topbar" style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap",
                    gap: 14,
                    marginBottom: 26, paddingBottom: 14, borderBottom: `1px solid ${C.border}`
                }}>
                    <div className="workspace-topbar-meta" style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <span style={{
                            color: C.textD, fontSize: 8, fontFamily: "'DM Mono',monospace",
                            letterSpacing: 2, textTransform: "uppercase"
                        }}>
                            {NAV.find(n => n.id === tab)?.label}
                        </span>
                        <span style={{ color: C.border, fontSize: 10 }}>|</span>
                        <span style={{ color: C.textD, fontSize: 8, fontFamily: "'DM Mono',monospace" }}>
                            {officer.name} — {officer.badge}
                        </span>
                    </div>
                    <div className="workspace-topbar-actions" style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", justifyContent: "flex-end" }}>
                        <input
                            className="fi-f workspace-search"
                            value={commandQuery}
                            onChange={(e) => setCommandQuery(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    setTab("operations");
                                }
                            }}
                            placeholder="Search workspace..."
                            style={{
                                minWidth: 220,
                                background: `${C.surface}d0`,
                                border: `1px solid ${C.border}`,
                                borderRadius: 999,
                                padding: "8px 14px",
                                color: C.text,
                                fontSize: 11
                            }}
                        />
                        <Btn size="sm" variant="ghost" onClick={() => setTab("operations")}>Open Mission Control</Btn>
                        <Btn size="sm" variant="navy" onClick={() => loadWorkspace()}>Refresh</Btn>
                        <ScopeBadge scope={workspaceScope} />
                        <LiveClock />
                        {lastSync && (
                            <span style={{ color: C.textD, fontSize: 8, fontFamily: "'DM Mono',monospace", letterSpacing: .8 }}>
                                Synced {lastSync.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                            </span>
                        )}
                        {capabilities.canManageCases && <button className="btn-h" onClick={() => setShowComplaint(true)}
                            style={{
                                background: `linear-gradient(135deg,${C.red},${C.redD})`,
                                color: "#fff", border: "none", borderRadius: 4, padding: "7px 16px",
                                fontSize: 9, fontWeight: 600, cursor: "pointer", letterSpacing: 1.5,
                                fontFamily: "'DM Mono',monospace", textTransform: "uppercase",
                                boxShadow: `0 4px 14px ${C.red}30`
                            }}>
                            File Complaint
                        </button>}
                    </div>
                </div>

                {/* Page content */}
                {tab === "dashboard" && <Dashboard officer={officer} workspaceScope={workspaceScope} cases={cases} officers={officers} suspects={suspects} arrests={arrests} evidence={evidence} victims={victims} witnesses={witnesses} onComplaint={capabilities.canManageCases ? () => setShowComplaint(true) : null} />}
                {tab === "operations" && <OperationsModule officer={officer} insights={insights} query={commandQuery} setQuery={setCommandQuery} onJump={jumpTo} onComplaint={capabilities.canManageCases ? () => setShowComplaint(true) : null} />}
                {tab === "cases" && <CasesModule cases={cases} officers={officers} onSaveCase={handleCaseSave} onDeleteCase={handleCaseDelete} canEdit={capabilities.canManageCases} insights={insights} focusRecord={focusRecord} clearFocus={clearFocus} />}
                {tab === "officers" && <OfficersModule officers={officers} onSaveOfficer={handleOfficerSave} onDeleteOfficer={handleOfficerDelete} canEdit={capabilities.canManageOfficers} />}
                {tab === "suspects" && <SuspectsModule suspects={suspects} onSaveSuspect={handleSuspectSave} onDeleteSuspect={handleSuspectDelete} canEdit={capabilities.canManageRecords} />}
                {tab === "evidence" && <EvidenceModule evidence={evidence} onSaveEvidence={handleEvidenceSave} onDeleteEvidence={handleEvidenceDelete} canEdit={capabilities.canManageRecords} />}
                {tab === "arrests" && <ArrestsModule arrests={arrests} onSaveArrest={handleArrestSave} onDeleteArrest={handleArrestDelete} canEdit={capabilities.canManageRecords} />}
                {tab === "victims" && <VictimsModule victims={victims} onSaveVictim={handleVictimSave} onDeleteVictim={handleVictimDelete} canEdit={capabilities.canManageRecords} />}
                {tab === "witnesses" && <WitnessesModule witnesses={witnesses} onSaveWitness={handleWitnessSave} onDeleteWitness={handleWitnessDelete} canEdit={capabilities.canManageRecords} />}
            </main>

            {showComplaint && (
                <ComplaintForm officer={officer} onClose={() => setShowComplaint(false)} onSubmit={handleComplaint} />
            )}
        </div>
    );
}
