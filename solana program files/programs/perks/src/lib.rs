use anchor_lang::prelude::*;

declare_id!("7sxEpzvqfrvDb71P9cuiPu26x35gJa2h6bkZ64vVSL22");

pub mod instructions;
pub mod state;
use crate::instructions::*;
#[program]
pub mod credpass {
    use super::*;

    pub fn mint_soulbound_pass(ctx: Context<MintSoulboundPass>, email_hash: [u8; 32], expiry_timestamp: i64) -> Result<()> {
        instructions::issue_pass::mint_soulbound_pass(ctx, email_hash, expiry_timestamp)
    }
}
