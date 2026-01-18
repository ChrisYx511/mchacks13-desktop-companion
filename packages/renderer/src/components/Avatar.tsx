// Avatar.tsx
import React from 'react';

interface AvatarProps {
    name: string;
    id: string;
    userID: string;
    userName: string;
    setUserID: (id: string) => void;
    setUserName: (name: string) => void;
}

function Avatar({ name, id, userID, userName, setUserID, setUserName }: AvatarProps) {
    return (
        <div>
            <h2>name: {name}</h2>
            <h2>id: {id}</h2>
        </div>
    );
}

export default Avatar;