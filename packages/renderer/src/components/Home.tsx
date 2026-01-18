// Home.tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import About from './About.tsx';
import Quit from './Quit.tsx';

interface HomeProps {
    userID: string;
    userName: string;
    setUserID: (id: string) => void;
    setUserName: (name: string) => void;
}

function Home({ userID, userName, setUserID, setUserName }: HomeProps) {
    const navigate = useNavigate();

    return (
        <div>
            <Quit 
                userID={userID}
                userName={userName}
                setUserID={setUserID}
                setUserName={setUserName}
            />
            <About 
                userID={userID}
                userName={userName}
                setUserID={setUserID}
                setUserName={setUserName}
            />
            <button onClick={() => navigate('/friends')}>
                Friends
            </button>
        </div>
    );
}

export default Home