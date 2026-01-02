// Admin Screen
import { useState, useEffect, useCallback } from 'react';
import { 
  Alert, 
  StyleSheet, 
  FlatList, 
  ActivityIndicator, 
  View, 
  TouchableOpacity,
  RefreshControl,
  ScrollView,
} from 'react-native';
import { Text } from 'react-native-paper';
import { collection, getDocs, query, doc, updateDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from '../../firebase-config';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

interface AppUser {
  id: string;
  username: string;
  email: string;
  approved: boolean;
}

export default function AdminScreen() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [users, setUsers] = useState<AppUser[]>([]);

  const fetchAllUsers = useCallback(async () => {
    try {
      const querySnapshot = await getDocs(query(collection(db, 'users')));
      const fetchedUsers = querySnapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data() 
      } as AppUser));
      setUsers(fetchedUsers);
    } catch (error) {
      console.error("Error fetching users: ", error);
      Alert.alert('Error', 'Could not fetch user list. Check Firestore security rules.');
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser && currentUser.email === 'asaad.com1516@gmail.com') {
        setIsAdmin(true);
        await fetchAllUsers();
      } else {
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [fetchAllUsers]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchAllUsers();
    setRefreshing(false);
  };

  const handleApprovalChange = async (userId: string, currentStatus: boolean, username: string) => {
    Alert.alert(
      currentStatus ? 'Revoke Access' : 'Approve User',
      `Are you sure you want to ${currentStatus ? 'revoke access for' : 'approve'} ${username}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: currentStatus ? 'Revoke' : 'Approve',
          style: currentStatus ? 'destructive' : 'default',
          onPress: async () => {
            try {
              const userRef = doc(db, 'users', userId);
              await updateDoc(userRef, { approved: !currentStatus });
              await fetchAllUsers();
              Alert.alert(
                'Success',
                `User ${currentStatus ? 'access revoked' : 'approved'} successfully!`
              );
            } catch (error) {
              console.error("Error updating user approval: ", error);
              Alert.alert('Error', 'Could not update user status.');
            }
          },
        },
      ]
    );
  };

  const approvedUsers = users.filter(user => user.approved);
  const pendingUsers = users.filter(user => !user.approved);

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <LinearGradient
          colors={['#6366F1', '#8B5CF6']}
          style={styles.loadingGradient}
        >
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.loadingText}>Loading Admin Panel...</Text>
        </LinearGradient>
      </View>
    );
  }

  if (!isAdmin) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#EF4444', '#DC2626']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.deniedContainer}
        >
          <View style={styles.deniedContent}>
            <View style={styles.deniedIcon}>
              <Ionicons name="shield-off" size={80} color="#fff" />
            </View>
            <Text style={styles.deniedTitle}>Access Denied</Text>
            <Text style={styles.deniedText}>
              You do not have permission to view this page. Only authorized administrators can access this area.
            </Text>
          </View>
        </LinearGradient>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#6366F1', '#8B5CF6', '#A855F7']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerIcon}>
            <Ionicons name="shield-checkmark" size={32} color="#fff" />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Admin Panel</Text>
            <Text style={styles.headerSubtitle}>User Management Dashboard</Text>
          </View>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Ionicons name="people" size={24} color="#6366F1" />
            </View>
            <View style={styles.statInfo}>
              <Text style={styles.statValue}>{users.length}</Text>
              <Text style={styles.statLabel}>Total Users</Text>
            </View>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#D1FAE5' }]}>
              <Ionicons name="checkmark-circle" size={24} color="#10B981" />
            </View>
            <View style={styles.statInfo}>
              <Text style={styles.statValue}>{approvedUsers.length}</Text>
              <Text style={styles.statLabel}>Approved</Text>
            </View>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="time" size={24} color="#F59E0B" />
            </View>
            <View style={styles.statInfo}>
              <Text style={styles.statValue}>{pendingUsers.length}</Text>
              <Text style={styles.statLabel}>Pending</Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      {/* User List */}
      <FlatList
        data={users}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#6366F1']}
            tintColor="#6366F1"
          />
        }
        ListHeaderComponent={() => (
          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>All Users</Text>
            <TouchableOpacity style={styles.refreshButton} onPress={handleRefresh}>
              <Ionicons name="refresh" size={20} color="#6366F1" />
            </TouchableOpacity>
          </View>
        )}
        renderItem={({ item, index }) => (
          <View style={styles.userCard}>
            {/* User Avatar */}
            <View style={styles.userLeft}>
              <LinearGradient
                colors={item.approved ? ['#10B981', '#34D399'] : ['#F59E0B', '#FBBF24']}
                style={styles.avatar}
              >
                <Text style={styles.avatarText}>
                  {item.username.charAt(0).toUpperCase()}
                </Text>
              </LinearGradient>
              
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{item.username}</Text>
                <Text style={styles.userEmail}>{item.email}</Text>
                <View style={styles.userMeta}>
                  <Ionicons 
                    name="mail-outline" 
                    size={12} 
                    color="#9CA3AF" 
                  />
                  <Text style={styles.userMetaText}>User ID: {item.id.substring(0, 8)}...</Text>
                </View>
              </View>
            </View>

            {/* Status & Actions */}
            <View style={styles.userRight}>
              <View style={[
                styles.statusBadge,
                item.approved ? styles.statusApproved : styles.statusPending
              ]}>
                <Ionicons
                  name={item.approved ? 'checkmark-circle' : 'time'}
                  size={14}
                  color={item.approved ? '#10B981' : '#F59E0B'}
                />
                <Text style={[
                  styles.statusText,
                  item.approved ? styles.statusTextApproved : styles.statusTextPending
                ]}>
                  {item.approved ? 'Approved' : 'Pending'}
                </Text>
              </View>

              <TouchableOpacity
                style={[
                  styles.actionButton,
                  item.approved ? styles.revokeButton : styles.approveButton
                ]}
                onPress={() => handleApprovalChange(item.id, item.approved, item.username)}
              >
                <Ionicons
                  name={item.approved ? 'close-circle' : 'checkmark-circle'}
                  size={16}
                  color="#fff"
                />
                <Text style={styles.actionButtonText}>
                  {item.approved ? 'Revoke' : 'Approve'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={() => (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="people-outline" size={64} color="#CBD5E1" />
            </View>
            <Text style={styles.emptyTitle}>No Users Found</Text>
            <Text style={styles.emptyText}>
              No users have registered yet. Users will appear here once they sign up.
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FF',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Loading
  loadingGradient: {
    padding: 40,
    borderRadius: 20,
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },

  // Access Denied
  deniedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  deniedContent: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 24,
    padding: 40,
    maxWidth: 400,
  },
  deniedIcon: {
    marginBottom: 24,
  },
  deniedTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 16,
    textAlign: 'center',
  },
  deniedText: {
    fontSize: 15,
    color: '#fff',
    textAlign: 'center',
    lineHeight: 22,
    opacity: 0.9,
  },

  // Header
  header: {
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    gap: 16,
  },
  headerIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#fff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
  },

  // Stats
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 12,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statInfo: {
    flex: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1F2937',
  },
  statLabel: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
  },

  // List
  listContent: {
    padding: 20,
    paddingBottom: 40,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  listTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
  },
  refreshButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // User Card
  userCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  userLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 6,
  },
  userMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  userMetaText: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  userRight: {
    alignItems: 'flex-end',
    gap: 10,
  },

  // Status Badge
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    gap: 4,
  },
  statusApproved: {
    backgroundColor: '#D1FAE5',
  },
  statusPending: {
    backgroundColor: '#FEF3C7',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  statusTextApproved: {
    color: '#10B981',
  },
  statusTextPending: {
    color: '#F59E0B',
  },

  // Action Buttons
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
  },
  approveButton: {
    backgroundColor: '#10B981',
  },
  revokeButton: {
    backgroundColor: '#EF4444',
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#fff',
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
  },
});