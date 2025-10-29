const express = require("express");
const { PublicKey, Keypair } = require("@solana/web3.js");
require("dotenv").config();

const router = express.Router();

(async () => {
  try {
    // 1️⃣ Import Anchor dynamically (ESM-only)
    const anchor = await import("@coral-xyz/anchor");

    // 2️⃣ Connect to Solana
    const connection = new anchor.web3.Connection(
      process.env.SOLANA_NETWORK,
      "confirmed"
    );

    // 3️⃣ Load admin wallet
    const secret = Uint8Array.from(JSON.parse(process.env.ADMIN_PRIVATE_KEY));
    const adminWallet = Keypair.fromSecretKey(secret);

    // 4️⃣ Setup provider
    const provider = new anchor.AnchorProvider(
      connection,
      new anchor.Wallet(adminWallet),
      { preflightCommitment: "processed" }
    );
    anchor.setProvider(provider);

    // 5️⃣ Load IDL and program
    const fs = require("fs");
    const path = require("path");

    const idlPath = path.resolve("./study_perks.json");
    const idl = JSON.parse(fs.readFileSync(idlPath, "utf8"));

    console.log("🧾 IDL loaded successfully with address:", idl.address);
    console.log("📋 IDL structure preview:", Object.keys(idl));
    console.log(
      "🧩 Instructions:",
      idl.instructions ? idl.instructions.length : "❌ undefined"
    );
    console.log(
      "🧩 Accounts:",
      idl.accounts ? idl.accounts.length : "❌ undefined"
    );

    const programId = new PublicKey(idl.address || process.env.PROGRAM_ID);
    const program = new anchor.Program(idl, programId, provider);

    console.log("✅ Connected to:", process.env.SOLANA_NETWORK);
    console.log("👛 Admin wallet:", adminWallet.publicKey.toBase58());
    console.log("📘 Program ID:", program.programId.toBase58());

    // 6️⃣ Mint helper
    async function mintStudentToken(email, walletAddress, expiryTimestamp) {
      console.log("🚀 Minting StudyPerks token for", email, walletAddress);
      const studentWallet = new PublicKey(walletAddress);

      // Derive PDAs
      const [configPDA] = await PublicKey.findProgramAddressSync(
        [Buffer.from("config")],
        program.programId
      );

      const [studentTokenPDA] = await PublicKey.findProgramAddressSync(
        [
          Buffer.from("student_token"),
          Buffer.from(email),
          studentWallet.toBuffer(),
        ],
        program.programId
      );

      console.log("📦 Config PDA:", configPDA.toBase58());
      console.log("🎓 Student Token PDA:", studentTokenPDA.toBase58());

      try {
        // 🧠 Call the on-chain program instruction
        const txSig = await program.methods
          .verifyStudentIdentity(email, new anchor.BN(expiryTimestamp))
          .accounts({
            feePayer: adminWallet.publicKey,
            config: configPDA,
            studentToken: studentTokenPDA,
            studentWallet: studentWallet,
            systemProgram: anchor.web3.SystemProgram.programId,
          })
          .signers([adminWallet])
          .rpc();

        console.log("✅ Token minted via program!");
        console.log("🧾 Transaction Signature:", txSig);

        return { txSig, studentTokenPDA: studentTokenPDA.toBase58() };
      } catch (err) {
        console.error("❌ Error calling verifyStudentIdentity:", err);
        throw err;
      }
    }

    // 7️⃣ Route: called after email verification
    router.post("/verify-success", async (req, res) => {
      const { email, walletAddress } = req.body;
      console.log("🟢 /verify-success called for:", email, walletAddress);

      try {
        const oneYearLater = Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60;
        const result = await mintStudentToken(
          email,
          walletAddress,
          oneYearLater
        );

        res.status(200).json({
          message: "✅ Student verified and token minted via Solana program!",
          txSig: result.txSig,
          tokenAccount: result.studentTokenPDA,
        });
      } catch (err) {
        console.error("❌ Minting failed:", err);
        res.status(500).json({
          message: "Minting failed",
          error: err.message,
        });
      }
    });
  } catch (err) {
    console.error("❌ Anchor init failed:", err);
  }
})();

module.exports = router;
