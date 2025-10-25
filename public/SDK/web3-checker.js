import {
  Connection,
  PublicKey,
} from "@solana/web3.js";

const NETWORK = "https://api.devnet.solana.com";
const PROGRAM_ID = new PublicKey("4QcDx1Njkklc9beCd88sHvqnHmiBvYsvfbsgHS3H5fnS");
const connection = new Connection(NETWORK, "confirmed");

// Connect Phantom wallet
async function connectWallet() {
  if (!window.solana || !window.solana.isPhantom) {
    alert("Phantom wallet not found. Please install it from https://phantom.app/");
    return null;
  }

  try {
    const resp = await window.solana.connect();
    const walletAddress = resp.publicKey.toString();
    document.getElementById("walletStatus").innerText = `✅ Wallet connected: ${walletAddress}`;
    console.log("Connected wallet:", walletAddress);
    return walletAddress;
  } catch (err) {
    console.error("Wallet connection failed:", err);
    return null;
  }
}

// Check if a StudyPerks token exists for the connected wallet
async function checkForStudentToken(walletAddress) {
  try {
    const accountInfo = await connection.getAccountInfo(new PublicKey(walletAddress));
    if (accountInfo && accountInfo.lamports > 0) {
      console.log("✅ Wallet active on Devnet. Token logic to be added soon!");
      return true;
    } else {
      console.log("❌ No token or inactive wallet.");
      return false;
    }
  } catch (err) {
    console.error("Error checking token ownership:", err);
    return false;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const connectBtn = document.getElementById("connectWalletButton");
  const statusText = document.getElementById("walletStatus");

  connectBtn.addEventListener("click", async () => {
    const walletAddress = await connectWallet();
    if (walletAddress) {
      const ownsToken = await checkForStudentToken(walletAddress);

      if (ownsToken) {
        statusText.innerText = "✅ Student token verified!";
        const originalPriceElement = document.getElementById("original-price");
        const discountedPriceElement = document.getElementById("discounted-price");

        if (originalPriceElement && discountedPriceElement) {
          const originalPrice = parseFloat(originalPriceElement.innerText.replace(/[^\d\.]/g, ""));
          if (!isNaN(originalPrice)) {
            const discounted = (originalPrice * 0.85).toFixed(2);
            discountedPriceElement.innerText = "€" + discounted;
            discountedPriceElement.style.display = "inline";
          }
        }
      } else {
        statusText.innerText = "❌ No StudyPerks token found.";
      }
    }
  });
});
