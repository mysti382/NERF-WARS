// ==================== GAME STATE ====================
let gameState = {
  player: null,
  players: {},
  projectiles: [],
  targets: [],
  scene: null,
  camera: null,
  renderer: null,
  socket: null,
  token: null,
  userId: null,
  username: null,
  role: null,
  score: 0,
  ammo: 30,
  maxAmmo: 30,
  damage: 10,
  fireRate: 1.0,
  accuracy: 0,
  hits: 0,
  shots: 0,
  isAdmin: false,
};

const SERVER_URL = 'http://localhost:5000';
const PHOTON_APP_ID = 'your-photon-app-id';

// ==================== INITIALIZATION ====================

window.addEventListener('DOMContentLoaded', () => {
  initializeGame();
  setupEventListeners();
});

function initializeGame() {
  // Check if user is logged in
  const token = localStorage.getItem('nerfToken');
  const username = localStorage.getItem('nerfUsername');
  const userId = localStorage.getItem('nerfUserId');
  const role = localStorage.getItem('nerfRole');

  if (!token) {
    showAuthScreen();
    return;
  }

  gameState.token = token;
  gameState.username = username;
  gameState.userId = userId;
  gameState.role = role;
  gameState.isAdmin = role === 'admin' || role === 'head_admin';

  initScene();
  initPhoton();
  loadLobbies();
}

// ==================== AUTHENTICATION ====================

async function register() {
  const username = document.getElementById('reg-username').value;
  const password = document.getElementById('reg-password').value;

  if (!username || !password) {
    alert('Please fill in all fields');
    return;
  }

  try {
    const response = await fetch(`${SERVER_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      alert('Error: ' + data.error);
      return;
    }

    localStorage.setItem('nerfToken', data.token);
    localStorage.setItem('nerfUsername', data.username);
    localStorage.setItem('nerfUserId', data.userId);
    localStorage.setItem('nerfRole', 'player');

    gameState.token = data.token;
    gameState.username = data.username;
    gameState.userId = data.userId;
    gameState.role = 'player';

    document.getElementById('auth-screen').style.display = 'none';
    initScene();
    initPhoton();
    loadLobbies();
  } catch (error) {
    alert('Registration failed: ' + error.message);
  }
}

async function login() {
  const username = document.getElementById('login-username').value;
  const password = document.getElementById('login-password').value;

  if (!username || !password) {
    alert('Please fill in all fields');
    return;
  }

  try {
    const response = await fetch(`${SERVER_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      alert('Error: ' + data.error);
      return;
    }

    localStorage.setItem('nerfToken', data.token);
    localStorage.setItem('nerfUsername', data.username);
    localStorage.setItem('nerfUserId', data.userId);
    localStorage.setItem('nerfRole', data.role);

    gameState.token = data.token;
    gameState.username = data.username;
    gameState.userId = data.userId;
    gameState.role = data.role;
    gameState.isAdmin = data.role === 'admin' || data.role === 'head_admin';

    document.getElementById('auth-screen').style.display = 'none';
    initScene();
    initPhoton();
    loadLobbies();
  } catch (error) {
    alert('Login failed: ' + error.message);
  }
}

async function playAnonymous() {
  try {
    const response = await fetch(`${SERVER_URL}/api/auth/anonymous`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });

    const data = await response.json();

    localStorage.setItem('nerfToken', data.token);
    localStorage.setItem('nerfUsername', data.username);
    localStorage.setItem('nerfUserId', data.userId);
    localStorage.setItem('nerfRole', 'guest');

    gameState.token = data.token;
    gameState.username = data.username;
    gameState.userId = data.userId;
    gameState.role = 'guest';

    document.getElementById('auth-screen').style.display = 'none';
    initScene();
    initPhoton();
    loadLobbies();
  } catch (error) {
    alert('Anonymous login failed: ' + error.message);
  }
}

