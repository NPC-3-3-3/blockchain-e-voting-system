# SecureVote - System Architecture Diagram

## Overview
**3-Tier Decentralized Application (DApp)** for tamper-proof e-voting:
- **Frontend**: HTML/JS/CSS + MetaMask/Web3.js (pages: landing, voter, admin)
- **Backend**: Python Flask API (port 5000) + Web3.py proxy
- **Blockchain**: Ethereum/Ganache + Solidity ElectionManager contract

**Key Flows**:
1. **Deployment**: Ganache → deploy.py (compile/deploy contract)
2. **Admin**: Create election/candidates → Backend → Contract
3. **Voter**: Connect wallet → Vote tx → Backend/Direct → On-chain record (1 vote/address)
4. **Results**: Query contract views → API → Frontend display/export

## Component Diagram

```mermaid
graph TD
    subgraph Frontend["Frontend Layer"]
        UI[HTML/JS/CSS<br/>index.html, voter.html, admin.html]
        MM[MetaMask Wallet]
        Web3JS[Web3.js]
    end
    
    subgraph Backend["Backend Layer"]
        Flask[Flask API<br/>app.py port:5000]
        Web3PY[Web3.py<br/>blockchain.py]
    end
    
    subgraph Blockchain["Blockchain Layer"]
        Contract[ElectionManager.sol<br/>createElection, vote, etc.]
        Ganache[Ganache Local<br/>http://127.0.0.1:7545]
    end
    
    UI -->|fetch /api/*| Flask
    UI -->|Direct Tx| Web3JS
    Web3JS -->|Sign Tx| MM
    Flask -->|Web3 calls| Web3PY
    Web3PY <-->|RPC| Ganache
    Web3PY <-->|Contract Calls| Contract
    
    style Frontend fill:#e1f5fe
    style Backend fill:#f3e5f5
    style Blockchain fill:#e8f5e8
```

## Sequence Diagram: Voter Flow

```mermaid
sequenceDiagram
    participant V as Voter (Browser)
    participant F as Frontend (JS)
    participant B as Backend API
    participant W as Web3.py
    participant C as Contract
    participant G as Ganache
    
    V->>F: Load voter.html
    F->>MM: Connect MetaMask
    F->>B: GET /api/elections
    B->>W: contract.getElectionCount()
    W->>C: view call
    C->>G: Query storage
    G->>C: Data
    W->>B: Elections list
    B->>F: JSON response
    F->>V: Display elections
    
    V->>F: Select & Vote
    F->>B: POST /api/vote/transaction
    B->>W: contract.vote(electionId, candidateId)
    W->>C: Tx build
    F->>MM: Sign Tx (unsigned from API)
    MM->>F: Signed Tx
    F->>W: Send signed Tx
    W->>C: vote() tx
    C->>G: Record vote<br/>(hasVoted[addr]=true,<br/>voteCount++)
    G->>C: Tx receipt
    C->>F: Event VoteCast
    F->>V: Tx hash proof
```

## Sequence Diagram: Admin Flow

```mermaid
sequenceDiagram
    participant A as Admin
    participant F as Frontend
    participant B as Backend
    participant W as Web3.py
    participant C as Contract
    participant G as Ganache
    
    A->>F: Load admin.html
    F->>B: POST /api/admin/create-election
    B->>W: contract.createElection(name,desc,duration)
    W->>C: Tx build/sign (private_key)
    C->>G: Deploy election
    G->>C: Tx receipt + electionId
    F->>A: Success + electionId
    
    Note over A,C: Repeat for addCandidate...
```

## Data Flow Diagram

```mermaid
graph LR
    subgraph "User Inputs"
        AdminInput[Create Election<br/>Add Candidates]
        VoterInput[Cast Vote]
    end
    
    subgraph "Frontend"
        Pages[Pages + JS]
        Wallet[MetaMask]
    end
    
    subgraph "Backend API"
        Endpoints[Flask Endpoints]
    end
    
    subgraph "Blockchain"
        Events[Events: VoteCast,<br/>ElectionCreated]
        Storage[On-chain Storage:<br/>elections, candidates,<br/>hasVoted mapping]
    end
    
    AdminInput --> Pages
    VoterInput --> Pages --> Wallet
    Pages --> Endpoints
    Wallet -.-> Storage
    Endpoints --> Storage
    Storage --> Events
    Events --> Pages
```

## Deployment Flow

```mermaid
graph TD
    A[Ganache Start<br/>http://127.0.0.1:7545] --> B[deploy.py<br/>compile solc<br/>Account #0 privkey]
    B --> C[Deploy Contract<br/>Get Address]
    C --> D[backend/app.py<br/>Load ABI/Address]
    D --> E[python app.py]
    E --> F[frontend<br/>Open index.html]
```

## Tech Stack Details
| Layer | Technologies | Port/URL |
|-------|--------------|----------|
| Blockchain | Ganache, Solidity ^0.8 | 7545 |
| Backend | Flask, Web3.py | 5000 |
| Frontend | HTML/JS/CSS, Web3.js | Browser |
| Wallet | MetaMask | - |

## Security Features
- **One-vote-per-address**: `hasVoted` mapping
- **Immutable**: All votes on-chain
- **Time-bound**: `startTime/endTime`
- **Access Control**: `onlyElectionCreator` modifier
- **Verifiable**: Tx hashes + Events

**Render Note**: Use VSCode Markdown preview or [Mermaid Live Editor](https://mermaid.live) for interactive diagrams.
