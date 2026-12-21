use std::env;
use std::io::{Read, Write};
use std::net::{TcpStream, ToSocketAddrs};
use std::sync::{Arc, Barrier};
use std::thread;
use std::time::{Duration, Instant};

fn percentile(mut values: Vec<u128>, percentile: f64) -> u128 {
    values.sort_unstable();
    if values.is_empty() {
        return 0;
    }
    let index = ((percentile / 100.0) * (values.len() as f64 - 1.0)).ceil() as usize;
    values[index.min(values.len() - 1)]
}

fn request(host: &str, port: u16, path: &str) -> (bool, u128) {
    let start = Instant::now();
    let address = (host, port).to_socket_addrs();
    let mut stream = match address {
        Ok(mut addresses) => match addresses.find(|address| address.is_ipv4()) {
            Some(address) => match TcpStream::connect_timeout(&address, Duration::from_secs(10)) {
                Ok(stream) => stream,
                Err(_) => return (false, start.elapsed().as_millis()),
            },
            None => return (false, start.elapsed().as_millis()),
        },
        Err(_) => return (false, start.elapsed().as_millis()),
    };
    stream.set_read_timeout(Some(Duration::from_secs(10))).ok();
    stream.set_write_timeout(Some(Duration::from_secs(10))).ok();

    if stream.write_all(format!("GET {} HTTP/1.0\r\nHost: {}\r\n\r\n", path, host).as_bytes()).is_err() {
        return (false, start.elapsed().as_millis());
    }

    let mut response = Vec::new();
    let success = match stream.read_to_end(&mut response) {
        Ok(_) => {
            let head = String::from_utf8_lossy(&response);
            head.starts_with("HTTP/1.1 200") || head.starts_with("HTTP/1.0 200")
        }
        Err(_) => false,
    };
    (success, start.elapsed().as_millis())
}

fn main() {
    let args: Vec<String> = env::args().collect();
    if args.len() != 6 {
        eprintln!("usage: rust_load_test <host> <port> <path> <concurrency> <requests>");
        std::process::exit(2);
    }
    let host = args[1].clone();
    let port = args[2].parse::<u16>().expect("valid port");
    let path = args[3].clone();
    let concurrency = args[4].parse::<usize>().expect("valid concurrency");
    let requests = args[5].parse::<usize>().expect("valid requests");

    let barrier = Arc::new(Barrier::new(concurrency));
    let mut handles = Vec::new();
    let per_thread = requests / concurrency;
    let remainder = requests % concurrency;
    let overall_start = Instant::now();

    for thread_index in 0..concurrency {
        let barrier = Arc::clone(&barrier);
        let host = host.clone();
        let path = path.clone();
        let thread_requests = per_thread + usize::from(thread_index < remainder);
        handles.push(thread::spawn(move || {
            barrier.wait();
            let mut latencies = Vec::new();
            let mut successes = 0;
            for _ in 0..thread_requests {
                let (success, latency) = request(&host, port, &path);
                successes += usize::from(success);
                latencies.push(latency);
            }
            (latencies, successes)
        }));
    }

    let mut latencies = Vec::new();
    let mut successes = 0;
    for handle in handles {
        let (thread_latencies, thread_successes) = handle.join().expect("thread");
        latencies.extend(thread_latencies);
        successes += thread_successes;
    }
    let elapsed = overall_start.elapsed();
    let elapsed_seconds = elapsed.as_secs_f64();
    let throughput = if elapsed_seconds > 0.0 { successes as f64 / elapsed_seconds } else { 0.0 };
    println!(
        "concurrency={concurrency} requests={requests} successes={successes} elapsed_ms={} throughput_rps={:.2} p50_ms={} p95_ms={} p99_ms={} max_ms={}",
        elapsed.as_millis(),
        throughput,
        percentile(latencies.clone(), 50.0),
        percentile(latencies.clone(), 95.0),
        percentile(latencies.clone(), 99.0),
        latencies.iter().copied().max().unwrap_or(0)
    );
}
