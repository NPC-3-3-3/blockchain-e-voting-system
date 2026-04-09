// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title ElectionManager
 * @dev Smart contract for managing secure blockchain-based elections
 */
contract ElectionManager {
    
    // Structs
    struct Election {
        uint256 id;
        string name;
        string description;
        uint256 startTime;
        uint256 endTime;
        bool isActive;
        uint256 candidateCount;
        address creator;
    }
    
    struct Candidate {
        uint256 id;
        string name;
        string party;
        uint256 voteCount;
    }
    
    struct Vote {
        address voter;
        uint256 candidateId;
        uint256 timestamp;
        bytes32 transactionHash;
    }
    
    // State Variables
    uint256 public electionCount;
    mapping(uint256 => Election) public elections;
    mapping(uint256 => Candidate[]) public candidates;
    mapping(uint256 => mapping(address => bool)) public hasVoted;
    mapping(uint256 => Vote[]) public votes;
    
    // Events
    event ElectionCreated(uint256 indexed electionId, string name, address creator);
    event CandidateAdded(uint256 indexed electionId, uint256 candidateId, string name, string party);
    event VoteCast(uint256 indexed electionId, uint256 candidateId, address voter, bytes32 txHash);
    event ElectionEnded(uint256 indexed electionId);
    
    // Modifiers
    modifier electionExists(uint256 _electionId) {
        require(_electionId > 0 && _electionId <= electionCount, "Election does not exist");
        _;
    }
    
    modifier electionActive(uint256 _electionId) {
        require(elections[_electionId].isActive, "Election is not active");
        require(block.timestamp >= elections[_electionId].startTime, "Election has not started");
        require(block.timestamp <= elections[_electionId].endTime, "Election has ended");
        _;
    }
    
    modifier onlyElectionCreator(uint256 _electionId) {
        require(elections[_electionId].creator == msg.sender, "Not authorized");
        _;
    }
    
    modifier hasNotVoted(uint256 _electionId) {
        require(!hasVoted[_electionId][msg.sender], "Already voted");
        _;
    }
    
    // Functions
    
    /**
     * @dev Create a new election
     * @param _name Name of the election
     * @param _description Description of the election
     * @param _duration Duration in seconds
     */
    function createElection(string memory _name, string memory _description, uint256 _duration) public {
        require(bytes(_name).length > 0, "Name required");
        
        electionCount++;
        uint256 _id = electionCount;
        
        elections[_id] = Election({
            id: _id,
            name: _name,
            description: _description,
            startTime: block.timestamp,
            endTime: block.timestamp + _duration,
            isActive: true,
            candidateCount: 0,
            creator: msg.sender
        });
        
        emit ElectionCreated(_id, _name, msg.sender);
    }
    
    /**
     * @dev Add a candidate to an election
     * @param _electionId ID of the election
     * @param _name Name of the candidate
     * @param _party Party of the candidate
     */
    function addCandidate(uint256 _electionId, string memory _name, string memory _party) 
        public 
        electionExists(_electionId) 
        onlyElectionCreator(_electionId) 
    {
        require(bytes(_name).length > 0, "Candidate name required");
        
        Election storage election = elections[_electionId];
        require(election.isActive, "Cannot add candidates to inactive election");
        
        uint256 candidateId = election.candidateCount;
        
        candidates[_electionId].push(Candidate({
            id: candidateId,
            name: _name,
            party: _party,
            voteCount: 0
        }));
        
        election.candidateCount++;
        
        emit CandidateAdded(_electionId, candidateId, _name, _party);
    }
    
    /**
     * @dev Cast a vote
     * @param _electionId ID of the election
     * @param _candidateId ID of the candidate
     */
    function vote(uint256 _electionId, uint256 _candidateId) 
        public 
        electionExists(_electionId)
        electionActive(_electionId)
        hasNotVoted(_electionId)
    {
        require(_candidateId < candidates[_electionId].length, "Invalid candidate");
        
        // Record vote
        hasVoted[_electionId][msg.sender] = true;
        
        // Increment vote count
        candidates[_electionId][_candidateId].voteCount++;
        
        // Create transaction hash
        bytes32 txHash = keccak256(abi.encodePacked(
            _electionId,
            _candidateId,
            msg.sender,
            block.timestamp
        ));
        
        // Store vote
        votes[_electionId].push(Vote({
            voter: msg.sender,
            candidateId: _candidateId,
            timestamp: block.timestamp,
            transactionHash: txHash
        }));
        
        emit VoteCast(_electionId, _candidateId, msg.sender, txHash);
    }
    
    /**
     * @dev End an election
     * @param _electionId ID of the election
     */
    function endElection(uint256 _electionId) 
        public 
        electionExists(_electionId) 
        onlyElectionCreator(_electionId) 
    {
        require(elections[_electionId].isActive, "Election already ended");
        
        elections[_electionId].isActive = false;
        
        emit ElectionEnded(_electionId);
    }
    
    /**
     * @dev Get election details
     * @param _electionId ID of the election
     */
    function getElectionDetails(uint256 _electionId) 
        public 
        view 
        electionExists(_electionId) 
        returns (
            uint256 id,
            string memory name,
            string memory description,
            uint256 startTime,
            uint256 endTime,
            bool isActive,
            uint256 candidateCount,
            address creator
        ) 
    {
        Election storage e = elections[_electionId];
        return (
            e.id,
            e.name,
            e.description,
            e.startTime,
            e.endTime,
            e.isActive,
            e.candidateCount,
            e.creator
        );
    }
    
    /**
     * @dev Get candidates for an election
     * @param _electionId ID of the election
     */
    function getCandidates(uint256 _electionId) 
        public 
        view 
        electionExists(_electionId) 
        returns (Candidate[] memory) 
    {
        return candidates[_electionId];
    }
    
    /**
     * @dev Get vote count for a candidate
     * @param _electionId ID of the election
     * @param _candidateId ID of the candidate
     */
    function getCandidateVoteCount(uint256 _electionId, uint256 _candidateId) 
        public 
        view 
        electionExists(_electionId) 
        returns (uint256) 
    {
        require(_candidateId < candidates[_electionId].length, "Invalid candidate");
        return candidates[_electionId][_candidateId].voteCount;
    }
    
    /**
     * @dev Check if address has voted
     * @param _electionId ID of the election
     * @param _voter Address of the voter
     */
    function checkVoted(uint256 _electionId, address _voter) 
        public 
        view 
        electionExists(_electionId) 
        returns (bool) 
    {
        return hasVoted[_electionId][_voter];
    }
    
    /**
     * @dev Get total votes for an election
     * @param _electionId ID of the election
     */
    function getTotalVotes(uint256 _electionId) 
        public 
        view 
        electionExists(_electionId) 
        returns (uint256) 
    {
        return votes[_electionId].length;
    }
}
