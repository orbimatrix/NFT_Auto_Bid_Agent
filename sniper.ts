import { createThirdwebClient, getContract, readContract, sendTransaction, toUnits } from "thirdweb";
import { privateKeyToAccount } from "thirdweb/wallets";
import { base, ethereum } from "thirdweb/chains"; // Import the chain you are using
import { getAllListings , buyFromListing } from "thirdweb/extensions/marketplace";



import dotenv from "dotenv";
dotenv.config();

const client = createThirdwebClient({ 
  clientId: process.env.THIRDWEB_CLIENT_ID || "YOUR_CLIENT_ID_HERE" 
});

const PRIVATE_KEY = process.env.AGENT_PRIVATE_KEY;
if (!PRIVATE_KEY) throw new Error("AGENT_PRIVATE_KEY is missing in .env");

const agentAccount = privateKeyToAccount({
  client,
  privateKey: PRIVATE_KEY,
});

//after creating this, need to show on screen this address so users can send the money on this one.

const MARKETPLACE_ADDRESS = "0x..."; // Replace with the Marketplace Contract Address
const CHAIN = base; //blockchains (Base, Eth, Sepolia, etc.)


// 2. VERIFICATION: Check if the address is a valid NFT (ERC721)
async function verifyCollection(contractAddress: string) {
  console.log(`🔍 Verifying contract: ${contractAddress}...`);
  const contract = getContract({ client, chain: CHAIN, address: contractAddress });

  try {
    // Check for ERC-721 Interface ID (0x80ac58cd)
    const isErc721 = await readContract({
      contract,
      method: "function supportsInterface(bytes4 interfaceId) view returns (bool)",
      params: ["0x80ac58cd"] 
    });

    if (isErc721) {
      console.log("✅ Verified: Valid ERC-721 Collection.");
      return true;
    } else {
      console.log("❌ Invalid: Address is not an ERC-721 NFT collection.");
      return false;
    }
  } catch (error) {
    console.log("❌ Error: Contract not found or invalid.");
    return false;
  }
}

async function startSniper(collectionAddress: string, maxPriceEth: number) {
  console.log(`\n🤖 Agent Active. Wallet Address: ${agentAccount.address}`);
  console.log(`💰 Waiting for funds... (Send ETH to this address to enable trading)`);
  
  // Define the Marketplace Contract
  const marketplace = getContract({ client, chain: CHAIN, address: MARKETPLACE_ADDRESS });

  // Infinite Loop
  while (true) {
    try {
      console.log(`Scanning prices for ${collectionAddress}...`);

      // Get active listings for this specific collection
      // Note: This function depends on the Marketplace (Thirdweb/OpenSea) support
      const listings = await getAllListings({
        contract: marketplace,
        start: 0,
        count: BigInt(5), // Just check the cheapest 5
      });

      // Filter: Find listings for OUR collection that are CHEAP enough
      const targetListing = listings.find((l) => 
        l.assetContractAddress.toLowerCase() === collectionAddress.toLowerCase() &&
        Number(l.currencyValuePerToken.displayValue) <= maxPriceEth
      );

      if (targetListing) {
        console.log(`🚨 DEAL FOUND! ID: ${targetListing.id} | Price: ${targetListing.currencyValuePerToken.displayValue}`);
        
        // 4. EXECUTE BUY
        console.log("⚡ Attempting to buy...");
        
        const transaction = buyFromListing({
          contract: marketplace,
          listingId: targetListing.id,
          quantity: 1n,
          recipient: agentAccount.address // Agent buys it (or put User address here)
        });

        const txResult = await sendTransaction({
          transaction,
          account: agentAccount
        });

        console.log(`🎉 SNIPED! Tx Hash: ${txResult.transactionHash}`);
        process.exit(0); // Stop after success
      } else {
        console.log(`waiting... (Floor too high)`);
      }

    } catch (err) {
      console.error("Scan error (retrying):", err);
    }

    // Wait 3 seconds before next check to avoid rate limits
    await new Promise(r => setTimeout(r, 3000));
  }
}

(async () => {
  // Mock User Inputs (In real app, pass these as arguments)
  const USER_NFT_ADDRESS = "0x123..."; // The address the user gave
  const USER_MAX_PRICE = 0.5; // ETH

  // Step A: Verify
  const isValid = await verifyCollection(USER_NFT_ADDRESS);
  
  // Step B: Start Sniping if Valid
  if (isValid) {
    await startSniper(USER_NFT_ADDRESS, USER_MAX_PRICE);
  }
})();