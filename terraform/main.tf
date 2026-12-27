# ============================================================================
# Ionity Global — Cloudflare zone configuration (ionity.co.za)
# ----------------------------------------------------------------------------
# STATUS: PLAN-ONLY TEMPLATE. Nothing here has been applied.
# The zone, DNS records, Workers custom domains and routes already exist and
# are managed via Cloudflare dashboard / Wrangler / the Cloudflare API.
# BEFORE the first apply, import the existing zone settings override:
#
#   terraform import cloudflare_zone_settings_override.ionity d1c9e85783d714e3e3d5ebac4a558042
#
# Review `terraform plan` carefully: any setting not managed here is left
# untouched by zone_settings_override, but a wrong value WILL change the live
# zone. Apply only from a reviewed pull request.
#
# What is NOT managed here on purpose:
#   - DNS records, Worker custom domains, Workers routes (managed by Wrangler
#     and the estates' discovery/mcp/seo tooling; see /_build and README).
#   - Worker secrets (set with `wrangler secret put`, never in state).
#   - GitHub Pages / Firebase Hosting configuration (see /_build and docs).
#   - ionity.today (separate zone; add a second module/workspace if needed).
# ============================================================================

data "cloudflare_zone" "ionity" {
  zone_id = var.zone_id
}

# --- Zone settings (security + performance baseline) -----------------------
resource "cloudflare_zone_settings_override" "ionity" {
  zone_id = var.zone_id

  settings {
    ssl              = "strict"
    always_use_https = "on"
    min_tls_version  = "1.2"
    tls_1_3          = "on"
    security_level   = "medium"
    browser_cache_ttl = 14400
    challenge_ttl     = 1800

    security_header {
      enabled            = true
      max_age            = 31536000
      include_subdomains = true
      preload            = true
      nosniff            = true
    }
  }
}

# --- Optional: separate R2 bucket for raw AI logs (POPIA-safe archive) ------
resource "cloudflare_r2_bucket" "raw_ai_logs" {
  count      = var.enable_raw_ai_logs ? 1 : 0
  account_id = var.account_id
  name       = var.raw_ai_logs_bucket
  location   = "AFR"
}

output "zone_name" {
  description = "Zone name resolved from the Cloudflare API."
  value       = data.cloudflare_zone.ionity.name
}

output "zone_status" {
  description = "Current zone status (active/pending)."
  value       = data.cloudflare_zone.ionity.status
}

output "raw_ai_logs_bucket_name" {
  description = "Name of the raw AI logs R2 bucket when enabled."
  value       = var.enable_raw_ai_logs ? cloudflare_r2_bucket.raw_ai_logs[0].name : null
}
