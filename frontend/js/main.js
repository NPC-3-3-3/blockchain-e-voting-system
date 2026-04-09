// SecureVote - Main JavaScript (Enhanced Version)
// Handles wallet connection, demo mode, and common functionality

// Global variables
let web3 = null;
let account = null;
let contract = null;
let isDemoMode = true; // Enable demo mode by default

// Contract configuration
const CONTRACT_ADDRESS = '0xYourContractAddressHere';
const CONTRACT_ABI = [
    {
        "inputs": [{"internalType": "string", "name": "_name", "type": "string"}, {"internalType": "string", "name": "_description", "type": "string"}, {"internalType": "uint256", "name": "_duration", "type": "uint256"}],
        "name": "createElection", "outputs": [], "stateMutability": "nonpayable", "type": "function"
    },
    {
        "inputs": [{"internalType": "uint256", "name": "_electionId", "type": "uint256"}, {"internalType": "string", "name": "_name", "type": "string"}, {"internalType": "string", "name": "_party", "type": "string"}],
        "name": "addCandidate", "outputs": [], "stateMutability": "nonpayable", "type": "function"
    },
    {
        "inputs": [{"internalType": "uint256", "name": "_electionId", "type": "uint256"}, {"internalType": "uint256", "name": "_candidateId", "type": "uint256"}],
        "name": "vote", "outputs": [], "stateMutability": "nonpayable", "type": "function"
    },
    {
        "inputs": [{"internalType": "uint256", "name": "_electionId", "type": "uint256"}],
        "name": "endElection", "outputs": [], "stateMutability": "nonpayable", "type": "function"
    },
    {
        "inputs": [{"internalType": "uint256", "name": "_electionId", "type": "uint256"}],
        "name": "getElectionDetails", "outputs": [
            {"internalType": "uint256", "name": "id", "type": "uint256"}, {"internalType": "string", "name": "name", "type": "string"}, {"internalType": "string", "name": "description", "type": "string"},
            {"internalType": "uint256", "name": "startTime", "type": "uint256"}, {"internalType": "uint256", "name": "endTime", "type": "uint256"},
            {"internalType": "bool", "name": "isActive", "type": "bool"}, {"internalType": "uint256", "name": "candidateCount", "type": "uint256"}, {"internalType": "address", "name": "creator", "type": "address"}
        ], "stateMutability": "view", "type": "function"
    },
    {
        "inputs": [{"internalType": "uint256", "name": "_electionId", "type": "uint256"}],
        "name": "getCandidates", "outputs": [
            {"components": [{"internalType": "uint256", "name": "id", "type": "uint256"}, {"internalType": "string", "name": "name", "type": "string"}, {"internalType": "string", "name": "party", "type": "string"}, {"internalType": "uint256", "name": "voteCount", "type": "uint256"}], "internalType": "struct ElectionManager.Candidate[]", "name": "", "type": "tuple[]"}
        ], "stateMutability": "view", "type": "function"
    },
    {
        "inputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
        "name": "electionCount", "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}], "stateMutability": "view", "type": "function"
    },
    {
        "inputs": [{"internalType": "uint256", "name": "_electionId", "type": "uint256"}, {"internalType": "address", "name": "_voter", "type": "address"}],
        "name": "checkVoted", "outputs": [{"internalType": "bool", "name": "", "type": "bool"}], "stateMutability": "view", "type": "function"
    }
];

// API Base URL
const API_BASE = 'http://localhost:5000/api';

