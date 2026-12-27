variable "cloudflare_api_token" {
  description = "Scoped Cloudflare API token (Zone:Read, Zone Settings:Edit, R2:Edit if raw AI logs are enabled). Prefer the CLOUDFLARE_API_TOKEN environment variable in CI."
  type        = string
  sensitive   = true
  default     = null
}

variable "account_id" {
  description = "Cloudflare account ID for Ionity Global (ai@ionity.today)."
  type        = string
  default     = "6c0280c272d9755d9e9d38845ecca0db"
}

variable "zone_id" {
  description = "Cloudflare zone ID for ionity.co.za."
  type        = string
  default     = "d1c9e85783d714e3e3d5ebac4a558042"
}

variable "domain" {
  description = "Apex domain managed in this zone."
  type        = string
  default     = "ionity.co.za"
}

variable "enable_raw_ai_logs" {
  description = "Create the separate R2 bucket used to archive raw AI logs (30-day lifecycle). Off by default."
  type        = bool
  default     = false
}

variable "raw_ai_logs_bucket" {
  description = "Name of the R2 bucket for raw AI logs (separate from user/site data)."
  type        = string
  default     = "ionity-raw-ai-logs"
}
