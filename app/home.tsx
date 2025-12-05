// HomeScreen.tsx
import { signOut } from 'firebase/auth';
import { collection, getDocs } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { auth, db } from '../firebaseConfig';
import { clearUserData, getUserData } from '../storage';

interface Mahasiswa {
    id: string;
    nim: string;
    nama: string;
    email: string;
    Prodi: string;
    semester: number;
}

const HomeScreen = ({ navigation }: any) => {
    const [mahasiswa, setMahasiswa] = useState<Mahasiswa[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [userEmail, setUserEmail] = useState('');

    useEffect(() => {
        const userData = getUserData();
        setUserEmail(userData?.email || '');
        fetchMahasiswa();
    }, []);

    const fetchMahasiswa = async () => {
        try {
            const querySnapshot = await getDocs(collection(db, 'mahasiswa'));
            const data: Mahasiswa[] = [];

            querySnapshot.forEach((doc) => {
                data.push({
                    id: doc.id,
                    ...doc.data(),
                } as Mahasiswa);
            });

            setMahasiswa(data);
        } catch (error) {
            console.error('Error fetching mahasiswa:', error);
            Alert.alert('Error', 'Gagal mengambil data mahasiswa');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchMahasiswa();
    };

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Apakah Anda yakin ingin keluar?',
            [
                {
                    text: 'Batal',
                    style: 'cancel',
                },
                {
                    text: 'Ya',
                    onPress: async () => {
                        try {
                            clearUserData();
                            await signOut(auth);
                            setTimeout(() => {
                                navigation.reset({
                                    index: 0,
                                    routes: [{ name: 'Login' }],
                                });
                            }, 100);
                        } catch (error) {
                            console.error('Logout error:', error);
                            Alert.alert('Error', 'Gagal logout');
                        }
                    },
                },
            ]
        );
    };

    const renderItem = ({ item }: { item: Mahasiswa }) => (
        <View style={styles.card}>
            <LinearGradient
                colors={['#667eea', '#764ba2']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.cardGradient}
            >
                <View style={styles.cardContent}>
                    <View style={styles.cardHeader}>
                        <View style={styles.nimBadge}>
                            <Text style={styles.nimText}>{item.nim}</Text>
                        </View>
                        <View style={styles.semesterBadge}>
                            <Text style={styles.semesterText}>Semester {item.semester}</Text>
                        </View>
                    </View>
                    <Text style={styles.nama}>{item.nama}</Text>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoIcon}>🎓</Text>
                        <Text style={styles.prodi}>{item.Prodi}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoIcon}>📧</Text>
                        <Text style={styles.emailText}>{item.email}</Text>
                    </View>
                </View>
            </LinearGradient>
        </View>
    );

    if (loading) {
        return (
            <LinearGradient
                colors={['#667eea', '#764ba2']}
                style={styles.centerContainer}
            >
                <ActivityIndicator size="large" color="#fff" />
                <Text style={styles.loadingText}>Memuat data...</Text>
            </LinearGradient>
        );
    }

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={['#667eea', '#764ba2']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.header}
            >
                <View style={styles.headerContent}>
                    <View style={styles.headerLeft}>
                        <Text style={styles.greeting}>Hello! 👋</Text>
                        <Text style={styles.headerTitle}>Data Mahasiswa</Text>
                        <Text style={styles.headerSubtitle}>{userEmail}</Text>
                    </View>
                    <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
                        <Text style={styles.logoutIcon}>🚪</Text>
                        <Text style={styles.logoutText}>Logout</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.statsContainer}>
                    <View style={styles.statCard}>
                        <Text style={styles.statNumber}>{mahasiswa.length}</Text>
                        <Text style={styles.statLabel}>Total Mahasiswa</Text>
                    </View>
                </View>
            </LinearGradient>

            <View style={styles.listWrapper}>
                <FlatList
                    data={mahasiswa}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContainer}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            tintColor="#667eea"
                            colors={['#667eea', '#764ba2']}
                        />
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyIcon}>📚</Text>
                            <Text style={styles.emptyText}>Tidak ada data mahasiswa</Text>
                        </View>
                    }
                    showsVerticalScrollIndicator={false}
                />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f7fa',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 15,
        fontSize: 16,
        color: '#fff',
        fontWeight: '500',
    },
    header: {
        paddingTop: 60,
        paddingBottom: 30,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 25,
    },
    headerLeft: {
        flex: 1,
    },
    greeting: {
        fontSize: 16,
        color: 'rgba(255, 255, 255, 0.9)',
        marginBottom: 5,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 5,
    },
    headerSubtitle: {
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.8)',
    },
    logoutButton: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.3)',
    },
    logoutIcon: {
        fontSize: 16,
        marginRight: 5,
    },
    logoutText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 14,
    },
    statsContainer: {
        flexDirection: 'row',
    },
    statCard: {
        flex: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        padding: 15,
        borderRadius: 15,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.3)',
    },
    statNumber: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 5,
    },
    statLabel: {
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.9)',
    },
    listWrapper: {
        flex: 1,
        marginTop: -15,
    },
    listContainer: {
        padding: 20,
        paddingTop: 25,
    },
    card: {
        marginBottom: 15,
        borderRadius: 20,
        overflow: 'hidden',
        shadowColor: '#667eea',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 5,
    },
    cardGradient: {
        padding: 20,
    },
    cardContent: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        padding: 18,
        borderRadius: 15,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    nimBadge: {
        backgroundColor: '#667eea',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    nimText: {
        fontSize: 13,
        fontWeight: '700',
        color: '#fff',
    },
    semesterBadge: {
        backgroundColor: '#f093fb',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
    },
    semesterText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#fff',
    },
    nama: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 10,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    infoIcon: {
        fontSize: 16,
        marginRight: 8,
    },
    prodi: {
        fontSize: 15,
        color: '#555',
        fontWeight: '500',
    },
    emailText: {
        fontSize: 14,
        color: '#666',
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: 50,
    },
    emptyIcon: {
        fontSize: 60,
        marginBottom: 15,
    },
    emptyText: {
        fontSize: 16,
        color: '#999',
        textAlign: 'center',
    },
});

export default HomeScreen;