# Terraform — Ionity Global Cloudflare zone (`ionity.co.za`)

**Status: plan-only template.** Nothing in this folder has been applied. The live zone, DNS records, Workers custom domains and routes already exist and are managed via the Cloudflare dashboard, Wrangler and the estate tooling (see `_build/` and the playbook).

## What is managed here

| File | Purpose |
|---|---|
| `versions.tf` | Terraform >= 1.6 + `cloudflare/cloudflare ~> 4.45` provider (token from `CLOUDFLARE_API_TOKEN`) |
| `variables.tf` | Account `6c0280c2…`, zone `d1c9e857…`, domain `ionity.co.za`, optional raw-AI-log R2 bucket |
| `main.tf` | `cloudflare_zone_settings_override` (strict SSL, always-use-HTTPS, TLS 1.2+, TLS 1.3, HSTS preload, security level) + optional `cloudflare_r2_bucket` for the separate raw AI log archive; outputs |
| `imports.tf.example` | `import` blocks for the existing zone settings override and R2 bucket |
| `terraform.tfvars.example` | Example variables (never commit real tokens) |

## Deliberately NOT managed here

- **DNS records, Workers custom domains and Workers routes** — managed by Wrangler (`cloudflare/worker/wrangler.toml`), the estate's `ionity-discovery` tooling and the Cloudflare API. Import them before adding to Terraform if you want them in state.
- **Worker secrets** (`MCP_ADMIN_TOKEN`, OAuth keys) — set with `wrangler secret put`; never in Terraform state.
- **GitHub Pages / Firebase Hosting** — managed in their own pipelines.
- **`ionity.today`** — separate zone; add a second module/workspace if needed.

## Safe adoption sequence

1. Create a **dedicated** Cloudflare API token scoped to Zone:Read + Zone Settings:Edit (+ R2:Edit only if `enable_raw_ai_logs = true`). Do not reuse the Workers deploy token.
2. `terraform init`
3. Copy `imports.tf.example` → `imports.tf` and uncomment the import blocks.
4. `terraform plan` — the plan must show **0 to add, 0 to change, 0 to destroy** before you enable the module in CI; if it proposes changes, reconcile the settings with the live dashboard values first.
5. `terraform apply` only from a reviewed pull request by an owner.
6. Keep state out of git (see `.gitignore`); for team use add an R2/S3-compatible backend with locking.

## CI

`.github/workflows/terraform-validate.yml` runs `terraform fmt -check -recursive`, `terraform init -backend=false` and `terraform validate` on pull requests and on pushes touching `terraform/**`. It never runs `apply`. A plan job can be enabled by adding a `CLOUDFLARE_API_TOKEN` repository secret.

## Related infrastructure docs

- Discovery layer + MCP hub + sitemap coverage: see `/how-we-work/`, `/llms.txt` and the `ionity-discovery` core documentation in the SEO workspace.
- Production architecture pack (Cloudflare Workers/D1/KV/R2 + Firebase + Cloud Run/BigQuery caveats, POPIA and security checklists): private repo `AntwerpDesignsIonity/ionity-seopilot-production` → `docs/production/`.