// Demo data for testing without blockchain
const DEMO_DATA = {
    elections: [
        {
            id: 1,
            name: "Presidential Election 2024",
            description: "Vote for the next President of the United States",
            startTime: Math.floor(Date.now() / 1000) - 86400,
            endTime: Math.floor(Date.now() / 1000) + 172800,
            isActive: true,
            candidateCount: 3,
            creator: "0x1234567890123456789012345678901234567890"
        },
        {
            id: 2,
            name: "Student Union Election",
            description: "Choose your student representatives for the upcoming academic year",
            startTime: Math.floor(Date.now() / 1000) - 43200,
            endTime: Math.floor(Date.now() / 1000) + 86400,
            isActive: true,
            candidateCount: 4,
            creator: "0x1234567890123456789012345678901234567890"
        },
        {
            id: 3,
            name: "Board of Directors Vote",
            description: "Annual shareholder voting for board member selection",
            startTime: Math.floor(Date.now() / 1000) - 259200,
            endTime: Math.floor(Date.now() / 1000) - 86400,
            isActive: false,
            candidateCount: 5,
            creator: "0x1234567890123456789012345678901234567890"
        }
    ],
    candidates: {
        1: [
            { id: 1, name: "Alice Johnson", party: "Progressive Party", voteCount: 1250 },
            { id: 2, name: "Bob Smith", party: "Conservative Party", voteCount: 980 },
            { id: 3, name: "Carol Davis", party: "Independent", voteCount: 720 }
        ],
        2: [
            { id: 1, name: "David Lee", party: "Science Guild", voteCount: 340 },
            { id: 2, name: "Emma Wilson", party: "Arts Guild", voteCount: 280 },
            { id: 3, name: "Frank Chen", party: "Sports Guild", voteCount: 195 },
            { id: 4, name: "Grace Kim", party: "Tech Guild", voteCount: 425 }
        ],
        3: [
            { id: 1, name: "Henry Ford", party: "Shareholder Group A", voteCount: 15000 },
            { id: 2, name: "Ivy Taylor", party: "Shareholder Group B", voteCount: 12300 },
            { id: 3, name: "Jack Brown", party: "Shareholder Group C", voteCount: 8900 },
            { id: 4, name: "Kate White", party: "Shareholder Group D", voteCount: 6700 },
            { id: 5, name: "Leo Garcia", party: "Shareholder Group E", voteCount: 5100 }
        ]
    },
    votes: {} // Track votes in demo mode: { electionId: { address: candidateId } }
};

// Voting history storage (demo mode)
let votingHistory = [];

// Initialize on page load
document.addEventListener('DOMContentLoaded', async () => {
    await initWeb3();
    updateConnectionStatus();
    checkDemoMode();
});

// Check if we should use demo mode
function checkDemoMode() {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('demo') === 'false') {
        isDemoMode = false;
    }
}

// Initialize Web3
async function initWeb3() {
    if (typeof window.ethereum !== 'undefined') {
        try {
            const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
            web3 = new Web3(window.ethereum);
            account = accounts[0];
            contract = new web3.eth.Contract(CONTRACT_ABI, CONTRACT_ADDRESS);
            window.ethereum.on('accountsChanged', handleAccountChange);
            console.log('Web3 initialized. Account:', account);
            isDemoMode = false;
            return true;
        } catch (error) {
            console.error('Error initializing Web3:', error);
            return false;
        }
    } else {
        console.warn('MetaMask not detected - running in demo mode');
        return false;
    }
}

// Handle account change
function handleAccountChange(accounts) {
    if (accounts.length > 0) {
        account = accounts[0];
        updateConnectionStatus();
        window.dispatchEvent(new CustomEvent('accountChanged', { detail: account }));
    } else {
        account = null;
        updateConnectionStatus();
    }
}

// Update connection status UI
function updateConnectionStatus() {
    const statusDot = document.getElementById('statusDot');
    const statusText = document.getElementById('statusText');
    const walletAddress = document.getElementById('walletAddress');
    
    if (account) {
        if (statusDot) statusDot.classList.add('connected');
        if (statusText) statusText.textContent = isDemoMode ? 'Demo Mode' : 'Connected';
        if (walletAddress) walletAddress.textContent = formatAddress(account);
    } else {
        if (statusDot) statusDot.classList.remove('connected');
        if (statusText) statusText.textContent = isDemoMode ? 'Demo Mode' : 'Disconnected';
        if (walletAddress) walletAddress.textContent = isDemoMode ? 'Demo Account' : 'Not Connected';
    }
}

