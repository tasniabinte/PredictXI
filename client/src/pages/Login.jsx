import React, {
  useState
} from "react";

import {
  Link,
  useNavigate
} from "react-router-dom";

import {
  useAuth
} from "../context/AuthContext";

export default function Login() {

  const {
    login,
    loading,
    error
  } = useAuth();

  const navigate =
    useNavigate();

  const [form, setForm] =
    useState({
      email: "",
      password: ""
    });

  const [formError, setFormError] =
    useState("");

  const handleChange = (e) =>
    setForm({
      ...form,
      [e.target.name]:
        e.target.value
    });

  const handleSubmit =
    async (e) => {

      e.preventDefault();

      setFormError("");

      if (
        !form.email ||
        !form.password
      ) {

        setFormError(
          "Enter both your email and password."
        );

        return;
      }

      try {

        await login(form);

        navigate("/");

      } catch {
        // AuthContext exposes the server error.
      }
    };

  return (

    <div className="auth-page">

      <section className="auth-visual">

        <div className="auth-visual-content">

          <Link
            to="/"
            className="brand"
          >
            <span className="brand-ball">
              ⚽
            </span>

            <span className="brand-name">
              Footy <span>Live</span>
            </span>
          </Link>

          <h1>
            Live for
            <span>football.</span>
          </h1>

          <p>
            Sign in to keep your prediction
            history, points and match picks
            in one place.
          </p>

        </div>

      </section>

      <section className="auth-form-wrap">

        <div className="auth-card">

          <div className="auth-logo">

            <Link
              to="/"
              className="brand"
            >
              <span className="brand-ball">
                ⚽
              </span>

              <span className="brand-name">
                Predict <span>XI</span>
              </span>
            </Link>

          </div>

          <h2>
            Welcome back
          </h2>

          <p className="lead">
            Log in to make your next prediction.
          </p>

          <form onSubmit={handleSubmit}>

            <div className="form-field">

              <label className="form-label">
                Email
              </label>

              <input
                className="form-input"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete="email"
              />

            </div>

            <div className="form-field">

              <label className="form-label">
                Password
              </label>

              <input
                className="form-input"
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete="current-password"
              />

            </div>

            {(formError || error) && (
              <p className="form-error">
                {formError || error}
              </p>
            )}

            <button
              className="auth-submit"
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Logging in…"
                : "Log in"}
            </button>

          </form>

          <p className="auth-bottom">

            Don't have an account?{" "}

            <Link to="/signup">
              Create one
            </Link>

          </p>

        </div>

      </section>

    </div>
  );
}