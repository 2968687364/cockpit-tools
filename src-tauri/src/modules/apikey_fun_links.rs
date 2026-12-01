// AIFast Link 中转站域名与规范化映射。

use reqwest::Url;

pub const APIKEY_FUN_PROVIDER_BASE_URL: &str = "https://www.aifast.link/v1";
pub const APIKEY_FUN_LEGACY_PROVIDER_BASE_URL: &str = "https://aifast.link/v1";

/// 把未带 `www.` 的 `aifast.link` 域名规范化为 `www.aifast.link`。
///
/// 仅处理已知的官方域名，返回 `None` 表示不需要迁移。
pub fn normalize_legacy_apikey_fun_url(raw: &str) -> Option<String> {
    let trimmed = raw.trim();
    if trimmed.is_empty() {
        return None;
    }

    let mut parsed = Url::parse(trimmed).ok()?;
    if !matches!(parsed.scheme(), "http" | "https") {
        return None;
    }

    let mapped_host = match parsed.host_str()?.to_ascii_lowercase().as_str() {
        "aifast.link" => "www.aifast.link",
        _ => return None,
    };

    parsed.set_host(Some(mapped_host)).ok()?;
    parsed.set_fragment(None);
    Some(parsed.to_string().trim_end_matches('/').to_string())
}

#[cfg(test)]
mod tests {
    use super::normalize_legacy_apikey_fun_url;

    #[test]
    fn normalizes_known_legacy_hosts_and_preserves_paths() {
        assert_eq!(
            normalize_legacy_apikey_fun_url("https://aifast.link/v1"),
            Some("https://www.aifast.link/v1".to_string())
        );
        assert_eq!(
            normalize_legacy_apikey_fun_url("https://aifast.link"),
            Some("https://www.aifast.link".to_string())
        );
        assert_eq!(
            normalize_legacy_apikey_fun_url("https://aifast.link/sign-up?aff=Yn4q"),
            Some("https://www.aifast.link/sign-up?aff=Yn4q".to_string())
        );
    }

    #[test]
    fn leaves_new_and_unrelated_hosts_unchanged() {
        assert_eq!(
            normalize_legacy_apikey_fun_url("https://www.aifast.link/v1"),
            None
        );
        assert_eq!(
            normalize_legacy_apikey_fun_url("https://relay.example.com/v1"),
            None
        );
    }
}
