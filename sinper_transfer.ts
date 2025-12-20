import { createThirdwebClient, getContract, readContract, sendTransaction, waitForReceipt } from "thirdweb";
import { privateKeyToAccount } from "thirdweb/wallets";
import { base } from "thirdweb/chains";
import { getAllListings, buyFromListing } from "thirdweb/extensions/marketplace";
import { transferFrom } from "thirdweb/extensions/erc721";

import dotenv from "dotenv";
dotenv.config();

const client = createThirdwebClient({
    clientId: process.env.THIRDWEB_CLIENT_ID || "YOUR_CLIENT_ID"
});

const PRIVATE_KEY = process.env.AGENT_PRIVATE_KEY;
if (!PRIVATE_KEY) throw new Error("AGENT_PRIVATE_KEY is missing");

const agentAccount = privateKeyToAccount({
    client,
    privateKey: PRIVATE_KEY,
});


const MARKETPLACE_ADDRESS = "0x...";
const CHAIN = base;

// --- FUNCTIONS ---

async function startSniper(collectionAddress: string, maxPriceEth: number, userOriginalAddress: string) {


    const marketplace = getContract({ client, chain: CHAIN, address: MARKETPLACE_ADDRESS });
    const nftContract = getContract({ client, chain: CHAIN, address: collectionAddress });

    while (true) {
        try {
            const listings = await getAllListings({
                contract: marketplace,
                start: 0,
                count: BigInt(5),
            });

            const targetListing = listings.find((l) =>
                l.assetContractAddress.toLowerCase() === collectionAddress.toLowerCase() &&
                Number(l.currencyValuePerToken.displayValue) <= maxPriceEth
            );

            if (targetListing) {

                const buyTx = buyFromListing({
                    contract: marketplace,
                    listingId: targetListing.id,
                    quantity: 1n,
                    recipient: agentAccount.address
                });

                const buyResult = await sendTransaction({ transaction: buyTx, account: agentAccount });

                console.log("⏳ Buy sent. Waiting for confirmation...");
                await waitForReceipt(buyResult);
                console.log(`✅ BOUGHT! Token ID: ${targetListing.asset.id}`);

                // 2. EXECUTE TRANSFER (Send to User)
                console.log(`🚚 Transferring to user (${userOriginalAddress})...`);

                // 👇 FIXED FUNCTION CALL HERE
                const transferTx = transferFrom({
                    contract: nftContract,
                    from: agentAccount.address,
                    to: userOriginalAddress,
                    tokenId: targetListing.asset.id
                });

                const transferResult = await sendTransaction({ transaction: transferTx, account: agentAccount });
                console.log(`🎉 SUCCESS! NFT sent to user. Tx: ${transferResult.transactionHash}`);

                process.exit(0);
            }

        } catch (err) {
            console.error("Error:", err);
        }

        await new Promise(r => setTimeout(r, 3000));
    }
}

// --- MAIN EXECUTION ---
(async () => {
    const TARGET_COLLECTION = "0x...";
    const MAX_PRICE = 0.5;
    const USER_WALLET = "0xUserAddressHere...";

    await startSniper(TARGET_COLLECTION, MAX_PRICE, USER_WALLET);
})();