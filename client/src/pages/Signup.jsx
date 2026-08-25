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

export default function Signup() {

  const {
    signup,
    loading,
    error
  } = useAuth();

  const navigate =
    useNavigate();

  const [form, setForm] =
    useState({
      username: "",
      email: "",
      password: "",
      confirm: ""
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
        !form.username ||
        !form.email ||
        !form.password ||
        !form.confirm
      ) {

        setFormError(
          "Fill in every field to continue."
        );

        return;
      }

      if (form.username.length < 3) {

        return setFormError(
          "Username needs to be at least 3 characters."
        );

      }

      if (form.password.length < 6) {

        return setFormError(
          "Password needs to be at least 6 characters."
        );

      }

      if (
        form.password !==
        form.confirm
      ) {

        return setFormError(
          "Passwords don't match."
        );

      }

      try {

        await signup(form);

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
            Pick.
            <span>Predict.</span>
            Win.
          </h1>

          <p>
            Create your account and start
            building your prediction history
            across the matches already provided
            by your application.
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
            Create account
          </h2>

          <p className="lead">
            Join the fan zone and start predicting.
          </p>

          <form onSubmit={handleSubmit}>

            <div className="form-field">

              <label className="form-label">
                Username
              </label>

              <input
                className="form-input"
                type="text"
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="football_fan"
                autoComplete="username"
              />

            </div>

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
                placeholder="At least 6 characters"
                autoComplete="new-password"
              />

            </div>

            <div className="form-field">

              <label className="form-label">
                Confirm password
              </label>

              <input
                className="form-input"
                type="password"
                name="confirm"
                value={form.confirm}
                onChange={handleChange}
                placeholder="Re-enter your password"
                autoComplete="new-password"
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
                ? "Creating account…"
                : "Create account"}
            </button>

          </form>

          <p className="auth-bottom">

            Already have an account?{" "}

            <Link to="/login">
              Log in
            </Link>

          </p>

        </div>

      </section>

    </div>
  );
}