function showAuthScreen() {
  const authHTML = `
    <div id="auth-screen" style="width: 100vw; height: 100vh; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); display: flex; justify-content: center; align-items: center; z-index: 10000; position: fixed; top: 0; left: 0;">
      <div style="background: rgba(0, 0, 0, 0.9); padding: 40px; border-radius: 10px; border: 2px solid #667eea; max-width: 400px; width: 90%;">
        <h1 style="color: #667eea; text-align: center; margin-bottom: 30px;">⚔️ NERF WARS</h1>
        
        <div id="login-form" style="display: block;">
          <h2 style="color: #fff; font-size: 18px; margin-bottom: 20px;">Login</h2>
          <input id="login-username" type="text" placeholder="Username" style="width: 100%; padding: 10px; margin-bottom: 10px; border: 1px solid #667eea; border-radius: 5px; background: #1a1a1a; color: #fff;">
          <input id="login-password" type="password" placeholder="Password" style="width: 100%; padding: 10px; margin-bottom: 15px; border: 1px solid #667eea; border-radius: 5px; background: #1a1a1a; color: #fff;">
          <button onclick="login()" style="width: 100%; padding: 10px; background: #667eea; color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: bold; margin-bottom: 10px;">Login</button>
          <button onclick="document.getElementById('login-form').style.display='none'; document.getElementById('register-form').style.display='block';" style="width: 100%; padding: 10px; background: #764ba2; color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: bold; margin-bottom: 10px;">Create Account</button>
        </div>

        <div id="register-form" style="display: none;">
          <h2 style="color: #fff; font-size: 18px; margin-bottom: 20px;">Create Account</h2>
          <input id="reg-username" type="text" placeholder="Username (3+ chars)" style="width: 100%; padding: 10px; margin-bottom: 10px; border: 1px solid #667eea; border-radius: 5px; background: #1a1a1a; color: #fff;">
          <input id="reg-password" type="password" placeholder="Password (6+ chars)" style="width: 100%; padding: 10px; margin-bottom: 15px; border: 1px solid #667eea; border-radius: 5px; background: #1a1a1a; color: #fff;">
          <button onclick="register()" style="width: 100%; padding: 10px; background: #667eea; color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: bold; margin-bottom: 10px;">Register</button>
          <button onclick="document.getElementById('register-form').style.display='none'; document.getElementById('login-form').style.display='block';" style="width: 100%; padding: 10px; background: #764ba2; color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: bold;">Back to Login</button>
        </div>

        <button onclick="playAnonymous()" style="width: 100%; padding: 10px; background: #00aa00; color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: bold; margin-top: 15px;">Play Anonymous</button>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', authHTML);
}

// ==================== THREE.JS SCENE ====================

function initScene() {
  // Scene
  gameState.scene = new THREE.Scene();
  gameState.scene.background = new THREE.Color(0x1a1a2e);
  gameState.scene.fog = new THREE.Fog(0x1a1a2e, 100, 1000);

  // Camera
  gameState.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  gameState.camera.position.set(0, 2, 5);

  // Renderer
  const canvas = document.getElementById('canvas-container');
  gameState.renderer = new THREE.WebGLRenderer({ antialias: true });
  gameState.renderer.setSize(window.innerWidth, window.innerHeight);
  gameState.renderer.shadowMap.enabled = true;
  canvas.appendChild(gameState.renderer.domElement);

  // Lights
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  gameState.scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
  directionalLight.position.set(50, 50, 50);
  directionalLight.castShadow = true;
  directionalLight.shadow.mapSize.width = 2048;
  directionalLight.shadow.mapSize.height = 2048;
  gameState.scene.add(directionalLight);

  // Arena Floor
  const floorGeometry = new THREE.PlaneGeometry(200, 200);
  const floorMaterial = new THREE.MeshLambertMaterial({ color: 0x2a2a3e });
  const floor = new THREE.Mesh(floorGeometry, floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  gameState.scene.add(floor);

  // Arena Walls
  createWalls();

  // Create demo player
  gameState.player = createPlayerModel();
  gameState.scene.add(gameState.player);

  // Create targets
  createTargets();

  // Handle window resize
  window.addEventListener('resize', onWindowResize);

  // Start animation loop
  animate();
}

function createPlayerModel() {
  const group = new THREE.Group();

  // Player body
  const bodyGeometry = new THREE.CapsuleGeometry(0.5, 1.5, 4, 8);
  const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0x667eea });
  const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
  body.position.y = 0.75;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Blaster (gun)
  const blasterGroup = new THREE.Group();
  const barrelGeometry = new THREE.CylinderGeometry(0.1, 0.1, 1.5, 16);
  const blasterMaterial = new THREE.MeshStandardMaterial({ color: 0xff6b00 });
  const barrel = new THREE.Mesh(barrelGeometry, blasterMaterial);
  barrel.castShadow = true;
  barrel.position.z = 0.75;
  blasterGroup.add(barrel);

  const gripGeometry = new THREE.BoxGeometry(0.15, 0.5, 0.2);
  const grip = new THREE.Mesh(gripGeometry, blasterMaterial);
  grip.castShadow = true;
  grip.position.y = -0.3;
  blasterGroup.add(grip);

  blasterGroup.position.set(0.5, 1.2, 0.5);
  group.add(blasterGroup);

  group.blaster = blasterGroup;
  return group;
}

function createWalls() {
  const wallMaterial = new THREE.MeshStandardMaterial({ color: 0x3a3a4e });
  const wallHeight = 10;

  // North wall
  const northWall = new THREE.Mesh(
    new THREE.BoxGeometry(200, wallHeight, 1),
    wallMaterial
  );
  northWall.position.z = -100;
  northWall.castShadow = true;
  gameState.scene.add(northWall);

  // South wall
  const southWall = new THREE.Mesh(
    new THREE.BoxGeometry(200, wallHeight, 1),
    wallMaterial
  );
  southWall.position.z = 100;
  southWall.castShadow = true;
  gameState.scene.add(southWall);

  // East wall
  const eastWall = new THREE.Mesh(
    new THREE.BoxGeometry(1, wallHeight, 200),
    wallMaterial
  );
  eastWall.position.x = 100;
  eastWall.castShadow = true;
  gameState.scene.add(eastWall);

  // West wall
  const westWall = new THREE.Mesh(
    new THREE.BoxGeometry(1, wallHeight, 200),
    wallMaterial
  );
  westWall.position.x = -100;
  westWall.castShadow = true;
  gameState.scene.add(westWall);
}

function createTargets() {
  const positions = [
    [-30, 2, -30],
    [30, 2, -30],
    [-30, 2, 30],
    [30, 2, 30],
    [0, 2, 0],
  ];

  positions.forEach((pos) => {
    const target = new THREE.Mesh(
      new THREE.SphereGeometry(1, 32, 32),
      new THREE.MeshStandardMaterial({ color: 0x00ff00 })
    );
    target.position.set(pos[0], pos[1], pos[2]);
    target.castShadow = true;
    target.receiveShadow = true;
    target.health = 100;
    gameState.scene.add(target);
    gameState.targets.push(target);
  });
}

// ==================== PHOTON MULTIPLAYER ====================

function initPhoton() {
  // Placeholder for Photon integration
  // In production, integrate Photon PUN 2 SDK
  console.log('Photon initialized with App ID:', PHOTON_APP_ID);
  console.log('User:', gameState.username);
}

function loadLobbies() {
  // Placeholder for loading lobbies
  console.log('Loading lobbies...');
}

// ==================== GAME MECHANICS ====================

function shootDart() {
  if (gameState.ammo <= 0) return;

  gameState.shots++;
  gameState.ammo--;
  updateUIStats();

  // Create projectile
  const projectileGeometry = new THREE.CylinderGeometry(0.05, 0.05, 0.3, 8);
  const projectileMaterial = new THREE.MeshStandardMaterial({ color: 0xffaa00 });
  const projectile = new THREE.Mesh(projectileGeometry, projectileMaterial);

  projectile.position.copy(gameState.player.blaster.getWorldPosition(new THREE.Vector3()));
  projectile.position.y += 0.2;

  const direction = new THREE.Vector3(0, 0, 1);
  gameState.camera.getWorldDirection(direction);
  projectile.velocity = direction.multiplyScalar(50);

  gameState.scene.add(projectile);
  gameState.projectiles.push(projectile);

  // Remove projectile after 5 seconds
  setTimeout(() => {
    gameState.scene.remove(projectile);
    gameState.projectiles = gameState.projectiles.filter((p) => p !== projectile);
  }, 5000);
}

function updateProjectiles() {
  gameState.projectiles.forEach((projectile, index) => {
    projectile.position.add(projectile.velocity.clone().multiplyScalar(0.016));

    // Check collision with targets
    gameState.targets.forEach((target) => {
      const distance = projectile.position.distanceTo(target.position);
      if (distance < 1.5) {
        gameState.score += 10 * gameState.damage;
        gameState.hits++;
        target.health -= gameState.damage;

        if (target.health <= 0) {
          gameState.scene.remove(target);
          gameState.targets = gameState.targets.filter((t) => t !== target);
          gameState.ammo = Math.min(gameState.ammo + 5, gameState.maxAmmo);
        } else {
          target.material.color.setHex(0xff0000);
        }

        gameState.scene.remove(projectile);
        gameState.projectiles.splice(index, 1);
        updateUIStats();
      }
    });
  });
}

// ==================== MODIFICATIONS ====================

const modifications = [
  { id: 'damage_boost', name: 'Damage Boost', damage: 15, cost: 100, description: '+5 damage' },
  { id: 'ammo_capacity', name: 'Extended Mag', ammo: 60, cost: 150, description: '+30 ammo' },
  { id: 'fire_rate', name: 'Quick Release', fireRate: 2.0, cost: 200, description: '2x fire rate' },
  { id: 'precision', name: 'Scope', accuracy: 1.2, cost: 250, description: 'Better accuracy' },
];

function applyModification(modId) {
  const mod = modifications.find((m) => m.id === modId);
  if (!mod) return;

  if (mod.damage) gameState.damage = mod.damage;
  if (mod.ammo) gameState.maxAmmo = mod.ammo;
  if (mod.fireRate) gameState.fireRate = mod.fireRate;
  if (mod.accuracy) gameState.accuracy = mod.accuracy;

  updateUIStats();
}

// ==================== ADMIN PANEL ====================

function openAdminPanel() {
  if (!gameState.isAdmin) return;

  const adminHTML = `
    <div id="admin-panel" style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: rgba(0, 0, 0, 0.95); padding: 30px; border-radius: 10px; border: 2px solid #ffaa00; z-index: 1000; max-width: 600px; width: 90%; max-height: 80vh; overflow-y: auto;">
      <h2 style="color: #ffaa00; margin-bottom: 20px;">⚙️ Admin Panel</h2>
      
      <div style="margin-bottom: 20px;">
        <h3 style="color: #fff; margin-bottom: 10px;">Players</h3>
        <div id="admin-players-list" style="max-height: 200px; overflow-y: auto;"></div>
      </div>

      <div style="margin-bottom: 20px;">
        <h3 style="color: #fff; margin-bottom: 10px;">Admins</h3>
        <div id="admin-list" style="max-height: 200px; overflow-y: auto;"></div>
      </div>

      <button onclick="closeAdminPanel()" style="width: 100%; padding: 10px; background: #d32f2f; color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: bold;">Close</button>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', adminHTML);
  loadAdminData();
}

