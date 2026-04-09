# SecureVote - Blockchain E-Voting System

A decentralized electronic voting system built on Ethereum blockchain technology. This system ensures transparent, tamper-proof, and secure elections through immutable blockchain records.

## 🌟 Features

- **Immutable Records**: Every vote is permanently recorded on the blockchain
- **Transparent & Verifiable**: Anyone can verify vote counts
- **One Vote Per Person**: Blockchain wallet address limitation prevents duplicate voting
- **Time-Bound Elections**: Configurable voting periods
- **Censorship Resistant**: No single point of failure
- **Real-time Results**: Live vote tracking

## 🛠️ Technology Stack

- **Smart Contract**: Solidity ^0.8.0
- **Blockchain**: Ethereum (Ganache for local development)
- **Web3**: Web3.js for frontend, Web3.py for backend
- **Backend**: Python Flask
- **Frontend**: HTML5, CSS3, JavaScript
- **Wallet**: MetaMask

## 🗺️ System Archite`cture

Detailed diagrams available in [docs/architecture.md](docs/architecture.md).

### Component Overview

```mermaid
graph TD
    subgraph Frontend["Frontend Layer"]
        UI[HTML/JS/CSS]
        MM[MetaMask]
        Web3JS[Web3.js]
    end
    
    subgraph Backend["Backend Layer"]
        Flask[Flask API port:5000]
        Web3PY[Web3.py]
    end
    
    subgraph Blockchain["Blockchain Layer"]
        Contract[ElectionManager.sol]
        Ganache[Ganache:7545]
    end
    
    UI -->|REST API| Flask
    UI -->|Web3 Tx| Web3JS
    Web3JS --> MM
    Flask --> Web3PY
    Web3PY <--> Ganache
    Web3PY <--> Contract
    
    style Frontend fill:#e1f5fe
    style Backend fill:#f3e5f5
    style Blockchain fill:#e8f5e8
```


## 🛠️ Languages Used

- **Solidity** (^0.8.0) - Smart contracts (contracts/)
- **Python** (3.8+) - Backend API (backend/)
- **JavaScript** (ES6+) - Frontend logic & Web3 integration (frontend/js/)
- **HTML5** - Structure (frontend/)
- **CSS3** - Styling (frontend/css/)

## 📁 Project Structure

```
blockchain-e-voting-system/
├── SPEC.md                      # Detailed specification
├── README.md                    # This file
├── contracts/
│   └── ElectionManager.sol      # Smart contract
├── backend/
│   ├── app.py                   # Flask API
│   ├── blockchain.py             # Blockchain manager
│   └── requirements.txt          # Python dependencies
└── frontend/
    ├── index.html                # Landing page
    ├── voter.html                # Voter dashboard
    ├── admin.html                # Admin dashboard
    ├── css/
    │   └── styles.css            # Styles
    └── js/
        ├── main.js               # Core functionality
        ├── voter.js              # Voter dashboard JS
        └── admin.js              # Admin dashboard JS
```

## 🚀 Getting Started

### Prerequisites

- Node.js & npm
- Python 3.8+
- MetaMask browser extension
- Ganache (local blockchain)

### Installation

1. **Clone the repository**
   
```
bash
   cd blockchain-e-voting-system
   
```

2. **Set up Python environment**
   
```
bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   
```

