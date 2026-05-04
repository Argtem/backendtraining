import { useEffect, useState, useRef, useCallback } from 'react';
import { getRooms, createRoom, getMessages } from '../api/chats';

interface Room { id: number; name: string; }
interface Message { id: number; text: string; author: { id: number; username: string }; createdAt: string; }

const ChatPage = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newRoomName, setNewRoomName] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<WebSocket | null>(null);

  const fetchRooms = useCallback(async () => {
    try { const res = await getRooms(); setRooms(res.data); } catch (err) { console.error(err); }
  }, []);

  const fetchMessages = useCallback(async (roomId: number) => {
    try { const res = await getMessages(roomId); setMessages(res.data); } catch (err) { console.error(err); }
  }, []);

  // Подключение к WebSocket при выборе комнаты
  useEffect(() => {
    if (!selectedRoom) return;
    
    // Закрываем предыдущее соединение
    wsRef.current?.close();

    const ws = new WebSocket('ws://localhost:3000');
    wsRef.current = ws;

    ws.onopen = () => {
      ws.send(JSON.stringify({ type: 'join', roomId: selectedRoom.id }));
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'new_message') {
        setMessages(prev => [...prev, data.message]);
      }
    };

    ws.onclose = () => {};
    return () => { ws.close(); };
  }, [selectedRoom?.id]);

  // Прокрутка вниз при новых сообщениях
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleCreateRoom = async () => {
    if (!newRoomName.trim()) return;
    try { await createRoom(newRoomName); setNewRoomName(''); fetchRooms(); } catch (err: any) { alert(err.response?.data?.error); }
  };

  const handleSend = async () => {
    if (!newMessage.trim() || !selectedRoom) return;
    try {
      // Отправляем через REST, сервер сам разошлёт по WebSocket
      await fetch(`http://localhost:3000/api/chats/rooms/${selectedRoom.id}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ text: newMessage }),
      });
      setNewMessage('');
      // Не нужно добавлять вручную, WebSocket обновит список
    } catch (err: any) {
      alert('Ошибка отправки');
    }
  };

  useEffect(() => { fetchRooms(); }, [fetchRooms]);

  return (
    <div style={{ display: 'flex', height: '80vh' }}>
      <div style={{ width: '30%', borderRight: '1px solid #ccc', padding: '1rem' }}>
        <h3>Комнаты</h3>
        <input value={newRoomName} onChange={e => setNewRoomName(e.target.value)} placeholder="Название" />
        <button onClick={handleCreateRoom}>Создать</button>
        <ul>
          {rooms.map(room => (
            <li key={room.id} onClick={() => { setSelectedRoom(room); fetchMessages(room.id); }}
                style={{ cursor: 'pointer', fontWeight: selectedRoom?.id === room.id ? 'bold' : 'normal' }}>
              {room.name}
            </li>
          ))}
        </ul>
      </div>
      <div style={{ width: '70%', display: 'flex', flexDirection: 'column', padding: '1rem' }}>
        {selectedRoom ? (
          <>
            <h3>{selectedRoom.name}</h3>
            <div style={{ flex: 1, overflowY: 'auto', border: '1px solid #eee', padding: '0.5rem' }}>
              {messages.map(msg => (
                <div key={msg.id} style={{ marginBottom: '0.5rem' }}>
                  <strong>{msg.author.username}</strong>: {msg.text}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            <div style={{ marginTop: '0.5rem' }}>
              <input value={newMessage} onChange={e => setNewMessage(e.target.value)}
                     onKeyDown={e => e.key === 'Enter' && handleSend()} placeholder="Сообщение..." style={{ width: '80%' }} />
              <button onClick={handleSend} style={{ marginLeft: '0.5rem' }}>Отправить</button>
            </div>
          </>
        ) : <p>Выберите комнату</p>}
      </div>
    </div>
  );
};

export default ChatPage;