function closeAdminPanel() {
  const panel = document.getElementById('admin-panel');
  if (panel) panel.remove();
}

async function loadAdminData() {
  try {
    const response = await fetch(`${SERVER_URL}/api/admin/players`, {
      headers: { Authorization: `Bearer ${gameState.token}` },
    });

    const data = await response.json();
    const playersList = document.getElementById('admin-players-list');

    playersList.innerHTML = data.players
      .map(
        (player) => `
        <div style="background: #1a1a1a; padding: 10px; margin-bottom: 10px; border-radius: 5px; border-left: 3px solid ${player.role === 'admin' ? '#ffaa00' : '#667eea'};">
          <strong style="color: ${player.role === 'admin' ? '#ffaa00' : '#fff'}">${player.username}</strong> ${player.role === 'admin' ? '[ADMIN]' : ''}<br>
          <small style="color: #aaa;">Score: ${player.stats?.score || 0}</small><br>
          <button onclick="kickPlayer('${player.username}')" style="padding: 5px 10px; background: #d32f2f; color: white; border: none; border-radius: 3px; cursor: pointer; margin-top: 5px; margin-right: 5px;">Kick</button>
          <button onclick="banPlayer('${player.username}')" style="padding: 5px 10px; background: #ff6b00; color: white; border: none; border-radius: 3px; cursor: pointer; margin-top: 5px;">Ban</button>
        </div>
      `
      )
      .join('');
  } catch (error) {
    console.error('Error loading admin data:', error);
  }
}

