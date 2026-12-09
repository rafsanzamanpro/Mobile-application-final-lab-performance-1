// context/students-reducer.ts

import { Student, STUDENTS } from "../data/students";

export type StudentsState = Student[];

export type StudentsAction =
    | { type: "ADD_STUDENT"; payload: Student }
    | { type: "REMOVE_STUDENT"; payload: string }
    | { type: "UPDATE_STUDENT"; payload: Student }
    | { type: "RESET" }
    | { type: "LOAD"; payload: Student[] };

export function studentsReducer(
    state: StudentsState,
    action: StudentsAction
): StudentsState {
    switch (action.type) {
        case "ADD_STUDENT":
            return [action.payload, ...state];

        case "REMOVE_STUDENT":
            return state.filter((student) => student.id !== action.payload);

        case "UPDATE_STUDENT":
            return state.map((student) =>
                student.id === action.payload.id ? action.payload : student
            );

        case "RESET":
            return STUDENTS;

        case "LOAD":
            return action.payload;

        default:
            return state;
    }
}