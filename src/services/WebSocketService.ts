type WebSocketListener = (data: any) => void;

export class WebSocketService {
    private listeners: WebSocketListener[] = [];
    private socket: WebSocket | null = null;
    private isConnected: boolean = false;
    private reconnectTimer: NodeJS.Timeout | null = null;

    private statusListeners: ((isConnected: boolean) => void)[] = [];

    constructor() {
        this.connect();
    }

    addStatusListener(listener: (isConnected: boolean) => void) {
        this.statusListeners.push(listener);
        listener(this.isConnected); // Send current status immediately
    }

    removeStatusListener(listener: (isConnected: boolean) => void) {
        this.statusListeners = this.statusListeners.filter(l => l !== listener);
    }

    private notifyStatus(isConnected: boolean) {
        this.statusListeners.forEach(l => l(isConnected));
    }

    private connect() {
        // Prevent multiple connections
        if (this.socket && (this.socket.readyState === WebSocket.OPEN || this.socket.readyState === WebSocket.CONNECTING)) {
            return;
        }

        try {
            this.socket = new WebSocket('ws://localhost:8081');

            this.socket.onopen = () => {
                console.log('WebSocket Connected (Waiting for Handshake)');

                // Send Handshake
                const handshake = {
                    type: "handshake",
                    data: {
                        client_id: "client_" + Math.random().toString(36).substr(2, 9),
                        role: window.location.pathname.includes("admin") ? "admin" : "evaluator",
                        metadata: {
                            userAgent: navigator.userAgent
                        }
                    }
                };
                this.socket?.send(JSON.stringify(handshake));
            };

            this.socket.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    console.log('[WS RECV]', data);

                    if (data.type === "handshake_ack") {
                        console.log("Handshake Accepted!");
                        this.isConnected = true;
                        this.notifyStatus(true);
                        if (this.reconnectTimer) {
                            clearTimeout(this.reconnectTimer);
                            this.reconnectTimer = null;
                        }
                        return;
                    }

                    this.notifyListeners(data);
                } catch (e) {
                    console.error('Failed to parse WS message', e);
                }
            };

            this.socket.onclose = () => {
                console.log('WebSocket Disconnected');
                this.isConnected = false;
                this.notifyStatus(false);
                this.attemptReconnect();
            };

            this.socket.onerror = (error) => {
                console.error('WebSocket Error', error);
            };

        } catch (e) {
            console.error('Failed to connect to WebSocket', e);
            this.attemptReconnect();
        }
    }

    private attemptReconnect() {
        if (!this.reconnectTimer) {
            this.reconnectTimer = setTimeout(() => {
                console.log('Attempting to reconnect...');
                this.connect();
            }, 3000);
        }
    }

    subscribe(listener: WebSocketListener) {
        this.listeners.push(listener);
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }

    send(event: string, payload: any) {
        if (this.socket && this.isConnected) {
            const message = JSON.stringify({ event, payload });
            console.log(`[WS SEND] ${event}:`, payload);
            this.socket.send(message);
        } else {
            console.warn("WebSocket not connected, message dropped:", event);
        }
    }

    private notifyListeners(data: any) {
        this.listeners.forEach(listener => listener(data));
    }

    login(email: string, password: string): Promise<any> {
        return new Promise((resolve, reject) => {
            if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
                reject("WebSocket not connected");
                return;
            }

            const handler = (data: any) => {
                if (data.type === "login_success") {
                    unsubscribe();
                    resolve(data.data);
                } else if (data.type === "login_failed") {
                    unsubscribe();
                    reject(data.reason);
                }
            };

            const unsubscribe = this.subscribe(handler);

            this.socket.send(JSON.stringify({
                type: "login",
                data: { email, password }
            }));
        });
    }
}

export const webSocketService = new WebSocketService();
