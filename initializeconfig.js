// ✅ NEW — load IDL safely (no assert needed)
import fs from "fs";
import * as anchor from "@coral-xyz/anchor";
import { PublicKey, Keypair, SystemProgram } from "@solana/web3.js";
import dotenv from "dotenv";
dotenv.config();

// ✅ NEW — read the IDL JSON file
const idl = JSON.parse(fs.readFileSync("./public/SDK/study_perks.json", "utf8"));

// ✅ Solana connection + admin wallet
const connection = new anchor.web3.Connection(process.env.SOLANA_NETWORK, "confirmed");
const secret = Uint8Array.from(JSON.parse(process.env.ADMIN_PRIVATE_KEY));
const adminWallet = Keypair.fromSecretKey(secret);

// ✅ Provider setup
const provider = new anchor.AnchorProvider(connection, new anchor.Wallet(adminWallet), {
  preflightCommitment: "processed",
});
anchor.setProvider(provider);

// ✅ Use IDL to get your deployed program ID automatically
const programId = new PublicKey(idl.address);

// ✅ Create the Anchor program object (this is the “connection” to your Solana program)
const program = new anchor.Program(idl, programId, provider);

// ✅ Derive your config PDA (this part stays the same)
const [configPda] = PublicKey.findProgramAddressSync(
  [Buffer.from("config")],
  programId
);

// ✅ Run the initializeConfig instruction
(async () => {
  console.log("Initializing config PDA:", configPda.toBase58());
  const tx = await program.methods
    .initializeConfig()
    .accounts({
      feePayer: adminWallet.publicKey,
      config: configPda,
      admin: adminWallet.publicKey,
      systemProgram: SystemProgram.programId,
    })
    .signers([adminWallet])
    .rpc();

  console.log("✅ Config initialized. Tx:", tx);
})();
