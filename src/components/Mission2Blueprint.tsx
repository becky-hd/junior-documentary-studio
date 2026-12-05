import { useState } from 'react';
import type { TopicItem, WordVaultItem, WritingDraft } from '../types';
import { TOPIC_FACT_IMAGES, type FactImageItem } from '../data/topicImages';
import {
  HOOK_SUPERPOWERS,
  MODEL_BUN_BUN_ROOM,
  MODEL_HEXED_REVIEW,
  MODEL_MIMIC_OCTOPUS,
  assembleParagraphs,
  countDraftWords,
  countFilledBlocks,
  detectSleepyWords,
  getTopicGenre,
  getTransitionsForTopic,
  replaceSleepyWord,
} from '../data/writingHelpers';

interface Mission2BlueprintProps {
  draft: WritingDraft;
  savedDrafts: WritingDraft[];
  topic: TopicItem;
  topics: TopicItem[];
  wordVault: WordVaultItem[];
  saving: boolean;
  saveStatus: string;
  onChangeDraft: (updater: (prev: WritingDraft) => WritingDraft) => void;
  onLoadDraft: (draft: WritingDraft) => void;
  onStartNewBook: () => void;
  onSaveDraft: () => Promise<void>;
  onGoPublish: () => void;
}

const TITLE_STARTERS = [
  'The Secret Life of ',
  'Incredible ',
  'Watch Out for ',
  'Inside the World of ',
];

const MOVIE_TITLE_STARTERS = [
  'My Review of ',
  'Magic & Courage in ',
  'Why You Should Watch ',
  'Flying High in ',
];

const DESIGN_TITLE_STARTERS = [
  "Welcome to Bun Bun's ",
  'Inside the Cozy ',
  'Dream Room Makeover: ',
  'My Miniature Loft for ',
];

const TOPIC_STARTERS = [
  'Meet the amazing ',
  'Get ready to explore ',
  'Scientists have discovered that ',
  'One of the most fascinating wonders in nature is ',
];

const MOVIE_TOPIC_STARTERS = [
  "In Disney's new movie Hexed, ",
  'Hexed is a magical adventure about ',
  'After watching Hexed, I think ',
  'From start to finish, Hexed tells the story of ',
];

const DESIGN_TOPIC_STARTERS = [
  "Welcome to Bun Bun's brand-new ",
  'I designed a cozy miniature room for Bun Bun that feels ',
  "Step inside Bun Bun's dream bedroom, where ",
  'My sunny yellow 3D-printed bunny deserves a room filled with ',
];

interface SleepyHelperProps {
  text: string;
  wordVault: WordVaultItem[];
  onUpgrade: (sleepy: string, juicy: string) => void;
}

