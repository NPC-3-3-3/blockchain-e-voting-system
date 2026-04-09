# REFERENCES & APPENDIX

## 📚 References

### Academic Papers & Research
1. Adida, B. (2008). *Helios: Web-based Open-Audit Voting*. 17th USENIX Security Symposium. https://eprint.iacr.org/2008/398.pdf

2. Benaloh, J., et al. (2011). *Publicly Verifiable Elections*. In Public Key Cryptography – PKC 2011 (pp. 101-120). Springer, Berlin, Heidelberg.

3. Zhang, S., Wang, L., & Tang, S. (2019). *A Secure and Scalable Access Control Approach Using Smart Contracts for Blockchain-based E-voting*. IEEE Access, 7, 160908-160919.

4. Hjálmarsson, F. Þ., Hreiðarsson, G. K., Hamdaqa, M., & Hjálmtýsson, G. (2018). *Blockchain-Based E-Voting System*. In 2018 IEEE 11th International Conference on Cloud Computing (CLOUD) (pp. 983-986). IEEE.

5. Khan, K. M., Arshad, J., & Khan, M. M. (2020). *Investigating Performance of Blockchain Based E-Voting Systems*. In International Conference on Frontiers of Information Technology (pp. 228-233). IEEE.

### Official Documentation & Standards
1. Solidity 0.8 Documentation. Ethereum Foundation. https://docs.soliditylang.org/en/v0.8.24/

2. Web3.js 4.x Documentation. ChainSafe Systems. https://web3js.readthedocs.io/en/v4/

3. Web3.py Documentation. Ethereum Python Community. https://web3py.readthedocs.io/en/stable/

4. Ganache Documentation. Truffle Suite. https://trufflesuite.com/docs/ganache/

5. Ethereum JSON-RPC API. Ethereum Foundation. https://ethereum.org/en/developers/docs/apis/json-rpc/

6. EIP-1559: Fee Market Change for ETH 1.0 Chain. Ethereum Improvement Proposals. https://eips.ethereum.org/EIPS/eip-1559

### Tutorials & Implementation Guides
1. *Ethereum Development with Remix IDE*. Remix Team. https://remix.ethereum.org/

2. *Building Full-Stack DApps*. Moralis Web3 Academy. https://academy.moralis.io/

3. *Flask + Web3.py: Ethereum Blockchain API Development*. Coinmonks (Medium). https://medium.com/coinmonks/flask-web3-py-ethereum-blockchain-api-4d0f3a3b7b3e

4. *Smart Contract Best Practices*. ConsenSys Diligence. https://consensys.github.io/smart-contract-best-practices/

## 📋 Appendix

### A. ElectionManager Smart Contract - Key Functions Summary

| Function | Parameters | Returns | Access Control | Description |
|----------|------------|---------|----------------|-------------|
| `createElection(string _name, string _description, uint256 _duration)` | name, desc, duration (seconds) | - | Public | Creates time-bound election |
| `addCandidate(uint256 _electionId, string _name, string _party)` | election ID, name, party | - | Election creator only | Adds candidate during active period |
| `vote(uint256 _electionId, uint256 _candidateId)` | election ID, candidate ID | - | One per address, active election | Casts immutable vote |
| `endElection(uint256 _electionId)` | election ID | - | Election creator only | Ends election prematurely |
| `getElectionDetails(uint256 _electionId)` | election ID | Election struct | View | Retrieves election metadata |
| `getCandidates(uint256 _electionId)` | election ID | Candidate[] | View | Lists candidates with vote counts |
| `checkVoted(uint256 _electionId, address _voter)` | election ID, voter | bool | View | Voter eligibility check |

### B. Contract ABI Excerpt (Primary Functions)
```json
[
  {"inputs":[{"internalType":"string","name":"_name","type":"string"},{"internalType":"string","name":"_description","type":"string"},{"internalType":"uint256","name":"_duration","type":"uint256"}],"name":"createElection","outputs":[],"stateMutability":"nonpayable","type":"function"},
  {"inputs":[{"internalType":"uint256","name":"_electionId","type":"uint256"},{"internalType":"string","name":"_name","type":"string"},{"internalType":"string","name":"_party","type":"string"}],"name":"addCandidate","outputs":[],"stateMutability":"nonpayable","type":"function"},
  {"inputs":[{"internalType":"uint256","name":"_electionId","type":"uint256"},{"internalType":"uint256","name":"_candidateId","type":"uint256"}],"name":"vote","outputs":[],"stateMutability":"nonpayable","type":"function"}
]
```
*Full ABI generated post-compilation via Remix/Hardhat.*

### C. System Architecture Components
```
Frontend (Static HTML/JS/CSS) 
├── MetaMask Integration (Web3.js)
├── REST API Calls (Flask Backend)
└── Direct Blockchain Tx

Backend (Python Flask + Web3.py)
├── /api/elections (CRUD)
├── Blockchain Manager (Ganache/Ethereum)
└── CORS-enabled for Frontend

Blockchain (Ganache Local / Ethereum Testnet)
├── ElectionManager.sol (Solidity 0.8+)
├── Events: ElectionCreated, VoteCast, etc.
└── Gas-optimized storage mappings
```

### D. Environment Configuration Template
```
# .env
CONTRACT_ADDRESS=0x742d35Cc6634C0532925a3b8D7c549bEdB4dDc4A
GANACHE_RPC_URL=http://127.0.0.1:7545
GANACHE_CHAIN_ID=1337
FLASK_HOST=127.0.0.1
FLASK_PORT=5000
INFURA_URL=https://sepolia.infura.io/v3/YOUR_KEY  # For testnets
```

### E. Deployment & Testing Checklist
1. Compile `ElectionManager.sol` → No errors
2. Deploy to Ganache → Note contract address
3. Update `frontend/js/main.js` with address
4. Test: createElection → addCandidate → vote → view results
5. Verify: Remix explorer / Etherscan equivalent
6. Backend: `pip install -r backend/requirements.txt` → `python backend/app.py`

### F. Security Considerations & Limitations
- **Strengths**: Immutable records, one-vote-per-address, timestamp validation
- **Limitations**: Public candidate vote counts (no zero-knowledge), wallet requirement
- **Production Needs**: Multi-sig deployer, formal verification, ring signatures for anonymity
- **Audited Functions**: Modifiers prevent double-voting, invalid IDs

---
*Project: SecureVote - Blockchain E-Voting System*
*Generated: For academic project report usage*

