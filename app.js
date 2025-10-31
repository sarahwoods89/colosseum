// ----------------------------
// Load environment variables early
// ----------------------------
require("dotenv").config();
const SOLANA_NETWORK = process.env.SOLANA_NETWORK || "https://api.testnet.solana.com";

// ----------------------------
// Import modules
// ----------------------------
const express = require("express");
const path = require("path");
const bodyParser = require("body-parser");
const nodemailer = require("nodemailer");
const fs = require("fs");
const anchor = require("@coral-xyz/anchor");
const { PublicKey, SystemProgram, Keypair } = require("@solana/web3.js");

// Import mint function + IDL
const mintStudentToken = require("./routes/mintStudentToken");
const idl = JSON.parse(fs.readFileSync("./study_perks.json", "utf8"));

// ----------------------------
// Express app setup
// ----------------------------
const app = express();
const PORT = process.env.PORT || 8080;

// ----------------------------
// Middleware setup
// ----------------------------
app.use(express.static(path.join(__dirname, "public"))); // Serve static files
app.set("view engine", "ejs"); // Set EJS as template engine
app.set("views", path.join(__dirname, "views"));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// ----------------------------
// Routes setup
// ----------------------------
const indexRouter = require("./routes/index");
app.use(indexRouter);

// ----------------------------
// Step 1: Send Verification Email
// ----------------------------
app.post("/verify-email", async (req, res) => {
  const email = req.body.studentEmail;
  const wallet = req.body.walletAddress;

  console.log("Wallet:", wallet);
  console.log("Email:", email);

  // ✅ Validate academic or test email
  const allowedPatterns = [
    /@student\./,
    /@connect\./,
    /@my\./,
    /\.ie$/,
    /\.edu$/,
    /\.ac\.uk$/,
    /@gmail\.com$/, // keep for testing only
  ];

  const isValidEmail = allowedPatterns.some((pattern) => pattern.test(email));
  if (!isValidEmail) {
    return res.send("❌ Please use a valid student or academic email address.");
  }

  // ----------------------------
  // Email transport configuration
  // ----------------------------
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_PASS,
    },
  });

  const baseUrl = process.env.BASE_URL || "http://localhost:8080";
  const verificationLink = `${baseUrl}/confirm-email?wallet=${wallet}&email=${email}`;

  // ✅ Convert IPFS image for email logo
  const tokenImage = "ipfs://bafybeibfwcdqoup2poeddg2drlbhvlzvnfl4bvce6te7ucd46xrzokai".replace(
    "ipfs://",
    "https://gateway.pinata.cloud/ipfs/"
  );

  // ✅ HTML email template
  const mailOptions = {
    from: "StudyPerks <studyperkssbt@gmail.com>",
    to: email,
    subject: "Verify your student email for StudyPerks",
    html: `
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#000;padding:40px 0;">
        <tr>
          <td align="center">
            <table width="600" style="background-color:#000;border-radius:12px;padding:30px;border:2px solid #9b59b6;font-family:Arial;color:#fff;">
              <tr><td align="center" style="padding-bottom:20px;">
                <img src="${tokenImage}" alt="StudyPerks Logo" style="max-width:100px;">
              </td></tr>
              <tr><td style="font-size:22px;font-weight:bold;text-align:center;padding-bottom:10px;">
                No codes. No hassle. Just Perks.
              </td></tr>
              <tr><td style="font-size:15px;line-height:1.6;text-align:center;padding-bottom:20px;">
                Click the button below to verify your email and receive your StudyPerks token.
              </td></tr>
              <tr><td align="center" style="padding-bottom:30px;">
                <a href="${verificationLink}" style="background-color:#e50914;color:#fff;text-decoration:none;padding:12px 24px;border-radius:5px;font-weight:bold;">
                  Verify Email
                </a>
              </td></tr>
              <tr><td style="font-size:12px;color:#888;text-align:center;">
                If you didn’t request this email, feel free to ignore it.
              </td></tr>
            </table>
          </td>
        </tr>
      </table>
    `,
  };

  try {
    console.log("📤 Sending verification link:", verificationLink);
    await transporter.sendMail(mailOptions);
    res.send("📧 A verification email has been sent to your inbox.");
  } catch (error) {
    console.error("❌ Email send error:", error);
    res.send("❌ Failed to send verification email.");
  }
});

// ----------------------------
// Step 2: Email confirmed → show success page
// ----------------------------
app.get("/confirm-email", async (req, res) => {
  const { email, wallet } = req.query;

  try {
    console.log("✅ Email verified for:", email);
    console.log("🎒 Wallet linked:", wallet);

    // Render success page (frontend will trigger mint automatically)
    res.render("success", {
      message: "Your StudyPerks verification was successful!",
      email,
      wallet,
      contractAddress: process.env.PROGRAM_ID,
      tokenId: "To be generated via Solana program",
    });
  } catch (err) {
    console.error("❌ Rendering error:", err);
    res.render("error", {
      message: "Something went wrong while loading the success page.",
    });
  }
});

// ----------------------------
// Step 3: Mint token after verification
// ----------------------------
app.post("/verify-success", async (req, res) => {
  console.log("✅ /verify-success endpoint reached");

  const { email, walletAddress } = req.body;
  console.log("🎓 Verification confirmed for:", email, walletAddress);

  try {
    const oneYearLater = Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60;
    const result = await mintStudentToken(email, walletAddress, oneYearLater);

    console.log("✅ Token minted:", result);

    res.json({
      message: "✅ Student verified and StudyPerks token minted!",
      wallet: walletAddress,
      mint: result.mint,
      tokenAccount: result.studentTokenAccount,
      txSig: result.txSig || "",
    });
  } catch (err) {
    console.error("❌ Minting error:", err);
    res.status(500).json({
      message: "Minting failed. Please try again.",
      error: err.message,
    });
  }
});

// ----------------------------
// Start server
// ----------------------------
app.listen(PORT, "0.0.0.0", () => {
  console.log("🟢 Mint route ready and waiting for verification trigger...");
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
