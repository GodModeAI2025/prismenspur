"""Launch one isolated coturn 4.19 process for the browser test. No credential files."""
import errno
import json
import os
from pathlib import Path
import secrets
import socket
import subprocess
import sys
import tempfile
import threading
import time

root = Path(__file__).resolve().parents[1]
server = Path(os.environ["TURNSERVER"]).resolve()
loop = "127.0.0.1"

def free_ports():
    for _ in range(24):
        start = 18000 + secrets.randbelow(26000)
        held = []
        try:
            for n in range(start, start + 34):
                sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
                held.append(sock)
                sock.bind((loop, n))
            return start
        except OSError:
            continue
        finally:
            for sock in held:
                sock.close()
    raise RuntimeError("no local test range available")

def listeners(pid):
    result = subprocess.run(["lsof", "-nP", "-a", "-p", str(pid), "-i", "-Fn"],
                            capture_output=True, text=True, check=False)
    return [s[1:] for s in result.stdout.splitlines() if s.startswith("n")]

def run(directory):
    base = free_ports()
    user, password = secrets.token_hex(14), secrets.token_hex(24)
    fifo = directory / "test.conf"
    os.mkfifo(fifo, 0o600)
    config = f"user={user}:{password}\n"
    # coturn reads its configuration more than once. Only use an in-memory pipe.
    finished = threading.Event()
    def provide_config():
        while not finished.is_set():
            try:
                fd = os.open(fifo, os.O_WRONLY | os.O_NONBLOCK)
                with os.fdopen(fd, 'wb') as stream:
                    stream.write(config.encode())
            except OSError as err:
                if err.errno not in (errno.ENXIO, errno.EPIPE):
                    raise
            time.sleep(.01)
    writer = threading.Thread(target=provide_config, daemon=True)
    writer.start()
    proc = subprocess.Popen([str(server), "-c", str(fifo), "--log-file=/dev/null", "--no-stdout-log",
                             "--listening-ip=127.0.0.1", "--relay-ip=127.0.0.1", "--no-tcp", "--no-tls",
                             f"--listening-port={base}", f"--min-port={base+2}",f"--max-port={base+33}",
                             f"--pidfile={directory / 'server.pid'}", "--lt-cred-mech",
                             "--realm=prismenspur.invalid", "--relay-threads=1", "--no-tcp-relay",
                             "--allow-loopback-peers", "--no-multicast-peers", "--denied-peer-ip=0.0.0.0-255.255.255.255",
                             "--allowed-peer-ip=127.0.0.1"],
                            cwd=directory, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        for _ in range(45):
            time.sleep(.12)
            if proc.poll() is not None:
                raise RuntimeError("coturn failed to start")
            bindings = listeners(proc.pid)
            if bindings:
                if any(addr != f"{loop}:{base}" for addr in bindings):
                    raise RuntimeError("unexpected listener")
                break
        else:
            raise RuntimeError("coturn not listening")
        finished.set()
        writer.join(1)
        fifo.unlink()
        print("coturn listening on loopback only", base, "relay", base + 2, base + 33, flush=True)
        options = dict(urls=f"turn:{loop}:{base}?transport=udp", username=user, credential=password)
        result = subprocess.run(["node", "tests/net.cjs", *sys.argv[1:]], cwd=root, text=True,
                                input=json.dumps(options), env={**os.environ, "RELAY":"1", "SPLIT":"1"},
                                timeout=175, check=False)
        return result.returncode
    finally:
        finished.set()
        if proc.poll() is None:
            proc.terminate()
            try:
                proc.wait(timeout=4)
            except subprocess.TimeoutExpired:
                proc.kill()
                proc.wait()
        if listeners(proc.pid):
            raise RuntimeError("coturn listener still present")
        print("coturn stopped",flush=True)

if __name__ == "__main__":
    (root / ".tmp").mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=root / ".tmp") as temp:
        sys.exit(run(Path(temp)))