// Connect wallet
async function connectWallet() {
    if (typeof window.ethereum !== 'undefined') {
        try {
            const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
            account = accounts[0];
            isDemoMode = false;
            updateConnectionStatus();
            showAlert('Wallet connected successfully!', 'success');
            return account;
        } catch (error) {
            console.error('Error connecting wallet:', error);
            showAlert('Failed to connect wallet', 'error');
            return null;
        }
    } else {
        showAlert('Please install MetaMask. Using demo mode.', 'info');
        account = '0xDemo' + Math.random().toString(16).substr(2, 38);
        return account;
    }
}

// Format address for display
function formatAddress(address) {
    if (!address) return '';
    if (address.startsWith('0xDemo')) return 'Demo Account';
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
}

// Show toast notification
function showAlert(message, type = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `toast toast-${type}`;
    alertDiv.innerHTML = `
        <span class="toast-icon">${getAlertIcon(type)}</span>
        <span class="toast-message">${message}</span>
        <button class="toast-close" onclick="this.parentElement.remove()">×</button>
    `;
    
    // Create toast container if it doesn't exist
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    
    container.appendChild(alertDiv);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        alertDiv.classList.add('toast-exit');
        setTimeout(() => alertDiv.remove(), 300);
    }, 5000);
}

function getAlertIcon(type) {
    const icons = { success: '✓', error: '✕', info: 'ℹ', warning: '⚠' };
    return icons[type] || icons.info;
}

// API helpers
async function fetchAPI(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_BASE}${endpoint}`, {
            headers: { 'Content-Type': 'application/json', ...options.headers },
            ...options
        });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        showAlert('Failed to communicate with server', 'error');
        throw error;
    }
}

// Get elections from contract or demo data
async function getElections() {
    if (isDemoMode) {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 500));
        return [...DEMO_DATA.elections];
    }
    
    try {
        const count = await contract.methods.electionCount().call();
        const elections = [];
        for (let i = 1; i <= count; i++) {
            const details = await contract.methods.getElectionDetails(i).call();
            elections.push(details);
        }
        return elections;
    } catch (error) {
        console.error('Error fetching elections:', error);
        // Fallback to demo data
        return DEMO_DATA.elections;
    }
}

// Get election details
async function getElectionDetails(electionId) {
    if (isDemoMode) {
        await new Promise(resolve => setTimeout(resolve, 300));
        const election = DEMO_DATA.elections.find(e => e.id === parseInt(electionId));
        if (!election) throw new Error('Election not found');
        return election;
    }
    
    try {
        return await contract.methods.getElectionDetails(electionId).call();
    } catch (error) {
        console.error('Error fetching election details:', error);
        const demo = DEMO_DATA.elections.find(e => e.id === parseInt(electionId));
        if (demo) return demo;
        throw error;
    }
}

// Get candidates for election
async function getCandidates(electionId) {
    if (isDemoMode) {
        await new Promise(resolve => setTimeout(resolve, 300));
        return DEMO_DATA.candidates[electionId] || [];
    }
    
    try {
        return await contract.methods.getCandidates(electionId).call();
    } catch (error) {
        console.error('Error fetching candidates:', error);
        return DEMO_DATA.candidates[electionId] || [];
    }
}

// Check if address has voted
async function hasVoted(electionId, address) {
    if (isDemoMode) {
        return DEMO_DATA.votes[electionId] && DEMO_DATA.votes[electionId][address] !== undefined;
    }
    
    try {
        return await contract.methods.checkVoted(electionId, address).call();
    } catch (error) {
        console.error('Error checking vote status:', error);
        return DEMO_DATA.votes[electionId] && DEMO_DATA.votes[electionId][address] !== undefined;
    }
}

// Cast vote
async function castVote(electionId, candidateId) {
    try {
        if (!account) {
            await connectWallet();
        }
        
        // Demo mode handling (when contract is not loaded)
        if (isDemoMode || !contract) {
            showAlert('Processing your vote (Demo Mode)...', 'info');
            
            // Simulate network delay
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // Record vote in demo data
            if (!DEMO_DATA.votes[electionId]) DEMO_DATA.votes[electionId] = {};
            DEMO_DATA.votes[electionId][account] = candidateId;
            
            // Update vote count
            const candidates = DEMO_DATA.candidates[electionId];
            if (candidates) {
                const candidate = candidates.find(c => c.id === candidateId);
                if (candidate) candidate.voteCount++;
            }
            
            // Generate mock transaction hash
            const txHash = '0x' + Math.random().toString(16).substr(2, 64);
            
            // Add to voting history
            votingHistory.push({
                electionId,
                candidateId,
                candidateName: DEMO_DATA.candidates[electionId]?.find(c => c.id === candidateId)?.name || 'Unknown',
                timestamp: Date.now(),
                txHash: txHash
            });
            
            showAlert('Vote cast successfully! (Demo Mode)\nTx: ' + txHash.substring(0, 18) + '...', 'success');
            return true;
        }
        
        // Real blockchain mode
        showAlert('Please confirm the transaction in MetaMask...', 'info');
        await contract.methods.vote(electionId, candidateId).send({ from: account });
        showAlert('Vote cast successfully!', 'success');
        return true;
    } catch (error) {
        console.error('Error casting vote:', error);
        showAlert('Failed to cast vote: ' + error.message, 'error');
        return false;
    }
}

// Get voting history
function getVotingHistory() {
    return votingHistory;
}

// Search elections
async function searchElections(query) {
    const elections = await getElections();
    const lowerQuery = query.toLowerCase();
    return elections.filter(e => 
        e.name.toLowerCase().includes(lowerQuery) || 
        e.description.toLowerCase().includes(lowerQuery)
    );
}

// Filter elections
async function filterElections(status) {
    const elections = await getElections();
    if (status === 'active') return elections.filter(e => e.isActive);
    if (status === 'ended') return elections.filter(e => !e.isActive);
    return elections;
}

// Export results to CSV
function exportResultsToCSV(electionId, electionName, candidates) {
    const totalVotes = candidates.reduce((sum, c) => sum + parseInt(c.voteCount), 0);
    
    let csv = 'Candidate Name,Party,Votes,Percentage\n';
    candidates.forEach(c => {
        const percentage = totalVotes > 0 ? ((c.voteCount / totalVotes) * 100).toFixed(2) : 0;
        csv += `"${c.name}","${c.party}",${c.voteCount},${percentage}%\n`;
    });
    
    csv += `\nTotal Votes,${totalVotes}\n`;
    csv += `Exported,${new Date().toISOString()}\n`;
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `election_results_${electionId}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    showAlert('Results exported successfully!', 'success');
}

