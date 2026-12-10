import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { api, ApiError } from "../api/client";
import type { Deck } from "../api/types";

export default function DeckList() {
  const [decks, setDecks] = useState<Deck[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Deck[]>("/api/cards/decks/")
      .then(setDecks)
      .catch((err) => setError(errText(err)))
      .finally(() => setLoading(false));
  }, []);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    setError("");
    try {
      const deck = await api<Deck>("/api/cards/decks/", {
        method: "POST",
        body: JSON.stringify({ name: name.trim() }),
      });
      setDecks((prev) => [...prev, deck]);
      setName("");
    } catch (err) {
      setError(errText(err));
    } finally {
      setCreating(false);
    }
  };

  const remove = async (id: number) => {
    if (!confirm("Delete this deck and all its cards?")) return;
    try {
      await api(`/api/cards/decks/${id}/`, { method: "DELETE" });
      setDecks((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      setError(errText(err));
    }
  };

  if (loading) return <div className="center">Loading…</div>;

  return (
    <div className="page">
      <h1>Your decks</h1>
      {error && <div className="error">{error}</div>}

      <form className="inline-form" onSubmit={create}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New deck name"
          required
        />
        <button type="submit" disabled={creating || !name.trim()}>
          {creating ? "Creating…" : "Create deck"}
        </button>
      </form>

      {decks.length === 0 ? (
        <p className="muted">No decks yet. Create one above to start adding cards.</p>
      ) : (
        <ul className="deck-list">
          {decks.map((deck) => (
            <li key={deck.id} className="deck-row">
              <Link to={`/decks/${deck.id}`} className="deck-link">
                <span className="deck-name">{deck.name}</span>
                <span className="muted">{deck.card_count} card{deck.card_count === 1 ? "" : "s"}</span>
              </Link>
              <button className="danger" onClick={() => remove(deck.id)}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function errText(err: unknown): string {
  if (err instanceof ApiError) return `Error ${err.status}`;
  return "Something went wrong";
}