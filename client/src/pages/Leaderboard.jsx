import React, { useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import { getLeaderboard } from "../api/leaderboard";
import { useAuth } from "../context/AuthContext";

function getInitials(username = "") {
  return username
    .slice(0, 2)
    .toUpperCase();
}

function PodiumUser({ player, position }) {
  if (!player) return null;

  const medals = {
    1: "🥇",
    2: "🥈",
    3: "🥉",
  };

  return (
    <div className={`podium-player podium-${position}`}>

      <div className="podium-avatar">
        {getInitials(player.username)}
      </div>

      <div className="podium-medal">
        {medals[position]}
      </div>

      <div className="podium-name">
        {player.username}
      </div>

      <div className="podium-points">
        {player.points}
        <span> pts</span>
      </div>

      <div className="podium-rank">
        #{position}
      </div>

    </div>
  );
}

export default function Leaderboard() {

  const { user } = useAuth();

  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    let mounted = true;

    const loadLeaderboard = async () => {

      setLoading(true);
      setError("");

      try {

        const data = await getLeaderboard(50);

        if (mounted) {
          setPlayers(
            Array.isArray(data)
              ? data
              : []
          );
        }

      } catch (err) {

        if (mounted) {
          setError(
            err.response?.data?.message ||
            "Couldn't load the leaderboard."
          );
        }

      } finally {

        if (mounted) {
          setLoading(false);
        }

      }
    };

    loadLeaderboard();

    return () => {
      mounted = false;
    };

  }, []);

  const topThree = useMemo(
    () => players.slice(0, 3),
    [players]
  );

  const rest = useMemo(
    () => players.slice(3),
    [players]
  );

  const currentUser = useMemo(() => {

    if (!user) return null;

    return players.find(
      (player) =>
        player.username === user.username
    );

  }, [players, user]);

  return (

    <div className="app-shell">

      <Navbar />

      <main className="page-shell">

        <div className="container leaderboard-page">

          {/* HEADER */}

          <div className="leaderboard-heading">

            <div>

              <div className="hero-kicker">
                The fan competition
              </div>

              <h1>
                Leaderboard
              </h1>

              <p>
                Predict matches. Earn points.
                Climb the rankings.
              </p>

            </div>

            {currentUser && (

              <div className="your-ranking-card">

                <span>
                  Your rank
                </span>

                <strong>
                  #{currentUser.rank}
                </strong>

                <small>
                  {currentUser.points} points
                </small>

              </div>

            )}

          </div>

          {/* PODIUM */}

          {!loading &&
            !error &&
            players.length >= 1 && (

              <section className="podium-section">

                <div className="podium-label">
                  TOP PLAYERS
                </div>

                <div className="podium">

                  {/* 2nd */}

                  <div className="podium-column second">

                    <PodiumUser
                      player={topThree[1]}
                      position={2}
                    />

                    <div className="podium-block">
                      <span>2</span>
                    </div>

                  </div>

                  {/* 1st */}

                  <div className="podium-column first">

                    <PodiumUser
                      player={topThree[0]}
                      position={1}
                    />

                    <div className="podium-block">
                      <span>1</span>
                    </div>

                  </div>

                  {/* 3rd */}

                  <div className="podium-column third">

                    <PodiumUser
                      player={topThree[2]}
                      position={3}
                    />

                    <div className="podium-block">
                      <span>3</span>
                    </div>

                  </div>

                </div>

              </section>

            )}

          {/* LOADING */}

          {loading && (

            <div className="leaderboard-state">
              Loading rankings…
            </div>

          )}

          {/* ERROR */}

          {error && (

            <div className="leaderboard-state leaderboard-error">
              {error}
            </div>

          )}

          {/* EMPTY */}

          {!loading &&
            !error &&
            players.length === 0 && (

              <div className="leaderboard-state">

                No players have earned
                any points yet.

              </div>

            )}

          {/* FULL RANKING */}

          {!loading &&
            !error &&
            players.length > 0 && (

              <section className="ranking-section">

                <div className="ranking-header">

                  <div>
                    <h2>
                      Global rankings
                    </h2>

                    <p>
                      The top {players.length} players
                    </p>
                  </div>

                  <div className="ranking-points-label">
                    POINTS
                  </div>

                </div>

                <div className="ranking-list">

                  {players.map((player) => {

                    const isCurrentUser =
                      user &&
                      player.username ===
                        user.username;

                    return (

                      <div
                        key={player._id}
                        className={`ranking-row ${
                          isCurrentUser
                            ? "current-user"
                            : ""
                        }`}
                      >

                        <div className="rank-number">

                          {player.rank <= 3 ? (
                            <span>
                              {
                                {
                                  1: "🥇",
                                  2: "🥈",
                                  3: "🥉"
                                }[player.rank]
                              }
                            </span>
                          ) : (
                            `#${player.rank}`
                          )}

                        </div>

                        <div className="ranking-avatar">
                          {getInitials(
                            player.username
                          )}
                        </div>

                        <div className="ranking-user">

                          <strong>
                            {player.username}
                          </strong>

                          {isCurrentUser && (
                            <span>
                              YOU
                            </span>
                          )}

                        </div>

                        <div className="ranking-points">

                          {player.points}

                          <span>
                            pts
                          </span>

                        </div>

                      </div>

                    );

                  })}

                </div>

              </section>

            )}

        </div>

      </main>

    </div>
  );
}