"""Development server launcher.

Binds to 0.0.0.0 so a phone running Expo Go on the same network can reach the API.
"""

import socket

import uvicorn


def lan_ip() -> str:
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        sock.connect(("8.8.8.8", 80))
        return sock.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        sock.close()


if __name__ == "__main__":
    ip = lan_ip()
    print("Todo API starting")
    print(f"  local:   http://127.0.0.1:8000")
    print(f"  network: http://{ip}:8000")
    print(f"  docs:    http://{ip}:8000/docs")
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
