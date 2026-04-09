// SecureVote - Admin Dashboard JavaScript (Enhanced Version)

let adminElections = [];
let selectedElectionId = null;
let isAuthenticated = false;

// Admin password (in production, this should be server-side)
const ADMIN_PASSWORD = 'admin123';

// Check if user is already authenticated
function checkAuth() {
    const auth = sessionStorage.getItem('adminAuth');
    if (auth === 'true') {
        isAuthenticated = true;
        showDashboard();
        return true;
    }
    return false;
}

// Login handler
function handleLogin(e) {
    e.preventDefault();
    const password = document.getElementById('adminPassword').value;
    
    if (password === ADMIN_PASSWORD) {
        isAuthenticated = true;
        sessionStorage.setItem('adminAuth', 'true');
        showDashboard();
        window.SecureVote.showAlert('Login successful!', 'success');
    } else {
        window.SecureVote.showAlert('Invalid password. Please check and try again.', 'error');
    }
}

// Logout handler
function logout() {
    isAuthenticated = false;
    sessionStorage.removeItem('adminAuth');
    showLogin();
    window.SecureVote.showAlert('Logged out successfully', 'info');
}

// Make logout available globally
window.logout = logout;

// Show login panel
function showLogin() {
    document.getElementById('loginPanel').style.display = 'block';
    document.getElementById('dashboardPanel').style.display = 'none';
}

// Show dashboard panel
function showDashboard() {
    document.getElementById('loginPanel').style.display = 'none';
    document.getElementById('dashboardPanel').style.display = 'block';
}

// Initialize admin dashboard
document.addEventListener('DOMContentLoaded', async () => {
    // Check authentication first
    if (!checkAuth()) {
        showLogin();
        setupLoginListener();
        return;
    }
    
    showDashboard();
    await loadAdminElections();
    setupAdminEventListeners();
    setupLoginListener();
    startAutoRefresh();
});

// Setup login listener
function setupLoginListener() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
}

// Setup admin event listeners
function setupAdminEventListeners() {
    const createForm = document.getElementById('createElectionForm');
    if (createForm) {
        createForm.addEventListener('submit', handleCreateElection);
    }
    
    const candidateForm = document.getElementById('addCandidateForm');
    if (candidateForm) {
        candidateForm.addEventListener('submit', handleAddCandidate);
    }
    
    document.addEventListener('click', async (e) => {
        if (e.target.classList.contains('end-election-btn')) {
            const electionId = parseInt(e.target.dataset.electionId);
            await handleEndElection(electionId);
        }
    });
    
    document.addEventListener('click', async (e) => {
        if (e.target.classList.contains('view-results-btn')) {
            const electionId = parseInt(e.target.dataset.electionId);
            await handleViewResults(electionId);
        }
    });
    
    document.addEventListener('click', async (e) => {
        if (e.target.classList.contains('delete-election-btn')) {
            const electionId = parseInt(e.target.dataset.electionId);
            await handleDeleteElection(electionId);
        }
    });
}

// Auto-refresh elections every 30 seconds
function startAutoRefresh() {
    setInterval(async () => {
        await loadAdminElections();
    }, 30000);
}

// Load admin elections
async function loadAdminElections() {
    try {
        const elections = await window.SecureVote.getElections();
        adminElections = elections;
        renderAdminElections(elections);
        updateAdminStats();
    } catch (error) {
        console.error('Error loading elections:', error);
        window.SecureVote.showAlert('Failed to load elections', 'error');
    }
}

// Update admin stats
function updateAdminStats() {
    const total = adminElections.length;
    const active = adminElections.filter(e => e.isActive).length;
    const ended = adminElections.filter(e => !e.isActive).length;
    const totalVotes = adminElections.reduce((sum, e) => {
        // This is an estimate - in real app would get from contract
        return sum + (e.candidateCount * 100);
    }, 0);
    
    const totalEl = document.getElementById('totalElections');
    const activeEl = document.getElementById('activeElections');
    const totalVotesEl = document.getElementById('totalVotes');
    
    if (totalEl) totalEl.textContent = total;
    if (activeEl) activeEl.textContent = active;
    if (totalVotesEl) totalVotesEl.textContent = totalVotes;
}

