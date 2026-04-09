"""
Blockchain interaction module for Secure E-Voting System
"""
import os
from web3 import Web3
import json
from eth_account import Account
from datetime import datetime

# Try to import solc, but make it optional
try:
    from solc import compile_source
    SOLC_AVAILABLE = True
except ImportError:
    SOLC_AVAILABLE = False
    print("Warning: solc not available. Contract compilation disabled.")

class BlockchainManager:
    def __init__(self, provider_url=None):
        """
        Initialize blockchain connection
        """
        self.provider_url = provider_url or os.getenv('WEB3_PROVIDER_URL', 'http://127.0.0.1:7545')
        self.w3 = Web3(Web3.HTTPProvider(self.provider_url))
        self.contract = None
        self.account = None
        self.contract_address = None
        
    def is_connected(self):
        """Check if connected to blockchain"""
        return self.w3.is_connected()
    
    def get_connected_account(self):
        """Get the first available account"""
        if self.w3.eth.accounts:
            return self.w3.eth.accounts[0]
        return None
    
    def load_contract(self, contract_abi, contract_address):
        """Load an existing contract"""
        self.contract = self.w3.eth.contract(
            address=Web3.toChecksumAddress(contract_address),
            abi=contract_abi
        )
        self.contract_address = contract_address
        return self.contract
    
    def compile_contract(self, contract_source):
        """Compile Solidity contract"""
        compiled_sol = compile_source(contract_source)
        contract_interface = compiled_sol['<stdin>:ElectionManager']
        return contract_interface
    
    def deploy_contract(self, contract_interface, private_key):
        """Deploy contract to blockchain"""
        bytecode = contract_interface['bin']
        abi = contract_interface['abi']
        
        # Get deployer account
        account = Account.from_key(private_key)
        self.account = account
        
        # Create contract
        contract = self.w3.eth.contract(abi=abi, bytecode=bytecode)
        
        # Build transaction
        nonce = self.w3.eth.get_transaction_count(account.address)
        gas_price = self.w3.eth.gas_price
        
        transaction = contract.constructor().buildTransaction({
            'chainId': 5777,  # Ganache default chain ID
            'gas': 2000000,
            'gasPrice': gas_price,
            'nonce': nonce,
            'from': account.address
        })
        
        # Sign transaction
        signed_tx = self.w3.eth.account.sign_transaction(transaction, private_key)
        
        # Send transaction
        tx_hash = self.w3.eth.send_raw_transaction(signed_tx.rawTransaction)
        
        # Wait for transaction receipt
        tx_receipt = self.w3.eth.wait_for_transaction_receipt(tx_hash)
        
        self.contract = self.w3.eth.contract(
            address=tx_receipt.contractAddress,
            abi=abi
        )
        self.contract_address = tx_receipt.contractAddress
        
        return tx_receipt
    
    def create_election(self, name, description, duration, from_address, private_key):
        """Create a new election"""
        if not self.contract:
            raise Exception("Contract not loaded")
        
        nonce = self.w3.eth.get_transaction_count(from_address)
        gas_price = self.w3.eth.gas_price
        
        transaction = self.contract.functions.createElection(
            name, description, duration
        ).buildTransaction({
            'chainId': 5777,
            'gas': 500000,
            'gasPrice': gas_price,
            'nonce': nonce,
            'from': from_address
        })
        
        signed_tx = self.w3.eth.account.sign_transaction(transaction, private_key)
        tx_hash = self.w3.eth.send_raw_transaction(signed_tx.rawTransaction)
        tx_receipt = self.w3.eth.wait_for_transaction_receipt(tx_hash)
        
        # Get election ID from logs
        election_id = tx_receipt['logs'][0]['topics'][1]
        return {
            'transactionHash': tx_hash.hex(),
            'electionId': int(election_id, 16)
        }
    
    def add_candidate(self, election_id, name, party, from_address, private_key):
        """Add a candidate to an election"""
        if not self.contract:
            raise Exception("Contract not loaded")
        
        nonce = self.w3.eth.get_transaction_count(from_address)
        gas_price = self.w3.eth.gas_price
        
        transaction = self.contract.functions.addCandidate(
            election_id, name, party
        ).buildTransaction({
            'chainId': 5777,
            'gas': 300000,
            'gasPrice': gas_price,
            'nonce': nonce,
            'from': from_address
        })
        
        signed_tx = self.w3.eth.account.sign_transaction(transaction, private_key)
        tx_hash = self.w3.eth.send_raw_transaction(signed_tx.rawTransaction)
        tx_receipt = self.w3.eth.wait_for_transaction_receipt(tx_hash)
        
        return {'transactionHash': tx_hash.hex()}
    
    def vote(self, election_id, candidate_id, from_address):
        """Cast a vote"""
        if not self.contract:
            raise Exception("Contract not loaded")
        
        nonce = self.w3.eth.get_transaction_count(from_address)
        gas_price = self.w3.eth.gas_price
        
        transaction = self.contract.functions.vote(
            election_id, candidate_id
        ).buildTransaction({
            'chainId': 5777,
            'gas': 300000,
            'gasPrice': gas_price,
            'nonce': nonce,
            'from': from_address
        })
        
        # For voting, we assume the wallet (like MetaMask) will handle signing
        # In production, this would be handled by the frontend
        return {'transaction': transaction, 'nonce': nonce}
    
    def get_election_details(self, election_id):
        """Get election details"""
        if not self.contract:
            raise Exception("Contract not loaded")
        
        result = self.contract.functions.getElectionDetails(election_id).call()
        return {
            'id': result[0],
            'name': result[1],
            'description': result[2],
            'startTime': result[3],
            'endTime': result[4],
            'isActive': result[5],
            'candidateCount': result[6],
            'creator': result[7]
        }
    
    def get_candidates(self, election_id):
        """Get all candidates for an election"""
        if not self.contract:
            raise Exception("Contract not loaded")
        
        candidates = self.contract.functions.getCandidates(election_id).call()
        result = []
        for i, c in enumerate(candidates):
            result.append({
                'id': c[0],
                'name': c[1],
                'party': c[2],
                'voteCount': c[3]
            })
        return result
    
    def get_results(self, election_id):
        """Get voting results"""
        candidates = self.get_candidates(election_id)
        total_votes = sum(c['voteCount'] for c in candidates)
        
        results = []
        for c in candidates:
            percentage = (c['voteCount'] / total_votes * 100) if total_votes > 0 else 0
            results.append({
                'name': c['name'],
                'party': c['party'],
                'votes': c['voteCount'],
                'percentage': round(percentage, 2)
            })
        
        return {
            'totalVotes': total_votes,
            'candidates': results
        }
    
    def check_if_voted(self, election_id, address):
        """Check if an address has voted"""
        if not self.contract:
            raise Exception("Contract not loaded")
        
        return self.contract.functions.checkVoted(election_id, address).call()
    
    def end_election(self, election_id, from_address, private_key):
        """End an election"""
        if not self.contract:
            raise Exception("Contract not loaded")
        
        nonce = self.w3.eth.get_transaction_count(from_address)
        gas_price = self.w3.eth.gas_price
        
        transaction = self.contract.functions.endElection(election_id).buildTransaction({
            'chainId': 5777,
            'gas': 200000,
            'gasPrice': gas_price,
            'nonce': nonce,
            'from': from_address
        })
        
        signed_tx = self.w3.eth.account.sign_transaction(transaction, private_key)
        tx_hash = self.w3.eth.send_raw_transaction(signed_tx.rawTransaction)
        tx_receipt = self.w3.eth.wait_for_transaction_receipt(tx_hash)
        
        return {'transactionHash': tx_hash.hex()}
    
    def get_election_count(self):
        """Get total number of elections"""
        if not self.contract:
            raise Exception("Contract not loaded")
        return self.contract.functions.electionCount().call()