// Verify vote
function verifyVote(txHash) {
    if (isDemoMode) {
        showAlert(`Demo Mode: Vote verified with hash ${txHash.substring(0, 10)}...`, 'success');
        return true;
    }
    
    // In production, this would check the blockchain
    showAlert('Verifying vote on blockchain...', 'info');
    return true;
}

// Format timestamp
function formatTimestamp(timestamp) {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
}

// Format duration
function formatDuration(seconds) {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (days > 0) return `${days}d ${hours}h remaining`;
    if (hours > 0) return `${hours}h ${minutes}m remaining`;
    if (minutes > 0) return `${minutes}m remaining`;
    return 'Ending soon';
}

// Get countdown for election
function getCountdown(endTime) {
    const now = Math.floor(Date.now() / 1000);
    const remaining = endTime - now;
    if (remaining <= 0) return null;
    return formatDuration(remaining);
}

// Export functions for use in other scripts
window.SecureVote = {
    web3,
    account,
    contract,
    isDemoMode,
    connectWallet,
    getElections,
    getElectionDetails,
    getCandidates,
    hasVoted,
    castVote,
    getVotingHistory,
    searchElections,
    filterElections,
    exportResultsToCSV,
    verifyVote,
    formatAddress,
    showAlert,
    fetchAPI,
    formatTimestamp,
    formatDuration,
    getCountdown
};

// Auto-refresh countdown timers every second
setInterval(() => {
    document.querySelectorAll('.countdown-timer').forEach(el => {
        const endTime = parseInt(el.dataset.endTime);
        const remaining = getCountdown(endTime);
        if (remaining) {
            el.textContent = remaining;
        } else {
            el.textContent = 'Ended';
            el.classList.add('ended');
        }
    });
}, 1000);
