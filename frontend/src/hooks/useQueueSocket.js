import { useEffect } from "react";
import { io } from "socket.io-client";

/**
 * Subscribes to queue updates for a specific doctor and invokes onUpdate
 * whenever the queue changes or the client joins the room.
 */
export const useQueueSocket = (doctorId, onUpdate) => {
    useEffect(() => {
        if (!doctorId) return;
        const socket = io({ withCredentials: true, autoConnect: false });
        socket.on("connect", () => {
            socket.emit("queue:join", doctorId);
            onUpdate();
        });
        socket.on("queue:update", () => onUpdate());
        socket.connect();

        return () => {
            socket.disconnect();
        };
    }, [doctorId, onUpdate]);
};
