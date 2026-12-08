use bytes::Bytes;
use http_body_util::Full;
use hyper::body::Incoming;
use hyper::header::{ALLOW, CACHE_CONTROL, CONTENT_LENGTH, CONTENT_TYPE};
use hyper::{Method, Request, Response, StatusCode};
use std::path::{Component, Path, PathBuf};
use std::sync::Arc;

const SECURITY_HEADERS: [(&str, &str); 3] = [
    ("x-content-type-options", "nosniff"),
    ("x-frame-options", "DENY"),
    ("referrer-policy", "strict-origin-when-cross-origin"),
];

pub struct AppState {
    pub static_dir: PathBuf,
}

impl AppState {
    pub fn new(static_dir: PathBuf) -> std::io::Result<Self> {
        let canonical = std::fs::canonicalize(static_dir)?;
        Ok(Self {
            static_dir: canonical,
        })
    }
}

pub async fn handle_request(
    req: Request<Incoming>,
    state: Arc<AppState>,
) -> Result<Response<Full<Bytes>>, hyper::Error> {
    Ok(route(req.method(), req.uri().path(), &state).await)
}

pub async fn route(method: &Method, path: &str, state: &AppState) -> Response<Full<Bytes>> {
    if method != Method::GET && method != Method::HEAD {
        return response_with_headers(
            StatusCode::METHOD_NOT_ALLOWED,
            "text/plain; charset=utf-8",
            "no-store",
            Bytes::from_static(b"Method Not Allowed"),
            false,
            Some("GET, HEAD"),
        );
    }

    let head_only = method == Method::HEAD;

    if path == "/api/health" {
        return response_with_headers(
            StatusCode::OK,
            "application/json",
            "no-store",
            Bytes::from_static(b"{\"status\":\"ok\"}"),
            head_only,
            None,
        );
    }

    if path.starts_with("/api/") || path == "/api" {
        return response_with_headers(
            StatusCode::NOT_FOUND,
            "application/json",
            "no-store",
            Bytes::from_static(b"{\"error\":\"not found\"}"),
            head_only,
            None,
        );
    }

    if let Some(rel) = sanitize_path(path) {
        let candidate = state.static_dir.join(&rel);
        if let Ok(resolved) = tokio::fs::canonicalize(&candidate).await {
            if resolved.starts_with(&state.static_dir) && resolved.is_file() {
                if let Ok(bytes) = tokio::fs::read(&resolved).await {
                    let mime = content_type_for(&resolved);
                    let cache = if path.starts_with("/assets/") {
                        "public, max-age=31536000, immutable"
                    } else if rel == Path::new("index.html") {
                        "no-cache"
                    } else {
                        "public, max-age=3600"
                    };
                    return response_with_headers(
                        StatusCode::OK,
                        mime,
                        cache,
                        Bytes::from(bytes),
                        head_only,
                        None,
                    );
                }
            }
        }
    }

    // SPA fallback for extensionless routes; missing assets return 404.
    let last_segment = path.rsplit('/').next().unwrap_or("");
    if !last_segment.contains('.') {
        let index_path = state.static_dir.join("index.html");
        if let Ok(bytes) = tokio::fs::read(&index_path).await {
            return response_with_headers(
                StatusCode::OK,
                "text/html; charset=utf-8",
                "no-cache",
                Bytes::from(bytes),
                head_only,
                None,
            );
        }
    }

    response_with_headers(
        StatusCode::NOT_FOUND,
        "text/plain; charset=utf-8",
        "no-store",
        Bytes::from_static(b"Not Found"),
        head_only,
        None,
    )
}

fn sanitize_path(uri_path: &str) -> Option<PathBuf> {
    if uri_path.contains('\0') {
        return None;
    }
    let trimmed = uri_path.trim_start_matches('/');
    if trimmed.is_empty() {
        return Some(PathBuf::from("index.html"));
    }
    let mut out = PathBuf::new();
    for component in Path::new(trimmed).components() {
        match component {
            Component::Normal(part) => out.push(part),
            Component::CurDir => {}
            _ => return None,
        }
    }
    if out.as_os_str().is_empty() {
        Some(PathBuf::from("index.html"))
    } else {
        Some(out)
    }
}

fn content_type_for(path: &Path) -> &'static str {
    match path
        .extension()
        .and_then(|e| e.to_str())
        .map(|s| s.to_ascii_lowercase())
        .as_deref()
    {
        Some("html") => "text/html; charset=utf-8",
        Some("js" | "mjs") => "application/javascript; charset=utf-8",
        Some("css") => "text/css; charset=utf-8",
        Some("svg") => "image/svg+xml",
        Some("png") => "image/png",
        Some("jpg" | "jpeg") => "image/jpeg",
        Some("webp") => "image/webp",
        Some("ico") => "image/x-icon",
        Some("json") => "application/json; charset=utf-8",
        Some("txt") => "text/plain; charset=utf-8",
        Some("woff2") => "font/woff2",
        _ => "application/octet-stream",
    }
}

