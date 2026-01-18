// About.tsx
import React from 'react';

interface AboutProps {
    userID: string;
    userName: string;
    setUserID: (id: string) => void;
    setUserName: (name: string) => void;
}

function About({ userID, userName, setUserID, setUserName }: AboutProps) {
    return (
        <div>
            <p>
                Some random bullshit text la la la
            </p>
        </div>
    );
}

export default About