async function kickPlayer(username) {
  try {
    const response = await fetch(`${SERVER_URL}/api/admin/kick`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${gameState.token}`,
      },
      body: JSON.stringify({ username }),
    });

    if (response.ok) {
      alert(`${username} has been kicked`);
      loadAdminData();
    }
  } catch (error) {
    console.error('Error kicking player:', error);
  }
}

async function banPlayer(username) {
  try {
    const response = await fetch(`${SERVER_URL}/api/admin/ban`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${gameState.token}`,
      },
      body: JSON.stringify({ username }),
    });

    if (response.ok) {
      alert(`${username} has been banned`);
      loadAdminData();
    }
  } catch (error) {
    console.error('Error banning player:', error);
  }
}

// ==================== UI & RENDERING ====================

function updateUIStats() {
  const accuracy = gameState.shots > 0 ? Math.round((gameState.hits / gameState.shots) * 100) : 0;

  document.getElementById('score').textContent = gameState.score;
  document.getElementById('ammo').textContent = gameState.ammo;
  document.getElementById('hits').textContent = gameState.hits;
  document.getElementById('accuracy').textContent = accuracy + '%';
  document.getElementById('damage').textContent = gameState.damage;
  document.getElementById('firerate').textContent = gameState.fireRate.toFixed(1) + 'x';
}

