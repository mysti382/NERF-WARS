# ⚔️ NERF WARS - Multiplayer 3D Shooting Game

A full-featured 3D multiplayer shooting game built with **Three.js** and **Photon**. Play online with up to 19 players, customize your blaster, and compete on the leaderboard.

## 🎮 Features

- **3D Multiplayer Gameplay** - Real-time shooting with up to 19 players per lobby
- **Authentication System** - Register, login, or play anonymously
- **Blaster Modifications** - Upgrade damage, ammo capacity, fire rate, and accuracy
- **Admin System** - Head Admin (you) can promote admins, kick/ban players, customize tags & colors
- **Admin Customization** - Admins can customize player tags and name colors
- **Leaderboard** - Compete globally and track your stats
- **3D Arena** - Dynamic environment with targets and obstacles
- **Player Stats** - Score, kills, deaths, accuracy tracking

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v14+)
- **Photon AppID** (free from [photonengine.com](https://www.photonengine.com))

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/mysti382/NERF-WARS.git
   cd NERF-WARS
   ```

2. **Install backend dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```

4. **Edit `.env` with your values:**
   ```
   JWT_SECRET=your-super-secret-jwt-key-change-this
   PHOTON_APP_ID=your-photon-app-id-here
   PORT=5000
   NODE_ENV=development
   ```

5. **Start the backend server**
   ```bash
   npm start
   ```
   Server will run on `http://localhost:5000`

6. **Open the game**
   - Open `index.html` in your browser
   - Or serve it with a local HTTP server:
     ```bash
     python -m http.server 8000
     ```
   - Navigate to `http://localhost:8000`

## 👤 Authentication

### Create Account
- Username: 3+ characters
- Password: 6+ characters

### Login
- Use your registered credentials

### Anonymous Play
- Play without an account (temporary, 24-hour session)

## ⚙️ Blaster Modifications

Upgrade your blaster with these mods:

| Mod | Effect | Cost |
|-----|--------|------|
| **Damage Boost** | +5 damage (total 15) | 100 points |
| **Extended Mag** | +30 ammo (total 60) | 150 points |
| **Quick Release** | 2x fire rate | 200 points |
| **Scope** | Better accuracy | 250 points |

## 👑 Admin System

### Head Admin (You)
- Promote/demote players to admin
- Kick and ban players
- Customize own tag & name color (golden [HEAD ADMIN])
- Full RGB color customization
- Access all admin features

### Admin
- Customize own tag & name color (any color)
- Customize player tags & name colors (not other admins)
- Kick players
- Ban players (except you can't ban Head Admin)
- View player stats

### Controls

**In-Game:**
- **Click** - Shoot darts
- **Mouse** - Aim around arena
- **W/A/S/D** - Move player
- **⚙️ Button** - Open blaster modifications
- **Alt** - Open admin panel (admins only)

## 🎯 Gameplay

1. **Join a Lobby** - Create or join an existing game lobby
2. **Aim & Shoot** - Click to fire darts at targets and enemies
3. **Gain Points** - Earn points for hitting targets
4. **Upgrade** - Use points to modify your blaster
5. **Compete** - Climb the leaderboard against other players

## 📊 Player Stats

Track your performance:
- **Score** - Total points earned
- **Ammo** - Remaining darts in magazine
- **Hits** - Number of successful shots
- **Accuracy** - Percentage of shots that hit
- **Damage** - Current blaster damage per shot
- **Fire Rate** - Blaster rate of fire multiplier

## 🌐 Multiplayer Features

- **Real-time Sync** - All players see each other shooting in real-time
- **Lobbies** - Create or join up to 19-player games
- **Chat** - Communicate with other players
- **Admin Moderation** - Admins can manage the server

## 🛠️ Tech Stack

- **Frontend**: Three.js (3D graphics), Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Authentication**: JWT + bcryptjs
- **Multiplayer**: Photon PUN 2
- **Database**: In-memory (ready for MongoDB/PostgreSQL integration)

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Login with credentials
- `POST /api/auth/anonymous` - Anonymous session

### Admin
- `POST /api/admin/promote` - Promote player to admin
- `POST /api/admin/demote` - Demote admin to player
- `POST /api/admin/kick` - Kick player from server
- `POST /api/admin/ban` - Ban player
- `POST /api/admin/unban` - Unban player (Head Admin only)
- `GET /api/admin/players` - Get all players list
- `GET /api/admin/list` - Get all admins list

### Game
- `POST /api/lobby/create` - Create game lobby
- `GET /api/lobby/list` - Get available lobbies
- `POST /api/lobby/join` - Join lobby
- `POST /api/stats/update` - Update player stats
- `GET /api/leaderboard` - Get top 50 players

## 🔐 Security

- Passwords are hashed with bcryptjs
- JWT tokens for session management
- Admin role-based access control
- Ban system for moderation

## 🐛 Known Issues & TODO

- [ ] Complete Photon multiplayer integration
- [ ] Add player custom tag/color system to database
- [ ] Implement in-game chat system
- [ ] Add server-side hit validation
- [ ] Add sound effects
- [ ] Add more 3D models and arena variety
- [ ] Mobile touch controls
- [ ] Friends system
- [ ] Clan/Team system

## 🤝 Contributing

Feel free to fork and submit pull requests for improvements!

## 📄 License

MIT License

## 📧 Support

For issues, questions, or suggestions, open an issue on GitHub.

---

**Enjoy blasting! 🎯**
