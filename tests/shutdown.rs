use hoie_kim::{handle_request, AppState};
use hyper::server::conn::http1::Builder;
use hyper::service::service_fn;
use hyper_util::rt::TokioIo;
use hyper_util::server::graceful::GracefulShutdown;
use std::fs;
use std::io::{Read, Write};
use std::net::{SocketAddr, TcpStream as StdTcpStream};
use std::sync::Arc;
use std::time::Duration;
use tokio::net::TcpListener;
use tokio::sync::oneshot;

fn make_temp_state() -> (std::path::PathBuf, Arc<AppState>) {
    let nanos = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap()
        .as_nanos();
    let dir = std::env::temp_dir().join(format!("hoie-kim-shutdown-test-{nanos}"));
    fs::create_dir_all(dir.join("assets")).unwrap();
    fs::write(dir.join("index.html"), "<!doctype html><html>ok</html>").unwrap();
    let state = Arc::new(AppState::new(dir.clone()).unwrap());
    (dir, state)
}

#[tokio::test]
async fn test_graceful_shutdown_drains_in_flight_connection() {
    let (dir, state) = make_temp_state();

    let listener = TcpListener::bind("127.0.0.1:0").await.expect("bind");
    let addr: SocketAddr = listener.local_addr().expect("local_addr");

    let (shutdown_tx, shutdown_rx) = oneshot::channel();
    let (accepted_tx, accepted_rx) = oneshot::channel();
    let graceful = Arc::new(GracefulShutdown::new());

    let server_handle = {
        let graceful = Arc::clone(&graceful);
        tokio::spawn(async move {
            let mut shutdown_rx = shutdown_rx;
            let mut accepted_tx = Some(accepted_tx);
            loop {
                tokio::select! {
                    _ = &mut shutdown_rx => {
                        break;
                    }
                    accepted = listener.accept() => {
                        let Ok((stream, _)) = accepted else {
                            continue;
                        };
                        let state = Arc::clone(&state);
                        let io = TokioIo::new(stream);
                        let service = service_fn(move |req| handle_request(req, Arc::clone(&state)));
                        let conn = Builder::new().serve_connection(io, service);
                        let conn = graceful.watch(conn);
                        tokio::spawn(async move {
                            let _ = conn.await;
                        });
                        if let Some(tx) = accepted_tx.take() {
                            let _ = tx.send(());
                        }
                    }
                }
            }
        })
    };

    // Connect to server using std TcpStream
    let mut client = StdTcpStream::connect(addr).expect("connect");
    client
        .set_read_timeout(Some(Duration::from_secs(5)))
        .expect("set_read_timeout");

    // Write request
    client
        .write_all(b"GET /api/health HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n")
        .expect("write");

    // Wait until server has accepted the connection
    accepted_rx.await.expect("accepted");

    // Signal shutdown while request is in flight
    let _ = shutdown_tx.send(());
    let _ = server_handle.await;

    // Gracefully drain
    tokio::select! {
        _ = Arc::into_inner(graceful).unwrap().shutdown() => {}
        _ = tokio::time::sleep(Duration::from_secs(5)) => {
            panic!("timed out waiting for graceful shutdown");
        }
    }

    // Read response from client
    let mut response = Vec::new();
    client.read_to_end(&mut response).expect("read response");
    let res_str = String::from_utf8_lossy(&response);

    assert!(
        res_str.starts_with("HTTP/1.1 200 OK"),
        "expected 200 OK, got: {res_str}"
    );
    assert!(
        res_str.contains("{\"status\":\"ok\"}"),
        "expected status ok in body, got: {res_str}"
    );

    let _ = fs::remove_dir_all(dir);
}