3. **Start Ganache**
   - Open Ganache and create a new workspace
   - Note the RPC server URL (default: http://127.0.0.1:7545)

4. **Deploy the smart contract**
   
```
bash
   # Compile and deploy using Truffle or Hardhat
   # Or use Remix IDE
   
```

5. **Update contract address**
   - Update `CONTRACT_ADDRESS` in `frontend/js/main.js`

6. **Start the backend**
   
```
bash
   cd backend
   python app.py
   
```

7. **Open the frontend**
   - Open `frontend/index.html` in a browser
   - Or use a local server: `npx serve frontend`

### MetaMask Setup

1. Install MetaMask browser extension
2. Create or import a wallet
3. Connect to local network (Ganache)
4. Import account using private key from Ganache

## 📖 Usage

### For Voters

1. Open the voter portal
2. Connect your MetaMask wallet
3. View active elections
4. Select an election and candidate
5. Confirm the transaction in MetaMask
6. Receive your transaction hash as proof

### For Admins

1. Open the admin portal
2. Connect your MetaMask wallet (must be the deployer)
3. Create a new election
4. Add candidates to the election
5. Monitor voting in real-time
6. End the election when complete

## 🔧 Smart Contract Functions

| Function | Description |
|----------|-------------|
| `createElection()` | Create a new election |
| `addCandidate()` | Add candidate to election |
| `vote()` | Cast a vote |
| `endElection()` | End an active election |
| `getElectionDetails()` | Get election information |
| `getCandidates()` | Get all candidates |
| `checkVoted()` | Check if address has voted |

## ⚠️ Important Notes

- This is a demonstration/educational project
- For production use, additional security audits are required
- Always use testnets (Sepolia, Goerli) for testing
- Never use real funds on local development

## 🎓 Recommended Certifications

To work on or extend this project, consider these relevant certifications:

### Blockchain & Ethereum
- **Certified Ethereum Developer** (Consensys Academy)
- **Certified Solidity Developer** (Blockchain Council)
- **Blockchain Developer Certification** (EC-Council)

### Programming Languages
- **Solidity Developer Certification**
- **Python Certified Associate Programmer (PCAP)**
- **JavaScript Developer Certification**

### Web3 Specific
- **Web3 Developer Certification** (101 Blockchains)
- **Certified DApp Developer**

These validate skills in smart contracts, blockchain integration, and full-stack DApp development used in this project.

## 📚 References

### Academic Papers & Research
1. Adida, B. (2008). *Helios: Web-based Open-Audit Voting*. 17th USENIX Security Symposium. [Link](https://eprint.iacr.org/2008/398.pdf)
2. Benaloh, J., et al. (2011). *Publicly Verifiable Elections*. PKC 2011. Springer.
3. Zhang, S., et al. (2019). *A Secure and Scalable Access Control Approach Using Smart Contracts for Blockchain-based E-voting*. IEEE Access.
4. Hjálmarsson, F. Þ., et al. (2018). *Blockchain-Based E-Voting System*. IEEE TrustCom.

### Official Documentation
1. Solidity Documentation: [docs.soliditylang.org](https://docs.soliditylang.org/en/latest/)
2. Web3.js: [web3js.readthedocs.io](https://web3js.readthedocs.io/)
3. Web3.py: [web3py.readthedocs.io](https://web3py.readthedocs.io/)
4. Ganache: [trufflesuite.com/ganache](https://trufflesuite.com/ganache/)
5. Ethereum Yellow Paper: [github.com/ethereum/yellowpaper](https://github.com/ethereum/yellowpaper)

### Tutorials & Resources
1. Ethereum Development with Remix IDE: [remix.ethereum.org](https://remix.ethereum.org/)
2. Full-Stack DApp Tutorial: [moralis.io](https://moralis.io/)
3. Flask + Web3.py Integration: [medium.com](https://medium.com/coinmonks/flask-web3-py-ethereum-blockchain-api-4d0f3a3b7b3e)

## 📋 Appendix

### A. ElectionManager Smart Contract ABI (JSON)
```
[
  {
    "inputs": [{"internalType": "string", "name": "_name", "type": "string"}, {"internalType": "string", "name": "_description", "type": "string"}, {"internalType": "uint256", "name": "_duration", "type": "uint256"}],
    "name": "createElection",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "uint256", "name": "_electionId", "type": "uint256"}, {"internalType": "string", "name": "_name", "type": "string"}, {"internalType": "string", "name": "_party", "type": "string"}],
    "name": "addCandidate",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "uint256", "name": "_electionId", "type": "uint256"}, {"internalType": "uint256", "name": "_candidateId", "type": "uint256"}],
    "name": "vote",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "uint256", "name": "_electionId", "type": "uint256"}],
    "name": "endElection",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "uint256", "name": "_electionId", "type": "uint256"}],
    "name": "getElectionDetails",
    "outputs": [{"internalType": "uint256", "name": "id", "type": "uint256"}, {"internalType": "string", "name": "name", "type": "string"}, {"internalType": "string", "name": "description", "type": "string"}, {"internalType": "uint256", "name": "startTime", "type": "uint256"}, {"internalType": "uint256", "name": "endTime", "type": "uint256"}, {"internalType": "bool", "name": "isActive", "type": "bool"}, {"internalType": "uint256", "name": "candidateCount", "type": "uint256"}, {"internalType": "address", "name": "creator", "type": "address"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "uint256", "name": "_electionId", "type": "uint256"}],
    "name": "getCandidates",
    "outputs": [{"components": [{"internalType": "uint256", "name": "id", "type": "uint256"}, {"internalType": "string", "name": "name", "type": "string"}, {"internalType": "string", "name": "party", "type": "string"}, {"internalType": "uint256", "name": "voteCount", "type": "uint256"}], "internalType": "struct ElectionManager.Candidate[]", "name": "", "type": "tuple[]"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "uint256", "name": "_electionId", "type": "uint256"}, {"internalType": "address", "name": "_voter", "type": "address"}],
    "name": "checkVoted",
    "outputs": [{"internalType": "bool", "name": "", "type": "bool"}],
    "stateMutability": "view",
    "type": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "electionCount",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  }
]
```

*Note: Full ABI available after compilation. Use Remix or Hardhat to generate complete ABI.*

### B. Environment Variables
```
CONTRACT_ADDRESS=0x... (deployed contract address)
GANACHE_RPC=http://127.0.0.1:7545
FLASK_PORT=5000
```

### C. Ganache Quick Setup
1. Download from [trufflesuite.com/ganache](https://trufflesuite.com/ganache)
2. Quickstart workspace (HTTP://127.0.0.1:7545, Chain ID: 1337)
3. Copy private key from first account for MetaMask

### D. Deployment Script Example (backend/deploy.py)
```python
from web3 import Web3
# Load contract, deploy, save address
```

### E. Troubleshooting
| Issue | Solution |
|-------|----------|
| "Election does not exist" | Check electionId > 0 |
| Transaction reverted | Verify gas limit, nonce |
| MetaMask not connecting | Check network RPC, Chain ID 1337 |

## 📄 License

MIT License

## 👨‍💻 Author

Built with 🔗 Blockchain Technology
