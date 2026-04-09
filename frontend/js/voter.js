// SecureVote - Voter Dashboard JavaScript (Enhanced Version)

let currentElection = null;
let allElections = [];

// Initialize voter dashboard
document.addEventListener('DOMContentLoaded', async () => {
    await loadElections();
    setupEventListeners();
    setupSearchAndFilter();
});

// Setup event listeners
function setupEventListeners() {
    const connectBtn = document.getElementById('connectWalletBtn');
    if (connectBtn) {
        connectBtn.addEventListener('click', handleConnectWallet);
    }
    
    document.addEventListener('click', async (e) => {
        const card = e.target.closest('.election-card');
        if (card) {
            const electionId = parseInt(card.dataset.electionId);
            await selectElection(electionId);
        }
    });
    
    // Close modal on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });
}

// Setup search and filter
function setupSearchAndFilter() {
    const searchInput = document.getElementById('electionSearch');
    const filterSelect = document.getElementById('electionFilter');
    
    if (searchInput) {
        searchInput.addEventListener('input', debounce(handleSearch, 300));
    }
    
    if (filterSelect) {
        filterSelect.addEventListener('change', handleFilter);
    }
}

// Debounce helper
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Handle wallet connection
async function handleConnectWallet() {
    const wallet = await window.SecureVote.connectWallet();
    if (wallet) {
        document.getElementById('walletPanel').style.display = 'none';
        document.getElementById('dashboardContent').style.display = 'block';
        document.getElementById('connectedAddress').textContent = window.SecureVote.formatAddress(wallet);
        await loadElections();
    }
}

// Load all elections
async function loadElections() {
    try {
        allElections = await window.SecureVote.getElections();
        renderElections(allElections);
        updateStats();
    } catch (error) {
        console.error('Error loading elections:', error);
        window.SecureVote.showAlert('Failed to load elections', 'error');
    }
}

// Handle search
async function handleSearch(e) {
    const query = e.target.value.trim();
    if (query.length === 0) {
        renderElections(allElections);
    } else {
        const results = await window.SecureVote.searchElections(query);
        renderElections(results);
    }
}

// Handle filter
function handleFilter(e) {
    const status = e.target.value;
    if (status === 'all') {
        renderElections(allElections);
    } else {
        window.SecureVote.filterElections(status).then(renderElections);
    }
}

// Update stats
function updateStats() {
    const total = allElections.length;
    const active = allElections.filter(e => e.isActive).length;
    const totalVotes = allElections.reduce((sum, e) => sum + parseInt(e.candidateCount || 0), 0);
    
    const totalEl = document.getElementById('totalElections');
    const activeEl = document.getElementById('activeElections');
    const votesEl = document.getElementById('totalVotes');
    
    if (totalEl) totalEl.textContent = total;
    if (activeEl) activeEl.textContent = active;
    if (votesEl) votesEl.textContent = totalVotes * 100; // Estimate
}

