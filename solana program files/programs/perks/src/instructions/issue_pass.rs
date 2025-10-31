use anchor_lang::prelude::*;
use anchor_spl::token::{mint_to, Mint, Token, TokenAccount};
use anchor_spl::associated_token::AssociatedToken;
use anchor_lang::solana_program::{program::invoke};
use mpl_token_metadata::{instructions::{CreateMetadataAccountV3, CreateMetadataAccountV3InstructionArgs}, types::DataV2};

#[derive(Accounts)]
pub struct MintSoulboundPass<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,

    #[account(init, payer = payer, mint::decimals = 0, mint::authority = program_authority)]
    pub mint: Account<'info, Mint>,

    #[account(init, payer = payer, associated_token::mint = mint, associated_token::authority = owner)]
    pub token_account: Account<'info, TokenAccount>,

    /// CHECK: Metaplex metadata
    #[account(mut)]
    pub metadata: UncheckedAccount<'info>,

    /// The wallet receiving the NFT
    pub owner: Signer<'info>,

    /// PDA authority for soulbound enforcement
    /// CHECK: only used for signing
    pub program_authority: UncheckedAccount<'info>,

    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
    pub rent: Sysvar<'info, Rent>,
}

pub fn mint_soulbound_pass(ctx: Context<MintSoulboundPass>, email_hash: [u8; 32], expiry_timestamp: i64) -> Result<()> {
    // Mint exactly 1 token to the user's ATA
    let cpi_accounts = anchor_spl::token::MintTo {
        mint: ctx.accounts.mint.to_account_info(),
        to: ctx.accounts.token_account.to_account_info(),
        authority: ctx.accounts.program_authority.to_account_info(),
    };
    let cpi_program = ctx.accounts.token_program.to_account_info();
    let cpi_ctx = anchor_lang::context::CpiContext::new(cpi_program, cpi_accounts);
    mint_to(cpi_ctx, 1)?;

    // Create Metaplex metadata JSON with email_hash
    let hex_string = email_hash
        .iter()
        .map(|b| format!("{:02x}", b))
        .collect::<String>();
    
    let ix = CreateMetadataAccountV3 {
        metadata: ctx.accounts.metadata.key(),
        mint: ctx.accounts.mint.key(),
        mint_authority: ctx.accounts.program_authority.key(),
        payer: ctx.accounts.payer.key(),
        update_authority: (ctx.accounts.program_authority.key(), true),
        system_program: ctx.accounts.system_program.key(),
        rent: Some(ctx.accounts.rent.key()),
    }
    .instruction(CreateMetadataAccountV3InstructionArgs {
        data: DataV2 {
            name: "CRED".to_string(),
            symbol: "CRED".to_string(),
            uri: format!(
                "{{\"email_hash\":\"0x{}\",\"status\":\"active\",\"expiry\":{}}}",
                hex_string,
                expiry_timestamp
            ),
            seller_fee_basis_points: 0,
            creators: None,
            collection: None,
            uses: None,
        },
        is_mutable: true,
        collection_details: None,
    });

    invoke(
        &ix,
        &[
            ctx.accounts.metadata.to_account_info(),
            ctx.accounts.mint.to_account_info(),
            ctx.accounts.program_authority.to_account_info(),
            ctx.accounts.payer.to_account_info(),
            ctx.accounts.system_program.to_account_info(),
            ctx.accounts.rent.to_account_info(),
        ],
    )?;

    Ok(())
}