# Contract ABI for the frontend
CONTRACT_ABI = [
    {
        "inputs": [
            {"internalType": "string", "name": "_name", "type": "string"},
            {"internalType": "string", "name": "_description", "type": "string"},
            {"internalType": "uint256", "name": "_duration", "type": "uint256"}
        ],
        "name": "createElection",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {"internalType": "uint256", "name": "_electionId", "type": "uint256"},
            {"internalType": "string", "name": "_name", "type": "string"},
            {"internalType": "string", "name": "_party", "type": "string"}
        ],
        "name": "addCandidate",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {"internalType": "uint256", "name": "_electionId", "type": "uint256"},
            {"internalType": "uint256", "name": "_candidateId", "type": "uint256"}
        ],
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
        "outputs": [
            {"internalType": "uint256", "name": "id", "type": "uint256"},
            {"internalType": "string", "name": "name", "type": "string"},
            {"internalType": "string", "name": "description", "type": "string"},
            {"internalType": "uint256", "name": "startTime", "type": "uint256"},
            {"internalType": "uint256", "name": "endTime", "type": "uint256"},
            {"internalType": "bool", "name": "isActive", "type": "bool"},
            {"internalType": "uint256", "name": "candidateCount", "type": "uint256"},
            {"internalType": "address", "name": "creator", "type": "address"}
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [{"internalType": "uint256", "name": "_electionId", "type": "uint256"}],
        "name": "getCandidates",
        "outputs": [
            {
                "components": [
                    {"internalType": "uint256", "name": "id", "type": "uint256"},
                    {"internalType": "string", "name": "name", "type": "string"},
                    {"internalType": "string", "name": "party", "type": "string"},
                    {"internalType": "uint256", "name": "voteCount", "type": "uint256"}
                ],
                "internalType": "struct ElectionManager.Candidate[]",
                "name": "",
                "type": "tuple[]"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
        "name": "electionCount",
        "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {"internalType": "uint256", "name": "_electionId", "type": "uint256"},
            {"internalType": "address", "name": "_voter", "type": "address"}
        ],
        "name": "checkVoted",
        "outputs": [{"internalType": "bool", "name": "", "type": "bool"}],
        "stateMutability": "view",
        "type": "function"
    }
]
