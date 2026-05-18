import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import './App.css';

// ===== Step 1: SERVER સાથે CONNECTION =====
// Backend સર્વર સાથે connection બનાવો
const socket = io('http://localhost:5000');

function App() {
  // ===== Step 2: STATE (ડેટા જે બદલી શકે) =====
  const [username, setUsername] = useState(''); // User નું નામ
  const [isLoggedIn, setIsLoggedIn] = useState(false); // Login થયો કે નહીં
  const [message, setMessage] = useState(''); // ટાઇપ કરતો મેસેજ
  const [messages, setMessages] = useState([]); // બધા મેસેજ

  // ===== Step 3: SOCKET LISTENER (SERVER પાસે સુનો) =====
  useEffect(() => {
    // જ્યારે server મેસેજ મોકલે ત્યારે આ function ચલશે
    socket.on('receive_message', (newMessage) => {
      // નવો મેસેજ list માં ઉમેરો
      setMessages((oldMessages) => [...oldMessages, newMessage]);
    });

    // Cleanup: component હટતાં listener દૂર કરો
    return () => socket.off('receive_message');
  }, []); // એક જ વાર setup કરો

  // ===== Step 4: LOGIN FUNCTION =====
  const handleLogin = (event) => {
    event.preventDefault(); // Page refresh થશે નહીં
    
    if (username.trim()) { // જો નામ ખાલી નથી
      setIsLoggedIn(true); // Login state બદલો
    }
  };

  // ===== Step 5: SEND MESSAGE FUNCTION =====
  const sendMessage = (event) => {
    event.preventDefault(); // Page refresh થશે નહીં
    
    // Message ખાલી નથી તો જ મોકલો
    if (message.trim()) {
      // મેસેજ object બનાવો
      const msgData = {
        author: username,
        message: message,
        time: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit'
        }),
      };

      // SERVER ને મોકલો
      socket.emit('send_message', msgData);

      // Input clear કરો
      setMessage('');
    }
  };

  // ===== Step 6: LOGIN SCREEN =====
  if (!isLoggedIn) {
    return (
      <div className="login-container">
        <h2>💬 ચેટ એપ માં આવો</h2>
        <form onSubmit={handleLogin}>
          <input
            type="text"
            placeholder="તમારું નામ લખો..."
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <button type="submit">વધો</button>
        </form>
      </div>
    );
  }

  // ===== Step 7: CHAT SCREEN =====
  return (
    <div className="chat-window">
      {/* ===== HEADER ===== */}
      <div className="chat-header">
        <h3>🌍 લાઇવ ચેટ - {username} તરીકે</h3>
      </div>

      {/* ===== MESSAGES DISPLAY ===== */}
      <div className="chat-body">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`message ${msg.author === username ? 'you' : 'other'}`}
          >
            <div className="message-content">
              <p>{msg.message}</p>
            </div>
            <div className="message-meta">
              <span>{msg.time}</span> • <strong>{msg.author}</strong>
            </div>
          </div>
        ))}
      </div>

      {/* ===== MESSAGE INPUT ===== */}
      <form onSubmit={sendMessage} className="chat-footer">
        <input
          type="text"
          placeholder="મેસેજ લખો..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <button type="submit">મોકલો</button>
      </form>
    </div>
  );
}

export default App;

