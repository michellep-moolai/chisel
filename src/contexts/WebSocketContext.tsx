import React, { createContext, useContext, useEffect, useState } from 'react';
import { webSocketService, WebSocketService } from '../services/WebSocketService';

const WebSocketContext = createContext<WebSocketService>(webSocketService);
const WebSocketStatusContext = createContext<boolean>(false);

export const WebSocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        const onStatusChange = (status: boolean) => setIsConnected(status);
        webSocketService.addStatusListener(onStatusChange);
        return () => webSocketService.removeStatusListener(onStatusChange);
    }, []);

    return (
        <WebSocketContext.Provider value={webSocketService}>
            <WebSocketStatusContext.Provider value={isConnected}>
                {children}
            </WebSocketStatusContext.Provider>
        </WebSocketContext.Provider>
    );
};

export const useWebSocket = () => {
    return useContext(WebSocketContext);
};

export const useWebSocketStatus = () => {
    return useContext(WebSocketStatusContext);
};

export const useWebSocketListener = (callback: (data: any) => void) => {
    const ws = useWebSocket();

    useEffect(() => {
        const unsubscribe = ws.subscribe(callback);
        return () => {
            unsubscribe();
        };
    }, [ws, callback]);
};
