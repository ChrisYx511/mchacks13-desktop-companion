// FriendList.tsx (renamed from Friends)
import React, { useState, useEffect } from 'react';
import Avatar from './Avatar.tsx';

interface Friend {
    id: string;
    name: string;
}

interface FriendsResponse {
    friends: Friend[];
}

interface FriendListProps {
    userID: string;
    userName: string;
    setUserID: (id: string) => void;
    setUserName: (name: string) => void;
}

const BACKEND_URL = ''

function FriendList({ userID, userName, setUserID, setUserName }: FriendListProps) {
    const [friends, setFriends] = useState<Friend[]>([]);

    const fetchFriends = async () => {
        const controller = new AbortController();
        try {
            const header = {
                "Content-Type": "application/json"
            }
            const response = await fetch(BACKEND_URL + '/user/friends', {
                method: 'GET',
                headers: header,
                signal: controller.signal
            });
            
            const data: FriendsResponse = await response.json();
            
            // Parse the response into the format you need
            const friendArray = data.friends.map(friend => ({
                id: friend.id,
                name: friend.name
            }));
            
            setFriends(friendArray);
        } catch (err) {
            if (err instanceof Error && err.name !== 'AbortError') {
                console.log(err);
            }
        }
    };

    useEffect(() => {
        fetchFriends();
    }, [])

    return (
        <div>
            <h1>Friend List:</h1>
            <div>
                {friends.map((friend) => (
                    <div key={friend.id}>
                        <Avatar 
                            name={friend.name} 
                            id={friend.id}
                            userID={userID}
                            userName={userName}
                            setUserID={setUserID}
                            setUserName={setUserName}
                        />
                    </div>
                ))} 
            </div>
        </div>
    );
}

export default FriendList