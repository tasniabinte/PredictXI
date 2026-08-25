require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const League = require("./models/League");
const Team = require("./models/Team");

const leagues = [
  { name: "Premier League", country: "England", type: "domestic" },
  { name: "La Liga", country: "Spain", type: "domestic" },
  { name: "Serie A", country: "Italy", type: "domestic" },
  { name: "Bundesliga", country: "Germany", type: "domestic" },
  { name: "Ligue 1", country: "France", type: "domestic" },
  { name: "Champions League", country: "Europe", type: "continental" },
  { name: "Europa League", country: "Europe", type: "continental" },
];

// A short, popular-clubs-only list per league. Add more later as needed.
const teamsByLeague = {
  "Premier League": [
    { name: "Liverpool", shortName: "LIV" },
    { name: "Manchester City", shortName: "MCI" },
    { name: "Manchester United", shortName: "MUN" },
    { name: "Arsenal", shortName: "ARS" },
    { name: "Chelsea", shortName: "CHE" },
    { name: "Tottenham Hotspur", shortName: "TOT" },
  ],
  "La Liga": [
    { name: "Real Madrid", shortName: "RMA" },
    { name: "Barcelona", shortName: "BAR" },
    { name: "Atletico Madrid", shortName: "ATM" },
  ],
  "Serie A": [
    { name: "Juventus", shortName: "JUV" },
    { name: "AC Milan", shortName: "MIL" },
    { name: "Inter Milan", shortName: "INT" },
  ],
  "Bundesliga": [
    { name: "Bayern Munich", shortName: "BAY" },
    { name: "Borussia Dortmund", shortName: "BVB" },
  ],
  "Ligue 1": [
  { name: "Paris Saint-Germain", shortName: "PSG" },
  { name: "Olympique de Marseille", shortName: "OM" },
],
};

const seed = async () => {
  await connectDB();

  await League.deleteMany();
  await Team.deleteMany();

  const createdLeagues = await League.insertMany(leagues);
  console.log(`Seeded ${createdLeagues.length} leagues`);

  let teamCount = 0;
  for (const league of createdLeagues) {
    const teams = teamsByLeague[league.name];
    if (!teams) continue;
    const teamsWithLeague = teams.map((t) => ({ ...t, league: league._id }));
    await Team.insertMany(teamsWithLeague);
    teamCount += teamsWithLeague.length;
  }
  console.log(`Seeded ${teamCount} teams`);

  mongoose.connection.close();
  console.log("Seeding complete.");
};

seed();