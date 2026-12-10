import { useEffect, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router";
import { api, ApiError } from "../api/client";
import type { Card, Deck } from "../api/types";

export default function DeckDetail() {
  const { deckId } = useParams();
  const [deck, setDeck] = useState<Deck | null>(null);
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      api<Deck[]>("/api/cards/decks/"),
      api<Card[]>(`/api/cards/cards/?deck=${deckId}`),
    ])
      .then(([allDecks, deckCards]) => {
        if (cancelled) return;
        setDeck(allDecks.find((d) => d.id === Number(deckId)) ?? null);
        setCards(deckCards);
      })
      .catch((err) => setError(errText(err)))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [deckId]);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    if (!front.trim() || !back.trim()) return;
    setCreating(true);
    setError("");
    try {
      const card = await api<Card>("/api/cards/cards/", {
        method: "POST",
        body: JSON.stringify({
          front: front.trim(),
          back: back.trim(),
          deck: Number(deckId),
        }),
      });
      setCards((prev) => [...prev, card]);
      setFront("");
      setBack("");
    } catch (err) {
      setError(errText(err));
    } finally {
      setCreating(false);
    }
  };

  if (loading) return <div className="center">Loading…</div>;
  if (!deck) {
    return (
      <div className="page">
        <p>Deck not found. <Link to="/">Back</Link></p>
      </div>
    );
  }

  return (
    <div className="page">
      <p className="muted">
        <Link to="/">← Decks</Link>
      </p>
      <h1>{deck.name}</h1>
      {error && <div className="error">{error}</div>}

      <form className="card-form" onSubmit={create}>
        <label>
          Front
          <textarea
            value={front}
            onChange={(e) => setFront(e.target.value)}
            rows={2}
            required
          />
        </label>
        <label>
          Back
          <textarea
            value={back}
            onChange={(e) => setBack(e.target.value)}
            rows={2}
            required
          />
        </label>
        <button type="submit" disabled={creating || !front.trim() || !back.trim()}>
          {creating ? "Adding…" : "Add card"}
        </button>
      </form>

      <h2 className="section-title">{cards.length} card{cards.length === 1 ? "" : "s"}</h2>
      {cards.length === 0 ? (
        <p className="muted">No cards yet.</p>
      ) : (
        <ul className="card-preview-list">
          {cards.map((c) => (
            <li key={c.id} className="card-preview">
              <div className="card-front-preview">{c.front}</div>
              <div className="card-back-preview">{c.back}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function errText(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.data && typeof err.data === "object") {
      return JSON.stringify(err.data);
    }
    return `Error ${err.status}`;
  }
  return "Something went wrong";
}