function animate() {
  requestAnimationFrame(animate);

  updateProjectiles();

  gameState.renderer.render(gameState.scene, gameState.camera);
}

function onWindowResize() {
  gameState.camera.aspect = window.innerWidth / window.innerHeight;
  gameState.camera.updateProjectionMatrix();
  gameState.renderer.setSize(window.innerWidth, window.innerHeight);
}

// ==================== EVENT LISTENERS ====================

function setupEventListeners() {
  // Shooting
  document.addEventListener('click', shootDart);

  // Modifications
  const modButton = document.getElementById('mod-button');
  if (modButton) {
    modButton.addEventListener('click', () => {
      const modPanel = document.getElementById('mod-panel');
      if (modPanel) {
        modPanel.style.display = modPanel.style.display === 'none' ? 'block' : 'none';
      }
    });
  }

  // Populate modifications
  const modGrid = document.getElementById('mod-grid');
  if (modGrid) {
    modifications.forEach((mod) => {
      const modItem = document.createElement('div');
      modItem.className = 'mod-item';
      modItem.innerHTML = `
        <div class="mod-name">${mod.name}</div>
        <div class="mod-desc">${mod.description}</div>
        <div class="mod-cost">Cost: ${mod.cost} points</div>
      `;
      modItem.addEventListener('click', () => applyModification(mod.id));
      modGrid.appendChild(modItem);
    });
  }

  // Admin panel
  if (gameState.isAdmin) {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Alt') {
        openAdminPanel();
      }
    });
  }

  // Movement (WASD)
  const keys = {};
  document.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
  });
  document.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
  });

  // Player movement
  setInterval(() => {
    const speed = 0.2;
    if (keys['w']) gameState.camera.position.z -= speed;
    if (keys['a']) gameState.camera.position.x -= speed;
    if (keys['s']) gameState.camera.position.z += speed;
    if (keys['d']) gameState.camera.position.x += speed;

    if (gameState.player) {
      gameState.player.position.copy(gameState.camera.position);
    }
  }, 16);
}

// ==================== EXPORTS ====================

window.shootDart = shootDart;
window.applyModification = applyModification;
window.openAdminPanel = openAdminPanel;
window.closeAdminPanel = closeAdminPanel;
window.kickPlayer = kickPlayer;
window.banPlayer = banPlayer;
window.register = register;
window.login = login;
window.playAnonymous = playAnonymous;
