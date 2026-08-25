import React, { useEffect, useState } from "react";
import { getMatches } from "../api/matches";
import {
  submitPrediction,
  getMyPredictionForMatch
} from "../api/predictions";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";

function useCountdown(target) {

  const [left, setLeft] =
    useState(new Date(target) - Date.now());

  useEffect(() => {

    const timer = setInterval(() => {
      setLeft(
        new Date(target) - Date.now()
      );
    }, 1000);

    return () => clearInterval(timer);

  }, [target]);

  const clamp = Math.max(left, 0);

  const d =
    Math.floor(clamp / 86400000);

  const h =
    Math.floor(
      (clamp % 86400000) / 3600000
    );

  const m =
    Math.floor(
      (clamp % 3600000) / 60000
    );

  const s =
    Math.floor(
      (clamp % 60000) / 1000
    );

  if (d > 0) {
    return `${d}d ${h}h`;
  }

  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

const formatDate = (date) =>
  new Date(date).toLocaleDateString(
    undefined,
    {
      day: "2-digit",
      month: "short",
      year: "numeric"
    }
  );

const formatTime = (date) =>
  new Date(date).toLocaleTimeString(
    [],
    {
      hour: "2-digit",
      minute: "2-digit"
    }
  );

function Crest({ team }) {

  const label =
    team?.shortName ||
    team?.name
      ?.split(" ")
      .map((x) => x[0])
      .join("")
      .slice(0, 3) ||
    "FC";

  return (
    <div className="mini-crest">
      {label}
    </div>
  );
}

function PredictForm({ match }) {

  const [home, setHome] = useState("");
  const [away, setAway] = useState("");

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [status, setStatus] =
    useState("");

  useEffect(() => {

    let mounted = true;

    getMyPredictionForMatch(match._id)
      .then((existing) => {

        if (
          mounted &&
          existing
        ) {

          setHome(
            String(
              existing.predictedHomeScore
            )
          );

          setAway(
            String(
              existing.predictedAwayScore
            )
          );
        }

      })
      .catch(() => {})
      .finally(() => {

        if (mounted) {
          setLoading(false);
        }

      });

    return () => {
      mounted = false;
    };

  }, [match._id]);

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (
      home === "" ||
      away === ""
    ) {
      return;
    }

    setSaving(true);
    setStatus("");

    try {

      await submitPrediction(
        match._id,
        Number(home),
        Number(away)
      );

      setStatus(
        "Prediction saved ✓"
      );

    } catch (err) {

      setStatus(
        err.response?.data?.message ||
        "Couldn't save prediction"
      );

    } finally {

      setSaving(false);

    }
  };

  if (loading) {

    return (
      <div className="prediction-box">
        <div className="prediction-status">
          Loading your prediction…
        </div>
      </div>
    );
  }

  return (

    <div className="prediction-box">

      <form onSubmit={handleSubmit}>

        <input
          className="score-input"
          type="number"
          min="0"
          value={home}
          onChange={(e) =>
            setHome(e.target.value)
          }
          placeholder="0"
          aria-label="Home score prediction"
        />

        <span
          style={{
            color: "#626865",
            textAlign: "center"
          }}
        >
          –
        </span>

        <input
          className="score-input"
          type="number"
          min="0"
          value={away}
          onChange={(e) =>
            setAway(e.target.value)
          }
          placeholder="0"
          aria-label="Away score prediction"
        />

        <button
          className="save-prediction"
          type="submit"
          disabled={saving}
        >
          {saving
            ? "Saving…"
            : "Save prediction"}
        </button>

        <div className="prediction-status">
          {status}
        </div>

      </form>

    </div>
  );
}