fn response_with_headers(
    status: StatusCode,
    content_type: &'static str,
    cache_control: &'static str,
    body: Bytes,
    head_only: bool,
    allow: Option<&'static str>,
) -> Response<Full<Bytes>> {
    let len = body.len();
    let mut builder = Response::builder()
        .status(status)
        .header(CONTENT_TYPE, content_type)
        .header(CACHE_CONTROL, cache_control)
        .header(CONTENT_LENGTH, len);
    if let Some(methods) = allow {
        builder = builder.header(ALLOW, methods);
    }
    for (name, value) in SECURITY_HEADERS {
        builder = builder.header(name, value);
    }
    let payload = if head_only { Bytes::new() } else { body };
    builder
        .body(Full::new(payload))
        .expect("valid static response")
}

#[cfg(test)]
mod tests {
    use super::*;
    use http_body_util::BodyExt;
    use std::fs;
    use std::time::{SystemTime, UNIX_EPOCH};

    fn make_fixture() -> (PathBuf, AppState) {
        let nanos = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_nanos();
        let dir = std::env::temp_dir().join(format!("hoie-kim-test-{nanos}"));
        fs::create_dir_all(dir.join("assets")).unwrap();
        fs::write(dir.join("index.html"), "<!doctype html><html>ok</html>").unwrap();
        fs::write(dir.join("assets/app-1234.js"), "console.log(1);").unwrap();
        let state = AppState::new(dir.clone()).unwrap();
        (dir, state)
    }

    async fn body_string(res: Response<Full<Bytes>>) -> String {
        let bytes = res.into_body().collect().await.unwrap().to_bytes();
        String::from_utf8(bytes.to_vec()).unwrap()
    }

    #[tokio::test]
    async fn health_returns_ok_json() {
        let (dir, state) = make_fixture();
        let res = route(&Method::GET, "/api/health", &state).await;
        assert_eq!(res.status(), StatusCode::OK);
        assert_eq!(res.headers()[CONTENT_TYPE], "application/json");
        assert_eq!(body_string(res).await, "{\"status\":\"ok\"}");
        let _ = fs::remove_dir_all(dir);
    }

    #[tokio::test]
    async fn head_health_returns_empty_body() {
        let (dir, state) = make_fixture();
        let res = route(&Method::HEAD, "/api/health", &state).await;
        assert_eq!(res.status(), StatusCode::OK);
        assert_eq!(body_string(res).await, "");
        let _ = fs::remove_dir_all(dir);
    }

    #[tokio::test]
    async fn root_serves_index_with_security_headers() {
        let (dir, state) = make_fixture();
        let res = route(&Method::GET, "/", &state).await;
        assert_eq!(res.status(), StatusCode::OK);
        assert_eq!(res.headers()[CACHE_CONTROL], "no-cache");
        assert_eq!(res.headers()["x-content-type-options"], "nosniff");
        assert_eq!(res.headers()["x-frame-options"], "DENY");
        assert!(body_string(res).await.contains("<html>ok</html>"));
        let _ = fs::remove_dir_all(dir);
    }

    #[tokio::test]
    async fn assets_get_immutable_cache_header() {
        let (dir, state) = make_fixture();
        let res = route(&Method::GET, "/assets/app-1234.js", &state).await;
        assert_eq!(res.status(), StatusCode::OK);
        assert_eq!(
            res.headers()[CACHE_CONTROL],
            "public, max-age=31536000, immutable"
        );
        assert_eq!(
            res.headers()[CONTENT_TYPE],
            "application/javascript; charset=utf-8"
        );
        let _ = fs::remove_dir_all(dir);
    }

    #[tokio::test]
    async fn path_traversal_is_blocked() {
        let (dir, state) = make_fixture();
        let res = route(&Method::GET, "/../../etc/passwd", &state).await;
        assert_eq!(res.status(), StatusCode::OK);
        let text = body_string(res).await;
        assert!(!text.contains("root:"));
        assert!(text.contains("<html>ok</html>"));
        let _ = fs::remove_dir_all(dir);
    }

    #[tokio::test]
    async fn missing_asset_and_unknown_api_return_404() {
        let (dir, state) = make_fixture();
        assert_eq!(
            route(&Method::GET, "/assets/missing.js", &state)
                .await
                .status(),
            StatusCode::NOT_FOUND
        );
        assert_eq!(
            route(&Method::GET, "/api/unknown", &state).await.status(),
            StatusCode::NOT_FOUND
        );
        let _ = fs::remove_dir_all(dir);
    }

    #[tokio::test]
    async fn post_is_rejected_with_405() {
        let (dir, state) = make_fixture();
        let res = route(&Method::POST, "/api/health", &state).await;
        assert_eq!(res.status(), StatusCode::METHOD_NOT_ALLOWED);
        assert_eq!(res.headers()[ALLOW], "GET, HEAD");
        let _ = fs::remove_dir_all(dir);
    }
}
