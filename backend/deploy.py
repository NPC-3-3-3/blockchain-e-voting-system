import sys
import os
from blockchain import BlockchainManager
from pathlib import Path

# Read contract source
contracts_dir = Path(__file__).parent.parent / 'contracts'
contract_path = contracts_dir / 'ElectionManager.sol'
with open(contract_path, 'r') as f:
    contract_source = f.read()

# Initialize blockchain manager (Ganache at 7545)
blockchain = BlockchainManager('http://127.0.0.1:7545')

print("Connecting to Ganache...")
if not blockchain.is_connected():
    print("Error: Cannot connect to Ganache at http://127.0.0.1:7545")
    sys.exit(1)

print("Ganache connected. Available accounts:", blockchain.w3.eth.accounts[:2])  # First 2

# Compile contract
print("Compiling contract...")
try:
    contract_interface = blockchain.compile_contract(contract_source)
    print("Compiled successfully.")
except Exception as e:
    print("Compilation error:", e)
    sys.exit(1)

# Deploy - use Ganache account[0] private key
# WARNING: Paste your FIRST Ganache private key here (from terminal output, Account #0)
PRIVATE_KEY = "PASTE_GANACHE_ACCOUNT0_PRIVATE_KEY_HERE_0x..."  # Replace this!

if PRIVATE_KEY == "PASTE_GANACHE_ACCOUNT0_PRIVATE_KEY_HERE_0x...":
    print("\n=== IMPORTANT ===")
    print("1. Look at Ganache terminal for 'Private Keys' section")
    print("2. Copy the FIRST private key (Account #0)")
    print("3. Edit this file: replace 'PASTE_GANACHE_ACCOUNT0_PRIVATE_KEY_HERE_0x...' with it")
    print("4. Save and run: python deploy.py")
    sys.exit(0)

print("Deploying contract...")
try:
    tx_receipt = blockchain.deploy_contract(contract_interface, PRIVATE_KEY)
    contract_address = tx_receipt.contractAddress
    print("\n✅ DEPLOYMENT SUCCESS!")
    print("Contract Address:", contract_address)
    print("Tx Hash:", tx_receipt.transactionHash.hex())
    print("\nCopy this address for next steps:")
    print("CONTRACT_ADDRESS =", repr(contract_address))
except Exception as e:
    print("Deployment error:", e)
    sys.exit(1)