// Render elections grid
function renderElections(elections) {
    const grid = document.getElementById('electionGrid');
    if (!grid) return;
    
    if (elections.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📋</div>
                <h3>No Elections Found</h3>
                <p>There are no elections matching your criteria.</p>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = elections.map(election => {
        const now = Math.floor(Date.now() / 1000);
        const timeRemaining = election.endTime - now;
        const isActive = election.isActive && timeRemaining > 0;
        
        return `
            <div class="election-card" data-election-id="${election.id}">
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
                    <span>📅 ${window.SecureVote.formatTimestamp(election.startTime)}</span>
                    <span>👥 ${election.candidateCount} Candidates</span>
                </div>
                <button class="btn btn-primary btn-full mt-2">
                    ${isActive ? '🗳️ Vote Now' : '📊 View Results'}
                </button>
            </div>
        `;
    }).join('');
}

// Select and view election
async function selectElection(electionId) {
    currentElection = electionId;
    
    try {
        const details = await window.SecureVote.getElectionDetails(electionId);
        const candidates = await window.SecureVote.getCandidates(electionId);
        
        const hasVoted = window.SecureVote.account 
            ? await window.SecureVote.hasVoted(electionId, window.SecureVote.account)
            : false;
        
        showElectionModal(details, candidates, hasVoted);
    } catch (error) {
        console.error('Error selecting election:', error);
        window.SecureVote.showAlert('Failed to load election details', 'error');
    }
}

// Show election details modal
function showElectionModal(details, candidates, hasVoted) {
    const modal = document.getElementById('electionModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    
    modalTitle.textContent = details.name;
    
    const now = Math.floor(Date.now() / 1000);
    const timeRemaining = details.endTime - now;
    const isActive = details.isActive && timeRemaining > 0;
    
    modalBody.innerHTML = `
        <div class="election-details">
            <p><strong>Description:</strong> ${details.description}</p>
            <div class="detail-grid">
                <div class="detail-item">
                    <span class="detail-label">Status</span>
                    <span class="detail-value ${isActive ? 'status-active' : 'status-ended'}">
                        ${isActive ? '🟢 Active' : '🔴 Ended'}
                    </span>
                </div>
                ${isActive ? `
                    <div class="detail-item">
                        <span class="detail-label">Time Remaining</span>
                        <span class="detail-value countdown-timer" data-end-time="${details.endTime}">
                            ${window.SecureVote.getCountdown(details.endTime) || 'Ending soon'}
                        </span>
                    </div>
                ` : ''}
                <div class="detail-item">
                    <span class="detail-label">Candidates</span>
                    <span class="detail-value">${candidates.length}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Started</span>
                    <span class="detail-value">${window.SecureVote.formatTimestamp(details.startTime)}</span>
                </div>
            </div>
        </div>
        
        <h4 class="section-title">Candidates</h4>
        
        ${hasVoted ? `
            <div class="voted-notice">
                <span class="voted-icon">✓</span>
                <div>
                    <strong>You have already voted!</strong>
                    <p>Your vote has been recorded. Check your voting history for the transaction hash.</p>
                </div>
            </div>
        ` : ''}
        
        <div class="candidate-list">
            ${candidates.map((candidate, index) => {
                const colors = ['#e94560', '#00d9a5', '#f39c12', '#3498db', '#9b59b6'];
                const color = colors[index % colors.length];
                
                return `
                    <div class="candidate-item">
                        <div class="candidate-info">
                            <div class="candidate-avatar" style="background: linear-gradient(135deg, ${color}, ${color}88)">
                                ${String.fromCharCode(65 + index)}
                            </div>
                            <div>
                                <div class="candidate-name">${candidate.name}</div>
                                <div class="candidate-party">${candidate.party}</div>
                            </div>
                        </div>
                        <div class="candidate-actions">
                            ${!isActive ? `
                                <div class="candidate-votes">
                                    <span class="vote-count">${candidate.voteCount}</span>
                                    <span class="vote-percentage">
                                        ${candidates.reduce((s, c) => s + parseInt(c.voteCount), 0) > 0 
                                            ? (candidate.voteCount / candidates.reduce((s, c) => s + parseInt(c.voteCount), 0) * 100).toFixed(1) 
                                            : 0}%
                                    </span>
                                </div>
                            ` : ''}
                            <button 
                                class="vote-btn ${hasVoted || !isActive ? 'disabled' : ''}"
                                data-candidate-id="${candidate.id}"
                                ${hasVoted || !isActive ? 'disabled' : ''}
                                onclick="handleVote(${details.id}, ${candidate.id}, '${candidate.name}')"
                            >
                                ${hasVoted ? 'Voted' : !isActive ? 'Closed' : 'Vote'}
                            </button>
                        </div>
                    </div>
                    ${!isActive ? `
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${candidates.reduce((s, c) => s + parseInt(c.voteCount), 0) > 0 ? (candidate.voteCount / candidates.reduce((s, c) => s + parseInt(c.voteCount), 0) * 100) : 0}%; background: ${color};"></div>
                        </div>
                    ` : ''}
                `;
            }).join('')}
        </div>
        
        <div class="modal-actions">
            ${!isActive ? `
                <button class="btn btn-secondary" onclick="exportResults(${details.id}, '${details.name}')">
                    📥 Export Results
                </button>
            ` : ''}
        </div>
    `;
    
    modal.classList.add('active');
}

// Handle vote
async function handleVote(electionId, candidateId, candidateName) {
    if (!window.SecureVote.account) {
        await window.SecureVote.connectWallet();
    }
    
    const confirmed = confirm(`Are you sure you want to vote for ${candidateName}? This action cannot be undone.`);
    if (!confirmed) return;
    
    const success = await window.SecureVote.castVote(electionId, candidateId);
    
    if (success) {
        await selectElection(electionId);
    }
}

// Export results
function exportResults(electionId, electionName) {
    window.SecureVote.getCandidates(electionId).then(candidates => {
        window.SecureVote.exportResultsToCSV(electionId, electionName, candidates);
    });
}

// Close modal
function closeModal() {
    const modal = document.getElementById('electionModal');
    modal.classList.remove('active');
}

// Close modal on outside click
document.addEventListener('click', (e) => {
    const modal = document.getElementById('electionModal');
    if (e.target === modal) {
        closeModal();
    }
});

// Close modal button
document.addEventListener('DOMContentLoaded', () => {
    const closeBtn = document.querySelector('.modal-close');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }
});
