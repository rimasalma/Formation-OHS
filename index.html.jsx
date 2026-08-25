import React, { useState, useEffect, useRef } from "react";

/* ============================================================
   DESIGN TOKENS
   ============================================================ */

const COLORS = {
  navy: "#123047",
  teal: "#1F5D7A",
  yellow: "#F5B82E",
  mist: "#F6F8FA",
  white: "#FFFFFF",
  ink: "#263238",
  ok: "#2E7D5B",
  warn: "#B5452E",
};

const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&display=swap');`;

const ORG_NAME = "TESCA T1";

/* ============================================================
   DATA — ROLES
   ============================================================ */
const ROLES = [
  { id: "operateur", label: "Opérateur", icon: "gear" },
  { id: "maintenance", label: "Maintenance", icon: "wrench" },
  { id: "visiteur", label: "Visiteur", icon: "user" },
  { id: "encadrement", label: "Encadrement", icon: "shield" },
  { id: "administration", label: "Administration", icon: "doc" },
  { id: "autre", label: "Autre", icon: "dots" },
];

/* ============================================================
   DATA — HAZARD FAMILIES (module map on the dashboard)
   Only "machines" is fully built for this MVP; the rest exist in
   the data model so the same architecture can host them later.
   ============================================================ */
const HAZARD_FAMILIES = [
  { id: "intro", label: "Introduction à la sécurité", status: "done" },
  { id: "machines", label: "Risques liés aux machines", status: "active" },
  { id: "chimique", label: "Risques chimiques", status: "soon" },
  { id: "electrique", label: "Risques électriques", status: "soon" },
  { id: "hauteur", label: "Travail en hauteur", status: "soon" },
  { id: "incendie", label: "Incendie", status: "soon" },
  { id: "manutention", label: "Manutention", status: "soon" },
  { id: "circulation", label: "Circulation", status: "soon" },
  { id: "ergonomie", label: "Ergonomie", status: "soon" },
];

/* ============================================================
   DATA — MODULE "RISQUES LIÉS AUX MACHINES"
   ============================================================ */

const STARTER_QUESTION = {
  question: "Vous êtes devant une machine que vous devez utiliser. Quelle est, selon vous, la première chose que vous devez faire ?",
  options: [
    { id: "a", text: "Commencer directement le travail." },
    { id: "b", text: "Identifier les dangers présents sur la machine." },
    { id: "c", text: "Toucher les différentes parties de la machine pour comprendre son fonctionnement." },
    { id: "d", text: "Vérifier uniquement si la machine fonctionne." },
  ],
  correct: "b",
  feedback: {
    right: "Très bien. Avant d'utiliser une machine, vous devez être capable d'identifier les dangers auxquels vous pouvez être exposé.",
    wrong: "Pas exactement. Avant d'utiliser une machine, il est essentiel d'identifier les dangers et de connaître les moyens de prévention associés.",
  },
};

const CLASSIFY_ITEMS = [
  { id: "c1", text: "Une lame en mouvement sur une machine de découpe.", correct: "danger" },
  { id: "c2", text: "La possibilité qu'un opérateur entre en contact avec cette lame et se blesse.", correct: "risque" },
  { id: "c3", text: "Une tuyauterie sous pression contenant un produit chimique.", correct: "danger" },
];

const PARTS_DIAGRAM = [
  { id: "poulie", label: "Poulie", correct: true },
  { id: "courroie", label: "Courroie", correct: true },
  { id: "arbre", label: "Arbre rotatif", correct: true },
  { id: "engrenage", label: "Engrenage", correct: true },
  { id: "lame", label: "Lame", correct: true },
  { id: "bati", label: "Bâti / carter fixe", correct: false },
  { id: "socle", label: "Socle de la machine", correct: false },
];
const PARTS_TOTAL_CORRECT = PARTS_DIAGRAM.filter((p) => p.correct).length;

const MECHANISM_ITEMS = [
  { id: "m1", text: "Deux poulies reliées par une courroie entraînent la matière.", options: ["Entraînement", "Cisaillement", "Coupure", "Projection"], correct: "Entraînement" },
  { id: "m2", text: "Une presse referme deux surfaces l'une contre l'autre.", options: ["Coupure", "Écrasement", "Choc", "Entraînement"], correct: "Écrasement" },
  { id: "m3", text: "Deux pièces se rapprochent latéralement pendant le mouvement.", options: ["Cisaillement", "Projection", "Choc", "Coupure"], correct: "Cisaillement" },
];

const DEVICES_DIAGRAM = [
  { id: "protecteur", label: "Protecteur fixe", correct: true },
  { id: "urgence", label: "Arrêt d'urgence", correct: true },
  { id: "capteur", label: "Capteur / détecteur", correct: true },
  { id: "interverrouillage", label: "Interverrouillage", correct: true },
  { id: "poignee", label: "Poignée de transport", correct: false },
  { id: "etiquette", label: "Étiquette décorative", correct: false },
];
const DEVICES_TOTAL_CORRECT = DEVICES_DIAGRAM.filter((d) => d.correct).length;

const VIDEO_QUESTION = {
  question: "Qu'avez-vous observé dans la vidéo ?",
  options: [
    { id: "a", text: "Le mouvement s'arrête dès qu'on touche la machine." },
    { id: "b", text: "Certaines pièces continuent leur mouvement par inertie, même après l'arrêt du bouton." },
    { id: "c", text: "Rien de particulier." },
    { id: "d", text: "La machine est totalement silencieuse." },
  ],
  correct: "b",
  feedback: {
    right: "Exact. L'inertie peut maintenir un mouvement dangereux même après l'arrêt commandé — d'où l'importance d'attendre l'arrêt complet.",
    wrong: "Le point clé : certaines pièces continuent par inertie même après l'arrêt du bouton. Il faut attendre l'arrêt complet avant d'intervenir.",
  },
};

const REAL_SITUATION = {
  prompt: "Vous arrivez à votre poste. Vous constatez qu'une protection normalement présente sur une machine est absente.",
  question: "Que faites-vous ?",
  options: [
    { id: "a", text: "Je commence quand même mon travail." },
    { id: "b", text: "Je retire d'autres protections pour faciliter mon travail." },
    { id: "c", text: "Je signale la situation et j'applique la procédure prévue." },
    { id: "d", text: "Je demande à un collègue de travailler à ma place sans signaler le problème." },
  ],
  correct: "c",
  feedback: {
    right: "C'est la conduite attendue chez TESCA T1 : signaler et appliquer la procédure prévue.",
    wrong: "La conduite attendue chez TESCA T1 est de signaler la situation et d'appliquer la procédure prévue — jamais de continuer, ni de contourner.",
  },
};

const RETAIN_POINTS = [
  "J'identifie les dangers avant d'utiliser une machine.",
  "Je sais reconnaître les pièces mobiles.",
  "Je comprends les mécanismes dangereux.",
  "Je vérifie les dispositifs de protection prévus.",
  "Je respecte les procédures.",
  "Je ne neutralise jamais un dispositif de sécurité.",
  "Je signale toute anomalie ou situation dangereuse.",
  "Je ne réalise pas une intervention pour laquelle je ne suis pas autorisé ou formé.",
];

/* Final evaluation — 10 questions tagged by competency for the score breakdown */
const COMPETENCIES = {
  danger: "Identification du danger",
  pieces: "Identification des pièces mobiles",
  dispositifs: "Dispositifs de sécurité",
  reaction: "Réaction face à une situation dangereuse",
};

