// Quit.tsx
import React from 'react';

interface QuitProps {
    userID: string;
    userName: string;
    setUserID: (id: string) => void;
    setUserName: (name: string) => void;
}

function Quit({ userID, userName, setUserID, setUserName }: QuitProps) {
    const handleClose = () => {
        if (window.electron && window.electron.closeApp) {
          window.electron.closeApp();
        } else if (window.require) {
          // Alternative method using require (if available)
          const { remote } = window.require('electron');
          const win = remote.getCurrentWindow();
          win.close();
        } else {
          console.warn('Not running in Electron environment');
          // Fallback for testing in browser
          window.close();
        }
    }

    return (
        <div>
          <button onClick={handleClose}>
            Close App
          </button>
        </div>
    );
}

export default Quit