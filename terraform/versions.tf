terraform {
  required_version = ">= 1.6.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~> 4.45"
    }
  }

  # Remote state is intentionally not configured yet. For team use, add an
  # R2/S3-compatible backend with state locking before the first shared apply.
}

provider "cloudflare" {
  # Prefer CLOUDFLARE_API_TOKEN in the environment. Create a dedicated IaC token:
  # Zone Settings:Edit, Zone:Read, R2:Edit (only if enabling raw AI logs).
  # Do NOT reuse the Workers deploy token. Never commit tokens or tfstate.
  api_token = var.cloudflare_api_token
}
