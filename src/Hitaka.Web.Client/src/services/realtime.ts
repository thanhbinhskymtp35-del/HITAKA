import { HubConnection, HubConnectionBuilder, HubConnectionState, LogLevel } from '@microsoft/signalr';

const hubUrl = import.meta.env.VITE_HUB_URL || 'http://localhost:5000/hubs/hitaka';

let connection: HubConnection | null = null;

export function getSignalRConnection(): HubConnection {
  if (!connection) {
    connection = new HubConnectionBuilder()
      .withUrl(hubUrl, {
        withCredentials: true,
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000, 20000])
      .configureLogging(LogLevel.None)
      .build();

    connection.onreconnecting(() => {
      console.log('[SignalR Client] Reconnecting...');
    });

    connection.onreconnected(() => {
      console.log('[SignalR Client] Reconnected.');
    });

    connection.onclose(() => {
      console.log('[SignalR Client] Closed.');
    });
  }
  return connection;
}

export async function startSignalR(): Promise<HubConnection> {
  const conn = getSignalRConnection();
  if (conn.state === HubConnectionState.Disconnected) {
    try {
      await conn.start();
      console.log('[SignalR Client] Connected to HitakaHub.');
    } catch (err) {
      console.warn('[SignalR Client] Retrying connection in 5s...', err);
      setTimeout(startSignalR, 5000);
    }
  }
  return conn;
}

export function onRealtimeEvent(event: string, callback: (data: any) => void): () => void {
  const conn = getSignalRConnection();
  conn.on(event, callback);

  return () => {
    conn.off(event, callback);
  };
}
