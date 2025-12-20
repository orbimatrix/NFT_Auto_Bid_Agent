# Current Limitations & Roadmap

This document outlines the known limitations of the current NFT Sniper Bot implementation and the roadmap for future improvements.

## ⚠️ Current Limitations

### 1. Marketplace Restriction
*   **Issue:** The current bot is hardcoded to interact specifically with Thirdweb's marketplace contracts.
*   **Impact:** It **cannot** snipe listings from major external marketplaces like OpenSea, Blur, LooksRare, or Magic Eden unless those listings are aggregated through the specific contract being monitored.
*   **Goal:** The bot misses the vast majority of liquidity and listings that happen on other platforms.

### 2. Security & Key Management
*   **Issue:** The bot requires a raw Private Key in the `.env` file.
*   **Impact:** If the server/computer is compromised, the wallet is drained.
*   **Goal:** Implement support for safer signing methods (e.g., hardware wallet integration, AWS KMS, or encrypted keystores).

### 3. Error Handling & Reliability
*   **Issue:** The current error handling is basic (generic `try/catch` blocks).
*   **Impact:**
    *   RPC Rate Limits: The bot may crash or get banned by the RPC provider if it polls too fast.
    *   Network Jitter: Temporary internet loss might stop the bot completely.
*   **Goal:** Implement exponential backoff strategies and robust reconnection logic.

### 4. Lack of Simulation
*   **Issue:** The bot blindly attempts to buy based on price.
*   **Impact:** It could accidentally buy a flagged/stolen NFT or interact with a malicious "honeypot" contract that drains funds.
*   **Goal:** Integrate transaction simulation (e.g., via Tenderly) before sending the buy transaction.

---

## 🚀 Roadmap: The "Aggregator" Upgrade

To make this a competitive sniper bot, we need to move away from single-marketplace polling.

### Phase 1: Aggregator API Integration
Instead of querying a specific contract, we will integrate an NFT Aggregator API (like **Reservoir**, **SimpleHash**, or **Alchemy**).
*   **Benefit:** These APIs provide a unified stream of listings from OpenSea, Blur, LooksRare, and X2Y2 simultaneously.
*   **Mechanism:** Switch from `polling` (asking "is there a new listing?") to `websockets` (listening for "new listing" events).

### Phase 2: Mempool Monitoring
*   **Goal:** Detect pending listing transactions *before* they are confirmed on the blockchain.
*   **Benefit:** Allows the bot to submit a buy transaction in the same block as the listing, beating other buyers.

### Phase 3: Flashbots & Private Transactions
*   **Goal:** Send buy transactions directly to miners/validators (skipping the public mempool).
*   **Benefit:** Prevents "front-running" (where other bots see your buy tx and pay more gas to buy it before you).
