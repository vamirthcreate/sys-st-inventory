// Static version - stores data in localStorage for S3 hosting
let teams = [];

// Initialize with default data if localStorage is empty
function initializeData() {
    const savedData = localStorage.getItem('sysSTInventoryData');
    if (savedData) {
        teams = JSON.parse(savedData);
    } else {
        teams = [
            {
                id: 1,
                name: "Engineering Team",
                devices: [
                    { id: 1, name: "Device A", dsn: "DSN-2024-001-A1B2", variant: "EVT", resource: "John Doe", status: "working" },
                    { id: 2, name: "Device B", dsn: "DSN-2024-002-C3D4", variant: "PVT", resource: "Jane Smith", status: "working" },
                    { id: 3, name: "Device C", dsn: "DSN-2024-003-E5F6", variant: "DVT", resource: "Mike Johnson", status: "not-working" }
                ]
            },
            {
                id: 2,
                name: "QA Team",
                devices: [
                    { id: 4, name: "Device D", dsn: "DSN-2024-004-G7H8", variant: "HVT", resource: "Sarah Williams", status: "working" },
                    { id: 5, name: "Device E", dsn: "DSN-2024-005-I9J0", variant: "PVT", resource: "Tom Brown", status: "not-working" }
                ]
            }
        ];
        saveData();
    }
}

function saveData() {
    localStorage.setItem('sysSTInventoryData', JSON.stringify(teams));
}

function renderDashboard() {
    const container = document.getElementById('teamsContainer');
    container.innerHTML = '';
    
    teams.forEach(team => {
        const workingCount = team.devices.filter(d => d.status === 'working').length;
        const notWorkingCount = team.devices.filter(d => d.status === 'not-working').length;
        
        const teamCard = document.createElement('div');
        teamCard.className = 'team-card';
        teamCard.innerHTML = `
            <div class="team-header">
                <h2 class="team-name">${team.name}</h2>
            </div>
            <div class="team-stats">
                <div class="stat working">✓ Working: ${workingCount}</div>
                <div class="stat not-working">✗ Not Working: ${notWorkingCount}</div>
            </div>
            <div class="devices-list">
                ${team.devices.map(device => `
                    <div class="device-item ${device.status}">
                        <div class="device-header-row">
                            <div class="device-name">
                                ${device.name}
                                <span class="device-variant">${device.variant}</span>
                            </div>
                            <span class="device-status ${device.status}">
                                ${device.status === 'working' ? '✓ Working' : '✗ Not Working'}
                            </span>
                        </div>
                        <div class="device-dsn">DSN: ${device.dsn}</div>
                        <div class="device-resource">👤 ${device.resource}</div>
                    </div>
                `).join('')}
            </div>
            <button class="btn-add-device" onclick="addDevice(${team.id})">+ Add Device</button>
        `;
        
        container.appendChild(teamCard);
    });
}

function addDevice(teamId) {
    const deviceName = prompt('Enter device name:');
    if (!deviceName) return;
    
    const dsn = prompt('Enter Device Serial Number (DSN):');
    if (!dsn) return;
    
    const variant = prompt('Enter device variant (EVT/PVT/DVT/HVT):');
    if (!variant) return;
    
    const resource = prompt('Enter resource name (person using the device):');
    if (!resource) return;
    
    const status = confirm('Is the device working? (OK = Working, Cancel = Not Working)') 
        ? 'working' 
        : 'not-working';
    
    const team = teams.find(t => t.id === teamId);
    if (team) {
        team.devices.push({
            id: Date.now(),
            name: deviceName,
            dsn: dsn,
            variant: variant.toUpperCase(),
            resource: resource,
            status: status
        });
        saveData();
        renderDashboard();
    }
}

function addTeam() {
    if (sessionStorage.getItem('isLoggedIn') !== 'true') {
        alert('Only Inventory POC can add teams. Please login first.');
        return;
    }
    const teamName = prompt('Enter team name:');
    if (teamName) {
        const newTeam = {
            id: Date.now(),
            name: teamName,
            devices: []
        };
        teams.push(newTeam);
        saveData();
        renderDashboard();
    }
}

function showLoginModal() {
    const username = prompt('Enter Inventory POC Username:');
    if (!username) return;
    
    const password = prompt('Enter Password:');
    if (!password) return;
    
    // Inventory POC credentials
    if (username === 'inventory_poc' && password === 'poc@2024') {
        sessionStorage.setItem('isLoggedIn', 'true');
        sessionStorage.setItem('username', username);
        updateUIForLogin();
        alert('Login successful! You can now add teams.');
    } else {
        alert('Invalid credentials. Access denied.');
    }
}

function logout() {
    sessionStorage.clear();
    updateUIForLogout();
    alert('Logged out successfully.');
}

function updateUIForLogin() {
    document.getElementById('pocLoginBtn').style.display = 'none';
    document.getElementById('addTeamBtn').style.display = 'block';
    document.getElementById('logoutBtn').style.display = 'block';
    document.getElementById('userInfo').style.display = 'block';
    document.getElementById('loggedInUser').textContent = sessionStorage.getItem('username');
}

function updateUIForLogout() {
    document.getElementById('pocLoginBtn').style.display = 'block';
    document.getElementById('addTeamBtn').style.display = 'none';
    document.getElementById('logoutBtn').style.display = 'none';
    document.getElementById('userInfo').style.display = 'none';
}

document.getElementById('pocLoginBtn').addEventListener('click', showLoginModal);
document.getElementById('addTeamBtn').addEventListener('click', addTeam);
document.getElementById('logoutBtn').addEventListener('click', logout);

// Check if already logged in
if (sessionStorage.getItem('isLoggedIn') === 'true') {
    updateUIForLogin();
}

// Initialize and render
initializeData();
renderDashboard();
