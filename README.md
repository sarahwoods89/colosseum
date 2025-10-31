StudyPerks — The Verification Layer for Agentic Commerce
Welcome to my README file, where I’ll (hopefully!) explain all about my final project — StudyPerks.
This idea was born when I signed up for the Colosseum Breakout Hackathon.
I realised the frustration of constantly registering with third-party sites and copy-pasting codes to access student discounts.
The solution felt obvious: tokenise student identity and automate the process entirely.
No codes. No forms. No middlemen.
With blockchain verification, students never miss out on discounts again.
And with that, StudyPerks was born.

Concept: Proof of Study @ Point of Sale
StudyPerks acts as the verification layer for agentic commerce — enabling AI and automated systems to know who they’re shopping for.
By linking verified student wallets to tokenised IDs, we create a future where:


Online stores automatically recognise a student wallet,


Discounts are applied instantly,


And agents or extensions can verify eligibility autonomously.


I’m currently testing this live across:


My Shopify store (The Woo 1984)


My personal art site
…where wallet connection and token recognition automatically apply discounts.



Tech Stack Overview
Frontend


EJS, HTML, CSS — served via Express.js


Clean and minimal UI focused on simplicity


Backend


Node.js + Express


Nodemailer for email verification


Web3.js for smart contract interaction


AWS Elastic Beanstalk for deployment


Blockchain


Ethereum / Solidity (ERC-721 token for verification)


Soulbound concept to prevent transfer


Solana (Anchor) for experimental deployment of the on-chain verification layer
(added for Colosseum phase)


Verification Flow


Students verify their email


On success, a StudyPerks token is automatically minted to their wallet


Verified wallets can be recognised across brand websites for discounts


Deployment


Hosted via AWS Elastic Beanstalk


Built and managed via Cloud9 IDE


Git version control managed via GitHub



Repository Structure
colosseum/
│
├── app/                        # Express + EJS dApp
│   ├── routes/
│   ├── views/
│   ├── public/
│   ├── app.js
│   ├── package.json
│   └── README.md
│
├── contracts/                  # Solana smart contracts (Anchor)
│   ├── Anchor.toml
│   ├── Cargo.toml
│   ├── programs/
│   └── tests/
│
└── README.md                   # This file


Current Progress
What’s Working


Express server and EJS views are live


Email verification fully operational via Nodemailer


Web3 connection to ERC-721 StudyPerks contract


Token is automatically minted upon successful verification


Deployed and functional on AWS Elastic Beanstalk (via Cloud9)



What’s Cooking (as of July 3rd)


Finalising Web3.js connection for production site (Shopify or standalone)


Exploring browser extension for off-site token checks (like UniDays, but automated)


Building an optional SDK for brand integration


Overhauling UI to a monochrome aesthetic


Experimenting with a Doppelgänger Soulbound Token (SBT) for dynamic brand engagement


End-to-end testing and documentation



Solana Integration (Colosseum Addition)
As part of the Colosseum submission, I introduced a Solana smart contract layer under /contracts.
This layer replicates the verification concept in a Solana-native environment, using Anchor for on-chain logic and Keypair-based admin wallets for controlled minting.
The goal is to demonstrate how StudyPerks can live across chains — building a multi-chain identity verification layer that supports both EVM and Solana ecosystems.

Vision
StudyPerks isn’t just about student discounts — it’s about identity-aware commerce.
It’s the first step toward a world where:

Agents, AI, and apps automatically know who they’re shopping for.

By verifying identity once and embedding it on-chain, we enable:


Token-gated experiences


Automated verification


Permissionless perks


Welcome to the future of agentic commerce.

Author
Sarah Woods
Artist | Developer | Founder of StudyPerks
National College of Ireland — Higher Diploma in Computing (Blockchain Stream)

How to Run (Locally)
App
cd app
npm install
npm start

Solana Contracts
cd contracts
anchor build
anchor deploy --provider.cluster testnet



Shopify store: www.thewoo1984.com


GitHub: github.com/sarahwoods89/colosseum


Project demo: Coming soon for Colosseum review



Would you like me to follow this with a second README specifically for the /contracts folder (focused just on the Solana Anchor program — its structure, Program ID, and deployment steps)?
It would complement this main README perfectly.
