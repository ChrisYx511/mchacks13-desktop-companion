import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface SignUpProps {
    userID: string;
    userName: string;
    setUserID: (id: string) => void;
    setUserName: (name: string) => void;
}

interface Account {
    username: string;
    pass: string;
}

type FormState = "typing" | "submitting" | "success" | "error" | "taken";

const BACKEND_URL = '';

function SignUp({ userID, userName, setUserID, setUserName }: SignUpProps) {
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

    const checkUnique = async (data: Account): Promise<boolean> => {
        const controller = new AbortController();
        try {
            const header = {
                "Content-Type": "application/json",
            };
            const response = await fetch(BACKEND_URL + "/find-account", {
                method: 'POST',
                body: JSON.stringify(data),
                headers: header,
                signal: controller.signal
            });
            
            const res = await response.json();
            
            if (res.length !== 0) {
                setState("taken");
                return false;
            }
            return true;
        } catch (err) {
            if (err instanceof Error && err.name !== 'AbortError') {
                setState("error");
            }
            return false;
        }
    };

    const addAccount = async (data: Account): Promise<void> => {
        try {
            const header = {
                "Content-Type": "application/json",
            };
            const response = await fetch(BACKEND_URL + "/add-account", {
                method: 'POST',
                body: JSON.stringify(data),
                headers: header
            });
            
            const result = await response.json();
            
            // Assuming the backend returns the user ID after successful account creation
            if (result.id) {
                setUserID(result.id);
                setUserName(data.username);
                setState("success");
                // Navigate to home or friends page after successful signup
                setTimeout(() => navigate('/'), 2000);
            }
        } catch (err) {
            setState("error");
        }
    };

    useEffect(() => {
        if (state === "submitting") {
            const data: Account = {
                username: account.username,
                pass: account.pass
            };
            
            const signUp = async () => {
                const isUnique = await checkUnique(data);
                if (!isUnique) return;
                await addAccount(data);
            };
            
            signUp();
        }
    }, [state]);

    return (
        <div className="form">
            <h1>Sign Up</h1>
            <input 
                type="text"
                placeholder="Username"
                disabled={state === "submitting"}
                onChange={handleChange} 
                name="username"
                value={account.username}
            />
            <input 
                type="password" 
                placeholder="Password"
                disabled={state === "submitting"}
                onChange={handleChange} 
                name="pass"
                value={account.pass}
            />
            <button onClick={handleClick}>
                Submit
            </button>
            {(state === "typing") && <p>Please create a Username and password. Your Username must be unique.</p>}
            {(state === "success") && <p>You have successfully created an account!</p>}
            {(state === "error") && <p>An error has occurred, please try again.</p>}
            {(state === "submitting") && <p>Processing...</p>}
            {(state === "taken") && <p>There already exists an account with that username</p>}
        </div>
    );
}

export default SignUp;