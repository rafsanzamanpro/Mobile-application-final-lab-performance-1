import { router } from "expo-router";
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCallback, useEffect, useRef, useState } from "react";

import StudentDetail from "@/components/student-detail";
import StudentItem from "@/components/student-item";
import SearchBar from "@/components/search-bar";
import { api } from "@/services/api";
import { useStudents } from "@/context/students-context";
import { Student } from "@/data/students";
import { useDebounce } from "@/hooks/use-debounce";

export default function HomeScreen() {
    const [query, setQuery] = useState<string>("");
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
    const [searchError, setSearchError] = useState<string | null>(null);
    const [isSearching, setIsSearching] = useState(false);

    const searchRef = useRef<TextInput>(null);
    const debouncedQuery = useDebounce(query, 300);

    const { students, dispatch, isLoading, error } = useStudents();

    useEffect(() => {
        const timer = setTimeout(() => {
            searchRef.current?.focus();
        }, 300);

        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        let isActive = true;

        setIsSearching(true);
        setSearchError(null);

        api.get<Student[]>("/students", {
            params: { q: debouncedQuery },
        })
            .then(({ data }) => {
                if (isActive) {
                    dispatch({ type: "LOAD", payload: data });
                }
            })
            .catch((err) => {
                console.error("Student search error:", err);

                if (isActive) {
                    setSearchError("Could not search students. Is the server running?");
                }
            })
            .finally(() => {
                if (isActive) {
                    setIsSearching(false);
                }
            });

        return () => {
            isActive = false;
        };
    }, [debouncedQuery, dispatch]);

    const handleSelect = useCallback((student: Student) => {
        setSelectedStudent((prev) =>
            prev?.id === student.id ? null : student
        );
    }, []);

    const selected =
        students.find((student) => student.id === selectedStudent?.id) ?? null;

    if (isLoading) {
        return (
            <View style={styles.messageContainer}>
                <ActivityIndicator size="large" color="#0D9488" />
                <Text style={styles.messageText}>Loading students...</Text>
            </View>
        );
    }

    if (error || searchError) {
        return (
            <View style={styles.messageContainer}>
                <Text style={styles.errorTitle}>Connection Error</Text>
                <Text style={styles.messageText}>{error ?? searchError}</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.titleBar}>
                <Text style={styles.title}>Student Directory</Text>

                <Pressable
                    style={styles.addButton}
                    onPress={() => router.push("/(tabs)/add-student")}
                >
                    <Text style={styles.addButtonText}>+ Add</Text>
                </Pressable>
            </View>

            <SearchBar
                ref={searchRef}
                value={query}
                onChangeText={setQuery}
            />

            {isSearching && (
                <ActivityIndicator
                    style={styles.searchIndicator}
                    size="small"
                    color="#0D9488"
                />
            )}

            <FlatList
                data={students}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <StudentItem
                        student={item}
                        onPress={handleSelect}
                        isSelected={selectedStudent?.id === item.id}
                    />
                )}
                ListEmptyComponent={
                    <View style={styles.empty}>
                        <Text style={styles.emptyText}>
                            No students match: {query}
                        </Text>
                    </View>
                }
            />

            {selected && <StudentDetail student={selected} />}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F0F4F8",
    },
    messageContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
    },
    messageText: {
        color: "#64748B",
        marginTop: 12,
        textAlign: "center",
    },
    errorTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#EF4444",
    },
    searchIndicator: {
        marginVertical: 8,
    },
    titleBar: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 14,
        backgroundColor: "#0D1F4E",
    },
    title: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#FFFFFF",
    },
    addButton: {
        backgroundColor: "#0D9488",
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 8,
    },
    addButtonText: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: 13,
    },
    empty: {
        padding: 40,
        alignItems: "center",
    },
    emptyText: {
        fontSize: 14,
        color: "#94A3B8",
    },
});