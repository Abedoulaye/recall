import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { api, ApiError } from "../api/client";
import type { Card, Grade, NextCardResponse } from "../api/types";

export default function Review() {
  const [card, setCard] = useState<Card | null>(null);
  const [loading, setLoading] = useState(true);
  const [revealed, setRevealed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [remainingDue, setRemainingDue] = useState(0);
  const [remainingNew, setRemainingNew] = useState(0);
  const [error, setError] = useState("");

  const fetchNext = useCallback(async () => {
    setRevealed(false);
    setError("");
    try {
      const data = await api<NextCardResponse>("/api/cards/study/next/");
      setCard(data.card);
      setRemainingDue(data.remaining_due);
      setRemainingNew(data.remaining_new);
    } catch (err) {
      setError(err instanceof ApiError ? `Error ${err.status}` : "Failed to load");
    }
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await fetchNext();
      setLoading(false);
    })();
  }, [fetchNext]);

  const grade = async (g: Grade) => {
    if (!card || submitting) return;
    setSubmitting(true);
    setError("");
    try {
      await api(`/api/cards/cards/${card.id}/review/`, {
        method: "POST",
        body: JSON.stringify({ grade: g }),
      });
      await fetchNext();
    } catch (err) {
      setError(err instanceof ApiError ? `Error ${err.status}` : "Failed to submit");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="center">Loading…</div>;

  if (!card) {
    return (
      <div className="center">
        <div className="done-block">
          <h2>Done for today</h2>
          <p className="muted">Come back tomorrow, or add more cards.</p>
          <Link to="/">Back to decks</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="review-page">
      <div className="review-meta">
        <span className="muted">
          {remainingDue} due · {remainingNew} new
        </span>
      </div>

      <div className="review-card">
        <div className="review-front">{card.front}</div>
        {revealed && (
          <>
            <hr className="review-divider" />
            <div className="review-back">{card.back}</div>
          </>
        )}
      </div>

      {error && <div className="error">{error}</div>}

      {!revealed ? (
        <button className="reveal-btn" onClick={() => setRevealed(true)}>
          Reveal
        </button>
      ) : (
        <div className="grade-row">
          <button className="grade grade-failed" disabled={submitting} onClick={() => grade("failed")}>Failed</button>
          <button className="grade grade-hard" disabled={submitting} onClick={() => grade("hard")}>Hard</button>
          <button className="grade grade-good" disabled={submitting} onClick={() => grade("good")}>Good</button>
          <button className="grade grade-easy" disabled={submitting} onClick={() => grade("easy")}>Easy</button>
        </div>
      )}
    </div>
  );
}