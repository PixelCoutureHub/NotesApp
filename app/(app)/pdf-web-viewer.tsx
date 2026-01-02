import { useEffect, useState } from 'react';
import { StyleSheet, Dimensions, ActivityIndicator, Alert, TouchableOpacity, Platform, View, ScrollView } from 'react-native';
import { WebView } from 'react-native-webview';
import { useLocalSearchParams, router } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as IntentLauncher from 'expo-intent-launcher';

export default function PdfViewer() {
  const { url, title, remoteUrl, id } = useLocalSearchParams<{ 
    url: string; 
    title: string;
    remoteUrl: string;
    id: string;
  }>();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [localUri, setLocalUri] = useState<string | null>(null);
  const [fileExists, setFileExists] = useState(false);
  const [viewMode, setViewMode] = useState<'web' | 'mobile'>('web');

  useEffect(() => {
    initializePDF();
  }, [url]);

  const initializePDF = async () => {
    setLoading(true);
    setError(null);

    if (Platform.OS === 'web') {
      setLocalUri(url as string);
      setLoading(false);
      return;
    }

    try {
      const fileInfo = await FileSystem.getInfoAsync(url as string);
      
      if (!fileInfo.exists) {
        setError('PDF not found locally. Please go back and refresh.');
        setLoading(false);
        return;
      }

      setFileExists(true);
      setLocalUri(fileInfo.uri);
      setLoading(false);
    } catch (err) {
      console.error('Error accessing file:', err);
      setError('Unable to access PDF file.');
      setLoading(false);
    }
  };

  const handleShare = async () => {
    try {
      if (Platform.OS === 'web') {
        Alert.alert('Not Available', 'Please download the PDF directly from your browser.');
        return;
      }

      if (!localUri) {
        Alert.alert('Error', 'PDF file not available.');
        return;
      }

      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        Alert.alert('Sharing not available', 'Cannot share on this device.');
        return;
      }

      await Sharing.shareAsync(localUri, {
        mimeType: 'application/pdf',
        dialogTitle: `Share ${title}`,
        UTI: 'com.adobe.pdf',
      });
    } catch (err) {
      console.error('Error sharing file:', err);
      Alert.alert('Error', 'Unable to share PDF.');
    }
  };

  const openWithExternalApp = async () => {
    if (!localUri) {
      Alert.alert('Error', 'PDF file not available.');
      return;
    }

    try {
      if (Platform.OS === 'android') {
        const contentUri = await FileSystem.getContentUriAsync(localUri);
        await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
          data: contentUri,
          flags: 1,
          type: 'application/pdf',
        });
      } else if (Platform.OS === 'ios') {
        // On iOS, share sheet allows opening in other apps
        await handleShare();
      }
    } catch (err) {
      console.error('Error opening with external app:', err);
      Alert.alert(
        'Error',
        'Unable to open PDF with external app. Make sure you have a PDF reader installed.',
        [
          { text: 'OK' }
        ]
      );
    }
  };

  if (loading) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator size="large" color="#007AFF" />
        <ThemedText style={styles.loadingText}>Loading PDF...</ThemedText>
      </ThemedView>
    );
  }

  if (error || !localUri) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText style={styles.errorText}>{error || 'Failed to load PDF'}</ThemedText>
        <TouchableOpacity style={styles.button} onPress={() => router.back()}>
          <ThemedText style={styles.buttonText}>Go Back</ThemedText>
        </TouchableOpacity>
      </ThemedView>
    );
  }

  // Render for Web Platform - Full Screen PDF
  if (Platform.OS === 'web') {
    return (
      <ThemedView style={styles.container}>
        {/* Minimal Header that auto-hides */}
        <ThemedView style={styles.headerContainer}>
          <View style={styles.headerContent}>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <ThemedText style={styles.backButtonText}>← Back</ThemedText>
            </TouchableOpacity>
            
            <ThemedText type="title" style={styles.title} numberOfLines={1}>
              {title}
            </ThemedText>
            
            <View style={styles.headerActions}>
              <TouchableOpacity 
                style={styles.headerButton}
                onPress={() => window.open(localUri, '_blank')}
              >
                <ThemedText style={styles.headerButtonText}>Open in New Tab</ThemedText>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.headerButton}
                onPress={() => {
                  const link = document.createElement('a');
                  link.href = localUri;
                  link.download = `${title}.pdf` || 'document.pdf';
                  link.click();
                }}
              >
                <ThemedText style={styles.headerButtonText}>Download</ThemedText>
              </TouchableOpacity>
            </View>
          </View>
        </ThemedView>

        {/* Full Screen PDF Viewer */}
        <View style={styles.fullScreenPdfContainer}>
          <iframe
            src={`${localUri}#view=fitH&toolbar=0&navpanes=0`}
            style={styles.fullScreenIframe}
            title={title}
            allowFullScreen
          />
        </View>
      </ThemedView>
    );
  }

  // For Mobile: Show options to view PDF
  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.headerContainer}>
        <ThemedText type="title" style={styles.title} numberOfLines={1}>
          {title}
        </ThemedText>
      </ThemedView>

      <ScrollView contentContainerStyle={styles.optionsContainer}>
        <ThemedText style={styles.infoText}>
          Choose how you want to view this PDF:
        </ThemedText>

        {/* Option 1: View in Google Docs Viewer (Works in WebView) */}
        <TouchableOpacity
          style={styles.optionButton}
          onPress={() => {
            router.push({
              pathname: '/pdf-web-viewer',
              params: { 
                url: remoteUrl || url,
                title: title
              }
            });
          }}
        >
          <ThemedText style={styles.optionButtonText}>
            📄 View in App (Online)
          </ThemedText>
          <ThemedText style={styles.optionDescription}>
            Uses Google Docs Viewer - requires internet
          </ThemedText>
        </TouchableOpacity>

        {/* Option 2: Open in External App */}
        <TouchableOpacity
          style={[styles.optionButton, styles.secondaryButton]}
          onPress={openWithExternalApp}
        >
          <ThemedText style={styles.optionButtonText}>
            📱 Open in PDF Reader
          </ThemedText>
          <ThemedText style={styles.optionDescription}>
            {Platform.OS === 'android' 
              ? 'Opens in your default PDF app'
              : 'Opens system share menu'}
          </ThemedText>
        </TouchableOpacity>

        {/* Option 3: Share */}
        <TouchableOpacity
          style={[styles.optionButton, styles.tertiaryButton]}
          onPress={handleShare}
        >
          <ThemedText style={styles.optionButtonText}>
            🔗 Share PDF
          </ThemedText>
          <ThemedText style={styles.optionDescription}>
            Share with other apps or people
          </ThemedText>
        </TouchableOpacity>

        <ThemedText style={styles.pathInfo}>
          File: {localUri}
        </ThemedText>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1,
  },
  centered: { 
    flex: 1, 
    alignItems: 'center', 
    justifyContent: 'center',
    padding: 24,
  },
  headerContainer: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    zIndex: 10,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#F8F9FA',
  },
  backButtonText: {
    color: '#007AFF',
    fontWeight: '600',
    fontSize: 14,
  },
  title: { 
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 16,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#007AFF',
  },
  headerButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  optionsContainer: {
    padding: 24,
  },
  infoText: {
    fontSize: 16,
    marginBottom: 24,
    textAlign: 'center',
    opacity: 0.8,
  },
  optionButton: {
    backgroundColor: '#007AFF',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    alignItems: 'center',
  },
  secondaryButton: {
    backgroundColor: '#5856D6',
  },
  tertiaryButton: {
    backgroundColor: '#34C759',
  },
  optionButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  optionDescription: {
    color: 'white',
    fontSize: 14,
    opacity: 0.9,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#007AFF',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  buttonText: { 
    color: 'white', 
    fontWeight: '600',
    fontSize: 15,
  },
  // Full Screen PDF Styles
  fullScreenPdfContainer: {
    flex: 1,
    backgroundColor: '#525659',
    height: 'calc(100vh - 80px)', // Full height minus header
  },
  fullScreenIframe: {
    width: '100%',
    height: '100%',
    border: 'none',
    display: 'block',
  },
  webPdfContainer: {
    flex: 1,
    backgroundColor: '#525659',
  },
  loadingText: {
    marginTop: 12,
    opacity: 0.7,
  },
  errorText: {
    textAlign: 'center',
    marginBottom: 16,
    color: '#FF3B30',
    fontSize: 16,
  },
  pathInfo: {
    fontSize: 12,
    opacity: 0.5,
    marginTop: 24,
    textAlign: 'center',
  },
});