// components/student-detail.tsx

import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";









import { api } from "../services/api";
import { showAlert } from "../services/alert";
import { useStudents } from "../context/students-context";
import { Student } from "../data/students";

interface StudentDetailProps {
    student: Student;
}

export default function StudentDetail({ student }: StudentDetailProps) {
    const { dispatch } = useStudents();
    const studentId = student.id;

    const [detailStudent, setDetailStudent] = useState<Student>(student);
    const [isLoadingDetail, setIsLoadingDetail] = useState(false);
    const [isEditingBio, setIsEditingBio] = useState(false);
    const [editedBio, setEditedBio] = useState(student.bio);
    const [isSavingBio, setIsSavingBio] = useState(false);

    useEffect(() => {
        let isActive = true;

        setIsLoadingDetail(true);

        api.get<Student>(`/students/${studentId}`)
            .then(({ data }) => {
                if (!isActive) return;

                setDetailStudent(data);
                setEditedBio(data.bio);
            })
            .catch((err) => {
                console.error("Could not load student details:", err);

                if (isActive) {
                    showAlert(
                        "Error",
                        "Could not load the latest student details. Is the server running?"
                    );
                }
            })
            .finally(() => {
                if (isActive) {
                    setIsLoadingDetail(false);
                }
            });

        return () => {
            isActive = false;
        };
    }, [studentId]);

    const displayStudent =
        detailStudent.id === studentId ? detailStudent : student;

    const saveBio = async () => {
        setIsSavingBio(true);

        try {
            const { data } = await api.patch<Student>(
                `/students/${displayStudent.id}`,
                { bio: editedBio.trim() }
            );

            setDetailStudent(data);
            setEditedBio(data.bio);
            dispatch({ type: "UPDATE_STUDENT", payload: data });
            setIsEditingBio(false);
        } catch (err) {
            console.error("Could not update student bio:", err);
            showAlert("Error", "Could not save the bio. Is the server running?");
        } finally {
            setIsSavingBio(false);
        }
    };








    const removeStudent = async () => {
        try {
            await api.delete(`/students/${displayStudent.id}`);
            dispatch({
                type: "REMOVE_STUDENT",
                payload: displayStudent.id,
            });
        } catch (err) {
            console.error("Could not remove student:", err);
            showAlert("Error", "Could not remove student. Is the server running?");
        }
    };

    const handleRemove = () => {
        const message = `Remove ${displayStudent.name} from the directory?`;

        if (Platform.OS === "web") {
            if (window.confirm(message)) {
                void removeStudent();
            }
            return;
        }

        Alert.alert("Remove Student", message, [
            { text: "Cancel", style: "cancel" },
            {
                text: "Remove",
                style: "destructive",
                onPress: () => void removeStudent(),
            },
        ]);
    };

    return (
        <View style={styles.card}>
            <Text style={styles.name}>{displayStudent.name}</Text>
            <Text style={styles.department}>{displayStudent.department}</Text>
            <Text style={styles.idBadge}>ID: {displayStudent.studentId}</Text>

            <View style={styles.divider} />

            <Text style={styles.sectionLabel}>About</Text>

            {isEditingBio ? (
                <>
                    <TextInput
                        style={styles.bioInput}
                        value={editedBio}
                        onChangeText={setEditedBio}
                        multiline
                        textAlignVertical="top"
                        placeholder="Write a short bio..."
                    />

                    <View style={styles.editButtons}>
                        <Pressable
                            style={styles.saveButton}
                            onPress={() => void saveBio()}
                            disabled={isSavingBio}
                        >
                            <Text style={styles.saveText}>
                                {isSavingBio ? "Saving..." : "Save Bio"}
                            </Text>
                        </Pressable>

                        <Pressable
                            style={styles.cancelButton}
                            onPress={() => {
                                setEditedBio(displayStudent.bio);
                                setIsEditingBio(false);
                            }}
                            disabled={isSavingBio}
                        >
                            <Text style={styles.cancelText}>Cancel</Text>
                        </Pressable>
                    </View>
                </>
            ) : (
                <>
                    <Text style={styles.bio}>{displayStudent.bio}</Text>

                    <Pressable
                        style={styles.editButton}
                        onPress={() => {
                            setEditedBio(displayStudent.bio);
                            setIsEditingBio(true);
                        }}
                    >
                        <Text style={styles.editText}>Edit Bio</Text>
                    </Pressable>
                </>
            )}

            <Text style={styles.sectionLabel}>Skills</Text>
            <View style={styles.skillsRow}>
                {displayStudent.skills.map((skill, index) => (
                    <View key={`${skill}-${index}`} style={styles.skillBadge}>
                        <Text style={styles.skillText}>{skill}</Text>
                    </View>
                ))}
            </View>

            {isLoadingDetail && (
                <ActivityIndicator
                    style={styles.loading}
                    size="small"
                    color="#0D9488"
                />
            )}

            <Pressable style={styles.removeButton} onPress={handleRemove}>
                <Text style={styles.removeText}>Remove from Directory</Text>
            </Pressable>
        </View>
    );
}








const styles = StyleSheet.create({
    card: {
        margin: 12,
        padding: 20,
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        elevation: 3,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
    },
    name: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#0D1F4E",
        marginBottom: 2,
    },
    department: {
        fontSize: 13,
        color: "#0D9488",
        marginBottom: 6,
    },
    idBadge: {
        fontSize: 11,
        color: "#0D9488",
        backgroundColor: "#E1F5EE",
        alignSelf: "flex-start",
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 20,
        overflow: "hidden",
        marginBottom: 14,
    },
    divider: {
        height: 1,
        backgroundColor: "#F1F5F9",
        marginBottom: 14,
    },
    sectionLabel: {
        fontSize: 11,
        fontWeight: "700",
        color: "#94A3B8",
        textTransform: "uppercase",
        letterSpacing: 1,
        marginBottom: 6,
    },
    bio: {
        fontSize: 13,
        color: "#64748B",
        lineHeight: 20,
        marginBottom: 10,
    },
    bioInput: {
        minHeight: 90,
        borderWidth: 1,
        borderColor: "#CBD5E1",
        borderRadius: 8,
        padding: 10,
        fontSize: 13,
        color: "#334155",
        marginBottom: 10,
    },
    editButtons: {
        flexDirection: "row",
        gap: 8,
        marginBottom: 14,
    },
    editButton: {
        alignSelf: "flex-start",
        paddingVertical: 7,
        paddingHorizontal: 12,
        backgroundColor: "#E1F5EE",
        borderRadius: 8,
        marginBottom: 14,
    },
    editText: {
        color: "#0D9488",
        fontSize: 12,
        fontWeight: "700",
    },
    saveButton: {
        backgroundColor: "#0D9488",
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 8,
    },
    saveText: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: 12,
    },
    cancelButton: {
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#CBD5E1",
    },
    cancelText: {
        color: "#475569",
        fontWeight: "600",
        fontSize: 12,
    },
    skillsRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },
    skillBadge: {
        backgroundColor: "#EFF6FF",
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderWidth: 1,
        borderColor: "#BFDBFE",
    },
    skillText: {
        fontSize: 12,
        color: "#1D4ED8",
        fontWeight: "500",
    },
    loading: {
        marginTop: 12,
    },
    removeButton: {
        marginTop: 16,
        paddingVertical: 10,
        alignItems: "center",
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#EF4444",
    },
    removeText: {
        color: "#EF4444",
        fontSize: 13,
        fontWeight: "600",
    },
});