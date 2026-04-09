"""
Secure E-Voting System - Flask Backend API
"""
from flask import Flask, request, jsonify
from flask_cors import CORS
from blockchain import BlockchainManager, CONTRACT_ABI
import os

app = Flask(__name__)
CORS(app)

# Initialize blockchain manager
blockchain = BlockchainManager()

# Contract address - in production, load from environment or config
CONTRACT_ADDRESS = os.getenv('CONTRACT_ADDRESS', '0x...')

# Load contract on startup
try:
    if blockchain.is_connected():
        blockchain.load_contract(CONTRACT_ABI, CONTRACT_ADDRESS)
        print("Contract loaded successfully")
except Exception as e:
    print(f"Warning: Could not load contract: {e}")


@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'running',
        'blockchain_connected': blockchain.is_connected()
    })


@app.route('/api/connection', methods=['GET'])
def check_connection():
    """Check blockchain connection"""
    return jsonify({
        'connected': blockchain.is_connected(),
        'account': blockchain.get_connected_account()
    })


@app.route('/api/elections', methods=['GET'])
def get_elections():
    """Get all elections"""
    try:
        if not blockchain.contract:
            return jsonify({'error': 'Contract not loaded'}), 500
        
        election_count = blockchain.get_election_count()
        elections = []
        
        for i in range(1, election_count + 1):
            details = blockchain.get_election_details(i)
            elections.append(details)
        
        return jsonify(elections)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/elections/<int:election_id>', methods=['GET'])
def get_election(election_id):
    """Get specific election details"""
    try:
        if not blockchain.contract:
            return jsonify({'error': 'Contract not loaded'}), 500
        
        details = blockchain.get_election_details(election_id)
        return jsonify(details)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/elections/<int:election_id>/candidates', methods=['GET'])
def get_candidates(election_id):
    """Get candidates for an election"""
    try:
        if not blockchain.contract:
            return jsonify({'error': 'Contract not loaded'}), 500
        
        candidates = blockchain.get_candidates(election_id)
        return jsonify(candidates)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/elections/<int:election_id>/results', methods=['GET'])
def get_results(election_id):
    """Get voting results"""
    try:
        if not blockchain.contract:
            return jsonify({'error': 'Contract not loaded'}), 500
        
        results = blockchain.get_results(election_id)
        return jsonify(results)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/elections/<int:election_id>/check-voted', methods=['GET'])
def check_voted(election_id):
    """Check if address has voted"""
    try:
        address = request.args.get('address')
        if not address:
            return jsonify({'error': 'Address required'}), 400
        
        if not blockchain.contract:
            return jsonify({'error': 'Contract not loaded'}), 500
        
        has_voted = blockchain.check_if_voted(election_id, address)
        return jsonify({'hasVoted': has_voted})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# Admin endpoints (require proper authentication in production)
@app.route('/api/admin/create-election', methods=['POST'])
def create_election():
    """Create a new election"""
    try:
        data = request.json
        name = data.get('name')
        description = data.get('description')
        duration = int(data.get('duration', 86400))  # Default 24 hours
        from_address = data.get('from_address')
        private_key = data.get('private_key')
        
        if not all([name, description, from_address, private_key]):
            return jsonify({'error': 'Missing required fields'}), 400
        
        result = blockchain.create_election(name, description, duration, from_address, private_key)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/admin/add-candidate', methods=['POST'])
def add_candidate():
    """Add a candidate to an election"""
    try:
        data = request.json
        election_id = int(data.get('election_id'))
        name = data.get('name')
        party = data.get('party')
        from_address = data.get('from_address')
        private_key = data.get('private_key')
        
        if not all([election_id, name, party, from_address, private_key]):
            return jsonify({'error': 'Missing required fields'}), 400
        
        result = blockchain.add_candidate(election_id, name, party, from_address, private_key)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/admin/end-election', methods=['POST'])
def end_election():
    """End an election"""
    try:
        data = request.json
        election_id = int(data.get('election_id'))
        from_address = data.get('from_address')
        private_key = data.get('private_key')
        
        if not all([election_id, from_address, private_key]):
            return jsonify({'error': 'Missing required fields'}), 400
        
        result = blockchain.end_election(election_id, from_address, private_key)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# Vote transaction endpoint (returns unsigned transaction for MetaMask)
@app.route('/api/vote/transaction', methods=['POST'])
def get_vote_transaction():
    """Get vote transaction for signing"""
    try:
        data = request.json
        election_id = int(data.get('election_id'))
        candidate_id = int(data.get('candidate_id'))
        from_address = data.get('from_address')
        
        if not all([election_id, candidate_id, from_address]):
            return jsonify({'error': 'Missing required fields'}), 400
        
        result = blockchain.vote(election_id, candidate_id, from_address)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# Get contract info
@app.route('/api/contract', methods=['GET'])
def get_contract_info():
    """Get contract information"""
    return jsonify({
        'address': blockchain.contract_address,
        'abi': CONTRACT_ABI
    })


if __name__ == '__main__':
    app.run(debug=True, port=5000)
