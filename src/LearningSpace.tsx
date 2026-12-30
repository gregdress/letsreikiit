"use client";
const Link = "a";
import ReikiSymbol from "./ReikiSymbol";
import { PodcastCard } from "./Podcast";
import { useEffect, useState } from "react";
import s from "./learning.module.css";
export type LearningLesson = {
  id: string;
  title: string;
  durationMinutes: number;
  bodyHtml: string;
  source: string;
  quiz: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
  exercise: { instructions: string; checks: string[] };
};
export type ChallengeDay = {
  day: number;
  title: string;
  reflection: string;
  ritual: string[];
  question: string;
  action: string;
  quote: string;
};
export type LearningData = {
  schemaVersion: number;
  prerequisite?: string;
  challenge: ChallengeDay[];
  lessons: LearningLesson[];
  guide: {
    status: string;
    title: string;
    url?: string;
    source?: string;
    prerequisite?: string;
  };
};
type State = {
  version: 1;
  attempts: Record<string, number>;
  done: Record<string, boolean>;
  answers: Record<string, number[]>;
  passed: Record<string, boolean>;
  checks: Record<string, boolean[]>;
  notes: Record<string, string>;
  days: Record<string, boolean>;
  dayNotes: Record<string, string>;
  last: string;
  start: string;
  goal: number;
};
export const empty: State = {
  version: 1,
  attempts: {},
  done: {},
  answers: {},
  passed: {},
  checks: {},
  notes: {},
  days: {},
  dayNotes: {},
  last: "",
  start: "",
  goal: 3,
};

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
export default function LearningSpace({
  state,
  setState,
  status,
  segments,
  data,
  help,
}) {
  const [search, setSearch] = useState("");
  const [showCorrection, setShowCorrection] = useState(false);
  const [toast, setToast] = useState("");
  useEffect(() => {
    setShowCorrection(false);
    setToast("");
  }, [segments.join("/")]);
  const area = segments[0] || "accueil";
  const lesson = data.lessons.find((l) => l.id === segments[1]);
  useEffect(() => {
    if (lesson && state.last !== lesson.id)
      setState((v) => ({ ...v, last: lesson.id }));
  }, [lesson?.id]);
  const completed = data.lessons.filter((l) => state.done[l.id]).length;
  const doneDays = data.challenge.filter((d) => state.days[d.day]).length;
  const exerciseCount = data.lessons.filter(
    (l) =>
      l.exercise.checks.length > 0 &&
      l.exercise.checks.every((_, i) => state.checks[l.id]?.[i]),
  ).length;
  const xp =
    completed * 20 +
    data.lessons.filter((l) => state.passed[l.id]).length * 25 +
    exerciseCount * 30 +
    doneDays * 50;
  const currentDay = state.start
    ? Math.max(
        1,
        Math.floor((Date.parse(today()) - Date.parse(state.start)) / 86400000) +
          1,
      )
    : 1;
  const href = (path: string) => "#/espace" + (path ? "/" + path : "");
  const nextLesson =
    data.lessons.find((l) => !state.done[l.id]) || data.lessons[0];
  const notify = (text: string) => setToast(text);
  function update<K extends keyof State>(key: K, value: State[K]) {
    setState((v) => ({ ...v, [key]: value }));
  }
  function checkLesson(l: LearningLesson) {
    const chosen = state.answers[l.id] || [];
    if (l.quiz.some((_, i) => typeof chosen[i] !== "number")) {
      notify("Choisis une réponse pour chaque question.");
      return;
    }
    const score = l.quiz.filter((q, i) => q.correctIndex === chosen[i]).length;
    const passed = score >= Math.ceil((l.quiz.length * 2) / 3);
    setShowCorrection(true);
    setState((v) => ({
      ...v,
      attempts: { ...v.attempts, [l.id]: (v.attempts[l.id] || 0) + 1 },
      passed: { ...v.passed, [l.id]: v.passed[l.id] || passed },
    }));
    notify(
      passed
        ? "Les repères sont là. Tu peux poursuivre à ton rythme."
        : "Reprends les explications, puis réessaie sans pression.",
    );
  }
  const selectedDay =
    data.challenge.find((d) => d.day === Number(segments[1] || 1)) ||
    data.challenge[0];
  const items = [
    ["accueil", "Accueil", "⌂"],
    ["auto-soin", "Auto-soin", "reiki"],
    ["challenge", "14 jours", "☀"],
    ["communaute", "Rejoindre la communauté", "↗"],
    ["aide", "Aide", "?"],
  ];
  return (
    <div className={s.app}>
      <aside className={s.sidebar}>
        <p className={s.smallTitle}>TON ESPACE LET’S REIKI IT</p>
        <nav aria-label="Navigation de l’espace client">
          {items.map(([path, label, icon]) => (
            <Link
              key={path}
              href={href(path === "accueil" ? "" : path)}
              aria-current={area === path ? "page" : undefined}
            >
              <span aria-hidden="true">
                {icon === "reiki" ? <ReikiSymbol /> : icon}
              </span>
              {label}
            </Link>
          ))}
        </nav>
        <p className={s.sidebarNote}>
          L’esprit ouvert.
          <br />
          Les pieds sur terre.
        </p>
      </aside>
      <div className={s.workspace}>
        <header className={s.top}>
          <span>Mon parcours</span>
          <span role="status">{status}</span>
        </header>
        <div className={s.content}>
          {area === "accueil" && (
            <>
              <p className={s.kicker}>UN PETIT PAS À LA FOIS</p>
              <h1>
                Ça fait du bien
                <br />
                <em>de te retrouver ici.</em>
              </h1>
              <p>
                Aujourd’hui, tu as peut-être cinq minutes, peut-être un peu
                plus. Choisis une leçon, ouvre ton carnet ou retrouve ton petit
                rituel. On reprend là où tu en étais.
              </p>
              <div className={s.stats}>
                <div>
                  <strong>
                    {completed}/{data.lessons.length}
                  </strong>
                  <span>leçons parcourues</span>
                </div>
                <div>
                  <strong>{doneDays}/14</strong>
                  <span>journées validées</span>
                </div>
                <div>
                  <strong>{xp}</strong>
                  <span>points de pratique</span>
                </div>
              </div>
              <div className={s.dashboard}>
                <article className={s.card}>
                  <p className={s.kicker}>TON PARCOURS D’AUTO-SOIN</p>
                  <h2>
                    {state.last
                      ? "On reprend où tu en étais ?"
                      : "On s’y met, tout doucement ?"}
                  </h2>
                  <p>
                    Retrouve les gestes et les repères transmis lors de ton
                    initiation. Prends ce qui t’aide aujourd’hui, sans chercher
                    à tout faire d’un coup.
                  </p>
                  <progress
                    value={completed}
                    max={data.lessons.length}
                    aria-label="Progression du parcours"
                  />
                  <Link
                    className={s.button}
                    href={href(
                      "auto-soin/" + (state.last || nextLesson?.id || ""),
                    )}
                  >
                    {state.last
                      ? "Reprendre ma lecture"
                      : "Découvrir le parcours"}{" "}
                    ↗
                  </Link>
                </article>
                <article className={s.greenCard}>
                  <p className={s.kicker}>LE MÊME DÉFI QUE REIKI PRO</p>
                  <h2>
                    14 jours pour
                    <br />
                    <em>revenir à soi.</em>
                  </h2>
                  <p>
                    Une réflexion, un petit rituel et une action. Cinq à dix
                    minutes, sans course contre la montre.
                  </p>
                  <Link
                    className={s.lightButton}
                    href={href(
                      "challenge/" +
                        (data.challenge.find((d) => !state.days[d.day])?.day ||
                          1),
                    )}
                  >
                    Ouvrir mon défi ↗
                  </Link>
                </article>
              </div>
              <div className={s.dashboard}>
                <article className={s.card}>
                  <h2>Ton guide de pratique</h2>
                  <p>
                    Le support PDF et le parcours se complètent. Commence par
                    les prérequis, puis choisis une pratique adaptée.
                  </p>
                  <p className={s.small}>{data.guide.prerequisite}</p>
                  {data.guide.status === "available" && data.guide.url ? (
                    <a
                      href={data.guide.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={s.textLink}
                    >
                      Consulter le guide PDF ↗
                    </a>
                  ) : (
                    <p className={s.notice}>
                      Le document original est en cours de sélection. Aucun faux
                      lien de téléchargement.
                    </p>
                  )}
                </article>
                <article className={s.card}>
                  <h2>Et si tu te gardais un petit créneau ?</h2>
                  <label htmlFor="weekly-goal">
                    Mon objectif : {state.goal} moments par semaine
                  </label>
                  <input
                    id="weekly-goal"
                    type="range"
                    min="1"
                    max="7"
                    value={state.goal}
                    onChange={(e) => update("goal", Number(e.target.value))}
                  />
                  <p className={s.small}>
                    Une intention, pas une obligation. Tu peux l’ajuster quand
                    tu veux.
                  </p>
                </article>
              </div>
            </>
          )}
          {area === "auto-soin" && !lesson && (
            <>
              <p className={s.kicker}>COMPRENDRE · EXPÉRIMENTER · OBSERVER</p>
              <h1>
                Ton parcours
                <br />
                <em>d’auto-soin.</em>
              </h1>
              <p>{data.prerequisite}</p>
              {data.guide.status === "available" && data.guide.url && (
                <p className={s.small}>
                  <a
                    href={data.guide.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={s.textLink}
                  >
                    Ouvrir le guide PDF original ↗
                  </a>{" "}
                  · Respecte le degré indiqué sur chaque fiche.
                </p>
              )}
              <label className={s.search}>
                Rechercher dans le parcours
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Une leçon, un mot, une question…"
                />
              </label>
              <div className={s.lessons}>
                {data.lessons
                  .filter((l) =>
                    (l.title + " " + l.bodyHtml.replace(/<[^>]+>/g, " "))
                      .toLocaleLowerCase("fr")
                      .includes(search.toLocaleLowerCase("fr")),
                  )
                  .map((l, i) => (
                    <Link
                      href={href("auto-soin/" + l.id)}
                      key={l.id}
                      className={s.lessonCard}
                    >
                      <span className={s.kicker}>
                        REPÈRE {String(i + 1).padStart(2, "0")} ·{" "}
                        {l.durationMinutes} MIN
                      </span>
                      <h2>{l.title}</h2>
                      <span>
                        {state.done[l.id]
                          ? "✓ Lecture terminée"
                          : "Ouvrir la leçon ↗"}
                      </span>
                    </Link>
                  ))}
              </div>
              {!data.lessons.some((l) =>
                (l.title + " " + l.bodyHtml.replace(/<[^>]+>/g, " "))
                  .toLocaleLowerCase("fr")
                  .includes(search.toLocaleLowerCase("fr")),
              ) && (
                <p className={s.notice}>
                  Aucune leçon ne correspond à cette recherche. Essaie un mot
                  plus simple.
                </p>
              )}
            </>
          )}
          {area === "auto-soin" && lesson && (
            <>
              <Link href={href("auto-soin")} className={s.textLink}>
                ← Toutes les leçons
              </Link>
              <article className={s.lesson}>
                <p className={s.kicker}>
                  {lesson.durationMinutes} MIN · À TON RYTHME
                </p>
                <h1>{lesson.title}</h1>
                <div
                  className={s.lessonBody}
                  dangerouslySetInnerHTML={{ __html: lesson.bodyHtml }}
                />
                <label className={s.check}>
                  <input
                    type="checkbox"
                    checked={!!state.done[lesson.id]}
                    onChange={(e) =>
                      setState((v) => ({
                        ...v,
                        done: { ...v.done, [lesson.id]: e.target.checked },
                      }))
                    }
                  />
                  <span>J’ai parcouru cette leçon.</span>
                </label>
                <section className={s.exercise}>
                  <h2>À toi de jouer</h2>
                  <p>{lesson.exercise.instructions}</p>
                  {lesson.exercise.checks.map((c, i) => (
                    <label key={i} className={s.check}>
                      <input
                        type="checkbox"
                        checked={!!state.checks[lesson.id]?.[i]}
                        onChange={(e) =>
                          setState((v) => {
                            const checks = [...(v.checks[lesson.id] || [])];
                            checks[i] = e.target.checked;
                            return {
                              ...v,
                              checks: { ...v.checks, [lesson.id]: checks },
                            };
                          })
                        }
                      />
                      <span>{c}</span>
                    </label>
                  ))}
                  <label className={s.noteLabel}>
                    Mes observations
                    <textarea
                      aria-label="Mes observations"
                      maxLength={6000}
                      value={state.notes[lesson.id] || ""}
                      onChange={(e) =>
                        setState((v) => ({
                          ...v,
                          notes: { ...v.notes, [lesson.id]: e.target.value },
                        }))
                      }
                      placeholder="Une sensation, une question, ou rien de particulier…"
                    />
                  </label>
                  <p className={s.small}>
                    Note privée enregistrée dans ton compte. N’y indique pas de
                    données médicales sensibles.
                  </p>
                </section>
                <section className={s.quiz}>
                  <h2>Un petit repère avant la suite</h2>
                  <p className={s.small}>
                    {lesson.quiz.length} question
                    {lesson.quiz.length > 1 ? "s" : ""} · Seuil :{" "}
                    {Math.ceil((lesson.quiz.length * 2) / 3)}/
                    {lesson.quiz.length} · {state.attempts[lesson.id] || 0}{" "}
                    tentative(s) · Tu peux réessayer.
                  </p>
                  {lesson.quiz.map((q, i) => (
                    <fieldset key={i}>
                      <legend>
                        {i + 1}. {q.question}
                      </legend>
                      {q.options.map((o, k) => (
                        <label className={s.quizOption} key={k}>
                          <input
                            type="radio"
                            name={lesson.id + "-q" + i}
                            checked={state.answers[lesson.id]?.[i] === k}
                            onChange={() => {
                              setShowCorrection(false);
                              setState((v) => {
                                const answers = [
                                  ...(v.answers[lesson.id] || []),
                                ];
                                answers[i] = k;
                                return {
                                  ...v,
                                  answers: {
                                    ...v.answers,
                                    [lesson.id]: answers,
                                  },
                                };
                              });
                            }}
                          />
                          <span>{o}</span>
                        </label>
                      ))}
                      {showCorrection && (
                        <p className={s.answer}>
                          {state.answers[lesson.id]?.[i] === q.correctIndex
                            ? "✓ Bien vu."
                            : "À revoir."}{" "}
                          {q.explanation}
                        </p>
                      )}
                    </fieldset>
                  ))}
                  <button
                    className={s.button}
                    onClick={() => checkLesson(lesson)}
                  >
                    Vérifier mes réponses ↗
                  </button>
                  {state.passed[lesson.id] && (
                    <p className={s.notice}>
                      ✓ Ce quiz a déjà été réussi. Tes points ne sont comptés
                      qu’une fois.
                    </p>
                  )}
                </section>
                <nav className={s.lessonNav} aria-label="Parcourir les leçons">
                  {data.lessons.indexOf(lesson) > 0 ? (
                    <Link
                      href={href(
                        "auto-soin/" +
                          data.lessons[data.lessons.indexOf(lesson) - 1].id,
                      )}
                    >
                      ← Leçon précédente
                    </Link>
                  ) : (
                    <span />
                  )}
                  {data.lessons.indexOf(lesson) < data.lessons.length - 1 && (
                    <Link
                      href={href(
                        "auto-soin/" +
                          data.lessons[data.lessons.indexOf(lesson) + 1].id,
                      )}
                    >
                      Leçon suivante →
                    </Link>
                  )}
                </nav>
              </article>
            </>
          )}
          {area === "challenge" && selectedDay && (
            <>
              <p className={s.kicker}>LES 14 JOURNÉES DU DÉFI REIKI PRO</p>
              <h1>
                Revenir à soi.
                <br />
                <em>Un jour à la fois.</em>
              </h1>
              <p>
                Pas de retard à rattraper. Tu peux consulter toutes les
                journées, revenir sur un rituel et garder ce qui t’est utile.
              </p>
              <div className={s.challengeMeta}>
                <span>
                  {doneDays}/14 journées validées
                  {state.start ? ` · Jour calendaire ${currentDay}` : ""}
                </span>
                <button
                  className={s.secondary}
                  onClick={() => {
                    update("start", today());
                    notify(
                      "Départ recalé à aujourd’hui. Tes notes et validations sont conservées.",
                    );
                  }}
                >
                  {state.start ? "Recaler mon départ" : "Commencer aujourd’hui"}
                </button>
              </div>
              <nav className={s.dayList} aria-label="Les quatorze jours">
                {data.challenge.map((d) => (
                  <Link
                    key={d.day}
                    href={href("challenge/" + d.day)}
                    aria-current={
                      d.day === selectedDay.day ? "page" : undefined
                    }
                    aria-label={"Jour " + d.day + " : " + d.title}
                  >
                    {d.day}
                    {state.days[d.day] ? " ✓" : ""}
                  </Link>
                ))}
              </nav>
              <article className={s.lesson}>
                <p className={s.kicker}>
                  JOUR {selectedDay.day} / 14 · 5 À 10 MINUTES
                </p>
                <h2>{selectedDay.title}</h2>
                <p>{selectedDay.reflection}</p>
                <div className={s.exercise}>
                  <h3>Ton petit rituel</h3>
                  <ol>
                    {selectedDay.ritual.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </div>
                <h3>Une question pour toi</h3>
                <p>{selectedDay.question}</p>
                <label className={s.noteLabel}>
                  Ma réflexion
                  <textarea
                    aria-label="Ma réflexion"
                    maxLength={6000}
                    value={state.dayNotes[selectedDay.day] || ""}
                    onChange={(e) =>
                      setState((v) => ({
                        ...v,
                        dayNotes: {
                          ...v.dayNotes,
                          [selectedDay.day]: e.target.value,
                        },
                      }))
                    }
                  />
                </label>
                <label className={s.check}>
                  <input
                    type="checkbox"
                    checked={!!state.days[selectedDay.day]}
                    onChange={(e) =>
                      setState((v) => ({
                        ...v,
                        days: {
                          ...v.days,
                          [selectedDay.day]: e.target.checked,
                        },
                      }))
                    }
                  />
                  <span>{selectedDay.action}</span>
                </label>
                <blockquote>{selectedDay.quote}</blockquote>
                <nav className={s.lessonNav} aria-label="Parcourir le défi">
                  {selectedDay.day > 1 ? (
                    <Link href={href("challenge/" + (selectedDay.day - 1))}>
                      ← Jour précédent
                    </Link>
                  ) : (
                    <span />
                  )}
                  {selectedDay.day < 14 && (
                    <Link href={href("challenge/" + (selectedDay.day + 1))}>
                      Jour suivant →
                    </Link>
                  )}
                </nav>
              </article>
            </>
          )}
          {area === "communaute" && (
            <>
              <p className={s.kicker}>ON AVANCE AUSSI ENSEMBLE</p>
              <h1>
                Les petits pas,
                <br />
                <em>ça se partage.</em>
              </h1>
              <div className={s.card}>
                <h2>Rejoins la communauté Let’s Reiki It.</h2>
                <p>
                  Une question, une découverte, l’envie de partager ton
                  expérience ? Retrouvons-nous dans le groupe WhatsApp de la
                  communauté.
                </p>
                <a
                  className={s.button}
                  href="https://chat.whatsapp.com/CJeMnLjIHmX0PK5MWoJW5y"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Rejoindre la communauté ↗
                </a>
                <p className={s.small}>
                  Le groupe s’ouvre dans WhatsApp. Tu choisis de le rejoindre ;
                  rien n’est envoyé automatiquement depuis le site. Évite d’y
                  partager des informations médicales ou personnelles sensibles.
                </p>
              </div>
              <div className={s.card} style={{ marginTop: 24 }}>
                <PodcastCard />
              </div>
            </>
          )}
          {area === "aide" && (
            <>
              <p className={s.kicker}>TON ESPACE, EN TOUTE CLARTÉ</p>
              <h1>
                Un repère
                <br />
                <em>quand tu en as besoin.</em>
              </h1>
              <div className={s.card}>
                <h2>Ce que tu peux déjà explorer</h2>
                <p>
                  Les leçons, leurs quiz et exercices, les 14 journées du défi
                  et ton guide. Retrouve tes notes et ta progression en te
                  connectant avec le même identifiant sur un autre appareil.
                </p>
                <h2>Le petit chat</h2>
                {help}
                <p>
                  Pose ta question dans le petit chat : il te répond à partir
                  des cours et des repères de Let’s Reiki It. Il fonctionne sans
                  IA ni appel payant. Si les cours ne donnent pas de réponse
                  assez précise, il te le dit.
                </p>
                <h2>Tes informations</h2>
                <p>
                  Aucune newsletter, réservation ou paiement n’est activé. Évite
                  de saisir des données personnelles ou sensibles dans tes
                  notes.
                </p>
                <button
                  className={s.secondary}
                  onClick={() => {
                    if (
                      window.confirm(
                        "Effacer uniquement les notes et la progression de ton compte ?",
                      )
                    ) {
                      setState(empty);
                      notify("Parcours réinitialisé.");
                    }
                  }}
                >
                  Réinitialiser mon parcours
                </button>
              </div>
            </>
          )}
          {toast && (
            <p className={s.toast} role="status">
              {toast}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