const MACHINES_QUIZ = [
  { id: "q1", tag: "danger", question: "Quelle est la différence entre danger et risque ?",
    options: [
      { id: "a", text: "Danger et risque sont la même chose." },
      { id: "b", text: "Le danger est la source pouvant causer un dommage ; le risque est la probabilité et la gravité de ce dommage." },
      { id: "c", text: "Le risque est toujours plus grave que le danger." },
      { id: "d", text: "Le danger n'existe que si un accident survient." },
    ], correct: "b",
    feedback: { right: "Exact.", wrong: "Le danger est la source du dommage ; le risque combine probabilité et gravité." } },
  { id: "q2", tag: "pieces", question: "Laquelle de ces pièces n'est PAS une pièce mobile ?",
    options: [ { id: "a", text: "Poulie" }, { id: "b", text: "Courroie" }, { id: "c", text: "Bâti / carter fixe de la machine" }, { id: "d", text: "Engrenage" } ], correct: "c",
    feedback: { right: "Exact, le bâti est une partie fixe.", wrong: "Le bâti / carter fixe ne se déplace pas : ce n'est pas une pièce mobile." } },
  { id: "q3", tag: "pieces", question: "Deux pièces qui se rapprochent l'une de l'autre pendant le mouvement créent surtout un risque de :",
    options: [ { id: "a", text: "Cisaillement" }, { id: "b", text: "Bruit" }, { id: "c", text: "Corrosion" }, { id: "d", text: "Chute de plain-pied" } ], correct: "a",
    feedback: { right: "Exact.", wrong: "Deux pièces qui se rapprochent créent un risque de cisaillement." } },
  { id: "q4", tag: "dispositifs", question: "Quel dispositif arrête immédiatement la machine en cas de danger imminent ?",
    options: [ { id: "a", text: "Le protecteur fixe" }, { id: "b", text: "L'arrêt d'urgence" }, { id: "c", text: "Le carter décoratif" }, { id: "d", text: "L'étiquette d'avertissement" } ], correct: "b",
    feedback: { right: "Exact.", wrong: "C'est l'arrêt d'urgence qui stoppe immédiatement la machine." } },
  { id: "q5", tag: "reaction", question: "Un protecteur normalement présent sur une machine est absent. Que faites-vous ?",
    options: [ { id: "a", text: "Je commence quand même mon travail." }, { id: "b", text: "Je retire d'autres protections pour faciliter mon travail." }, { id: "c", text: "Je signale la situation et j'applique la procédure prévue." }, { id: "d", text: "Je demande à un collègue de travailler à ma place sans signaler." } ], correct: "c",
    feedback: { right: "Exact.", wrong: "Il faut signaler et appliquer la procédure prévue." } },
  { id: "q6", tag: "dispositifs", question: "Vous constatez qu'un arrêt d'urgence est défectueux. Que faites-vous ?",
    options: [ { id: "a", text: "Je l'utilise quand même." }, { id: "b", text: "Je signale immédiatement et j'évite d'utiliser la machine tant que ce n'est pas réparé." }, { id: "c", text: "Je le répare moi-même." }, { id: "d", text: "Je ne dis rien." } ], correct: "b",
    feedback: { right: "Exact.", wrong: "Il faut signaler immédiatement et ne pas utiliser la machine tant que ce n'est pas réparé." } },
  { id: "q7", tag: "dispositifs", question: "Peut-on neutraliser une protection pour gagner du temps ?",
    options: [ { id: "a", text: "Oui, si on fait attention." }, { id: "b", text: "Oui, avec un accord oral du chef d'équipe." }, { id: "c", text: "Non, jamais — un dispositif de sécurité ne doit jamais être neutralisé." }, { id: "d", text: "Oui, uniquement en fin de poste." } ], correct: "c",
    feedback: { right: "Exact.", wrong: "Un dispositif de sécurité ne doit jamais être neutralisé, quelle que soit la raison." } },
  { id: "q8", tag: "reaction", question: "Vous constatez une anomalie sur une machine. Que devez-vous faire ?",
    options: [ { id: "a", text: "Continuer en faisant attention." }, { id: "b", text: "La signaler immédiatement selon la procédure." }, { id: "c", text: "Attendre la prochaine pause pour en parler." }, { id: "d", text: "La réparer vous-même." } ], correct: "b",
    feedback: { right: "Exact.", wrong: "Toute anomalie doit être signalée immédiatement selon la procédure." } },
  { id: "q9", tag: "reaction", question: "Quel comportement est interdit ?",
    options: [ { id: "a", text: "Signaler une anomalie" }, { id: "b", text: "Porter les EPI requis" }, { id: "c", text: "Intervenir sur une machine sans autorisation ni formation" }, { id: "d", text: "Arrêter la machine en cas de danger" } ], correct: "c",
    feedback: { right: "Exact.", wrong: "Intervenir sans autorisation ni formation est strictement interdit." } },
  { id: "q10", tag: "danger", question: "Quelle est la première chose à faire avant d'utiliser une machine ?",
    options: [ { id: "a", text: "Commencer directement le travail" }, { id: "b", text: "Identifier les dangers présents" }, { id: "c", text: "Vérifier seulement si elle est propre" }, { id: "d", text: "Demander l'heure à un collègue" } ], correct: "b",
    feedback: { right: "Exact.", wrong: "La première étape est toujours d'identifier les dangers présents." } },
];

const STAGES = ["Bienvenue", "Profil", "Formation", "Évaluation", "Validation"];
const STEP_STAGE = {
  welcome: 0, identification: 1, presentation: 1, dashboard: 1,
  "machines-module": 2, "machines-quiz": 2,
  score: 3, validation: 4,
};

/* ============================================================
   ICONS
   ============================================================ */