function MatchCard({ match, user }) {

  const countdown =
    useCountdown(match.matchDate);

  const isLive =
    match.status === "live";

  const isCompleted =
    match.status === "completed";

  const [showForm, setShowForm] =
    useState(false);

  return (

    <article className="schedule-card">

      <div className="league">

        {match.league?.name ||
          "Football"}

        <span
          className={`status ${
            isLive
              ? "live"
              : isCompleted
              ? "done"
              : "upcoming"
          }`}
        >
          {isLive
            ? `● LIVE ${match.minute ?? ""}`
            : isCompleted
            ? "Full time"
            : countdown}
        </span>

      </div>

      <div className="schedule-teams">

        <div className="schedule-team">

          <Crest
            team={match.homeTeam}
          />

          <div className="schedule-team-name">
            {match.homeTeam?.name}
          </div>

        </div>

        <div className="score">

          {isLive || isCompleted
            ? `${match.homeScore ?? 0}-${match.awayScore ?? 0}`
            : "VS"}

        </div>

        <div className="schedule-team">

          <Crest
            team={match.awayTeam}
          />

          <div className="schedule-team-name">
            {match.awayTeam?.name}
          </div>

        </div>

      </div>

      <div className="venue">

        {formatDate(match.matchDate)}
        {" · "}
        {formatTime(match.matchDate)}
        {" · "}
        {match.venue ||
          "Venue TBA"}

      </div>

      {isCompleted && (
        <div className="info-bar">
          Final result · Predictions are closed
        </div>
      )}

      {isLive && (
        <div className="info-bar">
          Match in progress · Predictions are closed
        </div>
      )}

      {!isLive &&
        !isCompleted &&
        !user && (
          <div className="info-bar">
            Log in to predict this match.
          </div>
        )}

      {!isLive &&
        !isCompleted &&
        user &&
        !showForm && (

          <button
            className="btn btn-green"
            style={{
              width: "100%",
              marginTop: 14,
              borderRadius: 9
            }}
            onClick={() =>
              setShowForm(true)
            }
          >
            Predict result
          </button>

        )}

      {!isLive &&
        !isCompleted &&
        user &&
        showForm && (
          <PredictForm
            match={match}
          />
        )}

    </article>
  );
}

export default function Schedule() {

  const { user } = useAuth();

  const [matches, setMatches] =
    useState([]);

  const [filter, setFilter] =
    useState("all");

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {

    let mounted = true;

    const fetchMatches = async () => {

      setLoading(true);
      setError("");

      try {

        const params =
          filter === "all"
            ? {}
            : { status: filter };

        const data =
          await getMatches(params);

        if (mounted) {
          setMatches(
            Array.isArray(data)
              ? data
              : []
          );
        }

      } catch {

        if (mounted) {
          setError(
            "Couldn't load matches. Is the server running?"
          );
        }

      } finally {

        if (mounted) {
          setLoading(false);
        }

      }
    };

    fetchMatches();

    return () => {
      mounted = false;
    };

  }, [filter]);

  return (

    <div className="app-shell">

      <Navbar />

      <main className="page-shell">

        <div className="container">

          <div className="schedule-toolbar">

            <div
              className="page-heading"
              style={{ marginBottom: 0 }}
            >

              <h1>
                Match schedule
              </h1>

              <p>
                Live, upcoming and completed
                fixtures from your existing API.
              </p>

            </div>

            <div className="filters">

              {[
                "all",
                "live",
                "upcoming",
                "completed"
              ].map((f) => (

                <button
                  key={f}
                  className={`filter-btn ${
                    filter === f
                      ? "active"
                      : ""
                  }`}
                  onClick={() =>
                    setFilter(f)
                  }
                >
                  {f}
                </button>

              ))}

            </div>

          </div>

          {loading && (
            <div className="loading-state">
              Loading matches…
            </div>
          )}

          {error && (
            <div className="error-state">
              {error}
            </div>
          )}

          {!loading &&
            !error &&
            matches.length === 0 && (
              <div className="empty-state">
                No matches found
                for this filter.
              </div>
            )}

          {!loading &&
            !error &&
            matches.length > 0 && (

              <div className="schedule-grid">

                {matches.map((match) => (

                  <MatchCard
                    key={match._id}
                    match={match}
                    user={user}
                  />

                ))}

              </div>

            )}

        </div>

      </main>

    </div>
  );
}