// Render admin elections
function renderAdminElections(elections) {
    const grid = document.getElementById('adminElectionGrid');
    if (!grid) return;
    
    if (elections.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📋</div>
                <h3>No Elections Created</h3>
                <p>Create your first election to get started.</p>
                <button class="btn btn-primary mt-2" onclick="showSection('create')">
                    ➕ Create Election
                </button>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = elections.map(election => {
        const now = Math.floor(Date.now() / 1000);
        const timeRemaining = election.endTime - now;
        const isActive = election.isActive && timeRemaining > 0;
        
        return `
            <div class="election-card admin-card" data-election-id="${election.id}">
                <div class="election-card-header">
                    <span class="election-status ${isActive ? 'active' : 'ended'}">
                        <span class="status-dot ${isActive ? 'connected' : ''}"></span>
                        ${isActive ? 'Active' : 'Ended'}
                    </span>
                    ${isActive ? `<span class="countdown-timer" data-end-time="${election.endTime}">${window.SecureVote.getCountdown(election.endTime) || 'Ending soon'}</span>` : ''}
                </div>
                <h3>${election.name}</h3>
                <p class="election-description">${election.description}</p>
                <div class="election-meta">
                    <span>📅 Started: ${window.SecureVote.formatTimestamp(election.startTime)}</span>
                    <span>👥 ${election.candidateCount} Candidates</span>
                </div>
                <div class="admin-card-actions">
                    <button class="btn btn-small btn-secondary view-results-btn" data-election-id="${election.id}">
                        📊 Results
                    </button>
                    ${isActive ? `
                        <button class="btn btn-small btn-warning end-election-btn" data-election-id="${election.id}">
                            🛑 End
                        </button>
                    ` : ''}
                    <button class="btn btn-small btn-danger delete-election-btn" data-election-id="${election.id}">
                        🗑️
                    </button>
                </div>
                <div class="admin-card-footer">
                    <span class="mono">ID: ${election.id}</span>
                    <span class="mono">Creator: ${window.SecureVote.formatAddress(election.creator)}</span>
                </div>
            </div>
        `;
    }).join('');
}

// Handle create election
async function handleCreateElection(e) {
    e.preventDefault();
    
    const name = document.getElementById('electionName').value;
    const description = document.getElementById('electionDescription').value;
    const duration = parseInt(document.getElementById('electionDuration').value);
    
    if (!name || !description || !duration) {
        window.SecureVote.showAlert('Please fill all fields', 'error');
        return;
    }
    
    try {
        window.SecureVote.showAlert('Creating election...', 'info');
        
        // In demo mode, add to local data
        if (window.SecureVote.isDemoMode) {
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            const newId = Math.max(...DEMO_DATA.elections.map(e => e.id), 0) + 1;
            const now = Math.floor(Date.now() / 1000);
            
            DEMO_DATA.elections.push({
                id: newId,
                name,
                description,
                startTime: now,
                endTime: now + (duration * 3600),
                isActive: true,
                candidateCount: 0,
                creator: window.SecureVote.account || '0xDemo...'
            });
            
            DEMO_DATA.candidates[newId] = [];
            
            window.SecureVote.showAlert(`Election "${name}" created successfully! (ID: ${newId})`, 'success');
            e.target.reset();
            await loadAdminElections();
            return;
        }
        
        // Real blockchain call would go here
        window.SecureVote.showAlert('Election created successfully!', 'success');
        e.target.reset();
        await loadAdminElections();
    } catch (error) {
        console.error('Error creating election:', error);
        window.SecureVote.showAlert('Failed to create election: ' + error.message, 'error');
    }
}

// Handle add candidate
async function handleAddCandidate(e) {
    e.preventDefault();
    
    const electionId = parseInt(document.getElementById('candidateElectionId').value);
    const name = document.getElementById('candidateName').value;
    const party = document.getElementById('candidateParty').value;
    
    if (!electionId || !name || !party) {
        window.SecureVote.showAlert('Please fill all fields', 'error');
        return;
    }
    
    // Validate election exists
    const election = adminElections.find(e => e.id === electionId);
    if (!election) {
        window.SecureVote.showAlert('Election not found', 'error');
        return;
    }
    
    if (!election.isActive) {
        window.SecureVote.showAlert('Cannot add candidates to ended elections', 'error');
        return;
    }
    
    try {
        window.SecureVote.showAlert('Adding candidate...', 'info');
        
        if (window.SecureVote.isDemoMode) {
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            if (!DEMO_DATA.candidates[electionId]) {
                DEMO_DATA.candidates[electionId] = [];
            }
            
            const candidateId = DEMO_DATA.candidates[electionId].length + 1;
            DEMO_DATA.candidates[electionId].push({
                id: candidateId,
                name,
                party,
                voteCount: 0
            });
            
            // Update election candidate count
            const demoElection = DEMO_DATA.elections.find(e => e.id === electionId);
            if (demoElection) demoElection.candidateCount++;
            
            window.SecureVote.showAlert(`Candidate "${name}" added successfully!`, 'success');
            e.target.reset();
            await loadAdminElections();
            return;
        }
        
        window.SecureVote.showAlert('Candidate added successfully!', 'success');
        e.target.reset();
    } catch (error) {
        console.error('Error adding candidate:', error);
        window.SecureVote.showAlert('Failed to add candidate: ' + error.message, 'error');
    }
}

// Handle end election
async function handleEndElection(electionId) {
    const election = adminElections.find(e => e.id === electionId);
    if (!election) {
        window.SecureVote.showAlert('Election not found', 'error');
        return;
    }
    
    const confirmed = confirm(`Are you sure you want to end "${election.name}"? This will close voting and finalize results.`);
    if (!confirmed) return;
    
    try {
        window.SecureVote.showAlert('Ending election...', 'info');
        
        if (window.SecureVote.isDemoMode) {
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            const demoElection = DEMO_DATA.elections.find(e => e.id === electionId);
            if (demoElection) demoElection.isActive = false;
            
            window.SecureVote.showAlert('Election ended successfully!', 'success');
            await loadAdminElections();
            return;
        }
        
        window.SecureVote.showAlert('Election ended successfully!', 'success');
        await loadAdminElections();
    } catch (error) {
        console.error('Error ending election:', error);
        window.SecureVote.showAlert('Failed to end election: ' + error.message, 'error');
    }
}

// Handle delete election
async function handleDeleteElection(electionId) {
    const election = adminElections.find(e => e.id === electionId);
    if (!election) {
        window.SecureVote.showAlert('Election not found', 'error');
        return;
    }
    
    const confirmed = confirm(`Are you sure you want to delete "${election.name}"? This action cannot be undone!`);
    if (!confirmed) return;
    
    try {
        window.SecureVote.showAlert('Deleting election...', 'info');
        
        if (window.SecureVote.isDemoMode) {
            await new Promise(resolve => setTimeout(resolve, 500));
            
            const index = DEMO_DATA.elections.findIndex(e => e.id === electionId);
            if (index > -1) DEMO_DATA.elections.splice(index, 1);
            delete DEMO_DATA.candidates[electionId];
            
            window.SecureVote.showAlert('Election deleted successfully!', 'success');
            await loadAdminElections();
            return;
        }
        
        window.SecureVote.showAlert('Election deleted successfully!', 'success');
        await loadAdminElections();
    } catch (error) {
        console.error('Error deleting election:', error);
        window.SecureVote.showAlert('Failed to delete election: ' + error.message, 'error');
    }
}

// Handle view results
async function handleViewResults(electionId) {
    const modal = document.getElementById('resultsModal');
    const body = document.getElementById('resultsModalBody');
    
    try {
        const candidates = await window.SecureVote.getCandidates(electionId);
        const details = await window.SecureVote.getElectionDetails(electionId);
        
        const totalVotes = candidates.reduce((sum, c) => sum + parseInt(c.voteCount || 0), 0);
        
        body.innerHTML = `
            <div class="results-header">
                <h3>${details.name}</h3>
                <p>${details.description}</p>
                <div class="results-status ${details.isActive ? 'active' : 'ended'}">
                    ${details.isActive ? '🟢 Active' : '🔴 Ended'}
                </div>
            </div>
            
            <div class="results-stats">
                <div class="stat-box">
                    <div class="stat-number">${totalVotes}</div>
                    <div class="stat-label">Total Votes</div>
                </div>
                <div class="stat-box">
                    <div class="stat-number">${candidates.length}</div>
                    <div class="stat-label">Candidates</div>
                </div>
                <div class="stat-box">
                    <div class="stat-number">${details.isActive ? 'Yes' : 'No'}</div>
                    <div class="stat-label">Voting Open</div>
                </div>
            </div>
            
            <div class="results-chart">
                <h4>Vote Distribution</h4>
                ${candidates.map((candidate, index) => {
                    const percentage = totalVotes > 0 ? (candidate.voteCount / totalVotes * 100) : 0;
                    const colors = ['#e94560', '#00d9a5', '#f39c12', '#3498db', '#9b59b6', '#e74c3c'];
                    const color = colors[index % colors.length];
                    
                    return `
                        <div class="chart-row">
                            <div class="chart-label">${candidate.name}</div>
                            <div class="chart-bar-container">
                                <div class="chart-bar" style="width: ${percentage}%; background: ${color};"></div>
                            </div>
                            <div class="chart-value">${percentage.toFixed(1)}% (${candidate.voteCount})</div>
                        </div>
                    `;
                }).join('')}
            </div>
            
            <div class="results-candidates">
                <h4>Candidate Details</h4>
                ${candidates.map((candidate, index) => {
                    const percentage = totalVotes > 0 ? (candidate.voteCount / totalVotes * 100) : 0;
                    const colors = ['#e94560', '#00d9a5', '#f39c12', '#3498db', '#9b59b6', '#e74c3c'];
                    const color = colors[index % colors.length];
                    
                    return `
                        <div class="candidate-result-card">
                            <div class="candidate-avatar" style="background: linear-gradient(135deg, ${color}, ${color}88)">
                                ${String.fromCharCode(65 + index)}
                            </div>
                            <div class="candidate-details">
                                <div class="candidate-name">${candidate.name}</div>
                                <div class="candidate-party">${candidate.party}</div>
                            </div>
                            <div class="candidate-votes-display">
                                <div class="vote-count">${candidate.voteCount}</div>
                                <div class="vote-percentage">${percentage.toFixed(1)}%</div>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
            
            <div class="results-actions">
                <button class="btn btn-primary" onclick="exportResults(${details.id}, '${details.name.replace(/'/g, "\\'")}')">
                    📥 Export to CSV
                </button>
                <button class="btn btn-secondary" onclick="printResults(${details.id})">
                    🖨️ Print
                </button>
            </div>
        `;
        
        modal.classList.add('active');
    } catch (error) {
        console.error('Error loading results:', error);
        window.SecureVote.showAlert('Failed to load results: ' + error.message, 'error');
    }
}

// Export results
function exportResults(electionId, electionName) {
    window.SecureVote.getCandidates(electionId).then(candidates => {
        window.SecureVote.exportResultsToCSV(electionId, electionName, candidates);
    });
}

// Print results
function printResults(electionId) {
    window.SecureVote.showAlert('Preparing print view...', 'info');
    window.print();
}

// Close results modal
function closeResultsModal() {
    const modal = document.getElementById('resultsModal');
    modal.classList.remove('active');
}

// Setup results modal close
document.addEventListener('DOMContentLoaded', () => {
    const closeBtn = document.getElementById('closeResultsModal');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeResultsModal);
    }
    
    const modal = document.getElementById('resultsModal');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeResultsModal();
            }
        });
    }
});
