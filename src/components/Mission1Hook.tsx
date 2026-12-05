import { useState } from 'react';
import type {
  StudentProfile,
  TopicItem,
  WarmupChallenge,
  WarmupSubmission,
  WritingDraft,
} from '../types';
import { AVATAR_OPTIONS, EXPLORER_TITLES } from '../data/writingHelpers';

interface Mission1HookProps {
  profile: StudentProfile | null;
  topics: TopicItem[];
  warmups: WarmupChallenge[];
  submissions: WarmupSubmission[];
  selectedTopicId: string;
  savedDrafts: WritingDraft[];
  activeDraftId: string;
  onSaveProfile: (input: {
    authorName: string;
    explorerTitle: string;
    avatarEmoji: string;
    favoriteTopicId: string;
  }) => Promise<{ restored: boolean; draftCount: number }>;
  onSaveWarmup: (challengeId: string, captionText: string) => Promise<void>;
  onSelectTopicAndStart: (topicId: string) => void;
  onOpenSavedDraft: (draft: WritingDraft) => void;
}

const SPARKLE_CHIPS = ['Whoa! ', 'Believe it or not, ', 'SNAP! ', 'Did you know '];

export function Mission1Hook({
  profile,
  topics,
  warmups,
  submissions,
  selectedTopicId,
  savedDrafts,
  activeDraftId,
  onSaveProfile,
  onSaveWarmup,
  onSelectTopicAndStart,
  onOpenSavedDraft,
}: Mission1HookProps) {
  const [authorName, setAuthorName] = useState(profile?.authorName || '');
  const [explorerTitle, setExplorerTitle] = useState(profile?.explorerTitle || EXPLORER_TITLES[0]);
  const [avatarEmoji, setAvatarEmoji] = useState(profile?.avatarEmoji || AVATAR_OPTIONS[0].emoji);
  const [savingPass, setSavingPass] = useState(false);
  const [passMessage, setPassMessage] = useState('');
  const [showSavedPicker, setShowSavedPicker] = useState(true);

  const [activeWarmupIdx, setActiveWarmupIdx] = useState(0);
  const currentWarmup = warmups[activeWarmupIdx] || warmups[0];
  const existingSub = submissions.find((s) => s.challengeId === currentWarmup?.challengeId);
  const [captionDrafts, setCaptionDrafts] = useState<Record<string, string>>({});
  const [savingWarmup, setSavingWarmup] = useState(false);
  const [warmupBanner, setWarmupBanner] = useState('');
  const [showExample, setShowExample] = useState(false);
  const [peekTopicId, setPeekTopicId] = useState<string | null>(null);

  const currentCaption =
    currentWarmup && captionDrafts[currentWarmup.challengeId] !== undefined
      ? captionDrafts[currentWarmup.challengeId]
      : existingSub?.captionText || '';

  const rescuedCount = new Set(submissions.map((s) => s.challengeId)).size;

  async function handleClaimPass(e: React.FormEvent) {
    e.preventDefault();
    if (!authorName.trim()) {
      setPassMessage('Type your Explorer Name first!');
      return;
    }
    setSavingPass(true);
    setPassMessage('');
    try {
      const result = await onSaveProfile({
        authorName: authorName.trim(),
        explorerTitle,
        avatarEmoji,
        favoriteTopicId: selectedTopicId,
      });
      if (result.restored && result.draftCount > 0) {
        setPassMessage(
          `🎉 Welcome back, ${authorName.trim()}! Loaded ${result.draftCount} saved book${
            result.draftCount === 1 ? '' : 's'
          }!`
        );
      } else if (result.restored) {
        setPassMessage(`🎉 Welcome back, ${authorName.trim()}! Your Press Pass & stars are loaded!`);
      } else {
        setPassMessage('🎉 Press Pass Activated! +10 Explorer Stars!');
      }
    } catch (err) {
      setPassMessage(err instanceof Error ? err.message : 'Could not save Press Pass.');
    } finally {
      setSavingPass(false);
    }
  }

  async function handleRescueSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!currentWarmup) return;
    if (!profile) {
      setWarmupBanner('👆 Claim your Press Pass in Step 1 first so we can stamp your stars!');
      return;
    }
    if (currentCaption.trim().length < 6) {
      setWarmupBanner('Write a short, exciting sentence to rescue this boring fact!');
      return;
    }
    setSavingWarmup(true);
    setWarmupBanner('');
    try {
      await onSaveWarmup(currentWarmup.challengeId, currentCaption.trim());
      setWarmupBanner('🌟 BOOM! Boring textbook rescued! +10 Explorer Stars saved!');
    } catch (err) {
      setWarmupBanner(err instanceof Error ? err.message : 'Could not save caption.');
    } finally {
      setSavingWarmup(false);
    }
  }

  function appendChip(chip: string) {
    if (!currentWarmup) return;
    setCaptionDrafts((prev) => ({
      ...prev,
      [currentWarmup.challengeId]: `${chip}${currentCaption}`,
    }));
  }

  return (
    <div className="mission-stack">
      {/* STEP 1: PRESS PASS */}
      <section className="journal-card card-teal">
        <div className="card-header-row">
          <div>
            <span className="step-badge badge-teal">STEP 1 • 30 SECONDS</span>
            <h2 className="section-title">Claim Your Junior Author Press Pass</h2>
            <p className="section-sub">
              Pick the same <strong>Name + Avatar + Role</strong> on any phone or computer to
              automatically load your stars &amp; saved books!
            </p>
          </div>
          {profile && (
            <div className="press-pass-live">
              <div className="press-pass-stripe">OFFICIAL PRESS PASS</div>
              <div className="press-pass-body">
                <span className="press-pass-avatar" aria-hidden="true">
                  {profile.avatarEmoji}
                </span>
                <div>
                  <div className="press-pass-name">{profile.authorName}</div>
                  <div className="press-pass-role">{profile.explorerTitle}</div>
                </div>
              </div>
            </div>
          )}
        </div>

        <form className="press-pass-form" onSubmit={handleClaimPass}>
          <div className="form-group">
            <label htmlFor="author-name-input" className="field-label">
              1. Your Explorer Name (or Pen Name!)
            </label>
            <input
              id="author-name-input"
              type="text"
              maxLength={40}
              className="text-input"
              placeholder="Type your name here..."
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <span className="field-label">2. Pick Your Explorer Avatar</span>
            <div className="avatar-grid">
              {AVATAR_OPTIONS.map((opt) => (
                <button
                  key={opt.emoji}
                  type="button"
                  className={`avatar-choice ${avatarEmoji === opt.emoji ? 'avatar-choice-active' : ''}`}
                  onClick={() => setAvatarEmoji(opt.emoji)}
                  title={opt.label}
                >
                  <span aria-hidden="true">{opt.emoji}</span>
                  <span className="avatar-choice-label">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="explorer-title-select" className="field-label">
              3. Pick Your Documentary Role
            </label>
            <select
              id="explorer-title-select"
              className="select-input"
              value={explorerTitle}
              onChange={(e) => setExplorerTitle(e.target.value)}
            >
              {EXPLORER_TITLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>

          <div className="form-actions-row">
            <button type="submit" className="btn-primary btn-teal" disabled={savingPass}>
              {savingPass
                ? 'Loading Pass...'
                : profile
                  ? '✨ Open / Switch Press Pass'
                  : '🪪 Print My Press Pass (+10 ⭐)'}
            </button>
            {savedDrafts.length === 1 && (
              <button
                type="button"
                className="btn-primary btn-gold"
                onClick={() => onOpenSavedDraft(savedDrafts[0])}
              >
                📚 Open My Saved Book →
              </button>
            )}
            {savedDrafts.length > 1 && (
              <button
                type="button"
                className="btn-primary btn-gold"
                onClick={() => setShowSavedPicker((v) => !v)}
              >
                📚 {showSavedPicker ? 'Hide Saved Books' : `Switch Saved Books (${savedDrafts.length}) ▾`}
              </button>
            )}
            {passMessage && <span className="inline-feedback">{passMessage}</span>}
          </div>
        </form>

        {savedDrafts.length > 1 && showSavedPicker && (
          <div className="saved-books-drawer">
            <div className="mini-kicker">
              📚 MY SAVED BOOKS ({savedDrafts.length}) — TAP ANY BOOK TO CONTINUE WRITING
            </div>
            <div className="saved-books-grid">
              {savedDrafts.map((item) => {
                const matchedTopic = topics.find((t) => t.topicId === item.topicId);
                const isCurrent = item.draftId === activeDraftId;
                return (
                  <button
                    key={item.draftId}
                    type="button"
                    className={`saved-book-card ${isCurrent ? 'saved-book-card-active' : ''}`}
                    onClick={() => onOpenSavedDraft(item)}
                  >
                    <div className="saved-book-top">
                      <span className="saved-book-emoji" aria-hidden="true">
                        {matchedTopic?.emoji || '📘'}
                      </span>
                      <span className="saved-book-topic">
                        {matchedTopic?.category || 'Saved Draft'}
                      </span>
                      {isCurrent && <span className="saved-book-current">Open</span>}
                    </div>
                    <strong className="saved-book-title">
                      {item.catchyTitle || matchedTopic?.title || 'Untitled Book'}
                    </strong>
                    <span className="saved-book-meta">
                      {item.wordCount} words • {item.rank}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* STEP 2: INSTANT HOOK MINI-TASK */}
      {currentWarmup && (
        <section className="journal-card card-coral">
          <div className="card-header-row">
            <div>
              <span className="step-badge badge-coral">STEP 2 • INSTANT 2-MINUTE WARM-UP</span>
              <h2 className="section-title">⚡ Rescue the Boring Book!</h2>
              <p className="section-sub">
                A Sleepy Textbook ruined amazing real-world facts! Turn ONE boring line into an
                exciting documentary photo caption!
              </p>
            </div>
            <div className="rescued-tally">
              <strong>
                {rescuedCount} / {warmups.length}
              </strong>
              <span>Facts Rescued</span>
            </div>
          </div>

          <div className="warmup-switcher">
            {warmups.map((w, idx) => {
              const done = submissions.some((s) => s.challengeId === w.challengeId);
              return (
                <button
                  key={w.challengeId}
                  type="button"
                  className={`warmup-chip ${idx === activeWarmupIdx ? 'warmup-chip-active' : ''} ${
                    done ? 'warmup-chip-done' : ''
                  }`}
                  onClick={() => {
                    setActiveWarmupIdx(idx);
                    setShowExample(false);
                    setWarmupBanner('');
                  }}
                >
                  {done ? '✅ ' : '⚡ '}
                  {w.badgeLabel}
                </button>
              );
            })}
          </div>

          <div className="rescue-compare">
            <div className="sleepy-box">
              <div className="mini-kicker">💤 SLEEPY TEXTBOOK SAYS...</div>
              <p className="sleepy-quote">"{currentWarmup.sleepySentence}"</p>
            </div>
            <div className="real-fact-box">
              <div className="mini-kicker">🤯 THE REAL DOCUMENTARY FACT!</div>
              <p className="real-fact-text">{currentWarmup.realFact}</p>
              <p className="hint-line">💡 Power-Up Hint: {currentWarmup.hintPowerup}</p>
            </div>
          </div>

          <form className="rescue-form" onSubmit={handleRescueSubmit}>
            <div className="sparkle-chip-row">
              <span className="chip-helper-label">Need a fast starter? Click one:</span>
              {SPARKLE_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  className="starter-pill"
                  onClick={() => appendChip(chip)}
                >
                  + {chip.trim()}
                </button>
              ))}
              <button
                type="button"
                className="ghost-link-btn"
                onClick={() => setShowExample((v) => !v)}
              >
                {showExample ? 'Hide Example' : '👀 Peek at Example'}
              </button>
            </div>

            {showExample && (
              <div className="example-callout">
                <strong>📘 Author Example:</strong> "{currentWarmup.exampleCaption}"
              </div>
            )}

            <label htmlFor="rescue-caption-input" className="field-label">
              ✍️ Your Exciting Photo Caption (just 1 punchy sentence!):
            </label>
            <textarea
              id="rescue-caption-input"
              className="textarea-input textarea-short"
              rows={2}
              maxLength={350}
              placeholder="Write your jaw-dropping documentary caption here..."
              value={currentCaption}
              onChange={(e) =>
                setCaptionDrafts((prev) => ({
                  ...prev,
                  [currentWarmup.challengeId]: e.target.value,
                }))
              }
            />

            <div className="form-actions-row">
              <button type="submit" className="btn-primary btn-coral" disabled={savingWarmup}>
                {savingWarmup ? 'Saving...' : '✨ Rescue This Fact! (+10 ⭐)'}
              </button>
              {warmupBanner && <span className="inline-feedback">{warmupBanner}</span>}
            </div>
          </form>
        </section>
      )}

      {/* STEP 3: PICK YOUR DOCUMENTARY MISSION */}
      <section className="journal-card card-navy">
        <span className="step-badge badge-navy">STEP 3 • CHOOSE YOUR BOOK TOPIC</span>
        <h2 className="section-title">🌍 Pick Your Documentary Feature Story!</h2>
        <p className="section-sub">
          Every topic comes with 4 real-world facts and explorer vocabulary ready for your
          structured writing blueprint.
        </p>

        <div className="topic-grid">
          {topics.map((topic) => {
            const isSelected = topic.topicId === selectedTopicId;
            const isPeeking = peekTopicId === topic.topicId;
            return (
              <article
                key={topic.topicId}
                className={`topic-card ${isSelected ? 'topic-card-selected' : ''}`}
              >
                <div className="topic-card-top">
                  <span className="topic-emoji" aria-hidden="true">
                    {topic.emoji}
                  </span>
                  <span className="topic-category">{topic.category}</span>
                </div>
                <h3 className="topic-title">{topic.title}</h3>
                <p className="topic-hook-fact">{topic.hookFact}</p>

                {isPeeking && (
                  <ul className="topic-peek-list">
                    {topic.facts.map((fact, idx) => (
                      <li key={idx}>{fact}</li>
                    ))}
                  </ul>
                )}

                <div className="topic-card-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setPeekTopicId(isPeeking ? null : topic.topicId)}
                  >
                    {isPeeking ? 'Hide Facts' : '🔎 Peek Facts'}
                  </button>
                  <button
                    type="button"
                    className="btn-primary btn-navy"
                    onClick={() => onSelectTopicAndStart(topic.topicId)}
                  >
                    Write This Book →
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
