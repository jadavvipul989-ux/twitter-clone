import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (user) {
      const s = io('http://localhost:4000');
      s.emit('join', user._id);

      s.on('newFollower', (data) => {
        setNotifications((prev) => [
          { id: Date.now(), type: 'follow', ...data },
          ...prev,
        ]);
      });

      s.on('tweetLiked', (data) => {
        setNotifications((prev) => [
          { id: Date.now(), type: 'like', ...data },
          ...prev,
        ]);
      });

      s.on('newComment', (data) => {
        setNotifications((prev) => [
          { id: Date.now(), type: 'comment', ...data },
          ...prev,
        ]);
      });

      setSocket(s);
      return () => s.disconnect();
    }
  }, [user]);

  const clearNotifications = () => setNotifications([]);

  return (
    <SocketContext.Provider value={{ socket, notifications, clearNotifications }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
