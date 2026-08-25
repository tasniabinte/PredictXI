require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const League = require("./models/League");
const Team = require("./models/Team");
const BlackoutPeriod = require("./models/BlackoutPeriod");
const Match = require("./models/Match");

// Today, for building a schedule relative to "now" instead of hardcoded dates
const NOW = new Date();
const daysFromNow = (n, hour = 15) => {
  const d = new Date(NOW);
  d.setDate(d.getDate() + n);
  d.setHours(hour, 0, 0, 0);
  return d;
};

const blackoutPeriods = [
  {
    name: "FIFA World Cup 2026",
    startDate: new Date("2026-06-11T00:00:00.000Z"),
    endDate: new Date("2026-07-19T00:00:00.000Z"),
    reason: "International tournament window — club matches suspended",
  },
  {
    name: "September International Break",
    startDate: daysFromNow(8, 0),
    endDate: daysFromNow(16, 0),
    reason: "FIFA international window",
  },
  {
    name: "October International Break",
    startDate: daysFromNow(43, 0),
    endDate: daysFromNow(51, 0),
    reason: "FIFA international window",
  },
];

const seed = async () => {
  await connectDB();

  // 1. Make sure Marseille exists (in case seed.js wasn't re-run)
  const ligue1 = await League.findOne({ name: "Ligue 1" });
  await Team.findOneAndUpdate(
    { name: "Olympique de Marseille" },
    { name: "Olympique de Marseille", shortName: "OM", league: ligue1._id },
    { upsert: true, new: true }
  );

  // 2. Clear old matches/blackouts (leagues/teams stay untouched)
  await BlackoutPeriod.deleteMany();
  await Match.deleteMany();

  const createdBlackouts = await BlackoutPeriod.insertMany(blackoutPeriods);
  console.log(`Seeded ${createdBlackouts.length} blackout periods`);

  // 3. Look up everything we need by name
  const leagues = await League.find();
  const leagueByName = Object.fromEntries(leagues.map((l) => [l.name, l]));

  const teams = await Team.find();
  const teamByName = Object.fromEntries(teams.map((t) => [t.name, t]));

  const t = (name) => teamByName[name]._id;
  const l = (name) => leagueByName[name]._id;

  // 4. Build the match list. Dates are relative to today and deliberately
  //    avoid the two international-break windows above (days 8-16 and 43-51).
  const matches = [
    // --- Completed matches (already happened, days -6 to -1) ---
    {
      homeTeam: t("Liverpool"), awayTeam: t("Chelsea"), league: l("Premier League"),
      venue: "Anfield", matchDate: daysFromNow(-6), status: "completed",
      homeScore: 2, awayScore: 1,
    },
    {
      homeTeam: t("Real Madrid"), awayTeam: t("Atletico Madrid"), league: l("La Liga"),
      venue: "Santiago Bernabeu", matchDate: daysFromNow(-4), status: "completed",
      homeScore: 3, awayScore: 3,
    },
    {
      homeTeam: t("Bayern Munich"), awayTeam: t("Borussia Dortmund"), league: l("Bundesliga"),
      venue: "Allianz Arena", matchDate: daysFromNow(-2), status: "completed",
      homeScore: 4, awayScore: 0,
    },

    // --- Live right now (today) ---
    {
      homeTeam: t("Arsenal"), awayTeam: t("Manchester City"), league: l("Premier League"),
      venue: "Emirates Stadium", matchDate: daysFromNow(0, NOW.getHours()), status: "live",
      homeScore: 1, awayScore: 1, minute: "57'",
    },

    // --- Upcoming, before the September international break (days 1-7) ---
    {
      homeTeam: t("Manchester United"), awayTeam: t("Tottenham Hotspur"), league: l("Premier League"),
      venue: "Old Trafford", matchDate: daysFromNow(1), status: "upcoming",
    },
    {
      homeTeam: t("Barcelona"), awayTeam: t("Real Madrid"), league: l("La Liga"),
      venue: "Spotify Camp Nou", matchDate: daysFromNow(3), status: "upcoming",
    },
    {
      homeTeam: t("Juventus"), awayTeam: t("Inter Milan"), league: l("Serie A"),
      venue: "Allianz Stadium", matchDate: daysFromNow(5), status: "upcoming",
    },
    {
      homeTeam: t("Paris Saint-Germain"), awayTeam: t("Olympique de Marseille"), league: l("Ligue 1"),
      venue: "Parc des Princes", matchDate: daysFromNow(7), status: "upcoming",
    },

    // --- Champions League, also before the break ---
    {
      homeTeam: t("Manchester City"), awayTeam: t("Bayern Munich"), league: l("Champions League"),
      venue: "Etihad Stadium", matchDate: daysFromNow(6, 20), status: "upcoming",
    },

    // --- After the September break, before the October break (days 17-42) ---
    {
      homeTeam: t("Chelsea"), awayTeam: t("Liverpool"), league: l("Premier League"),
      venue: "Stamford Bridge", matchDate: daysFromNow(20), status: "upcoming",
    },
    {
      homeTeam: t("AC Milan"), awayTeam: t("Juventus"), league: l("Serie A"),
      venue: "San Siro", matchDate: daysFromNow(24), status: "upcoming",
    },
    {
      homeTeam: t("Borussia Dortmund"), awayTeam: t("Bayern Munich"), league: l("Bundesliga"),
      venue: "Signal Iduna Park", matchDate: daysFromNow(30), status: "upcoming",
    },
    {
      homeTeam: t("Arsenal"), awayTeam: t("Chelsea"), league: l("Premier League"),
      venue: "Emirates Stadium", matchDate: daysFromNow(35), status: "upcoming",
    },

    // --- After the October break (day 52+) ---
    {
      homeTeam: t("Real Madrid"), awayTeam: t("Barcelona"), league: l("La Liga"),
      venue: "Santiago Bernabeu", matchDate: daysFromNow(55), status: "upcoming",
    },
    {
      homeTeam: t("Manchester City"), awayTeam: t("Liverpool"), league: l("Premier League"),
      venue: "Etihad Stadium", matchDate: daysFromNow(58), status: "upcoming",
    },
  ];

  const createdMatches = await Match.insertMany(matches);
  console.log(`Seeded ${createdMatches.length} matches`);

  mongoose.connection.close();
  console.log("Match/blackout seeding complete.");
};

seed().catch((err) => {
  console.error("Seeding failed:", err.message);
  mongoose.connection.close();
});