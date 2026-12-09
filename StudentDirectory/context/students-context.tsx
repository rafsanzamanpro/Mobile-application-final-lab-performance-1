// context/students-context.tsx

import React, { createContext, useContext, useEffect, useReducer, useState } from "react";
import { api } from "../services/api";
import { StudentsAction, StudentsState, studentsReducer } from "./students-reducer";

interface StudentsContextValue {
    students: StudentsState;
    dispatch: React.Dispatch<StudentsAction>;
    isLoading: boolean;
    error: string | null;
}

const StudentsContext = createContext<StudentsContextValue | null>(null);

interface StudentsProviderProps {
    children: React.ReactNode;
}

export function StudentsProvider({ children }: StudentsProviderProps) {
    const [students, dispatch] = useReducer(studentsReducer, []);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        api.get<StudentsState>("/students")
            .then(({ data }) => {
                dispatch({ type: "LOAD", payload: data });
            })
            .catch((err) => {
                console.error("API load error:", err);
                setError("Could not load students. Is the server running?");
            })
            .finally(() => {
                setIsLoading(false);
            });
    }, []);

    return (
        <StudentsContext.Provider value={{ students, dispatch, isLoading, error }}>
            {children}
        </StudentsContext.Provider>
    );
}

export function useStudents(): StudentsContextValue {
    const ctx = useContext(StudentsContext);

    if (!ctx) {
        throw new Error("useStudents must be used inside a StudentsProvider");
    }

    return ctx;
}