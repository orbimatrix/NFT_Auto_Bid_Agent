# NFT Sniper Bot Wiki

Welcome to the knowledge base for the NFT Sniper Bot. This document explains the core concepts, architecture, and logic behind the bot.

## 🧠 Core Concepts

### 1. Sniping
"Sniping" in the NFT context means buying an asset immediately after it is listed for sale, usually at a price significantly lower than the market value (floor price). Speed is the most critical factor.

### 2. The Loop (Polling)
The current version of the bot uses a **Polling Loop**.
1.  **Ask:** "What are the current listings?"
2.  **Check:** "Is any listing below my `maxPrice`?"
3.  **Wait:** Sleep for 3 seconds.
4.  **Repeat.**

*Note: This is slower than WebSocket/Event-based listening but easier to implement.*

### 3. ERC-721
This is the standard for Non-Fungible Tokens (NFTs) on Ethereum and EVM chains. The bot includes a `verifyCollection` step to ensure the target contract actually adheres to this standard before attempting to run.

---

## 🏗️ Architecture

The bot is a lightweight Node.js/TypeScript application consisting of three main modules:

### A. Configuration Module
*   Loads sensitive data (Private Keys) from `.env`.
*   Sets user targets (Collection Address, Max Price).

### B. The Scanner (The "Eye")
*   Uses `thirdweb/extensions/marketplace` to fetch data.
*   Filters data locally to find matches.
*   *Future Upgrade:* Will be replaced by an Aggregator API for multi-marketplace support.

### C. The Executor (The "Hand")
*   Constructs the transaction object.
*   Signs the transaction with the `agentAccount`.
*   Broadcasts it to the blockchain.
*   (Optional) Transfers the asset to the user's main wallet immediately after purchase.

---

## 🛡️ Safety Tips for Users

1.  **Burner Wallets:** NEVER use your main vault wallet for a sniper bot. Create a dedicated "Burner Wallet" with only enough ETH for the purchase + gas.
2.  **RPC Limits:** If you lower the sleep time below 3 seconds, you may need a paid RPC provider (like Alchemy or Infura) to avoid getting rate-limited.
3.  **Gas Wars:** In a competitive snipe, multiple people try to buy the same item. The one who pays the highest "Priority Fee" usually wins. This bot currently uses standard gas settings.

## 📚 Glossary

*   **Floor Price:** The lowest price currently listed for an item in a collection.
*   **Gas Limit:** The maximum amount of computational work you are willing to pay for.
*   **RPC (Remote Procedure Call):** The node that connects your script to the blockchain.
