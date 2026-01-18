import React, { useState, useEffect, createContext, useContext, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

interface LogInProps {
    userID: string;
    userName: string;
    setUserID: (id: string) => void;
    setUserName: (name: string) => void;
}

interface Account {
    username: string;
    pass: string;
}

interface AccountResponse {
    id: string;
    username: string;
    pass: string;
}

type FormState = "typing" | "submitting" | "success" | "error" | "fail";

const BACKEND_URL = '';

function LogIn({ userID, userName, setUserID, setUserName }: LogInProps) {
    const [account, setAccount] = useState<Account>({ username: "", pass: "" });
    const [state, setState] = useState<FormState>("typing");
    const navigate = useNavigate();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setAccount(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleClick = async (e: React.FormEvent) => {
        e.preventDefault();
        setState("submitting");
    };

    const matchAccount = async (data: Account): Promise<boolean> => {
        const controller = new AbortController();
        try {
            const header = {
                "Content-Type": "application/json"
            };
            const response = await fetch(BACKEND_URL + '/find-account', {
                method: 'POST',
                body: JSON.stringify(data),
                headers: header,
                signal: controller.signal
            });

            const res: AccountResponse[] = await response.json();

            if (res.length === 0) {
                setState("fail");
                return false;
            } else if ((res[0].username === account.username) && (res[0].pass === account.pass)) {
                // Set user ID and name on successful login
                setUserID(res[0].id);
                setUserName(res[0].username);
                return true;
            } else {
                setState("fail");
                return false;
            }
        } catch (err) {
            if (err instanceof Error && err.name !== 'AbortError') {
                setState("error");
            }
            return false;
        }
    };

    useEffect(() => {
        if (state === "submitting") {
            const data: Account = {
                username: account.username,
                pass: account.pass
            };
            
            const logIn = async () => {
                const matched = await matchAccount(data);
                if (!matched) return;
                setState("success");
            };
            
            logIn();
        } else if (state === "success") {
            // Navigate to home page after successful login
            setTimeout(() => navigate("/"), 1500);
        }
    }, [state]);

    return (
        <div className="form">
            <h1>Log In</h1>
            <input 
                type="text"
                value={account.username}
                placeholder="Username"
                disabled={state === "submitting"}
                onChange={handleChange} 
                name="username"
            />
            <input 
                type="password"
                value={account.pass}
                placeholder="Password"
                disabled={state === "submitting"}
                onChange={handleChange} 
                name="pass"
            />
            <button onClick={handleClick}>
                Submit
            </button>
            {(state === "typing") && <p>Please type in your Username and password.</p>}
            {(state === "fail") && <p>Incorrect username or password.</p>}
            {(state === "success") && <p>Successful login!</p>}
            {(state === "submitting") && <p>Processing...</p>}
            {(state === "error") && <p>An error has occurred, please try again.</p>}
        </div>
    );
}

export default LogIn;