# NFT Sniper Bot

A TypeScript-based bot designed to monitor NFT marketplaces and automatically purchase NFTs from a specific collection when they are listed below a specified price threshold. This tool leverages the [Thirdweb SDK](https://portal.thirdweb.com/) for blockchain interactions.

## Features

- **Collection Verification**: Automatically verifies if the target contract is a valid ERC-721 NFT collection.
- **Price Monitoring**: Continuously scans marketplace listings for the specified collection.
- **Auto-Buy**: Automatically executes a purchase transaction when a listing meets the price criteria.
- **Configurable**: Easy configuration for target collection, max price, and network settings.

## Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher recommended)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- A Thirdweb Client ID (get one [here](https://thirdweb.com/create-api-key))
- A wallet private key with sufficient funds on the target chain.

## Installation

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd nftaget
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

## Configuration

1.  **Environment Variables:**
    Create a `.env` file in the root directory and add your Thirdweb Client ID and Wallet Private Key:

    ```env
    THIRDWEB_CLIENT_ID=your_thirdweb_client_id
    AGENT_PRIVATE_KEY=your_wallet_private_key
    ```

    > **⚠️ WARNING:** Never share your private key or commit your `.env` file to version control.

2.  **Bot Settings:**
    Open `sniper.ts` and configure the following variables at the top and bottom of the file:

    *   `MARKETPLACE_ADDRESS`: The contract address of the marketplace you want to snipe from.
    *   `CHAIN`: The blockchain network (e.g., `base`, `ethereum`, `sepolia`).
    *   `USER_NFT_ADDRESS`: The contract address of the NFT collection you want to snipe.
    *   `USER_MAX_PRICE`: The maximum price (in ETH) you are willing to pay.

    ```typescript
    // In sniper.ts
    const MARKETPLACE_ADDRESS = "0x..."; // Replace with Marketplace Contract Address
    const CHAIN = base; // Set your chain

    // ... inside the async function at the bottom
    const USER_NFT_ADDRESS = "0x123..."; // Target NFT Collection
    const USER_MAX_PRICE = 0.5; // Max price in ETH
    ```

## Usage

To run the sniper bot, use `ts-node` (you may need to install it globally or use `npx`):

```bash
npx ts-node sniper.ts
```

The bot will:
1.  Verify the collection contract.
2.  Display the agent's wallet address.
3.  Start scanning for listings that match your criteria.
4.  Attempt to buy if a match is found.

## Disclaimer

This software is for educational purposes only. Use it at your own risk. The authors are not responsible for any financial losses incurred while using this bot. Always ensure your private keys are secure.
