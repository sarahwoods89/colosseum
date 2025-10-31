require("dotenv").config();
// ----------------------------
// StudyPerks Solana Mint Script (CommonJS version)
// ----------------------------
const anchor = require("@coral-xyz/anchor");
const { PublicKey, Keypair } = require("@solana/web3.js");
const fs = require("fs");
const bs58 = require("bs58");
const crypto = require("crypto");

// Load IDL safely
const path = require("path");
console.log("🧭 ANCHOR_WALLET env value:", process.env.ANCHOR_WALLET);
console.log("🔍 Exists on disk?", fs.existsSync(process.env.ANCHOR_WALLET));
const idl = JSON.parse(fs.readFileSync(path.join(__dirname, "../study_perks.json"), "utf8"));

// ----------------------------
// Mint Function
// ----------------------------
async function mintStudentToken(email, walletAddress, expiryTimestamp) {
  console.log("🧩 PROGRAM_ID:", process.env.PROGRAM_ID);
  console.log("🎓 Minting StudyPerks Soulbound Token...");
  console.log("📧 Email:", email);
  console.log("💼 Wallet:", walletAddress);
  console.log("⏳ Expiry:", new Date(expiryTimestamp * 1000).toLocaleString());

  try {
    // Solana connection setup
    const connection = new anchor.web3.Connection(process.env.SOLANA_NETWORK, "confirmed");

    // Load admin wallet
    let walletData = fs.readFileSync(process.env.ANCHOR_WALLET, "utf8").trim();

// Remove any hidden BOM or invalid characters
if (walletData.charCodeAt(0) === 0xFEFF) {
  walletData = walletData.slice(1);
}

let secret;
try {
  secret = JSON.parse(walletData);
} catch (e) {
  console.error("⚠️ Wallet JSON parse failed:", e.message);
  console.log("Raw file content preview:", walletData.slice(0, 200));
  throw e;
}

    const adminWallet = Keypair.fromSecretKey(Uint8Array.from(secret));

    // Provider setup
    const provider = new anchor.AnchorProvider(
      connection,
      new anchor.Wallet(adminWallet),
      { commitment: "processed" }
    );
    anchor.setProvider(provider);

    // Program reference
    const programId = new PublicKey(process.env.PROGRAM_ID);
    const program = new anchor.Program(idl, programId, provider);

    // Derive PDAs or generate new accounts as needed
    const mint = Keypair.generate();
    const studentWallet = new PublicKey(walletAddress);

    // Hash email (so you can pass it as bytes to your contract)
    const emailHash = crypto.createHash("sha256").update(email).digest().slice(0, 32);

    console.log("📡 Sending mint transaction...");

    const txSig = await program.methods
      .mintSoulboundPass(Array.from(emailHash), new anchor.BN(expiryTimestamp))
      .accounts({
        payer: provider.wallet.publicKey,
        mint: mint.publicKey,
        owner: studentWallet,
        tokenProgram: anchor.utils.token.TOKEN_PROGRAM_ID,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .signers([mint])
      .rpc();

    console.log("✅ Mint Success!");
    console.log("🔗 Transaction:", `https://solscan.io/tx/${txSig}?cluster=testnet`);

    return {
      txSig,
      mint: mint.publicKey.toBase58(),
      studentTokenAccount: studentWallet.toBase58(),
    };
  } catch (err) {
    console.error("❌ Minting failed:", err);
    throw err;
  }
}

// Export for app.js
module.exports = mintStudentToken;
