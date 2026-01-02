// app/account.tsx
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme, Surface } from 'react-native-paper';

export default function AccountScreen() {
  const theme = useTheme();
  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Surface style={styles.card}>
        <Text style={styles.title}>Account</Text>
        <Text style={styles.text}>Manage your profile and settings here.</Text>
      </Surface>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  card: { borderRadius: 16, padding: 20, elevation: 2 },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 12 },
  text: { fontSize: 16, lineHeight: 24, color: '#666' },
});
