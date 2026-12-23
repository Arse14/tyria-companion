//! Serveur HTTP local minimal : un fil par connexion.
//!
//! Remplace tiny_http, dont la réserve de fils laissait parfois une connexion sans réponse quand le moteur en ouvrait
//! plusieurs d'un coup au démarrage (page bloquée ou incomplète). Ne sert que le moteur, sur 127.0.0.1.

use std::io::{BufRead, BufReader, Read, Write};
use std::net::{TcpListener, TcpStream};
use std::sync::Arc;

/// Taille maximale des en-têtes et du corps d'une requête.
const MAX_HEAD: u64 = 64 * 1024;
const MAX_BODY: u64 = 64 * 1024 * 1024;

pub struct Request {
    pub method: String,
    pub url: String,
    pub body: String,
}

pub struct Response {
    status: u16,
    headers: Vec<(&'static str, String)>,
    body: Vec<u8>,
}

impl Response {
    pub fn new(body: impl Into<Vec<u8>>) -> Response {
        Response { status: 200, headers: Vec::new(), body: body.into() }
    }
    pub fn empty(status: u16) -> Response {
        Response { status, headers: Vec::new(), body: Vec::new() }
    }
    pub fn with_header(mut self, k: &'static str, v: impl Into<String>) -> Response {
        self.headers.push((k, v.into()));
        self
    }
}

/// Accepte les connexions dans un fil à part et répond avec `handle`.
pub fn serve(listener: TcpListener, handle: impl Fn(Request) -> Response + Send + Sync + 'static) {
    let handle = Arc::new(handle);
    std::thread::spawn(move || {
        for stream in listener.incoming() {
            match stream {
                Ok(s) => {
                    let handle = handle.clone();
                    std::thread::spawn(move || {
                        let _ = connection(s, &*handle);
                    });
                }
                // erreur passagère (trop de connexions…) : on évite de tourner à vide
                Err(_) => std::thread::sleep(std::time::Duration::from_millis(10)),
            }
        }
    });
}

/// Répond aux requêtes d'une connexion jusqu'à sa fermeture.
fn connection(stream: TcpStream, handle: &impl Fn(Request) -> Response) -> std::io::Result<()> {
    stream.set_nodelay(true)?;
    let mut out = stream.try_clone()?;
    let mut input = BufReader::new(stream);
    loop {
        let (req, close) = match read_request(&mut input)? {
            Read1::Closed => return Ok(()),
            Read1::Bad(status) => return write_response(&mut out, Response::empty(status), true, false),
            Read1::Request(req, close) => (req, close),
        };
        let head_only = req.method == "HEAD";
        write_response(&mut out, handle(req), close, head_only)?;
        if close {
            return Ok(());
        }
    }
}

enum Read1 {
    Closed,
    Bad(u16),
    Request(Request, bool),
}

fn read_request(input: &mut impl BufRead) -> std::io::Result<Read1> {
    let mut head = input.by_ref().take(MAX_HEAD);
    let mut line = String::new();
    if head.read_line(&mut line)? == 0 {
        return Ok(Read1::Closed);
    }
    let mut parts = line.split_whitespace();
    let (Some(method), Some(url), Some(version)) = (parts.next(), parts.next(), parts.next()) else {
        return Ok(Read1::Bad(400));
    };
    let (method, url) = (method.to_string(), url.to_string());
    let mut close = version != "HTTP/1.1";
    let mut len = 0u64;
    loop {
        line.clear();
        if head.read_line(&mut line)? == 0 {
            return Ok(Read1::Bad(400)); // connexion coupée ou en-têtes trop longs
        }
        let l = line.trim_end();
        if l.is_empty() {
            break;
        }
        let Some((k, v)) = l.split_once(':') else { return Ok(Read1::Bad(400)) };
        let v = v.trim();
        if k.eq_ignore_ascii_case("content-length") {
            match v.parse() {
                Ok(n) => len = n,
                Err(_) => return Ok(Read1::Bad(400)),
            }
        } else if k.eq_ignore_ascii_case("transfer-encoding") {
            return Ok(Read1::Bad(501)); // le moteur envoie toujours la taille
        } else if k.eq_ignore_ascii_case("connection") && v.eq_ignore_ascii_case("close") {
            close = true;
        }
    }
    if len > MAX_BODY {
        return Ok(Read1::Bad(413));
    }
    let mut body = Vec::new();
    input.by_ref().take(len).read_to_end(&mut body)?;
    if (body.len() as u64) < len {
        return Ok(Read1::Closed);
    }
    Ok(Read1::Request(Request { method, url, body: String::from_utf8_lossy(&body).into_owned() }, close))
}

fn write_response(out: &mut impl Write, r: Response, close: bool, head_only: bool) -> std::io::Result<()> {
    let reason = match r.status {
        200 => "OK",
        400 => "Bad Request",
        404 => "Not Found",
        413 => "Content Too Large",
        501 => "Not Implemented",
        _ => "",
    };
    let mut buf = format!("HTTP/1.1 {} {reason}\r\nContent-Length: {}\r\n", r.status, r.body.len()).into_bytes();
    for (k, v) in &r.headers {
        buf.extend_from_slice(format!("{k}: {v}\r\n").as_bytes());
    }
    if close {
        buf.extend_from_slice(b"Connection: close\r\n");
    }
    buf.extend_from_slice(b"\r\n");
    if !head_only {
        buf.extend_from_slice(&r.body);
    }
    out.write_all(&buf)?;
    out.flush()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn start() -> std::net::SocketAddr {
        let l = TcpListener::bind("127.0.0.1:0").unwrap();
        let addr = l.local_addr().unwrap();
        serve(l, |r| Response::new(format!("{} {} {}", r.method, r.url, r.body)).with_header("X-Test", "1"));
        addr
    }

    fn ask(s: &mut TcpStream, req: &str) -> String {
        s.set_read_timeout(Some(std::time::Duration::from_secs(5))).unwrap();
        s.write_all(req.as_bytes()).unwrap();
        let mut input = BufReader::new(s);
        let (mut head, mut len) = (String::new(), 0);
        loop {
            let mut l = String::new();
            input.read_line(&mut l).unwrap();
            if let Some(n) = l.strip_prefix("Content-Length: ") {
                len = n.trim().parse().unwrap();
            }
            if l == "\r\n" || l.is_empty() {
                break;
            }
            head.push_str(&l);
        }
        let mut body = vec![0; if req.starts_with("HEAD") { 0 } else { len }];
        input.read_exact(&mut body).unwrap();
        head + &String::from_utf8(body).unwrap()
    }

    /// Des connexions ouvertes sans rien envoyer ne doivent jamais faire attendre les autres.
    #[test]
    fn connexions_muettes_ne_bloquent_pas() {
        let addr = start();
        let _mute: Vec<_> = (0..12).map(|_| TcpStream::connect(addr).unwrap()).collect();
        let all: Vec<_> = (0..40)
            .map(|i| std::thread::spawn(move || ask(&mut TcpStream::connect(addr).unwrap(), &format!("GET /{i} HTTP/1.1\r\n\r\n"))))
            .collect();
        for (i, t) in all.into_iter().enumerate() {
            assert!(t.join().unwrap().ends_with(&format!("GET /{i} ")));
        }
    }

    #[test]
    fn requetes_successives_et_erreurs() {
        let addr = start();
        let mut s = TcpStream::connect(addr).unwrap();
        assert!(ask(&mut s, "POST /invoke HTTP/1.1\r\ncontent-length: 5\r\n\r\nh\u{e9}ho").ends_with("POST /invoke h\u{e9}ho"));
        assert!(ask(&mut s, "HEAD /a HTTP/1.1\r\n\r\n").contains("Content-Length: 8"));
        assert!(ask(&mut s, "GET /b HTTP/1.1\r\n\r\n").ends_with("GET /b "));
        let mut s = TcpStream::connect(addr).unwrap();
        assert!(ask(&mut s, "GET / HTTP/1.1\r\nTransfer-Encoding: chunked\r\n\r\n").starts_with("HTTP/1.1 501"));
    }
}
