const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// Serve static files
app.use(express.static(path.join(__dirname)));

// Serve index.html for root path
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// In-memory database (replace with MongoDB/PostgreSQL for production)
const users = {};
const admins = new Set();
const bannedPlayers = new Set();
const gameLobbies = {};

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const PHOTON_APP_ID = process.env.PHOTON_APP_ID || 'your-photon-app-id';

// Initialize Head Admin
admins.add('HeadAdmin');
users['HeadAdmin'] = {
  id: 'HeadAdmin',
  username: 'HeadAdmin',
  password: bcrypt.hashSync('change-this-password', 10),
  role: 'head_admin',
  createdAt: new Date(),
};

// ==================== AUTHENTICATION ====================

// Register User
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }

    if (users[username]) {
      return res.status(400).json({ error: 'Username already taken' });
    }

    if (username.length < 3 || password.length < 6) {
      return res.status(400).json({ error: 'Username must be 3+ chars, password 6+ chars' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const userId = `user_${Date.now()}`;

    users[username] = {
      id: userId,
      username,
      password: hashedPassword,
      role: 'player',
      createdAt: new Date(),
      stats: { score: 0, kills: 0, deaths: 0 },
    };

    const token = jwt.sign({ userId, username, role: 'player' }, JWT_SECRET, { expiresIn: '7d' });

    res.json({ success: true, token, userId, username });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Login User
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!users[username]) {
      return res.status(400).json({ error: 'User not found' });
    }

    if (bannedPlayers.has(username)) {
      return res.status(403).json({ error: 'You have been banned' });
    }

    const isPasswordValid = bcrypt.compareSync(password, users[username].password);

    if (!isPasswordValid) {
      return res.status(400).json({ error: 'Invalid password' });
    }

    const user = users[username];
    const token = jwt.sign({ userId: user.id, username, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    res.json({ success: true, token, userId: user.id, username, role: user.role });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Anonymous Login
app.post('/api/auth/anonymous', (req, res) => {
  try {
    const anonymousId = `anon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const token = jwt.sign({ userId: anonymousId, username: 'Anonymous', role: 'guest' }, JWT_SECRET, { expiresIn: '24h' });

    res.json({ success: true, token, userId: anonymousId, username: 'Anonymous', role: 'guest' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Verify Token Middleware
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// ==================== ADMIN SYSTEM ====================

// Promote Player to Admin
app.post('/api/admin/promote', verifyToken, (req, res) => {
  try {
    if (req.user.role !== 'head_admin') {
      return res.status(403).json({ error: 'Only Head Admin can promote' });
    }

    const { username } = req.body;

    if (!users[username]) {
      return res.status(404).json({ error: 'User not found' });
    }

    admins.add(username);
    users[username].role = 'admin';

    res.json({ success: true, message: `${username} promoted to admin` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Demote Admin to Player
app.post('/api/admin/demote', verifyToken, (req, res) => {
  try {
    if (req.user.role !== 'head_admin') {
      return res.status(403).json({ error: 'Only Head Admin can demote' });
    }

    const { username } = req.body;

    if (!users[username]) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (username === 'HeadAdmin') {
      return res.status(403).json({ error: 'Cannot demote Head Admin' });
    }

    admins.delete(username);
    users[username].role = 'player';

    res.json({ success: true, message: `${username} demoted to player` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Kick Player
app.post('/api/admin/kick', verifyToken, (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'head_admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { username } = req.body;

    if (!users[username]) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ success: true, message: `${username} kicked from server` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Ban Player
app.post('/api/admin/ban', verifyToken, (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'head_admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { username } = req.body;

    if (!users[username]) {
      return res.status(404).json({ error: 'User not found' });
    }

    bannedPlayers.add(username);

    res.json({ success: true, message: `${username} has been banned` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Unban Player
app.post('/api/admin/unban', verifyToken, (req, res) => {
  try {
    if (req.user.role !== 'head_admin') {
      return res.status(403).json({ error: 'Only Head Admin can unban' });
    }

    const { username } = req.body;

    bannedPlayers.delete(username);

    res.json({ success: true, message: `${username} has been unbanned` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get All Players (Admin Only)
app.get('/api/admin/players', verifyToken, (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'head_admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const playerList = Object.values(users).map(user => ({
      username: user.username,
      role: user.role,
      stats: user.stats,
      createdAt: user.createdAt,
      banned: bannedPlayers.has(user.username),
    }));

    res.json({ players: playerList });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Admin List
app.get('/api/admin/list', verifyToken, (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'head_admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const adminList = Array.from(admins).map(username => ({
      username,
      role: users[username].role,
    }));

    res.json({ admins: adminList });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== GAME LOBBIES ====================

// Create Game Lobby
app.post('/api/lobby/create', verifyToken, (req, res) => {
  try {
    const lobbyId = `lobby_${Date.now()}`;
    const { lobbyName } = req.body;

    gameLobbies[lobbyId] = {
      id: lobbyId,
      name: lobbyName || 'Game ' + Math.floor(Math.random() * 1000),
      owner: req.user.username,
      players: [req.user.username],
      maxPlayers: 19,
      status: 'waiting',
      createdAt: new Date(),
    };

    res.json({ success: true, lobbyId, lobby: gameLobbies[lobbyId] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get All Lobbies
app.get('/api/lobby/list', verifyToken, (req, res) => {
  try {
    const lobbyList = Object.values(gameLobbies).filter(lobby => lobby.status === 'waiting');
    res.json({ lobbies: lobbyList });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Join Lobby
app.post('/api/lobby/join', verifyToken, (req, res) => {
  try {
    const { lobbyId } = req.body;
    const lobby = gameLobbies[lobbyId];

    if (!lobby) {
      return res.status(404).json({ error: 'Lobby not found' });
    }

    if (lobby.players.length >= lobby.maxPlayers) {
      return res.status(400).json({ error: 'Lobby is full' });
    }

    if (!lobby.players.includes(req.user.username)) {
      lobby.players.push(req.user.username);
    }

    res.json({ success: true, lobby });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== PLAYER STATS ====================

// Update Player Stats
app.post('/api/stats/update', verifyToken, (req, res) => {
  try {
    const { score, kills, deaths } = req.body;
    const user = users[req.user.username];

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (score !== undefined) user.stats.score = score;
    if (kills !== undefined) user.stats.kills = kills;
    if (deaths !== undefined) user.stats.deaths = deaths;

    res.json({ success: true, stats: user.stats });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Leaderboard
app.get('/api/leaderboard', (req, res) => {
  try {
    const leaderboard = Object.values(users)
      .sort((a, b) => (b.stats?.score || 0) - (a.stats?.score || 0))
      .slice(0, 50)
      .map(user => ({
        username: user.username,
        score: user.stats?.score || 0,
        kills: user.stats?.kills || 0,
        deaths: user.stats?.deaths || 0,
      }));

    res.json({ leaderboard });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== SERVER ====================

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🎮 NERF WARS Server running on port ${PORT}`);
  console.log(`📊 Photon App ID: ${PHOTON_APP_ID}`);
  console.log(`👑 Head Admin: HeadAdmin`);
});

module.exports = app;
