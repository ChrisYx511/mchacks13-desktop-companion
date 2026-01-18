import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './App.css';
import { WebSocketProvider } from './context/WebSocketContext';
import Home from './components/Home';
import Friends from './components/FriendPage';
import SignUp from './components/SignUp';
import LogIn from './components/LogIn';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  const [userID, setUserID] = useState('');
  const [userName, setUserName] = useState('');

  return (
    <BrowserRouter>
      <WebSocketProvider userID={userID} userName={userName}>
        <div className="app-container">
          <Routes>
            <Route path="/log-in" element={<LogIn userID={userID} userName={userName} setUserID={setUserID} setUserName={setUserName} />} />
            <Route path="/sign-up" element={<SignUp userID={userID} userName={userName} setUserID={setUserID} setUserName={setUserName} />} />
            
            <Route
              path="/"
              element={
                <ProtectedRoute userID={userID} userName={userName}>
                  <Home userID={userID} userName={userName} setUserID={setUserID} setUserName={setUserName} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/friends"
              element={
                <ProtectedRoute userID={userID} userName={userName}>
                  <Friends userID={userID} userName={userName} setUserID={setUserID} setUserName={setUserName} />
                </ProtectedRoute>
              }
            />
          </Routes>
        </div>
      </WebSocketProvider>
    </BrowserRouter>
  );
}

export default App;