function Icon({ name, size = 20, color = COLORS.navy, strokeWidth = 1.8 }) {
  const p = { fill: "none", stroke: color, strokeWidth, strokeLinecap: "round", strokeLinejoin: "round" };
  const paths = {
    gear: <><circle cx="12" cy="12" r="3" {...p} /><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" {...p} /></>,
    wrench: <path d="M14.7 6.3a4 4 0 10-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 005.4-5.4l-2.6 2.6-2-2z" {...p} />,
    check: <path d="M4 12l5 5L20 6" {...p} />,
    truck: <><rect x="2" y="7" width="12" height="9" rx="1" {...p} /><path d="M14 10h4l3 3v3h-7z" {...p} /><circle cx="7" cy="18" r="1.6" {...p} /><circle cx="17" cy="18" r="1.6" {...p} /></>,
    doc: <><path d="M6 2h9l4 4v16H6z" {...p} /><path d="M15 2v4h4M9 12h6M9 16h6" {...p} /></>,
    shield: <path d="M12 2l8 3.5V11c0 5.5-3.6 8.7-8 9.9-4.4-1.2-8-4.4-8-9.9V5.5L12 2z" {...p} />,
    dots: <><circle cx="6" cy="12" r="1.4" {...p} fill={color} /><circle cx="12" cy="12" r="1.4" {...p} fill={color} /><circle cx="18" cy="12" r="1.4" {...p} fill={color} /></>,
    user: <><circle cx="12" cy="8" r="3.4" {...p} /><path d="M5 20c1.2-3.6 4-5.4 7-5.4s5.8 1.8 7 5.4" {...p} /></>,
    arrow: <path d="M5 12h13M13 6l6 6-6 6" {...p} />,
    back: <path d="M19 12H6M12 6l-6 6 6 6" {...p} />,
    help: <><circle cx="12" cy="12" r="9" {...p} /><path d="M9.5 9a2.5 2.5 0 114 2c-.6.6-1.5 1-1.5 2.2" {...p} /><circle cx="12" cy="17" r="0.3" {...p} fill={color} stroke="none" /></>,
    globe: <><circle cx="12" cy="12" r="9" {...p} /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z" {...p} /></>,
    warn: <><path d="M12 3l10 18H2z" {...p} /><path d="M12 10v4M12 17.2v.1" {...p} /></>,
    star: <path d="M12 2l2.9 6.6L22 9.3l-5 4.9 1.3 7.1L12 17.9 5.7 21.3 7 14.2 2 9.3l7.1-.7z" {...p} fill={color} stroke="none" />,
    download: <><path d="M12 3v12M7 10l5 5 5-5" {...p} /><path d="M4 19h16" {...p} /></>,
    cloud: <path d="M7 18a4.5 4.5 0 01-.4-9 5.5 5.5 0 0110.6-1.6A4.5 4.5 0 0117 18H7z" {...p} />,
    lock: <><rect x="5" y="10" width="14" height="10" rx="2" {...p} /><path d="M8 10V7a4 4 0 018 0v3" {...p} /></>,
    play: <path d="M8 5l11 7-11 7z" {...p} fill={color} stroke="none" />,
    pause: <><rect x="7" y="5" width="4" height="14" rx="1" {...p} fill={color} stroke="none" /><rect x="14" y="5" width="4" height="14" rx="1" {...p} fill={color} stroke="none" /></>,
    replay: <><path d="M4 12a8 8 0 1 1 2.6 5.9" {...p} /><path d="M4 17v-5h5" {...p} /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24">{paths[name]}</svg>;
}

/* ============================================================
   MASCOT
   ============================================================ */
function Mascot({ mood = "accueil", size = 156 }) {
  const badge = {
    bonne: { icon: "check", bg: COLORS.ok },
    mauvaise: { icon: "warn", bg: COLORS.warn },
    attention: { icon: "warn", bg: COLORS.yellow },
    felicitations: { icon: "star", bg: COLORS.yellow },
  }[mood];
  const eyes = mood === "question"
    ? <><circle cx="42" cy="60" r="4.2" fill={COLORS.navy} /><circle cx="70" cy="60" r="4.2" fill={COLORS.navy} /></>
    : mood === "attention" || mood === "mauvaise"
    ? <><rect x="37" y="57" width="10" height="4" rx="2" fill={COLORS.navy} /><rect x="65" y="57" width="10" height="4" rx="2" fill={COLORS.navy} /></>
    : <><circle cx="42" cy="59" r="4.6" fill={COLORS.navy} /><circle cx="70" cy="59" r="4.6" fill={COLORS.navy} /></>;
  const mouth = {
    accueil: "M40 76 Q56 88 72 76", explication: "M42 77 Q56 84 70 77", question: "M48 79 Q56 82 64 79",
    bonne: "M38 74 Q56 92 74 74", mauvaise: "M42 82 Q56 72 70 82", attention: "M42 80 L70 80", felicitations: "M36 73 Q56 94 76 73",
  }[mood];
  const browL = { attention: "M34 48 L48 52", mauvaise: "M34 47 L48 52", question: "M34 51 Q41 46 48 50" }[mood] || "M34 49 Q41 45 48 49";
  const browR = { attention: "M64 52 L78 48", mauvaise: "M64 52 L78 47", question: "M64 50 Q71 46 78 51" }[mood] || "M64 49 Q71 45 78 49";
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 112 140" overflow="visible">
        {mood === "felicitations" && (
          <g className="arm-pop" style={{ transformOrigin: "26px 100px" }}>
            <path d="M26 100 Q12 92 14 74" stroke={COLORS.teal} strokeWidth="10" strokeLinecap="round" fill="none" />
            <circle cx="14" cy="72" r="8" fill="#EAF3F7" />
          </g>
        )}
        <path d="M20 110 L34 96 L56 104 L78 96 L92 110 L92 138 L20 138 Z" fill={COLORS.teal} />
        <path d="M40 100 L56 132 L48 138 L34 104 Z" fill={COLORS.yellow} opacity="0.85" />
        <path d="M72 100 L56 132 L64 138 L78 104 Z" fill={COLORS.yellow} opacity="0.85" />
        <rect x="48" y="86" width="16" height="16" fill="#DCE7EC" />
        <ellipse cx="56" cy="60" rx="34" ry="32" fill={COLORS.navy} />
        <rect x="30" y="46" width="52" height="38" rx="19" fill="#EAF3F7" />
        <path d={browL} stroke={COLORS.navy} strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d={browR} stroke={COLORS.navy} strokeWidth="3" strokeLinecap="round" fill="none" />
        {eyes}
        <path d={mouth} stroke={COLORS.navy} strokeWidth="3.2" strokeLinecap="round" fill="none" />
        <path d="M18 42 Q56 4 94 42 L94 46 L18 46 Z" fill={COLORS.yellow} />
        <rect x="12" y="42" width="88" height="8" rx="4" fill={COLORS.yellow} />
        <rect x="50" y="10" width="12" height="8" rx="2" fill={COLORS.yellow} />
        {mood === "accueil" && (
          <g className="arm-wave" style={{ transformOrigin: "86px 100px" }}>
            <path d="M86 100 Q101 90 98 72" stroke={COLORS.teal} strokeWidth="10" strokeLinecap="round" fill="none" />
            <circle cx="98" cy="70" r="8" fill="#EAF3F7" />
          </g>
        )}
        {mood === "bonne" && (
          <g className="arm-pop" style={{ transformOrigin: "86px 100px" }}>
            <path d="M86 100 Q100 92 98 74" stroke={COLORS.teal} strokeWidth="10" strokeLinecap="round" fill="none" />
            <circle cx="98" cy="72" r="8" fill="#EAF3F7" />
            <rect x="93" y="60" width="6" height="13" rx="3" fill="#EAF3F7" transform="rotate(-16 98 66)" />
          </g>
        )}
        {mood === "felicitations" && (
          <g className="arm-pop" style={{ transformOrigin: "86px 100px" }}>
            <path d="M86 100 Q101 90 98 72" stroke={COLORS.teal} strokeWidth="10" strokeLinecap="round" fill="none" />
            <circle cx="98" cy="70" r="8" fill="#EAF3F7" />
          </g>
        )}
        {(mood === "attention" || mood === "mauvaise") && (
          <g className="arm-pulse" style={{ transformOrigin: "86px 100px" }}>
            <path d="M86 100 Q106 100 105 84" stroke={COLORS.teal} strokeWidth="10" strokeLinecap="round" fill="none" />
            <circle cx="105" cy="80" r="9" fill="#EAF3F7" />
            <path d="M100 74 L100 68M105 72 L105 65M110 74 L111 68" stroke="#B9C7CE" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}
      </svg>
      {badge && (
        <div style={{ position: "absolute", top: 2, right: -2, width: 30, height: 30, borderRadius: "50%", background: badge.bg, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 6px rgba(18,48,71,0.25)", border: "2px solid white" }}>
          <Icon name={badge.icon} size={15} color="#fff" strokeWidth={2.4} />
        </div>
      )}
    </div>
  );
}

/* ============================================================
   PERSISTENT STORAGE
   ============================================================ */
async function saveProfileToStore(userId, profile) {
  try { await window.storage.set(`profile:${userId}`, JSON.stringify({ ...profile, userId, updatedAt: Date.now() }), true); return true; }
  catch (e) { console.error("Storage error (profile):", e); return false; }
}
async function saveProgressToStore(userId, progress) {
  try { await window.storage.set(`progress:${userId}`, JSON.stringify({ ...progress, userId, updatedAt: Date.now() }), true); return true; }
  catch (e) { console.error("Storage error (progress):", e); return false; }
}
function SavedIndicator({ saving, saved }) {
  if (!saving && !saved) return null;
  return (
    <div className={"saved-pill" + (saved ? " ok" : "")}>
      <Icon name={saved ? "check" : "cloud"} size={12} color={saved ? COLORS.ok : COLORS.teal} strokeWidth={2.4} />
      {saved ? "Données enregistrées" : "Enregistrement…"}
    </div>
  );
}

/* ============================================================
   SHARED UI PRIMITIVES
   ============================================================ */
function SpeechCard({ eyebrow, title, children }) {
  return (
    <div className="speech-card">
      {eyebrow && <div className="eyebrow">{eyebrow}</div>}
      {title && <h1 className="speech-title">{title}</h1>}
      <div className="speech-body">{children}</div>
    </div>
  );
}
function PrimaryButton({ children, onClick, disabled, full }) {
  return (
    <button className={"btn-primary" + (full ? " full" : "")} onClick={onClick} disabled={disabled}>
      <span>{children}</span><Icon name="arrow" size={18} color="#123047" />
    </button>
  );
}
function GhostButton({ children, onClick }) {
  return <button className="btn-ghost" onClick={onClick}><Icon name="back" size={16} color={COLORS.teal} /><span>{children}</span></button>;
}
function Header({ onHelp }) {
  const [lang, setLang] = useState(false);
  return (
    <header className="app-header">
      <div className="header-left">
        <div className="logo-mark">T1</div>
        <span className="logo-word">{ORG_NAME} · Sécurité OHS</span>
      </div>
      <div className="header-center">FORMATION OHS</div>
      <div className="header-right">
        <button className="icon-btn" onClick={onHelp} aria-label="Aide"><Icon name="help" size={18} color={COLORS.teal} /></button>
        <div className="lang-wrap">
          <button className="lang-btn" onClick={() => setLang((v) => !v)}><Icon name="globe" size={15} color={COLORS.teal} />FR</button>
          {lang && (
            <div className="lang-menu">
              <div className="lang-item active">Français</div>
              <div className="lang-item disabled">العربية <span>bientôt</span></div>
              <div className="lang-item disabled">English <span>soon</span></div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
function ProgressRail({ step }) {
  const idx = STEP_STAGE[step] ?? 0;
  return (
    <div className="rail-wrap">
      <div className="rail-track">
        <div className="rail-fill" style={{ width: `${(idx / (STAGES.length - 1)) * 100}%` }} />
        {STAGES.map((label, i) => (
          <div className="rail-node-wrap" key={label} style={{ left: `${(i / (STAGES.length - 1)) * 100}%` }}>
            <div className={"rail-node" + (i < idx ? " done" : i === idx ? " current" : "")}>
              {i < idx ? <Icon name="check" size={11} color="#fff" strokeWidth={3} /> : <span className="rail-num">{i + 1}</span>}
            </div>
            <div className={"rail-label" + (i === idx ? " current" : "")}>{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
function StageLayout({ mood, children, wide }) {
  return (
    <div className="stage-grid">
      <div className="badge-col">
        <div className="id-badge">
          <div className="id-clip" />
          <Mascot mood={mood} />
          <div className="id-caption">ASSISTANT OHS</div>
        </div>
      </div>
      <div className={"content-col" + (wide ? " wide" : "")}>{children}</div>
    </div>
  );
}
function OptionList({ options, selected, revealed, correctId, onSelect }) {
  return (
    <div className="option-list">
      {options.map((opt) => {
        const isSelected = selected === opt.id;
        const isCorrect = opt.id === correctId;
        let cls = "option-row";
        if (revealed) { if (isCorrect) cls += " correct"; else if (isSelected) cls += " incorrect"; else cls += " muted"; }
        else if (isSelected) cls += " selected";
        return (
          <button key={opt.id} className={cls} onClick={() => !revealed && onSelect(opt.id)} disabled={revealed}>
            <span className="option-letter">{opt.id.toUpperCase()}</span>
            <span className="option-text">{opt.text}</span>
            {revealed && isCorrect && <Icon name="check" size={16} color={COLORS.ok} />}
            {revealed && isSelected && !isCorrect && <Icon name="warn" size={16} color={COLORS.warn} />}
          </button>
        );
      })}
    </div>
  );
}
function FeedbackNote({ ok, text }) {
  return <div className={"feedback-note" + (ok ? " ok" : " warn")}><Icon name={ok ? "check" : "warn"} size={16} color={ok ? COLORS.ok : COLORS.warn} /><p>{text}</p></div>;
}

/* ============================================================
   SCREEN — Welcome
   ============================================================ */
function ScreenWelcome({ onStart }) {
  return (
    <StageLayout mood="accueil">
      <SpeechCard eyebrow="ASSISTANT OHS" title={`Bienvenue chez ${ORG_NAME} !`}>
        <p>Bonjour et bienvenue dans votre formation Sécurité OHS — {ORG_NAME}.</p>
        <p>Je serai votre assistant tout au long de cette formation.</p>
        <p>Aujourd'hui, nous allons apprendre à reconnaître les principaux dangers présents dans votre environnement de travail, comprendre les risques associés et surtout savoir comment réagir face à une situation dangereuse.</p>
        <p>Êtes-vous prêt à commencer ?</p>
      </SpeechCard>
      <div className="cta-block">
        <PrimaryButton onClick={onStart}>COMMENCER LA FORMATION</PrimaryButton>
      </div>
    </StageLayout>
  );
}

/* ============================================================
   SCREEN — Identification
   ============================================================ */
function ScreenIdentification({ identity, setIdentity, role, setRole, onNext, onBack }) {
  function field(key, label, placeholder) {
    return (
      <label className="field">
        <span>{label}</span>
        <input value={identity[key] || ""} placeholder={placeholder} onChange={(e) => setIdentity((prev) => ({ ...prev, [key]: e.target.value }))} />
      </label>
    );
  }
  const canContinue = (identity.prenom || "").trim().length > 0 && !!role;
  return (
    <StageLayout mood="question" wide>
      <SpeechCard eyebrow="FAISONS CONNAISSANCE" title="Avant de commencer, faisons connaissance.">
        <p>Veuillez renseigner vos informations afin de personnaliser votre parcours de formation.</p>
      </SpeechCard>
      <div className="field-grid">
        {field("nom", "Nom", "ex. Bennani")}
        {field("prenom", "Prénom", "ex. Ahmed")}
        {field("matricule", "Matricule", "ex. T1-0451")}
        {field("age", "Âge", "ex. 29")}
        {field("departement", "Département", "ex. Production")}
        {field("poste", "Poste", "ex. Opérateur ligne 3")}
        {field("zone", "Zone de travail", "ex. Moussage PU")}
      </div>
      <h2 className="section-q">Quel est votre rôle chez {ORG_NAME} ?</h2>
      <div className="role-grid">
        {ROLES.map((r) => (
          <button key={r.id} className={"role-card" + (role === r.id ? " selected" : "")} onClick={() => setRole(r.id)}>
            <div className="dept-icon"><Icon name={r.icon} size={20} color={role === r.id ? "#fff" : COLORS.teal} /></div>
            <span className="role-label">{r.label}</span>
          </button>
        ))}
      </div>
      <div className="nav-row">
        <GhostButton onClick={onBack}>Retour</GhostButton>
        <PrimaryButton onClick={onNext} disabled={!canContinue}>CONTINUER</PrimaryButton>
      </div>
    </StageLayout>
  );
}

/* ============================================================
   SCREEN — Presentation of the training pipeline
   ============================================================ */
function ScreenPresentation({ prenom, onNext, onBack }) {
  const chain = ["COMPRENDRE", "IDENTIFIER", "ÉVALUER", "PRÉVENIR", "RÉAGIR"];
  return (
    <StageLayout mood="explication" wide>
      <SpeechCard eyebrow="COMMENT ÇA VA SE PASSER" title={`Bienvenue ${prenom || ""} !`}>
        <p>Avant de commencer, voici comment votre formation va se dérouler.</p>
        <p>Vous allez découvrir plusieurs familles de dangers et de risques présents dans l'environnement industriel. Pour chaque famille, nous suivons le même parcours :</p>
      </SpeechCard>
      <div className="chain-row">
        {chain.map((c, i) => (
          <React.Fragment key={c}>
            <div className="chain-pill">{c}</div>
            {i < chain.length - 1 && <Icon name="arrow" size={16} color={COLORS.yellow} />}
          </React.Fragment>
        ))}
      </div>
      <SpeechCard>
        <p>Vous ne serez pas simplement invité à lire des informations. Vous devrez observer des situations, identifier des dangers, répondre à des questions, analyser des images et prendre des décisions.</p>
        <p>À la fin de chaque module, votre compréhension sera évaluée.</p>
        <p><strong>Êtes-vous prêt à commencer ?</strong></p>
      </SpeechCard>
      <div className="nav-row">
        <GhostButton onClick={onBack}>Retour</GhostButton>
        <PrimaryButton onClick={onNext}>COMMENCER</PrimaryButton>
      </div>
    </StageLayout>
  );
}

/* ============================================================
   SCREEN — Dashboard
   ============================================================ */
function ScreenDashboard({ identity, role, onContinueMachines, onBack, saving, saved }) {
  const roleLabel = ROLES.find((r) => r.id === role)?.label || "";
  const isOperator = role === "operateur";
  return (
    <StageLayout mood="explication" wide>
      <SpeechCard eyebrow="MA FORMATION SÉCURITÉ">
        <p>Voici votre tableau de bord. Retrouvez ici votre progression à tout moment.</p>
      </SpeechCard>
      <div className="identity-panel">
        <div className="identity-row"><span>Nom</span><strong>{identity.nom || "—"}</strong></div>
        <div className="identity-row"><span>Prénom</span><strong>{identity.prenom || "—"}</strong></div>
        <div className="identity-row"><span>Matricule</span><strong>{identity.matricule || "—"}</strong></div>
        <div className="identity-row"><span>Rôle</span><strong>{roleLabel}</strong></div>
        <div className="identity-row"><span>Département</span><strong>{identity.departement || "—"}</strong></div>
        <div className="identity-row"><span>Zone</span><strong>{identity.zone || "—"}</strong></div>
      </div>

      <h2 className="section-q">Modules de formation</h2>
      <div className="module-track-list">
        {HAZARD_FAMILIES.map((f) => {
          const isCurrent = f.id === "machines";
          const locked = f.status === "soon" || (isCurrent && !isOperator);
          return (
            <div className={"track-row" + (f.status === "done" ? " done" : "") + (locked ? " locked" : "")} key={f.id}>
              <span className="track-status">
                {f.status === "done" ? <Icon name="check" size={14} color="#fff" strokeWidth={3} /> : locked ? <Icon name="lock" size={12} color="#8A99A2" strokeWidth={2} /> : <span className="dot-current" />}
              </span>
              <span className="track-label">{f.label}</span>
              {isCurrent && isOperator && <button className="track-btn" onClick={onContinueMachines}>Continuer</button>}
              {locked && <span className="track-soon">à venir</span>}
            </div>
          );
        })}
      </div>
      {!isOperator && (
        <FeedbackNote ok={false} text={`Le parcours dédié au profil « ${roleLabel} » est en cours de configuration par le responsable HSE. Le module « Risques liés aux machines » ci-dessus est disponible pour la démonstration du parcours Opérateur.`} />
      )}
      <div className="nav-row">
        <GhostButton onClick={onBack}>Retour</GhostButton>
        <SavedIndicator saving={saving} saved={saved} />
      </div>
    </StageLayout>
  );
}

/* ============================================================
   Small interactive building blocks for the Machines module
   ============================================================ */
function ClassifyActivity({ items }) {
  const [answers, setAnswers] = useState({});
  return (
    <div className="classify-list">
      {items.map((it) => {
        const chosen = answers[it.id];
        return (
          <div className="classify-row" key={it.id}>
            <p>{it.text}</p>
            <div className="classify-buttons">
              {["danger", "risque"].map((opt) => {
                let cls = "classify-btn";
                if (chosen) {
                  if (opt === it.correct) cls += " correct";
                  else if (opt === chosen) cls += " incorrect";
                  else cls += " muted";
                }
                return (
                  <button key={opt} className={cls} disabled={!!chosen} onClick={() => setAnswers((p) => ({ ...p, [it.id]: opt }))}>
                    {opt.toUpperCase()}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
function ClickDiagram({ items, totalCorrect }) {
  const [found, setFound] = useState([]);
  const [flash, setFlash] = useState(null);
  function click(item) {
    if (found.includes(item.id)) return;
    if (item.correct) {
      setFound((f) => [...f, item.id]);
      setFlash({ id: item.id, ok: true });
    } else {
      setFlash({ id: item.id, ok: false });
    }
    setTimeout(() => setFlash(null), 900);
  }
  return (
    <div>
      <div className="diagram-grid">
        {items.map((it) => {
          const isFound = found.includes(it.id);
          const isFlash = flash?.id === it.id;
          let cls = "diagram-chip";
          if (isFound) cls += " found";
          else if (isFlash && !flash.ok) cls += " shake";
          return (
            <button key={it.id} className={cls} onClick={() => click(it)}>
              {it.label} {isFound && <Icon name="check" size={13} color="#fff" strokeWidth={3} />}
            </button>
          );
        })}
      </div>
      <div className="diagram-counter">{found.length} / {totalCorrect} éléments identifiés</div>
    </div>
  );
}
function MiniMatch({ items }) {
  const [answers, setAnswers] = useState({});
  return (
    <div className="mini-match-list">
      {items.map((it) => {
        const chosen = answers[it.id];
        return (
          <div className="mini-match-row" key={it.id}>
            <p>{it.text}</p>
            <div className="mini-match-options">
              {it.options.map((opt) => {
                let cls = "mini-match-btn";
                if (chosen) { if (opt === it.correct) cls += " correct"; else if (opt === chosen) cls += " incorrect"; else cls += " muted"; }
                return <button key={opt} className={cls} disabled={!!chosen} onClick={() => setAnswers((p) => ({ ...p, [it.id]: opt }))}>{opt}</button>;
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
function VideoPlaceholder() {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="video-box">
      <div className={"video-canvas" + (playing ? " playing" : "")}>
        <Icon name="gear" size={46} color="#fff" strokeWidth={1.4} />
        <span>Vidéo pédagogique — mouvement des pièces mobiles</span>
        <span className="video-note">(à intégrer par le responsable HSE)</span>
      </div>
      <div className="video-controls">
        <button className="video-btn" onClick={() => setPlaying(true)}><Icon name="play" size={16} color={COLORS.navy} />Lecture</button>
        <button className="video-btn" onClick={() => setPlaying(false)}><Icon name="pause" size={16} color={COLORS.navy} />Pause</button>
        <button className="video-btn" onClick={() => setPlaying(false)}><Icon name="replay" size={16} color={COLORS.navy} />Revoir</button>
      </div>
    </div>
  );
}

/* ============================================================
   SCREEN — Machines module (internal multi-step pedagogical flow)
   ============================================================ */
const MACHINES_STEPS = [
  "intro", "starter", "danger-risque", "classify", "parts-def", "parts-id",
  "video", "mechanisms", "devices", "regulation", "situation", "retain",
];

function ScreenMachinesModule({ onDone, onBack, recordAnswer }) {
  const [step, setStep] = useState(0);
  const [starterSel, setStarterSel] = useState(null);
  const [starterRevealed, setStarterRevealed] = useState(false);
  const [videoSel, setVideoSel] = useState(null);
  const [videoRevealed, setVideoRevealed] = useState(false);
  const [situationSel, setSituationSel] = useState(null);
  const [situationRevealed, setSituationRevealed] = useState(false);

  const key = MACHINES_STEPS[step];
  const next = () => setStep((s) => Math.min(s + 1, MACHINES_STEPS.length - 1));
  const isSituationCorrect = situationSel === REAL_SITUATION.correct;
  const isStarterCorrect = starterSel === STARTER_QUESTION.correct;

  const moodMap = {
    intro: "explication", starter: starterRevealed ? (isStarterCorrect ? "bonne" : "mauvaise") : "question",
    "danger-risque": "explication", classify: "explication", "parts-def": "explication", "parts-id": "question",
    video: "explication", mechanisms: "explication", devices: "attention", regulation: "explication",
    situation: situationRevealed ? (isSituationCorrect ? "bonne" : "mauvaise") : "attention",
    retain: "felicitations",
  };

  function submitSituation(id) {
    setSituationSel(id);
    setSituationRevealed(true);
    recordAnswer("reaction_scenario", id === REAL_SITUATION.correct, "reaction");
  }

  return (
    <StageLayout mood={moodMap[key]} wide>
      <SpeechCard eyebrow={`MODULE 01 · RISQUES LIÉS AUX MACHINES · ${step + 1}/${MACHINES_STEPS.length}`}>
        {key === "intro" && <>
          <p>Lorsque vous travaillez sur un site industriel, vous serez très probablement amené à utiliser une machine, travailler à proximité d'une machine ou intervenir dans une zone où des machines sont en fonctionnement.</p>
          <p>Il est donc essentiel de savoir identifier les dangers liés aux machines avant même de commencer votre travail.</p>
        </>}
        {key !== "intro" && <p>Poursuivons pas à pas : comprendre, identifier, évaluer, prévenir, réagir.</p>}
      </SpeechCard>

      <div className="story-dots">
        {MACHINES_STEPS.map((_, i) => <span key={i} className={"story-dot" + (i < step ? " done" : i === step ? " current" : "")} />)}
      </div>

      {key === "intro" && (
        <div className="story-beat"><PrimaryButton onClick={next}>DÉCOUVRIR LE MODULE</PrimaryButton></div>
      )}

      {key === "starter" && (
        <div className="story-beat">
          <h2 className="section-q small">{STARTER_QUESTION.question}</h2>
          <OptionList options={STARTER_QUESTION.options} selected={starterSel} revealed={starterRevealed} correctId={STARTER_QUESTION.correct}
            onSelect={(id) => { setStarterSel(id); setStarterRevealed(true); }} />
          {starterRevealed && <FeedbackNote ok={isStarterCorrect} text={isStarterCorrect ? STARTER_QUESTION.feedback.right : STARTER_QUESTION.feedback.wrong} />}
          <div className="nav-row tight"><PrimaryButton onClick={next} disabled={!starterRevealed}>CONTINUER</PrimaryButton></div>
        </div>
      )}

      {key === "danger-risque" && (
        <div className="story-beat">
          <div className="concept-row">
            <div className="concept-card"><div className="concept-label">DANGER</div><p>Une lame en mouvement constitue un danger.</p></div>
            <div className="concept-versus">≠</div>
            <div className="concept-card"><div className="concept-label">RISQUE</div><p>La possibilité qu'un opérateur entre en contact avec cette lame représente le risque d'exposition pouvant entraîner une blessure.</p></div>
          </div>
          <PrimaryButton onClick={next}>CONTINUER</PrimaryButton>
        </div>
      )}

      {key === "classify" && (
        <div className="story-beat">
          <h2 className="section-q small">Danger ou risque ? Classez chaque situation.</h2>
          <ClassifyActivity items={CLASSIFY_ITEMS} />
          <div className="nav-row tight"><PrimaryButton onClick={next}>CONTINUER</PrimaryButton></div>
        </div>
      )}

      {key === "parts-def" && (
        <div className="story-beat">
          <p className="story-text">Pour comprendre les risques liés aux machines, commençons par un élément fondamental : les pièces mobiles.</p>
          <p className="story-text"><strong>Définition :</strong> une pièce mobile est une partie d'une machine qui se déplace pendant son fonctionnement.</p>
          <div className="chip-row">
            {["Engrenage", "Arbre rotatif", "Poulie", "Courroie", "Chaîne", "Lame", "Presse", "Axe", "Bras mécanique"].map((c) => <span className="static-chip" key={c}>{c}</span>)}
          </div>
          <PrimaryButton onClick={next}>CONTINUER</PrimaryButton>
        </div>
      )}

      {key === "parts-id" && (
        <div className="story-beat">
          <h2 className="section-q small">Observez la machine. Cliquez sur toutes les pièces susceptibles d'être mobiles.</h2>
          <ClickDiagram items={PARTS_DIAGRAM} totalCorrect={PARTS_TOTAL_CORRECT} />
          <div className="nav-row tight"><PrimaryButton onClick={next}>CONTINUER</PrimaryButton></div>
        </div>
      )}

      {key === "video" && (
        <div className="story-beat">
          <p className="story-text">Vous avez identifié les pièces mobiles. Voyons maintenant comment ces éléments se déplacent pendant le fonctionnement.</p>
          <VideoPlaceholder />
          <h2 className="section-q small">{VIDEO_QUESTION.question}</h2>
          <OptionList options={VIDEO_QUESTION.options} selected={videoSel} revealed={videoRevealed} correctId={VIDEO_QUESTION.correct}
            onSelect={(id) => { setVideoSel(id); setVideoRevealed(true); }} />
          {videoRevealed && <FeedbackNote ok={videoSel === VIDEO_QUESTION.correct} text={videoSel === VIDEO_QUESTION.correct ? VIDEO_QUESTION.feedback.right : VIDEO_QUESTION.feedback.wrong} />}
          <div className="nav-row tight"><PrimaryButton onClick={next} disabled={!videoRevealed}>CONTINUER</PrimaryButton></div>
        </div>
      )}

      {key === "mechanisms" && (
        <div className="story-beat">
          <div className="mech-flow">
            {["PIÈCE MOBILE", "CONTACT POSSIBLE", "MOUVEMENT DANGEREUX", "EXPOSITION", "BLESSURE"].map((s, i, arr) => (
              <React.Fragment key={s}><span className="mech-pill">{s}</span>{i < arr.length - 1 && <Icon name="arrow" size={14} color={COLORS.yellow} />}</React.Fragment>
            ))}
          </div>
          <h2 className="section-q small">Quel danger identifiez-vous dans chaque situation ?</h2>
          <MiniMatch items={MECHANISM_ITEMS} />
          <div className="nav-row tight"><PrimaryButton onClick={next}>CONTINUER</PrimaryButton></div>
        </div>
      )}

      {key === "devices" && (
        <div className="story-beat">
          <p className="story-text">Maintenant que vous savez identifier les pièces mobiles et les dangers associés, découvrons comment ils peuvent être maîtrisés : protecteurs fixes, protecteurs mobiles, interverrouillage, barrières, dispositifs de détection, arrêts d'urgence.</p>
          <h2 className="section-q small">Identifiez les dispositifs de sécurité présents sur cette machine.</h2>
          <ClickDiagram items={DEVICES_DIAGRAM} totalCorrect={DEVICES_TOTAL_CORRECT} />
          <div className="nav-row tight"><PrimaryButton onClick={next}>CONTINUER</PrimaryButton></div>
        </div>
      )}

      {key === "regulation" && (
        <div className="story-beat">
          <h2 className="section-q small">Ce que dit la réglementation</h2>
          <div className="reg-card">
            <div className="reg-row"><span>Référence</span><span className="reg-placeholder">à compléter par le responsable HSE</span></div>
            <div className="reg-row"><span>Article</span><span className="reg-placeholder">à compléter</span></div>
            <div className="reg-row"><span>Principe réglementaire</span><span className="reg-placeholder">à compléter</span></div>
            <div className="reg-row"><span>Explication simplifiée</span><span className="reg-placeholder">à compléter</span></div>
            <div className="reg-row"><span>Application pratique chez {ORG_NAME}</span><span className="reg-placeholder">à compléter</span></div>
          </div>
          <p className="reg-note">Cette section est un emplacement de configuration : les références réglementaires réelles seront saisies et vérifiées par le responsable HSE avant publication.</p>
          <PrimaryButton onClick={next}>CONTINUER</PrimaryButton>
        </div>
      )}

      {key === "situation" && (
        <div className="story-beat">
          <span className="situation-tag alert">SITUATION RÉELLE</span>
          <p className="story-text">{REAL_SITUATION.prompt}</p>
          <h2 className="section-q small">{REAL_SITUATION.question}</h2>
          <OptionList options={REAL_SITUATION.options} selected={situationSel} revealed={situationRevealed} correctId={REAL_SITUATION.correct} onSelect={submitSituation} />
          {situationRevealed && <FeedbackNote ok={isSituationCorrect} text={isSituationCorrect ? REAL_SITUATION.feedback.right : REAL_SITUATION.feedback.wrong} />}
          <div className="nav-row tight"><PrimaryButton onClick={next} disabled={!situationRevealed}>CONTINUER</PrimaryButton></div>
        </div>
      )}

      {key === "retain" && (
        <div className="story-beat">
          <h2 className="section-q small">À retenir</h2>
          <ol className="retain-list">{RETAIN_POINTS.map((pt) => <li key={pt}>{pt}</li>)}</ol>
          <p className="story-text">Chaque opérateur doit maîtriser l'identification des dangers liés aux machines et connaître les moyens de prévention associés à son activité.</p>
          <PrimaryButton onClick={onDone}>PASSER À L'ÉVALUATION</PrimaryButton>
        </div>
      )}

      {step === 0 && <div className="nav-row"><GhostButton onClick={onBack}>Retour</GhostButton><div /></div>}
    </StageLayout>
  );
}

/* ============================================================
   SCREEN — Machines quiz (evaluation)
   ============================================================ */
function ScreenMachinesQuiz({ onDone, onBack, recordAnswer }) {
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const q = MACHINES_QUIZ[step];

  function submit(id) { setSelected(id); setRevealed(true); recordAnswer(q.id, id === q.correct, q.tag); }
  function next() {
    if (step < MACHINES_QUIZ.length - 1) { setStep(step + 1); setSelected(null); setRevealed(false); }
    else onDone();
  }
  const isCorrect = selected === q.correct;

  return (
    <StageLayout mood={!revealed ? "question" : isCorrect ? "bonne" : "mauvaise"} wide>
      <SpeechCard eyebrow={`ÉVALUATION · MACHINES · QUESTION ${step + 1} / ${MACHINES_QUIZ.length}`}><p>{COMPETENCIES[q.tag]}</p></SpeechCard>
      <div className="quiz-dots">{MACHINES_QUIZ.map((_, i) => <span key={i} className={"quiz-dot" + (i < step ? " done" : i === step ? " current" : "")} />)}</div>
      <h2 className="section-q small">{q.question}</h2>
      <OptionList options={q.options} selected={selected} revealed={revealed} correctId={q.correct} onSelect={submit} />
      {revealed && <FeedbackNote ok={isCorrect} text={isCorrect ? q.feedback.right : q.feedback.wrong} />}
      <div className="nav-row">
        <GhostButton onClick={onBack}>Retour</GhostButton>
        <PrimaryButton onClick={next} disabled={!revealed}>{step < MACHINES_QUIZ.length - 1 ? "QUESTION SUIVANTE" : "VOIR MON SCORE"}</PrimaryButton>
      </div>
    </StageLayout>
  );
}

/* ============================================================
   SCREEN — Score (with competency breakdown) & Validation
   ============================================================ */
function ScreenScore({ quizAnswers, onNext, onBack, saving, saved }) {
  const entries = Object.values(quizAnswers);
  const total = entries.length;
  const correctCount = entries.filter((a) => a.correct).length;
  const pct = total ? Math.round((correctCount / total) * 100) : 0;
  const threshold = 80;
  const passed = pct >= threshold;

  const byTag = {};
  Object.values(quizAnswers).forEach((a) => {
    if (!a.tag) return;
    if (!byTag[a.tag]) byTag[a.tag] = { correct: 0, total: 0 };
    byTag[a.tag].total += 1;
    if (a.correct) byTag[a.tag].correct += 1;
  });
  const competencyScores = Object.keys(COMPETENCIES).map((tag) => ({
    tag, label: COMPETENCIES[tag],
    pct: byTag[tag] && byTag[tag].total ? Math.round((byTag[tag].correct / byTag[tag].total) * 100) : null,
  }));
  const weakest = competencyScores.filter((c) => c.pct !== null).sort((a, b) => a.pct - b.pct)[0];

  return (
    <StageLayout mood={passed ? "felicitations" : "attention"} wide>
      <SpeechCard eyebrow="VOTRE RÉSULTAT"><p>Voici le bilan du module « Risques liés aux machines ».</p></SpeechCard>
      <div className="score-panel">
        <div className="score-ring-wrap">
          <svg viewBox="0 0 120 120" width="130" height="130">
            <circle cx="60" cy="60" r="52" fill="none" stroke="#E1E9EE" strokeWidth="12" />
            <circle cx="60" cy="60" r="52" fill="none" stroke={passed ? COLORS.ok : COLORS.yellow} strokeWidth="12" strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 52} strokeDashoffset={2 * Math.PI * 52 * (1 - pct / 100)} transform="rotate(-90 60 60)" />
          </svg>
          <div className="score-ring-label"><span className="score-num">{pct}%</span><span className="score-cap">SCORE</span></div>
        </div>
        <div className="score-detail">
          {competencyScores.map((c) => (
            <div className="readout-row" key={c.tag}><span>{c.label}</span><span className="mono">{c.pct === null ? "—" : `${c.pct}%`}</span></div>
          ))}
          <div className="readout-row"><span>Seuil de validation</span><span className="mono">{threshold}%</span></div>
        </div>
      </div>
      {passed
        ? <FeedbackNote ok text="MODULE VALIDÉ — votre score dépasse le seuil requis." />
        : <FeedbackNote ok={false} text={`MODULE À REVOIR — nous vous recommandons de revoir en priorité : ${weakest ? weakest.label.toLowerCase() : "les points ci-dessus"}.`} />}
      <div className="nav-row">
        <GhostButton onClick={onBack}>Retour</GhostButton>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <SavedIndicator saving={saving} saved={saved} />
          <PrimaryButton onClick={onNext}>{passed ? "VALIDER LE MODULE" : "VOIR LE DÉTAIL"}</PrimaryButton>
        </div>
      </div>
    </StageLayout>
  );
}
function ScreenValidation({ score, onDashboard, onRestart }) {
  return (
    <StageLayout mood="felicitations" wide>
      <div className="validation-card">
        <div className="validation-icon"><Icon name="shield" size={30} color="#fff" /></div>
        <div className="eyebrow center">STATUT · MODULE VALIDÉ</div>
        <h1 className="validation-title">Félicitations !</h1>
        <p className="validation-sub">Module « Risques liés aux machines » — {ORG_NAME}.</p>
        <div className="validation-stats"><div className="vstat"><span className="vstat-num">{score}%</span><span className="vstat-cap">Score final</span></div></div>
        <div className="validation-actions">
          <button className="btn-secondary" onClick={onDashboard}>RETOUR AU TABLEAU DE BORD</button>
          <button className="btn-primary full"><Icon name="download" size={17} color="#123047" /><span>TÉLÉCHARGER MON ATTESTATION</span></button>
        </div>
        <button className="restart-link" onClick={onRestart}>Recommencer la démonstration</button>
      </div>
    </StageLayout>
  );
}

/* ============================================================
   ROOT APP
   ============================================================ */
export default function App() {
  const [step, setStep] = useState("welcome");
  const [history, setHistory] = useState([]);
  const [identity, setIdentity] = useState({});
  const [role, setRole] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({}); // { key: { correct, tag } }
  const [transitioning, setTransitioning] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [progressSaving, setProgressSaving] = useState(false);
  const [progressSaved, setProgressSaved] = useState(false);
  const containerRef = useRef(null);
  const userIdRef = useRef("u_" + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4));

  function goTo(nextStep) {
    setTransitioning(true);
    setTimeout(() => {
      setHistory((h) => [...h, step]);
      setStep(nextStep);
      setTransitioning(false);
      if (containerRef.current) containerRef.current.scrollTop = 0;
    }, 220);
  }
  function goBack() {
    setTransitioning(true);
    setTimeout(() => {
      setHistory((h) => { const c = [...h]; setStep(c.pop() || "welcome"); return c; });
      setTransitioning(false);
      if (containerRef.current) containerRef.current.scrollTop = 0;
    }, 220);
  }
  function recordAnswer(key, correct, tag) {
    setQuizAnswers((prev) => ({ ...prev, [key]: { correct, tag } }));
  }

  const entries = Object.values(quizAnswers);
  const total = entries.length;
  const correctCount = entries.filter((a) => a.correct).length;
  const pct = total ? Math.round((correctCount / total) * 100) : 0;

  useEffect(() => {
    if (step !== "dashboard") return;
    setProfileSaving(true); setProfileSaved(false);
    saveProfileToStore(userIdRef.current, { identity, role }).then((ok) => { setProfileSaving(false); setProfileSaved(ok); });
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (step !== "score") return;
    setProgressSaving(true); setProgressSaved(false);
    saveProgressToStore(userIdRef.current, { identity, role, module: "machines", score: pct, correct: correctCount, total, status: pct >= 80 ? "validee" : "a_revoir" })
      .then((ok) => { setProgressSaving(false); setProgressSaved(ok); });
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  function restart() {
    setQuizAnswers({}); setIdentity({}); setRole(null); setHistory([]);
    setProfileSaved(false); setProgressSaved(false);
    goTo("welcome");
  }

  let ScreenEl = null;
  if (step === "welcome") ScreenEl = <ScreenWelcome onStart={() => goTo("identification")} />;
  else if (step === "identification") ScreenEl = <ScreenIdentification identity={identity} setIdentity={setIdentity} role={role} setRole={setRole} onNext={() => goTo("presentation")} onBack={goBack} />;
  else if (step === "presentation") ScreenEl = <ScreenPresentation prenom={identity.prenom} onNext={() => goTo("dashboard")} onBack={goBack} />;
  else if (step === "dashboard") ScreenEl = <ScreenDashboard identity={identity} role={role} onContinueMachines={() => goTo("machines-module")} onBack={goBack} saving={profileSaving} saved={profileSaved} />;
  else if (step === "machines-module") ScreenEl = <ScreenMachinesModule onDone={() => goTo("machines-quiz")} onBack={goBack} recordAnswer={recordAnswer} />;
  else if (step === "machines-quiz") ScreenEl = <ScreenMachinesQuiz onDone={() => goTo("score")} onBack={goBack} recordAnswer={recordAnswer} />;
  else if (step === "score") ScreenEl = <ScreenScore quizAnswers={quizAnswers} onNext={() => goTo("validation")} onBack={goBack} saving={progressSaving} saved={progressSaved} />;
  else if (step === "validation") ScreenEl = <ScreenValidation score={pct} onDashboard={() => goTo("dashboard")} onRestart={restart} />;

  return (
    <div className="app-root">
      <style>{`
        ${FONT_IMPORT}
        * { box-sizing: border-box; }
        .app-root {
          --navy:${COLORS.navy}; --teal:${COLORS.teal}; --yellow:${COLORS.yellow};
          --mist:${COLORS.mist}; --white:${COLORS.white}; --ink:${COLORS.ink};
          --ok:${COLORS.ok}; --warn:${COLORS.warn};
          font-family: 'Inter', sans-serif; background: var(--mist);
          background-image: radial-gradient(circle at 1px 1px, rgba(18,48,71,0.055) 1px, transparent 0);
          background-size: 22px 22px; color: var(--ink); min-height: 100vh; display: flex; flex-direction: column;
        }
        h1, h2, h3 { font-family: 'Space Grotesk', sans-serif; margin: 0; color: var(--navy); }
        p { margin: 0 0 8px 0; line-height: 1.55; }
        button { font-family: inherit; cursor: pointer; }
        input { font-family: inherit; }

        @keyframes waveRotate { 0%,100% { transform: rotate(0deg); } 20% { transform: rotate(20deg); } 40% { transform: rotate(-6deg); } 60% { transform: rotate(18deg); } 80% { transform: rotate(-4deg); } }
        .arm-wave { animation: waveRotate 1.8s ease-in-out 2; transform-box: fill-box; }
        @keyframes popIn { 0% { transform: scale(0.5) rotate(0deg); opacity: 0; } 55% { transform: scale(1.12) rotate(-4deg); opacity: 1; } 100% { transform: scale(1) rotate(0deg); } }
        .arm-pop { animation: popIn .5s cubic-bezier(.34,1.56,.64,1) 1; transform-box: fill-box; }
        @keyframes pulseOnce { 0%,100% { transform: scale(1); } 50% { transform: scale(1.08); } }
        .arm-pulse { animation: pulseOnce .7s ease-in-out 1; transform-box: fill-box; }

        .app-header { display: flex; align-items: center; justify-content: space-between; padding: 16px 28px; background: var(--white); border-bottom: 1px solid #E4EAEE; position: sticky; top: 0; z-index: 20; }
        .header-left { display:flex; align-items:center; gap:10px; }
        .logo-mark { width: 34px; height: 34px; border-radius: 8px; background: var(--navy); color: var(--yellow); display:flex; align-items:center; justify-content:center; font-family:'Space Grotesk'; font-weight:700; font-size:12px; }
        .logo-word { font-weight:600; color: var(--navy); font-size:14px; }
        .header-center { font-family:'IBM Plex Mono'; font-size:12px; letter-spacing: 2px; color: var(--teal); font-weight:600; }
        .header-right { display:flex; align-items:center; gap:8px; position:relative; }
        .icon-btn { background:none; border:1px solid #E4EAEE; border-radius:8px; width:34px; height:34px; display:flex; align-items:center; justify-content:center; }
        .lang-wrap { position:relative; }
        .lang-btn { display:flex; align-items:center; gap:6px; background:none; border:1px solid #E4EAEE; border-radius:8px; padding:7px 10px; font-size:13px; font-weight:600; color: var(--teal); }
        .lang-menu { position:absolute; right:0; top:42px; background:#fff; border:1px solid #E4EAEE; border-radius:10px; box-shadow:0 8px 24px rgba(18,48,71,0.12); overflow:hidden; width:170px; }
        .lang-item { padding:10px 14px; font-size:13px; display:flex; justify-content:space-between; }
        .lang-item.active { color: var(--navy); font-weight:600; background:#F0F5F8; }
        .lang-item.disabled { color:#9AA7B0; }
        .lang-item.disabled span { font-size:10px; text-transform:uppercase; }

        .app-body { flex:1; display:flex; flex-direction:column; overflow:auto; }
        .stage-viewport { flex:1; display:flex; align-items:flex-start; justify-content:center; padding: 40px 24px 24px; }
        .stage-grid { width:100%; max-width: 980px; display:grid; grid-template-columns: 220px 1fr; gap: 36px; align-items:start; }
        .content-col.wide { max-width: none; }
        .screen-fade { transition: opacity .22s ease, transform .22s ease; }
        .screen-fade.out { opacity:0; transform: translateY(6px); }
        .screen-fade.in { opacity:1; transform: translateY(0); }

        .badge-col { position: sticky; top: 90px; }
        .id-badge { background:#fff; border-radius:18px; padding: 26px 18px 18px; border:1px solid #E4EAEE; box-shadow: 0 10px 28px rgba(18,48,71,0.07); display:flex; flex-direction:column; align-items:center; position:relative; }
        .id-clip { position:absolute; top:-9px; width:46px; height:16px; border-radius:6px; background: var(--navy); }
        .id-caption { margin-top:10px; font-family:'IBM Plex Mono'; font-size:10.5px; letter-spacing:1.6px; color: var(--teal); font-weight:600; }

        .speech-card { background:#fff; border-radius:16px; padding:22px 26px; border:1px solid #E4EAEE; box-shadow: 0 6px 18px rgba(18,48,71,0.05); margin-bottom:20px; }
        .eyebrow { font-family:'IBM Plex Mono'; font-size:11px; letter-spacing:1.8px; color: var(--teal); font-weight:600; margin-bottom:8px; }
        .eyebrow.center { text-align:center; }
        .speech-title { font-size:24px; margin-bottom:10px; }
        .speech-body p { color: var(--ink); font-size:15px; }

        .cta-block { display:flex; flex-direction:column; align-items:flex-start; gap:8px; }
        .btn-primary { background: var(--yellow); color: var(--navy); border:none; border-radius:12px; padding: 15px 22px; font-weight:700; font-size:14.5px; letter-spacing:0.4px; display:flex; align-items:center; gap:10px; box-shadow: 0 8px 18px rgba(245,184,46,0.35); transition: transform .15s ease, box-shadow .15s ease; }
        .btn-primary:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 10px 22px rgba(245,184,46,0.45); }
        .btn-primary:disabled { opacity:0.4; cursor:not-allowed; box-shadow:none; }
        .btn-primary.full { justify-content:center; width:100%; }
        .btn-ghost { background:none; border:none; display:flex; align-items:center; gap:6px; color: var(--teal); font-weight:600; font-size:13.5px; padding:10px 4px; }
        .btn-secondary { background:#fff; border:1.5px solid var(--navy); color:var(--navy); border-radius:12px; padding:14px 22px; font-weight:700; font-size:13.5px; }
        .nav-row { display:flex; justify-content:space-between; align-items:center; margin-top:22px; flex-wrap:wrap; gap:10px; }
        .nav-row.tight { justify-content:flex-end; margin-top:14px; }

        .saved-pill { display:flex; align-items:center; gap:6px; font-family:'IBM Plex Mono'; font-size:11px; color: var(--teal); background:#F0F5F8; padding:6px 10px; border-radius:20px; }
        .saved-pill.ok { color: var(--ok); background:#EAF6EF; }

        .section-q { font-size:19px; margin: 4px 0 16px; }
        .section-q.small { font-size:17px; margin: 4px 0 12px; }

        /* identification form */
        .field-grid { display:grid; grid-template-columns: repeat(3, 1fr); gap:12px; margin-bottom:22px; }
        .field { display:flex; flex-direction:column; gap:6px; font-size:12.5px; font-weight:600; color: var(--navy); }
        .field input { border:1.5px solid #E4EAEE; border-radius:10px; padding:10px 12px; font-size:13.5px; color: var(--ink); background:#fff; }
        .field input:focus { outline:none; border-color: var(--teal); }

        .role-grid { display:grid; grid-template-columns: repeat(3, 1fr); gap:12px; }
        .role-card { display:flex; align-items:center; gap:10px; text-align:left; background:#fff; border:1.5px solid #E4EAEE; border-radius:14px; padding:13px 14px; transition: all .15s ease; }
        .role-card:hover { border-color: var(--teal); transform: translateY(-2px); }
        .role-card.selected { border-color: var(--navy); background: var(--navy); }
        .role-label { font-weight:700; font-size:13.5px; color: var(--ink); }
        .role-card.selected .role-label { color:#fff; }
        .dept-icon { width:34px; height:34px; border-radius:9px; background:#F0F5F8; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
        .role-card.selected .dept-icon { background: rgba(255,255,255,0.15); }

        /* presentation chain */
        .chain-row { display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-bottom:18px; }
        .chain-pill { background: var(--navy); color: var(--yellow); font-family:'IBM Plex Mono'; font-weight:700; font-size:11.5px; letter-spacing:1px; padding:9px 14px; border-radius:20px; }

        /* identity panel */
        .identity-panel { background:#fff; border:1.5px solid #E4EAEE; border-radius:14px; padding:6px 18px; margin-bottom:20px; }
        .identity-row { display:flex; justify-content:space-between; padding:10px 0; border-bottom:1px dashed #E4EAEE; font-size:13.5px; }
        .identity-row:last-child { border-bottom:none; }
        .identity-row span { color:#8A99A2; }
        .identity-row strong { color: var(--navy); }

        /* module track list */
        .module-track-list { display:flex; flex-direction:column; gap:8px; margin-bottom:16px; }
        .track-row { display:flex; align-items:center; gap:12px; background:#fff; border:1.5px solid #E4EAEE; border-radius:12px; padding:12px 16px; }
        .track-row.locked { opacity:0.65; }
        .track-status { width:24px; height:24px; border-radius:50%; background:#F0F5F8; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
        .track-row.done .track-status { background: var(--ok); }
        .dot-current { width:9px; height:9px; border-radius:50%; background: var(--yellow); }
        .track-label { flex:1; font-weight:600; font-size:13.5px; color: var(--ink); }
        .track-btn { background: var(--yellow); color: var(--navy); border:none; border-radius:8px; padding:7px 14px; font-weight:700; font-size:12px; }
        .track-soon { font-family:'IBM Plex Mono'; font-size:10px; color:#8A99A2; font-weight:600; }

        /* generic content blocks reused across the app */
        .concept-row { display:flex; align-items:stretch; gap:14px; margin-bottom:14px; }
        .concept-card { flex:1; background:#F6F8FA; border:1.5px solid #E4EAEE; border-radius:14px; padding:16px 18px; }
        .concept-label { font-family:'Space Grotesk'; font-weight:700; color: var(--navy); letter-spacing:1px; font-size:14px; margin-bottom:6px; }
        .concept-versus { align-self:center; font-family:'Space Grotesk'; font-size:20px; font-weight:700; color: var(--yellow); }
        .situation-box.alert { display:none; }
        .situation-tag { font-family:'IBM Plex Mono'; font-size:10.5px; letter-spacing:1.6px; color: var(--teal); font-weight:600; }
        .situation-tag.alert { color:#8A5A00; }

        .story-dots { display:flex; gap:5px; margin-bottom: 16px; flex-wrap: wrap; }
        .story-dot { width:16px; height:5px; border-radius:3px; background:#E1E9EE; }
        .story-dot.current { background: var(--yellow); }
        .story-dot.done { background: var(--ok); }
        .story-beat { background:#fff; border:1.5px solid #E4EAEE; border-radius:16px; padding:22px 24px; }
        .story-text { font-size:14.5px; color: var(--ink); margin-bottom:14px; }

        .chip-row { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:16px; }
        .static-chip { background:#F0F5F8; border-radius:20px; padding:6px 13px; font-size:12.5px; font-weight:600; color: var(--navy); }

        /* classify activity */
        .classify-list { display:flex; flex-direction:column; gap:12px; margin-bottom:6px; }
        .classify-row { background:#F6F8FA; border-radius:12px; padding:12px 16px; }
        .classify-row p { font-size:13.5px; margin-bottom:8px; }
        .classify-buttons { display:flex; gap:8px; }
        .classify-btn { flex:1; border:1.5px solid #E4EAEE; background:#fff; border-radius:9px; padding:8px; font-weight:700; font-size:12px; color: var(--ink); }
        .classify-btn.correct { border-color: var(--ok); background:#EAF6EF; color: var(--ok); }
        .classify-btn.incorrect { border-color: var(--warn); background:#FBEDEA; color: var(--warn); }
        .classify-btn.muted { opacity:0.5; }

        /* click diagrams (parts / devices) */
        .diagram-grid { display:flex; flex-wrap:wrap; gap:10px; margin-bottom:10px; }
        .diagram-chip { background:#fff; border:1.5px solid #E4EAEE; border-radius:20px; padding:9px 16px; font-size:12.5px; font-weight:600; color: var(--ink); display:flex; align-items:center; gap:6px; transition: all .12s ease; }
        .diagram-chip:hover { border-color: var(--teal); }
        .diagram-chip.found { background: var(--ok); border-color: var(--ok); color:#fff; }
        @keyframes shakeX { 0%,100% { transform: translateX(0); } 25% { transform: translateX(-3px); } 75% { transform: translateX(3px); } }
        .diagram-chip.shake { animation: shakeX .3s ease; border-color: var(--warn); color: var(--warn); }
        .diagram-counter { font-family:'IBM Plex Mono'; font-size:12px; color: var(--teal); font-weight:600; }

        /* video */
        .video-box { margin-bottom:16px; }
        .video-canvas { background: var(--navy); border-radius:14px; height:150px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:6px; color:#fff; text-align:center; padding:0 20px; }
        .video-canvas span { font-size:12.5px; }
        .video-note { font-size:10.5px !important; color:#9FB3BE; }
        .video-canvas.playing svg { animation: spin 2s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .video-controls { display:flex; gap:8px; margin-top:10px; }
        .video-btn { display:flex; align-items:center; gap:6px; background:#fff; border:1.5px solid #E4EAEE; border-radius:9px; padding:8px 12px; font-size:12.5px; font-weight:600; color: var(--navy); }

        /* mechanism flow + mini match */
        .mech-flow { display:flex; flex-wrap:wrap; align-items:center; gap:6px; margin-bottom:16px; }
        .mech-pill { background:#F0F5F8; color: var(--navy); font-family:'IBM Plex Mono'; font-weight:700; font-size:10.5px; letter-spacing:0.6px; padding:7px 11px; border-radius:8px; }
        .mini-match-list { display:flex; flex-direction:column; gap:12px; }
        .mini-match-row { background:#F6F8FA; border-radius:12px; padding:12px 16px; }
        .mini-match-row p { font-size:13.5px; margin-bottom:8px; }
        .mini-match-options { display:flex; flex-wrap:wrap; gap:8px; }
        .mini-match-btn { border:1.5px solid #E4EAEE; background:#fff; border-radius:9px; padding:7px 12px; font-size:12px; font-weight:600; color: var(--ink); }
        .mini-match-btn.correct { border-color: var(--ok); background:#EAF6EF; color: var(--ok); }
        .mini-match-btn.incorrect { border-color: var(--warn); background:#FBEDEA; color: var(--warn); }
        .mini-match-btn.muted { opacity:0.5; }

        /* regulation placeholder */
        .reg-card { border:1.5px dashed #C7D6DD; border-radius:14px; padding:6px 18px; margin-bottom:10px; }
        .reg-row { display:flex; justify-content:space-between; gap:12px; padding:10px 0; border-bottom:1px dashed #E4EAEE; font-size:13px; }
        .reg-row:last-child { border-bottom:none; }
        .reg-row span:first-child { color: var(--navy); font-weight:700; }
        .reg-placeholder { color:#9AA7B0; font-style:italic; }
        .reg-note { font-size:12px; color:#8A99A2; margin-bottom:16px; }

        .retain-list { margin:0 0 14px; padding-left:20px; }
        .retain-list li { font-size:13.5px; color: var(--ink); margin-bottom:6px; }

        .option-list { display:flex; flex-direction:column; gap:9px; }
        .option-row { display:flex; align-items:center; gap:12px; background:#fff; border:1.5px solid #E4EAEE; border-radius:12px; padding:13px 16px; text-align:left; font-size:14px; color: var(--ink); transition: all .12s ease; }
        .option-row:hover:not(:disabled) { border-color: var(--teal); }
        .option-row.selected { border-color: var(--navy); background:#F0F5F8; }
        .option-row.correct { border-color: var(--ok); background:#EAF6EF; }
        .option-row.incorrect { border-color: var(--warn); background:#FBEDEA; }
        .option-row.muted { opacity:0.55; }
        .option-letter { width:26px; height:26px; border-radius:7px; background:#F0F5F8; color: var(--navy); font-weight:700; font-size:12px; display:flex; align-items:center; justify-content:center; flex-shrink:0; font-family:'IBM Plex Mono'; }
        .option-row.correct .option-letter { background: var(--ok); color:#fff; }
        .option-row.incorrect .option-letter { background: var(--warn); color:#fff; }
        .option-text { flex:1; }

        .feedback-note { display:flex; gap:10px; align-items:flex-start; margin-top:14px; padding:14px 16px; border-radius:12px; background:#EAF6EF; }
        .feedback-note.warn { background:#FBEDEA; }
        .feedback-note p { margin:0; font-size:13.5px; color: var(--ink); }

        .quiz-dots { display:flex; gap:6px; margin-bottom: 4px; }
        .quiz-dot { width:26px; height:5px; border-radius:3px; background:#E1E9EE; }
        .quiz-dot.current { background: var(--yellow); }
        .quiz-dot.done { background: var(--ok); }

        .score-panel { display:flex; gap:30px; align-items:center; background:#fff; border:1.5px solid #E4EAEE; border-radius:18px; padding:26px; margin-bottom:16px; flex-wrap:wrap; }
        .score-ring-wrap { position:relative; width:130px; height:130px; flex-shrink:0; }
        .score-ring-label { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; }
        .score-num { font-family:'Space Grotesk'; font-size:28px; font-weight:700; color: var(--navy); }
        .score-cap { font-family:'IBM Plex Mono'; font-size:10px; letter-spacing:1.6px; color:#8A99A2; }
        .score-detail { flex:1; min-width:240px; }
        .readout-row { display:flex; justify-content:space-between; font-size:13px; color:#5C6B74; padding:8px 2px; border-top:1px dashed #E4EAEE; }
        .mono { font-family:'IBM Plex Mono'; font-weight:600; color: var(--navy); }

        .validation-card { background:#fff; border-radius:20px; border:1.5px solid #E4EAEE; padding:40px 36px; text-align:center; box-shadow:0 14px 36px rgba(18,48,71,0.08); }
        .validation-icon { width:56px; height:56px; border-radius:16px; background: var(--ok); margin:0 auto 16px; display:flex; align-items:center; justify-content:center; }
        .validation-title { font-size:30px; margin-bottom:6px; }
        .validation-sub { color:#5C6B74; margin-bottom: 22px; }
        .validation-stats { display:flex; align-items:center; justify-content:center; gap:28px; margin-bottom:26px; }
        .vstat { display:flex; flex-direction:column; }
        .vstat-num { font-family:'Space Grotesk'; font-size:26px; font-weight:700; color: var(--navy); }
        .vstat-cap { font-family:'IBM Plex Mono'; font-size:10.5px; letter-spacing:1px; color:#8A99A2; }
        .validation-actions { display:flex; flex-direction:column; gap:10px; max-width:340px; margin:0 auto; }
        .restart-link { margin-top:18px; background:none; border:none; color: var(--teal); font-size:13px; font-weight:600; text-decoration:underline; }

        .rail-wrap { padding: 14px 28px 22px; background:#fff; border-top:1px solid #E4EAEE; }
        .rail-track { position:relative; max-width:640px; margin:0 auto; height:44px; }
        .rail-track::before { content:''; position:absolute; top:11px; left:0; right:0; height:4px; background:#E4EAEE; border-radius:2px; }
        .rail-fill { position:absolute; top:11px; left:0; height:4px; background: var(--ok); border-radius:2px; transition: width .3s ease; z-index:1; }
        .rail-node-wrap { position:absolute; top:0; transform: translateX(-50%); display:flex; flex-direction:column; align-items:center; z-index:2; }
        .rail-node { width:26px; height:26px; border-radius:50%; background:#fff; border:3px solid #E4EAEE; display:flex; align-items:center; justify-content:center; }
        .rail-node.done { background: var(--ok); border-color: var(--ok); }
        .rail-node.current { border-color: var(--yellow); background: var(--yellow); }
        .rail-num { font-family:'IBM Plex Mono'; font-size:10px; font-weight:700; color:#8A99A2; }
        .rail-node.current .rail-num { color: var(--navy); }
        .rail-label { font-size:10.5px; color:#8A99A2; margin-top:5px; white-space:nowrap; font-weight:500; }
        .rail-label.current { color: var(--navy); font-weight:700; }

        @media (max-width: 760px) {
          .app-header { padding: 12px 16px; }
          .header-center { position:absolute; left:50%; transform:translateX(-50%); font-size:10px; }
          .logo-word { display:none; }
          .stage-viewport { padding: 20px 14px 14px; }
          .stage-grid { grid-template-columns: 1fr; gap:16px; }
          .badge-col { position:static; display:flex; justify-content:center; }
          .id-badge { flex-direction:row; gap:14px; padding:14px 18px; width:100%; }
          .id-badge svg { width:76px; height:76px; }
          .id-caption { margin-top:0; }
          .id-clip { display:none; }
          .field-grid { grid-template-columns: 1fr 1fr; }
          .role-grid { grid-template-columns: 1fr 1fr; }
          .concept-row { flex-direction:column; }
          .score-panel { flex-direction:column; }
          .rail-label { display:none; }
          .rail-track { max-width:100%; }
          .validation-card { padding: 28px 20px; }
        }
      `}</style>

      <Header onHelp={() => alert("Besoin d'aide ? Contactez votre responsable HSE.")} />
      <div className="app-body" ref={containerRef}>
        <div className="stage-viewport">
          <div className={"screen-fade " + (transitioning ? "out" : "in")} style={{ width: "100%" }}>{ScreenEl}</div>
        </div>
      </div>
      <ProgressRail step={step} />
    </div>
  );
}
