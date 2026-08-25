import React, {
  useEffect,
  useState
} from "react";

import { Link } from "react-router-dom";

import {
  getMyPredictions
} from "../api/predictions";

import Navbar from "../components/Navbar";

export default function MyPredictions() {

  const [predictions, setPredictions] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {

    let mounted = true;

    getMyPredictions()
      .then((data) => {

        if (mounted) {

          setPredictions(
            Array.isArray(data)
              ? data
              : []
          );

        }

      })
      .catch(() => {

        if (mounted) {

          setError(
            "Couldn't load your predictions. Are you logged in?"
          );

        }

      })
      .finally(() => {

        if (mounted) {
          setLoading(false);
        }

      });

    return () => {
      mounted = false;
    };

  }, []);

  return (

    <div className="app-shell">

      <Navbar />

      <main className="page-shell">

        <div
          className="container"
          style={{ maxWidth: 1000 }}
        >

          <div className="page-heading">

            <h1>
              My predictions
            </h1>

            <p>
              Your complete prediction history
              and points results.
            </p>

          </div>

          {loading && (
            <div className="loading-state">
              Loading your predictions…
            </div>
          )}

          {error && (
            <div className="error-state">
              {error}
            </div>
          )}

          {!loading &&
            !error &&
            predictions.length === 0 && (

              <div className="empty-state">

                <div
                  style={{
                    fontSize: 40,
                    marginBottom: 10
                  }}
                >
                  ⚽
                </div>

                You haven't made
                any predictions yet.

                <br />

                <Link
                  to="/schedule"
                  className="btn btn-green"
                  style={{
                    marginTop: 16
                  }}
                >
                  Browse matches
                </Link>

              </div>

            )}

          {!loading &&
            !error &&
            predictions.length > 0 && (

              <div className="predictions-list">

                {predictions.map((p) => {

                  const completed =
                    p.match?.status ===
                    "completed";

                  const correct =
                    p.isCorrect === true;

                  return (

                    <div
                      key={p._id}
                      className="prediction-row"
                    >

                      <div>

                        <div className="prediction-match">

                          {p.match?.homeTeam?.name}

                          <span
                            style={{
                              color: "#555b58"
                            }}
                          >
                            {" "}
                            vs{" "}
                          </span>

                          {p.match?.awayTeam?.name}

                        </div>

                        <div className="prediction-meta">

                          {p.match?.league?.name}

                          {" · "}

                          {new Date(
                            p.match?.matchDate
                          ).toLocaleDateString()}

                        </div>

                      </div>

                      <div className="pick">

                        Your pick:{" "}

                        {p.predictedHomeScore}

                        {" – "}

                        {p.predictedAwayScore}

                      </div>

                      {completed ? (

                        <div
                          className={`result ${
                            correct
                              ? "correct"
                              : "wrong"
                          }`}
                        >
                          {correct
                            ? `Correct · +${p.pointsAwarded ?? 0} pts`
                            : "Missed · 0 pts"}
                        </div>

                      ) : (

                        <div
                          className="result"
                          style={{
                            color: "#777d79"
                          }}
                        >
                          Pending
                        </div>

                      )}

                    </div>

                  );

                })}

              </div>

            )}

        </div>

      </main>

    </div>
  );
}