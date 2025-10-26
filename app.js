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
// Future: uncomment when adding minting logic
// const { Connection, PublicKey } = require("@solana/web3.js");

// ----------------------------
// Express app setup
// ----------------------------
const app = express();
const PORT = process.env.PORT || 8080;

// ----------------------------
// Middleware setup
// ----------------------------
app.use(express.static(path.join(__dirname, "public"))); // ✅ Serve static files
app.set("view engine", "ejs"); // ✅ Set EJS as template engine
app.set("views", path.join(__dirname, "views"));
app.use(bodyParser.urlencoded({ extended: true }));

// ----------------------------
// Routes
// ----------------------------
const indexRouter = require("./routes/index");
app.use("/", indexRouter);

// ----------------------------
// Step 1: Send Verification Email
// ----------------------------
app.post("/verify-email", async (req, res) => {
  const email = req.body.studentEmail;
  const wallet = req.body.walletAddress;

  console.log("Wallet:", wallet);
  console.log("Email:", email);

  // ✅ Flexible student email validation
  const allowedPatterns = [
    /@student\./,   // e.g. student@university.ie
    /@connect\./,   // e.g. user@connect.tudublin.ie
    /@my\./,        // e.g. user@mytudublin.ie
    /\.ie$/,        // Irish domains
    /\.edu$/,       // US university domains
    /\.ac\.uk$/,    // UK academic domains
    /@gmail\.com$/  // keep for testing phase only
  ];

  const isValidEmail = allowedPatterns.some(pattern => pattern.test(email));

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

  const mailOptions = {
    from: "StudyPerks <studyperkssbt@gmail.com>",
    to: email,
    subject: "Verify your student email for StudyPerks",
    html: `
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #000000; padding: 40px 0;">
      <tr>
        <td align="center">
          <table width="600" cellspacing="0" cellpadding="0" border="0"
           style="background-color: #000000; 
           border-radius: 12px; 
           padding: 30px; 
           border: 2px solid #9b59b6; 
           font-family: Arial, sans-serif; 
           color: #ffffff;">
            <tr>
              <td align="center" style="padding-bottom: 20px;">
                <img src="${process.env.METADATA_URI.replace('ipfs://', 'https://gateway.pinata.cloud/ipfs/')}" alt="StudyPerks Logo" style="max-width: 100px;">
              </td>
            </tr>
            <tr>
              <td style="font-size: 22px; font-weight: bold; text-align: center; padding-bottom: 10px;">
              No codes. No hassle. Just Perks.
              </td>
            </tr>
            <tr>
              <td style="font-size: 15px; line-height: 1.6; text-align: center; padding-bottom: 20px;">
                Click the button below to verify your email and receive your StudyPerks token.
              </td>
            </tr>
            <tr>
              <td align="center" style="padding-bottom: 30px;">
                <a href="${verificationLink}" style="display: inline-block; background-color: #e50914; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 5px; font-weight: bold;">
                  Verify Email
                </a>
              </td>
            </tr>
            <tr>
              <td style="font-size: 12px; color: #888888; text-align: center;">
                If you didn’t request this email, feel free to ignore it.
              </td>
            </tr>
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
// Step 2: Email Confirmed (Solana placeholder)
// ----------------------------
app.get("/confirm-email", async (req, res) => {
  const { email, wallet } = req.query;

  try {
    console.log("✅ Email verified for:", email);
    console.log("🎒 Wallet linked:", wallet);

    // In future: Use Solana program to mint NFT/SBT here
    // Example:
    // const connection = new Connection(SOLANA_NETWORK, "confirmed");
    // const programId = new PublicKey(process.env.PROGRAM_ID);

    res.render("success", {
      message:
        "Your StudyPerks verification was successful! Your Solana wallet is now linked. Now go save some money!",
      wallet,
      contractAddress: process.env.PROGRAM_ID,
      tokenId: "To be generated via Solana program",
    });
  } catch (err) {
    console.error("❌ Verification error:", err);
    res.render("error", {
      message:
        "There was a problem verifying your email. Please try again or contact support.",
    });
  }
});



// ----------------------------
// Start server
// ----------------------------
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on http://0.0.0.0:${PORT}`);
});
