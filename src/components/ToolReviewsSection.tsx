import React, { useEffect, useMemo, useState } from 'react';
import { Globe, MessageSquarePlus, Star, CheckCircle2, MapPin, Send, X } from 'lucide-react';
import { ToolDefinition } from '../types';
import { getToolWorldwideReviews, ToolWorldwideReview } from '../data/toolContentEnrichment';

interface ToolReviewsSectionProps {
  tool: ToolDefinition;
}

const STORAGE_KEY_PREFIX = 'fixpdf_tool_reviews_';

function loadSavedReviews(toolId: string): ToolWorldwideReview[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(`${STORAGE_KEY_PREFIX}${toolId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const ToolReviewsSection: React.FC<ToolReviewsSectionProps> = ({ tool }) => {
  const curatedReviews = useMemo(() => getToolWorldwideReviews(tool), [tool]);
  const [userReviews, setUserReviews] = useState<ToolWorldwideReview[]>(() => loadSavedReviews(tool.id));
  const [showForm, setShowForm] = useState(false);

  const [reviewerName, setReviewerName] = useState('');
  const [location, setLocation] = useState('');
  const [role, setRole] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);

  useEffect(() => {
    setUserReviews(loadSavedReviews(tool.id));
    setShowForm(false);
    setFormError(null);
    setSubmittedNotice(null);
  }, [tool.id]);

  const allReviews = useMemo(
    () => [...userReviews, ...curatedReviews],
    [userReviews, curatedReviews]
  );

  const averageScore = useMemo(() => {
    if (allReviews.length === 0) return '5.0';
    const sum = allReviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / allReviews.length).toFixed(1);
  }, [allReviews]);

  const countriesSummary = useMemo(() => {
    const countries = Array.from(
      new Set(
        curatedReviews.map((r) => {
          const parts = r.location.split(',');
          return (parts[parts.length - 1] || r.location).trim();
        })
      )
    );
    return countries.join(' · ');
  }, [curatedReviews]);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = reviewerName.trim();
    const cleanLocation = location.trim();
    const cleanComment = comment.trim();

    if (!cleanName || !cleanLocation || cleanComment.length < 10) {
      setFormError('Please provide your name, city/country, and at least 10 characters of feedback.');
      return;
    }

    const newEntry: ToolWorldwideReview = {
      id: `user-review-${tool.id}-${Date.now()}`,
      reviewerName: cleanName,
      location: cleanLocation,
      countryFlag: '🌍',
      role: role.trim() || 'Community User',
      rating,
      date: new Date().toISOString().slice(0, 10),
      verifiedWorkflow: `${tool.fromFormat} → ${tool.toFormat} · Visitor Review`,
      comment: cleanComment
    };

    const nextUserReviews = [newEntry, ...userReviews];
    setUserReviews(nextUserReviews);
    try {
      window.localStorage.setItem(`${STORAGE_KEY_PREFIX}${tool.id}`, JSON.stringify(nextUserReviews));
    } catch {
      // Ignore storage quota / private mode restrictions
    }

    setReviewerName('');
    setLocation('');
    setRole('');
    setRating(5);
    setComment('');
    setFormError(null);
    setShowForm(false);
    setSubmittedNotice('Thank you! Your review has been added locally on this browser.');
  };

  return (
    <section
      aria-label={`Worldwide User Reviews for ${tool.name}`}
      className="mb-10 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-xs"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Globe className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Global Community Reviews for {tool.name}</span>
          </h2>
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-1">
            Worldwide feedback across {countriesSummary}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-950/30">
            <div className="flex items-center gap-0.5 text-amber-500">
              {[1, 2, 3, 4, 5].map((starIdx) => (
                <Star key={starIdx} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <span className="font-mono text-xs font-bold text-slate-900 dark:text-white tabular-nums">
              {averageScore} / 5.0
            </span>
            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              ({allReviews.length})
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowForm((prev) => !prev);
              setFormError(null);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-blue-200 dark:border-sky-500/30 bg-blue-50 dark:bg-sky-950/30 text-blue-700 dark:text-sky-300 hover:bg-blue-100 dark:hover:bg-sky-900/40 font-mono text-xs font-semibold transition-colors cursor-pointer"
          >
            {showForm ? <X className="w-3.5 h-3.5" /> : <MessageSquarePlus className="w-3.5 h-3.5" />}
            <span>{showForm ? 'Close Form' : 'Write a Worldwide Review'}</span>
          </button>
        </div>
      </div>

      {submittedNotice && (
        <div className="mb-5 p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/30 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>{submittedNotice}</span>
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmitReview}
          className="mb-6 p-5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/70 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Share your experience using {tool.name}
            </h3>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400 mr-1">Rating:</span>
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setRating(num)}
                  aria-label={`Rate ${num} stars`}
                  className="p-0.5 cursor-pointer"
                >
                  <Star
                    className={`w-4 h-4 ${
                      num <= rating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={reviewerName}
              onChange={(e) => setReviewerName(e.target.value)}
              placeholder="Your name (e.g. Sara Ali)"
              maxLength={60}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
            />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City, Country (e.g. Berlin, Germany)"
              maxLength={60}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
            />
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Role (e.g. Designer, Developer)"
              maxLength={60}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            maxLength={500}
            placeholder={`How did ${tool.name} perform for your ${tool.fromFormat} → ${tool.toFormat} workflow?`}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
          />

          {formError && (
            <p className="text-xs font-mono text-rose-600 dark:text-rose-400">{formError}</p>
          )}

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-mono text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-mono font-semibold cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Post Review</span>
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {allReviews.map((review) => {
          const isUserSubmitted = review.id.startsWith('user-review-');
          const roundedStars = Math.round(review.rating);
          return (
            <article
              key={review.id}
              className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/70 flex flex-col justify-between gap-3"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base leading-none" aria-hidden="true">
                        {review.countryFlag}
                      </span>
                      <span className="font-bold text-sm text-slate-900 dark:text-white">
                        {review.reviewerName}
                      </span>
                      {isUserSubmitted && (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                          Your Review
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5 mt-0.5">
                      <span>{review.role}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-emerald-500" />
                        <span>{review.location}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5 shrink-0" title={`${review.rating} out of 5`}>
                    {[1, 2, 3, 4, 5].map((idx) => (
                      <Star
                        key={idx}
                        className={`w-3.5 h-3.5 ${
                          idx <= roundedStars
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300 dark:text-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  “{review.comment}”
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-200/70 dark:border-slate-800/80 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                <span className="text-emerald-700 dark:text-emerald-400 truncate max-w-[230px]">
                  {review.verifiedWorkflow}
                </span>
                <time dateTime={review.date} className="tabular-nums">
                  {review.date}
                </time>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
