import { useState } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import './App.css';
import Home from './components/Home.tsx';
import Friends from './components/FriendPage.tsx';
import SignUp from './components/SignUp';
import LogIn from './components/LogIn';

function App() {

  const [userID, setUserID] = useState('');
  const [userName, setUserName] = useState('');

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-100">
        <Routes>
          <Route path="/" element={<Home userID={userID} userName={userName} setUserID={setUserID} setUserName={setUserName} />} />
          <Route path="/friends" element={<Friends userID={userID} userName={userName} setUserID={setUserID} setUserName={setUserName} />} />
          <Route path='/sign-up' element={<SignUp userID={userID} userName={userName} setUserID={setUserID} setUserName={setUserName} />} />
          <Route path='/log-in' element={<LogIn userID={userID} userName={userName} setUserID={setUserID} setUserName={setUserName} />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}

export default App
