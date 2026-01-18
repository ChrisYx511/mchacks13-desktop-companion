import React, { useState } from 'react';
import FriendList from './FriendList';
import ChatWindow from './ChatWindow';
import '../styles/FriendPage.css';

interface FriendPageProps {
  userID: string;
  userName: string;
  setUserID: (id: string) => void;
  setUserName: (name: string) => void;
}

function FriendPage({ userID, userName, setUserID, setUserName }: FriendPageProps) {
  const [selectedFriend, setSelectedFriend] = useState<{ id: string; name: string } | null>(null);

  return (
    <div className="friend-page">
      <div className="friends-panel">
        <FriendList
          userID={userID}
          userName={userName}
          setUserID={setUserID}
          setUserName={setUserName}
          onSelectFriend={setSelectedFriend}
        />
      </div>
      {selectedFriend && (
        <div className="chat-panel">
          <ChatWindow friendID={selectedFriend.id} friendName={selectedFriend.name} />
        </div>
      )}
    </div>
  );
}

export default FriendPage;