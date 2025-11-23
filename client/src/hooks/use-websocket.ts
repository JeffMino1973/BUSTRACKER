import { useEffect, useRef, useState } from "react";
import { queryClient } from "@/lib/queryClient";

interface LocationUpdateMessage {
  type: "location_update";
  payload: {
    busId: string;
    lat: number;
    lng: number;
    speed: number;
    heading: number;
    timestamp: string;
  };
}

export function useWebSocket() {
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log("WebSocket connected");
      setIsConnected(true);
    };

    ws.onmessage = (event) => {
      try {
        const message: LocationUpdateMessage = JSON.parse(event.data);
        
        if (message.type === "location_update") {
          queryClient.invalidateQueries({ queryKey: ["/api/bus-locations"] });
          queryClient.invalidateQueries({ queryKey: ["/api/buses"] });
        }
      } catch (error) {
        console.error("WebSocket message error:", error);
      }
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    ws.onclose = () => {
      console.log("WebSocket disconnected");
      setIsConnected(false);
    };

    return () => {
      ws.close();
    };
  }, []);

  return { isConnected, ws: wsRef.current };
}
