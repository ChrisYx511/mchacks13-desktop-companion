// FriendPage.tsx
import React, { useState, useEffect } from 'react';
import FriendList from './FriendList.tsx';

interface FriendPageProps {
    userID: string;
    userName: string;
    setUserID: (id: string) => void;
    setUserName: (name: string) => void;
}

function FriendPage({ userID, userName, setUserID, setUserName }: FriendPageProps) {
    return (
        <div>
            <h1>Friend List:</h1>
            <div>
                <FriendList 
                    userID={userID}
                    userName={userName}
                    setUserID={setUserID}
                    setUserName={setUserName}
                />
            </div>
        </div>
    );
}

export default FriendPage