function SleepyWordHelper({ text, wordVault, onUpgrade }: SleepyHelperProps) {
  const hits = detectSleepyWords(text, wordVault);
  if (hits.length === 0) return null;

  return (
    <div className="word-detective-bar">
      <span className="word-detective-label">💎 Word Detective spotted a sleepy word! Upgrade it:</span>
      {hits.slice(0, 2).map((hit) => (
        <div key={hit.wordId} className="word-detective-group">
          <span className="sleepy-pill">{hit.sleepyWord}</span>
          <span aria-hidden="true">→</span>
          {hit.upgrades.slice(0, 3).map((up) => (
            <button
              key={up}
              type="button"
              className="upgrade-pill"
              onClick={() => onUpgrade(hit.sleepyWord, up)}
            >
              ✨ {up}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

export function Mission2Blueprint({
  draft,
  savedDrafts,
  topic,
  topics,
  wordVault,
  saving,
  saveStatus,
  onChangeDraft,
  onLoadDraft,
  onStartNewBook,
  onSaveDraft,
  onGoPublish,
}: Mission2BlueprintProps) {
  const [showModel, setShowModel] = useState(true);
  const [showFactPack, setShowFactPack] = useState(true);
  const [zoomedPhoto, setZoomedPhoto] = useState<FactImageItem | null>(null);
  const factPhotos = TOPIC_FACT_IMAGES[topic.topicId] || TOPIC_FACT_IMAGES['mimic-octopus'];
  const genre = getTopicGenre(topic);
  const movieMode = genre === 'movie';
  const designMode = genre === 'design';
  const activeModel = designMode
    ? MODEL_BUN_BUN_ROOM
    : movieMode
      ? MODEL_HEXED_REVIEW
      : MODEL_MIMIC_OCTOPUS;
  const activeTransitions = getTransitionsForTopic(topic);
  const activeTitleStarters = designMode
    ? DESIGN_TITLE_STARTERS
    : movieMode
      ? MOVIE_TITLE_STARTERS
      : TITLE_STARTERS;
  const activeTopicStarters = designMode
    ? DESIGN_TOPIC_STARTERS
    : movieMode
      ? MOVIE_TOPIC_STARTERS
      : TOPIC_STARTERS;

  const filledBlocks = countFilledBlocks(draft);
  const wordCount = countDraftWords(draft);
  const assembled = assembleParagraphs(draft);

  function setField<K extends keyof WritingDraft>(key: K, value: WritingDraft[K]) {
    onChangeDraft((prev) => ({ ...prev, [key]: value }));
  }

  function handleSwitchTopic(newTopicId: string) {
    onChangeDraft((prev) => ({
      ...prev,
      topicId: newTopicId,
    }));
  }

  function upgradeInField(
    key:
      | 'catchyTitle'
      | 'hookSentence'
      | 'topicSentence'
      | 'fact1'
      | 'zoom1'
      | 'fact2'
      | 'zoom2'
      | 'fact3'
      | 'zoom3'
      | 'closingSentence',
    sleepy: string,
    juicy: string
  ) {
    onChangeDraft((prev) => ({
      ...prev,
      [key]: replaceSleepyWord(prev[key], sleepy, juicy),
    }));
  }

  const factPairs: {
    num: number;
    tKey: 't1' | 't2' | 't3';
    fKey: 'fact1' | 'fact2' | 'fact3';
    tzKey: 'tz1' | 'tz2' | 'tz3';
    zKey: 'zoom1' | 'zoom2' | 'zoom3';
    factHeading: string;
    zoomHeading: string;
    factPrompt: string;
    zoomPrompt: string;
    modelFact: string;
    modelZoom: string;
  }[] = designMode
    ? [
        {
          num: 1,
          tKey: 't1',
          fKey: 'fact1',
          tzKey: 'tz1',
          zKey: 'zoom1',
          factHeading: '4A. Zone #1: The Cozy Sleeping Nook',
          zoomHeading: '🔍 4B. Zoom-In: Colors, Soft Textures & Why Bun Bun Loves It!',
          factPrompt: "Describe Bun Bun's bed, blankets, pillows, or loft corner!",
          zoomPrompt: "ZOOM IN! Explain what colors or soft fabrics you picked and how it fits Bun Bun's style.",
          modelFact: activeModel.fact1,
          modelZoom: activeModel.zoom1,
        },
        {
          num: 2,
          tKey: 't2',
          fKey: 'fact2',
          tzKey: 'tz2',
          zKey: 'zoom2',
          factHeading: '5A. Zone #2: The Craft, Study & Play Corner',
          zoomHeading: '🔍 5B. Zoom-In: Tiny Furniture & Special Items!',
          factPrompt: 'What miniature desk, shelves, or play spots did you design for Bun Bun?',
          zoomPrompt: "ZOOM IN! Mention tiny details like the mini notebook, clay tablet, or a cozy seat for Bun Bun's red pom-pom buddy!",
          modelFact: activeModel.fact2,
          modelZoom: activeModel.zoom2,
        },
        {
          num: 3,
          tKey: 't3',
          fKey: 'fact3',
          tzKey: 'tz3',
          zKey: 'zoom3',
          factHeading: '6A. Zone #3: Lighting, Wall Art & Custom Surprises',
          zoomHeading: '🔍 6B. Zoom-In: What Makes It Feel Like Home!',
          factPrompt: 'What fairy lights, handmade paintings, rugs, or 3D-printed decorations make the room sparkle?',
          zoomPrompt: 'ZOOM IN! Describe how this detail makes the room feel warm, magical, or fun when friends visit.',
          modelFact: activeModel.fact3,
          modelZoom: activeModel.zoom3,
        },
      ]
    : movieMode
      ? [
        {
          num: 1,
          tKey: 't1',
          fKey: 'fact1',
          tzKey: 'tz1',
          zKey: 'zoom1',
          factHeading: '4A. Favorite Character or Scene',
          zoomHeading: '🔍 4B. Zoom-In: What Happened & Why You Loved It!',
          factPrompt: 'Who was your favorite character (Billie, Alice, Beef the 3-eyed cat, or Queen Celeste) or favorite scene?',
          zoomPrompt: 'ZOOM IN! Describe a specific moment that made it funny, exciting, or memorable.',
          modelFact: activeModel.fact1,
          modelZoom: activeModel.zoom1,
        },
        {
          num: 2,
          tKey: 't2',
          fKey: 'fact2',
          tzKey: 'tz2',
          zKey: 'zoom2',
          factHeading: '5A. The Big Adventure or Family Secret',
          zoomHeading: '🔍 5B. Zoom-In: How Billie & Alice Changed or Grew!',
          factPrompt: 'What big problem, magic rule, or family secret made the story exciting?',
          zoomPrompt: 'ZOOM IN! Explain why Alice was so cautious or how the mother-daughter team worked together.',
          modelFact: activeModel.fact2,
          modelZoom: activeModel.zoom2,
        },
        {
          num: 3,
          tKey: 't3',
          fKey: 'fact3',
          tzKey: 'tz3',
          zKey: 'zoom3',
          factHeading: '6A. Magic, Visuals, or Your Honest Opinion',
          zoomHeading: '🔍 6B. Zoom-In: One Detail or Lesson That Stuck With You!',
          factPrompt: 'What stood out about the animation, the world of Hexe, or anything you wished was different?',
          zoomPrompt: 'ZOOM IN! Share one specific scene or message from the movie that proved your point.',
          modelFact: activeModel.fact3,
          modelZoom: activeModel.zoom3,
        },
      ]
    : [
        {
          num: 1,
          tKey: 't1',
          fKey: 'fact1',
          tzKey: 'tz1',
          zKey: 'zoom1',
          factHeading: '4A. Real Fact #1',
          zoomHeading: '🔍 4B. Zoom-In Detail #1',
          factPrompt: 'Share your first awesome real fact!',
          zoomPrompt: 'ZOOM IN! Explain HOW it works, WHY it happens, or give an example.',
          modelFact: activeModel.fact1,
          modelZoom: activeModel.zoom1,
        },
        {
          num: 2,
          tKey: 't2',
          fKey: 'fact2',
          tzKey: 'tz2',
          zKey: 'zoom2',
          factHeading: '5A. Real Fact #2',
          zoomHeading: '🔍 5B. Zoom-In Detail #2',
          factPrompt: 'Share your second surprising fact!',
          zoomPrompt: 'ZOOM IN! Paint a picture or add proof so the reader feels amazed.',
          modelFact: activeModel.fact2,
          modelZoom: activeModel.zoom2,
        },
        {
          num: 3,
          tKey: 't3',
          fKey: 'fact3',
          tzKey: 'tz3',
          zKey: 'zoom3',
          factHeading: '6A. Real Fact #3',
          zoomHeading: '🔍 6B. Zoom-In Detail #3',
          factPrompt: 'Share your wildest third fact!',
          zoomPrompt: 'ZOOM IN! Tell why this fact matters or what scientists learned.',
          modelFact: activeModel.fact3,
          modelZoom: activeModel.zoom3,
        },
      ];

  return (
    <div className="blueprint-layout">
      <div className="blueprint-main">
        {/* TOP BLUEPRINT METER */}
        <section className="journal-card card-blue">
          <div className="card-header-row">
            <div>
              <span className="step-badge badge-blue">
                {designMode
                  ? 'MISSION 2 • ROOM DESIGN & DESCRIPTIVE LAB'
                  : movieMode
                    ? 'MISSION 2 • MOVIE REVIEW & STORY LAB'
                    : 'MISSION 2 • STRUCTURED WRITING LAB'}
              </span>
              <h2 className="section-title">
                {topic.emoji}{' '}
                {designMode
                  ? 'Room Design Blueprint:'
                  : movieMode
                    ? 'Movie Review Blueprint:'
                    : 'Documentary Blueprint:'}{' '}
                {topic.title}
              </h2>
              <p className="section-sub">
                {designMode
                  ? 'Give readers a vivid guided tour of Bun Bun’s dream miniature room—zone by zone with sensory details!'
                  : movieMode
                    ? 'Share your thoughts, favorite moments, and big takeaway from the movie—one structured block at a time!'
                    : 'Build your nonfiction page one structured block at a time. Every box you fill magically builds your published book page!'}
              </p>
            </div>
            <div className="blueprint-controls">
              <select
                aria-label="Switch Writing Topic"
                className="select-input select-compact"
                value={draft.topicId}
                onChange={(e) => handleSwitchTopic(e.target.value)}
              >
                {topics.map((t) => (
                  <option key={t.topicId} value={t.topicId}>
                    {t.emoji} {t.title}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowModel((v) => !v)}
              >
                {showModel ? '📘 Hide Model' : '📘 Show Model'}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowFactPack((v) => !v)}
              >
                {showFactPack
                  ? designMode
                    ? '🏠 Hide Brief'
                    : movieMode
                      ? '🎬 Hide Guide'
                      : '🔎 Hide Facts'
                  : designMode
                    ? '🏠 Show Brief'
                    : movieMode
                      ? '🎬 Show Guide'
                      : '🔎 Show Facts'}
              </button>
            </div>
          </div>

          <div className="meter-strip">
            <div className="meter-labels">
              <strong>🧱 Structure Blocks: {filledBlocks} / 10</strong>
              <span>📝 Total Words: {wordCount}</span>
            </div>
            <div className="meter-dots" aria-hidden="true">
              {Array.from({ length: 10 }).map((_, idx) => (
                <span
                  key={idx}
                  className={`meter-dot ${idx < filledBlocks ? 'meter-dot-filled' : ''}`}
                />
              ))}
            </div>
          </div>

          {savedDrafts.length > 0 && (
            <div className="saved-drafts-strip">
              <span className="chip-helper-label">📚 Switch Saved Book:</span>
              {savedDrafts.map((item) => {
                const matchedTopic = topics.find((t) => t.topicId === item.topicId);
                return (
                  <button
                    key={item.draftId}
                    type="button"
                    className={`starter-pill ${item.draftId === draft.draftId ? 'saved-pill-active' : ''}`}
                    onClick={() => onLoadDraft(item)}
                  >
                    {matchedTopic?.emoji || '📘'} {item.catchyTitle || matchedTopic?.title || 'Untitled'} ({item.wordCount}w)
                  </button>
                );
              })}
              <button type="button" className="starter-pill" onClick={onStartNewBook}>
                ✨ + New Book
              </button>
            </div>
          )}
        </section>

        {/* BLOCK 1: TITLE */}
        <section className="blueprint-block block-intro">
          <div className="block-title-row">
            <h3>
              {designMode
                ? "1. Catchy Room Makeover Title"
                : movieMode
                  ? '1. Catchy Movie Review Headline'
                  : '1. Catchy Documentary Title'}
            </h3>
            <span className={`block-status ${draft.catchyTitle.trim() ? 'status-done' : ''}`}>
              {draft.catchyTitle.trim() ? '✅ Ready' : '✏️ Waiting'}
            </span>
          </div>
          <div className="sparkle-chip-row">
            <span className="chip-helper-label">Title ideas:</span>
            {activeTitleStarters.map((st) => (
              <button
                key={st}
                type="button"
                className="starter-pill"
                onClick={() =>
                  setField(
                    'catchyTitle',
                    designMode
                      ? `${st}Sunny Loft`
                      : movieMode
                        ? `${st}Hexed`
                        : `${st}${topic.title}`
                  )
                }
              >
                + {st}...
              </button>
            ))}
          </div>
          <input
            type="text"
            maxLength={140}
            className="text-input input-writing"
            placeholder={`Example: ${topic.modelTitle}`}
            value={draft.catchyTitle}
            onChange={(e) => setField('catchyTitle', e.target.value)}
          />
          <SleepyWordHelper
            text={draft.catchyTitle}
            wordVault={wordVault}
            onUpgrade={(s, j) => upgradeInField('catchyTitle', s, j)}
          />
          {showModel && (
            <p className="model-note">
              <strong>📘 Model Example:</strong> {activeModel.catchyTitle}
            </p>
          )}
        </section>

        {/* BLOCK 2: OPENING HOOK */}
        <section className="blueprint-block block-intro">
          <div className="block-title-row">
            <h3>2. Opening Hook (Grab Your Reader Fast!)</h3>
            <span className={`block-status ${draft.hookSentence.trim() ? 'status-done' : ''}`}>
              {draft.hookSentence.trim() ? '✅ Ready' : '✏️ Waiting'}
            </span>
          </div>
          <div className="hook-power-grid">
            {HOOK_SUPERPOWERS.map((hp) => (
              <button
                key={hp.name}
                type="button"
                className={`hook-power-card ${
                  draft.hookStyle === hp.name ? 'hook-power-active' : ''
                }`}
                onClick={() => setField('hookStyle', hp.name)}
              >
                <div className="hook-power-head">
                  <span aria-hidden="true">{hp.emoji}</span>
                  <strong>{hp.name}</strong>
                </div>
                <p className="hook-power-tip">{hp.tip}</p>
              </button>
            ))}
          </div>
          <textarea
            className="textarea-input input-writing"
            rows={2}
            maxLength={450}
            placeholder={`Try a ${draft.hookStyle}! Example: ${topic.modelHook}`}
            value={draft.hookSentence}
            onChange={(e) => setField('hookSentence', e.target.value)}
          />
          <SleepyWordHelper
            text={draft.hookSentence}
            wordVault={wordVault}
            onUpgrade={(s, j) => upgradeInField('hookSentence', s, j)}
          />
          {showModel && (
            <p className="model-note">
              <strong>📘 Model Example:</strong> {activeModel.hookSentence}
            </p>
          )}
        </section>

        {/* BLOCK 3: TOPIC SENTENCE */}
        <section className="blueprint-block block-intro">
          <div className="block-title-row">
            <h3>
              {designMode
                ? '3. Room Theme & Big Vision (Topic Sentence)'
                : movieMode
                  ? '3. Story Setup & Your Big Opinion'
                  : '3. Topic Sentence (State Your Big Idea!)'}
            </h3>
            <span className={`block-status ${draft.topicSentence.trim() ? 'status-done' : ''}`}>
              {draft.topicSentence.trim() ? '✅ Ready' : '✏️ Waiting'}
            </span>
          </div>
          <div className="sparkle-chip-row">
            <span className="chip-helper-label">Sentence starters:</span>
            {activeTopicStarters.map((st) => (
              <button
                key={st}
                type="button"
                className="starter-pill"
                onClick={() => setField('topicSentence', `${st}${draft.topicSentence}`)}
              >
                + {st.trim()}
              </button>
            ))}
          </div>
          <textarea
            className="textarea-input input-writing"
            rows={2}
            maxLength={450}
            placeholder={
              designMode
                ? `Describe the overall theme, vibe, and colors of Bun Bun's room! Example: ${topic.modelTopicSentence}`
                : movieMode
                  ? `Briefly introduce the movie and share what you thought! Example: ${topic.modelTopicSentence}`
                  : `Tell readers what your whole book page is about! Example: ${topic.modelTopicSentence}`
            }
            value={draft.topicSentence}
            onChange={(e) => setField('topicSentence', e.target.value)}
          />
          <SleepyWordHelper
            text={draft.topicSentence}
            wordVault={wordVault}
            onUpgrade={(s, j) => upgradeInField('topicSentence', s, j)}
          />
          {showModel && (
            <p className="model-note">
              <strong>📘 Model Example:</strong> {activeModel.topicSentence}
            </p>
          )}
        </section>

        {/* RULE BANNER */}
        <div className="rule-banner">
          {designMode ? (
            <>
              <strong>🏠 THE ROOM ZONE + SENSORY ZOOM-IN RULE:</strong> Great designers guide readers
              through <strong>3 special zones</strong> — and after EVERY feature, they{' '}
              <strong>ZOOM IN</strong> with vivid colors, cozy textures, or WHY Bun Bun will love it!
            </>
          ) : movieMode ? (
            <>
              <strong>🎬 THE OPINION + STORY EVIDENCE RULE:</strong> Great movie critics never just
              say "it was cool" — after EVERY opinion or favorite moment, they{' '}
              <strong>ZOOM IN</strong> with a specific scene, character detail, or lesson from the
              movie!
            </>
          ) : (
            <>
              <strong>🔬 THE FACT + ZOOM-IN RULE:</strong> Real documentary authors never just list
              facts — right after EVERY fact, they <strong>ZOOM IN</strong> with an example, reason,
              or "how it works" detail!
            </>
          )}
        </div>

        {/* BLOCKS 4, 5, 6: FACT/OPINION + ZOOM-IN PAIRS */}
        {factPairs.map((pair) => (
          <section key={pair.num} className="blueprint-block block-fact-pair">
            <div className="fact-subblock">
              <div className="block-title-row">
                <h3>{pair.factHeading}</h3>
                <span className={`block-status ${draft[pair.fKey].trim() ? 'status-done' : ''}`}>
                  {draft[pair.fKey].trim()
                    ? designMode
                      ? '✅ Zone Ready'
                      : movieMode
                        ? '✅ Point Ready'
                        : '✅ Fact Ready'
                    : designMode
                      ? '🏠 Design It'
                      : movieMode
                        ? '🎬 Share It'
                        : '✏️ Fact'}
                </span>
              </div>
              <div className="transition-input-stack">
                <div className="prefix-picker-row">
                  <label className="prefix-picker-label" htmlFor={`prefix-${pair.tKey}`}>
                    Optional starter:
                  </label>
                  <select
                    id={`prefix-${pair.tKey}`}
                    aria-label={`Optional starter for block ${pair.num}`}
                    className="select-input transition-select"
                    value={draft[pair.tKey]}
                    onChange={(e) => setField(pair.tKey, e.target.value)}
                  >
                    <option value="">— No starter (write my own!) —</option>
                    {!activeTransitions[pair.tKey].includes(draft[pair.tKey]) && draft[pair.tKey] && (
                      <option value={draft[pair.tKey]}>{draft[pair.tKey]}</option>
                    )}
                    {activeTransitions[pair.tKey].map((tr) => (
                      <option key={tr} value={tr}>
                        {tr}
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  className="textarea-input input-writing"
                  rows={4}
                  maxLength={450}
                  placeholder={pair.factPrompt}
                  value={draft[pair.fKey]}
                  onChange={(e) => setField(pair.fKey, e.target.value)}
                />
              </div>
              <SleepyWordHelper
                text={draft[pair.fKey]}
                wordVault={wordVault}
                onUpgrade={(s, j) => upgradeInField(pair.fKey, s, j)}
              />
              {showModel && (
                <p className="model-note">
                  <strong>📘 Model #{pair.num}:</strong> {pair.modelFact}
                </p>
              )}
            </div>

            <div className="zoom-subblock">
              <div className="block-title-row">
                <h4>{pair.zoomHeading}</h4>
                <span className={`block-status ${draft[pair.zKey].trim() ? 'status-done' : ''}`}>
                  {draft[pair.zKey].trim() ? '✅ Zoomed In!' : '🔍 Zoom In'}
                </span>
              </div>
              <div className="transition-input-stack">
                <div className="prefix-picker-row">
                  <label className="prefix-picker-label" htmlFor={`prefix-${pair.tzKey}`}>
                    Optional starter:
                  </label>
                  <select
                    id={`prefix-${pair.tzKey}`}
                    aria-label={`Optional starter for Zoom-In ${pair.num}`}
                    className="select-input transition-select"
                    value={draft[pair.tzKey]}
                    onChange={(e) => setField(pair.tzKey, e.target.value)}
                  >
                    <option value="">— No starter (write my own!) —</option>
                    {!activeTransitions[pair.tzKey].includes(draft[pair.tzKey]) &&
                      draft[pair.tzKey] && (
                        <option value={draft[pair.tzKey]}>{draft[pair.tzKey]}</option>
                      )}
                    {activeTransitions[pair.tzKey].map((tr) => (
                      <option key={tr} value={tr}>
                        {tr}
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  className="textarea-input input-writing"
                  rows={4}
                  maxLength={450}
                  placeholder={pair.zoomPrompt}
                  value={draft[pair.zKey]}
                  onChange={(e) => setField(pair.zKey, e.target.value)}
                />
              </div>
              <SleepyWordHelper
                text={draft[pair.zKey]}
                wordVault={wordVault}
                onUpgrade={(s, j) => upgradeInField(pair.zKey, s, j)}
              />
              {showModel && (
                <p className="model-note">
                  <strong>📘 Model Zoom-In #{pair.num}:</strong> {pair.modelZoom}
                </p>
              )}
            </div>
          </section>
        ))}

        {/* BLOCK 7: WRAP-UP */}
        <section className="blueprint-block block-finale">
          <div className="block-title-row">
            <h3>
              {designMode
                ? "7. Grand Tour Finale (Welcome Home, Bun Bun!)"
                : movieMode
                  ? '7. Final Verdict & Star Rating Recommendation'
                  : '7. Grand Finale Wrap-Up Sentence'}
            </h3>
            <span className={`block-status ${draft.closingSentence.trim() ? 'status-done' : ''}`}>
              {draft.closingSentence.trim() ? '✅ Strong Ending!' : '🎬 Finale'}
            </span>
          </div>
          <div className="transition-input-stack">
            <div className="prefix-picker-row">
              <label className="prefix-picker-label" htmlFor="prefix-tEnd">
                Optional starter:
              </label>
              <select
                id="prefix-tEnd"
                aria-label="Optional Closing Starter"
                className="select-input transition-select"
                value={draft.tEnd}
                onChange={(e) => setField('tEnd', e.target.value)}
              >
                <option value="">— No starter (write my own!) —</option>
                {!activeTransitions.tEnd.includes(draft.tEnd) && draft.tEnd && (
                  <option value={draft.tEnd}>{draft.tEnd}</option>
                )}
                {activeTransitions.tEnd.map((tr) => (
                  <option key={tr} value={tr}>
                    {tr}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              className="textarea-input input-writing"
              rows={4}
              maxLength={450}
              placeholder={
                designMode
                  ? "Sum up why Bun Bun will feel right at home in this custom miniature room!"
                  : movieMode
                    ? 'Give Hexed your star rating (out of 5) and tell readers who would enjoy this movie!'
                    : 'Leave your reader amazed and thinking about your topic!'
              }
              value={draft.closingSentence}
              onChange={(e) => setField('closingSentence', e.target.value)}
            />
          </div>
          <SleepyWordHelper
            text={draft.closingSentence}
            wordVault={wordVault}
            onUpgrade={(s, j) => upgradeInField('closingSentence', s, j)}
          />
          {showModel && (
            <p className="model-note">
              <strong>📘 Model Verdict:</strong> {activeModel.closingSentence}
            </p>
          )}
        </section>

        {/* LIVE MINI PREVIEW + SAVE BAR */}
        <section className="journal-card card-teal">
          <h3 className="live-preview-heading">✨ Instant Live Paragraph Preview</h3>
          {assembled.intro || assembled.body || assembled.conclusion ? (
            <div className="live-draft-paper">
              {assembled.intro && <p>{assembled.intro}</p>}
              {assembled.body && <p>{assembled.body}</p>}
              {assembled.conclusion && <p>{assembled.conclusion}</p>}
            </div>
          ) : (
            <p className="empty-preview-copy">
              Start typing in any block above and watch your structured documentary story snap
              together here!
            </p>
          )}

          <div className="form-actions-row">
            <button
              type="button"
              className="btn-primary btn-teal"
              onClick={onSaveDraft}
              disabled={saving}
            >
              {saving ? 'Saving to Sheet...' : '💾 Save My Story Progress'}
            </button>
            <button type="button" className="btn-primary btn-gold" onClick={onGoPublish}>
              📘 Open My Published Book Page →
            </button>
            {saveStatus && <span className="inline-feedback">{saveStatus}</span>}
          </div>
        </section>
      </div>

      {/* SIDEBAR: TOPIC FACT PACK DRAWER */}
      {showFactPack && (
        <aside className="fact-sidebar">
          <div className="fact-sidebar-card">
            <div className="fact-sidebar-head">
              <span className="fact-sidebar-emoji" aria-hidden="true">
                {topic.emoji}
              </span>
              <div>
                <div className="mini-kicker">
                  {designMode
                    ? "BUN BUN'S DESIGN BRIEF"
                    : movieMode
                      ? 'STORY & REVIEW GUIDE'
                      : 'FACT PACK'}
                </div>
                <h3>{topic.title}</h3>
              </div>
            </div>

            <div className="fact-photo-section">
              <div className="mini-kicker">
                {designMode
                  ? '📸 BUN BUN & ROOM INSPIRATION (TAP TO ZOOM)'
                  : movieMode
                    ? '🎬 STORY SCENES (TAP TO ZOOM)'
                    : '📸 FIELD PHOTOS (TAP TO ZOOM)'}
              </div>
              <div className="fact-photo-grid">
                {factPhotos.map((img, idx) => (
                  <button
                    key={img.src}
                    type="button"
                    className={`fact-photo-card ${idx === 0 ? 'fact-photo-hero' : ''}`}
                    onClick={() => setZoomedPhoto(img)}
                  >
                    <img
                      src={img.src}
                      alt={img.alt}
                      className="fact-photo-img"
                      loading="lazy"
                    />
                    <span className="fact-photo-badge">{img.factBadge}</span>
                    <span className="fact-photo-caption">{img.caption}</span>
                  </button>
                ))}
              </div>
            </div>

            <p className="fact-sidebar-note">
              {designMode ? (
                <>
                  Use these <strong>design sparks</strong> to imagine &amp; describe every cozy
                  corner of Bun Bun&apos;s room!
                </>
              ) : movieMode ? (
                <>
                  Use these <strong>story reminders</strong> to spark your own movie review and
                  opinions!
                </>
              ) : (
                <>
                  Read these real facts, then put them in <strong>YOUR OWN WORDS</strong> inside
                  your Blueprint!
                </>
              )}
            </p>
            <ol className="fact-pack-list">
              {topic.facts.map((f, idx) => (
                <li key={idx}>{f}</li>
              ))}
            </ol>
            <div className="vocab-box">
              <div className="mini-kicker">
                {designMode
                  ? '🌟 INTERIOR DESIGNER WORDS'
                  : movieMode
                    ? '🌟 MOVIE CRITIC WORDS'
                    : '🌟 EXPLORER VOCABULARY'}
              </div>
              <div className="vocab-chips">
                {topic.vocab.map((word) => (
                  <span key={word} className="vocab-chip">
                    {word}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </aside>
      )}

      {zoomedPhoto && (
        <div
          className="modal-backdrop no-print"
          role="dialog"
          aria-modal="true"
          aria-label={zoomedPhoto.caption}
          onClick={() => setZoomedPhoto(null)}
        >
          <div className="photo-lightbox-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                📸 {zoomedPhoto.factBadge}: {zoomedPhoto.caption}
              </h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setZoomedPhoto(null)}
                aria-label="Close photo"
              >
                ✕
              </button>
            </div>
            <img src={zoomedPhoto.src} alt={zoomedPhoto.alt} className="photo-lightbox-img" />
            <p className="photo-lightbox-alt">{zoomedPhoto.alt}</p>
          </div>
        </div>
      )}
    </div>
  );
}
