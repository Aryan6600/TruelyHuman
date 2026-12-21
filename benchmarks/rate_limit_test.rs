use std::io::{Read, Write};
use std::net::TcpStream;

fn get(path: &str) -> (u16, Option<String>) {
    let mut stream = TcpStream::connect("127.0.0.1:3000").expect("connect");
    stream.set_read_timeout(None).ok();
    write!(stream, "GET {} HTTP/1.0\r\nHost: localhost\r\n\r\n", path).expect("request");
    let mut response = Vec::new();
    stream.read_to_end(&mut response).ok();
    let text = String::from_utf8_lossy(&response);
    let status = text
        .split_whitespace()
        .nth(1)
        .and_then(|value| value.parse::<u16>().ok())
        .unwrap_or(0);
    let retry = text
        .lines()
        .find(|line| line.to_ascii_lowercase().starts_with("retry-after:"))
        .map(|line| line.trim().to_string());
    (status, retry)
}

fn main() {
    let mut app_200 = 0;
    let mut app_429 = 0;
    for _ in 0..20 {
        let (status, retry) = get("/login/");
        if status == 200 { app_200 += 1; }
        if status == 429 {
            app_429 += 1;
            if let Some(retry) = retry { println!("429 retry header: {}", retry); }
        }
    }

    let mut static_200 = 0;
    let mut static_429 = 0;
    for _ in 0..20 {
        let (status, _) = get("/static/README.txt");
        if status == 200 { static_200 += 1; }
        if status == 429 { static_429 += 1; }
    }

    println!("protected_route 200={} 429={}", app_200, app_429);
    println!("static_route 200={} 429={}", static_200, static_429);
}
