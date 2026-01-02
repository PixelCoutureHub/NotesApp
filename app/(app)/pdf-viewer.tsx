// app/pdf-viewer.tsx
import { useEffect, useState, useRef } from 'react';
import {
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  Platform,
  View,
  ScrollView,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { useLocalSearchParams, router } from 'expo-router';
import { Text } from 'react-native-paper';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as IntentLauncher from 'expo-intent-launcher';
import * as MediaLibrary from 'expo-media-library';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

type Params = {
  url?: string;
  remoteUrl?: string;
  title?: string;
  id?: string;
};

function sanitizeFileName(input: string): string {
  return (input || 'document')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 100);
}

export default function PdfViewer() {
  const { url, remoteUrl, title = 'Document', id } = useLocalSearchParams<Params>();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [localUri, setLocalUri] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [downloadingForView, setDownloadingForView] = useState(false);

  const fileName = sanitizeFileName((id as string) || (title as string)) + '.pdf';
  const targetPath = `${FileSystem.documentDirectory}${fileName}`;

  const downloadCallback = useRef((progress: FileSystem.DownloadProgressData) => {
    const pct = Math.floor(
      (progress.totalBytesWritten / progress.totalBytesExpectedToWrite) * 100
    );
    if (!isNaN(pct)) setDownloadProgress(pct);
  });

  useEffect(() => {
    initializePDF();
  }, [url, remoteUrl]);

  const initializePDF = async () => {
    setLoading(true);
    setError(null);
    setDownloadProgress(0);

    try {
      // Web platform - use remote URL directly
      if (Platform.OS === 'web') {
        const webUrl = (remoteUrl as string) || (url as string);
        if (!webUrl?.startsWith('http')) {
          setError('Invalid PDF URL provided.');
          setLoading(false);
          return;
        }
        setLocalUri(webUrl);
        setLoading(false);
        return;
      }

      // Mobile: Try to find local file first
      // 1. Check if url param has a local file
      if (url && (url as string).startsWith('file://')) {
        const fileInfo = await FileSystem.getInfoAsync(url as string);
        if (fileInfo.exists) {
          setLocalUri(fileInfo.uri);
          setLoading(false);
          return;
        }
      }

      // 2. Check if file exists in our target location
      const existingFile = await FileSystem.getInfoAsync(targetPath);
      if (existingFile.exists) {
        setLocalUri(existingFile.uri);
        setLoading(false);
        return;
      }

      // 3. File not found locally, download from remote
      if (!remoteUrl || !(remoteUrl as string).startsWith('http')) {
        setError('PDF not found locally and no remote URL provided.');
        setLoading(false);
        return;
      }

      // Download the PDF
      console.log('Downloading PDF from:', remoteUrl);
      console.log('To location:', targetPath);
      
      setDownloadingForView(true);
      const resumable = FileSystem.createDownloadResumable(
        remoteUrl as string,
        targetPath,
        {},
        downloadCallback.current
      );

      const result = await resumable.downloadAsync();
      
      if (!result || result.status !== 200) {
        throw new Error(`Download failed with status ${result?.status || 'unknown'}`);
      }

      console.log('Download successful:', result.uri);
      setLocalUri(result.uri);
      setDownloadingForView(false);
      setLoading(false);
    } catch (err: any) {
      console.error('PDF initialization error:', err);
      setDownloadingForView(false);
      setError('Unable to load PDF. Please check your connection and try again.');
      setLoading(false);
    }
  };

  const handleShare = async () => {
    try {
      if (Platform.OS === 'web') {
        Alert.alert('Not Available', 'Use your browser to share or download.');
        return;
      }
      if (!localUri) {
        Alert.alert('Error', 'PDF not ready yet.');
        return;
      }
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        Alert.alert('Unavailable', 'Sharing is not available on this device.');
        return;
      }
      await Sharing.shareAsync(localUri, {
        mimeType: 'application/pdf',
        dialogTitle: `Share ${title}`,
        UTI: 'com.adobe.pdf',
      });
    } catch (err) {
      console.error('Share error:', err);
      Alert.alert('Error', 'Unable to share PDF.');
    }
  };

  const openWithExternalApp = async () => {
    if (!localUri) {
      Alert.alert('Error', 'PDF not ready yet.');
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
        await handleShare();
      }
    } catch (err) {
      console.error('External app error:', err);
      Alert.alert(
        'Unable to Open',
        'Please install a PDF reader app to view this file externally.'
      );
    }
  };

  const downloadToDevice = async () => {
    try {
      if (Platform.OS === 'web') {
        if (!localUri) return;
        const link = document.createElement('a');
        link.href = localUri;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        Alert.alert('Success', 'Download started!');
        return;
      }

      if (!localUri) {
        Alert.alert('Error', 'PDF not ready yet.');
        return;
      }

      setDownloading(true);

      // Request permission
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Media Library access is needed to save files.');
        setDownloading(false);
        return;
      }

      // Copy to cache and save to media library
      const tempPath = `${FileSystem.cacheDirectory}${fileName}`;
      await FileSystem.copyAsync({ from: localUri, to: tempPath });
      const asset = await MediaLibrary.createAssetAsync(tempPath);

      // Add to Downloads album
      let album = await MediaLibrary.getAlbumAsync('Downloads');
      if (!album) {
        album = await MediaLibrary.createAlbumAsync('Downloads', asset, false);
      } else {
        await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
      }

      // Clean up temp file
      await FileSystem.deleteAsync(tempPath, { idempotent: true });
      setDownloading(false);
      
      Alert.alert('Download Complete! ✓', `${title}.pdf has been saved to your Downloads folder.`);
    } catch (err) {
      console.error('Download error:', err);
      setDownloading(false);
      Alert.alert('Error', 'Unable to download PDF to device.');
    }
  };

  // Loading State
  if (loading) {
    return (
      <LinearGradient colors={['#6366F1', '#8B5CF6']} style={styles.loadingContainer}>
        <View style={styles.loadingContent}>
          <View style={styles.loadingIconContainer}>
            <ActivityIndicator size="large" color="#fff" />
          </View>
          <Text style={styles.loadingText}>
            {downloadingForView ? 'Downloading PDF...' : 'Loading PDF...'}
          </Text>
          {downloadingForView && downloadProgress > 0 && (
            <>
              <Text style={styles.loadingSubtext}>{downloadProgress}%</Text>
              <View style={styles.progressBarContainer}>
                <View style={[styles.progressBarFill, { width: `${downloadProgress}%` }]} />
              </View>
            </>
          )}
          {!downloadingForView && (
            <Text style={styles.loadingSubtext}>Please wait a moment</Text>
          )}
        </View>
      </LinearGradient>
    );
  }

  // Error State
  if (error || !localUri) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={['#6366F1', '#8B5CF6']} style={styles.header}>
          <View style={styles.headerContent}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={22} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>PDF Viewer</Text>
          </View>
        </LinearGradient>

        <View style={styles.errorContainer}>
          <View style={styles.errorIconContainer}>
            <Ionicons name="alert-circle" size={60} color="#EF4444" />
          </View>
          <Text style={styles.errorTitle}>Unable to Load PDF</Text>
          <Text style={styles.errorMessage}>{error || 'Failed to load PDF file'}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={initializePDF}>
            <Ionicons name="refresh" size={20} color="#fff" />
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.backButtonError} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={20} color="#6366F1" />
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Web Platform
  if (Platform.OS === 'web') {
    return (
      <View style={styles.container}>
        <LinearGradient colors={['#6366F1', '#8B5CF6']} style={styles.header}>
          <View style={styles.headerContent}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={22} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{title}</Text>
            <TouchableOpacity style={styles.headerButton} onPress={() => window.open(localUri, '_blank')}>
              <Ionicons name="open-outline" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </LinearGradient>
        <View style={styles.webPdfContainer}>
          <iframe
            src={localUri}
            style={{ width: '100%', height: '100%', border: 'none' }}
            title={title as string}
          />
        </View>
      </View>
    );
  }

  // Mobile Platform - Action Options
  return (
    <View style={styles.container}>
      <LinearGradient colors={['#6366F1', '#8B5CF6']} style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <View style={styles.headerIconWrapper}>
              <Ionicons name="document-text" size={22} color="#fff" />
            </View>
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerLabel}>PDF Document</Text>
              <Text style={styles.headerTitle}>{title}</Text>
            </View>
          </View>
          <View style={styles.headerSpacer} />
        </View>
      </LinearGradient>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
        {/* Info Card */}
        <View style={styles.infoCard}>
          <LinearGradient colors={['#6366F1', '#8B5CF6']} style={styles.infoIconGradient}>
            <Ionicons name="checkmark-circle" size={32} color="#fff" />
          </LinearGradient>
          <Text style={styles.infoTitle}>PDF Ready</Text>
          <Text style={styles.infoDescription}>
            Choose how you'd like to view or manage this document
          </Text>
        </View>

        {/* Action Options */}
        <View style={styles.optionsSection}>
          {/* Open with External App */}
          <TouchableOpacity
            style={styles.optionCard}
            onPress={openWithExternalApp}
            activeOpacity={0.8}
          >
            <LinearGradient colors={['#6366F1', '#8B5CF6']} style={styles.optionGradient}>
              <View style={styles.optionIconWrapper}>
                <Ionicons name="open-outline" size={28} color="#fff" />
              </View>
              <View style={styles.optionContent}>
                <Text style={styles.optionTitle}>Open in PDF Reader</Text>
                <Text style={styles.optionDescription}>Use your preferred PDF app to view</Text>
                <View style={styles.optionBadge}>
                  <Ionicons name="star" size={12} color="#6366F1" />
                  <Text style={styles.optionBadgeText}>Recommended</Text>
                </View>
              </View>
              <View style={styles.optionArrow}>
                <Ionicons name="chevron-forward" size={24} color="rgba(255,255,255,0.8)" />
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Download to Device */}
          <TouchableOpacity
            style={styles.optionCard}
            onPress={downloadToDevice}
            activeOpacity={0.8}
            disabled={downloading}
          >
            <LinearGradient colors={['#10B981', '#059669']} style={styles.optionGradient}>
              <View style={styles.optionIconWrapper}>
                {downloading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Ionicons name="download-outline" size={28} color="#fff" />
                )}
              </View>
              <View style={styles.optionContent}>
                <Text style={styles.optionTitle}>
                  {downloading ? 'Saving...' : 'Save to Downloads'}
                </Text>
                <Text style={styles.optionDescription}>
                  {downloading ? 'Saving to device storage' : 'Download for offline access'}
                </Text>
              </View>
              <View style={styles.optionArrow}>
                <Ionicons name="chevron-forward" size={24} color="rgba(255,255,255,0.8)" />
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Share */}
          <TouchableOpacity
            style={styles.optionCard}
            onPress={handleShare}
            activeOpacity={0.8}
          >
            <LinearGradient colors={['#F59E0B', '#D97706']} style={styles.optionGradient}>
              <View style={styles.optionIconWrapper}>
                <Ionicons name="share-social-outline" size={28} color="#fff" />
              </View>
              <View style={styles.optionContent}>
                <Text style={styles.optionTitle}>Share PDF</Text>
                <Text style={styles.optionDescription}>Share with friends or other apps</Text>
              </View>
              <View style={styles.optionArrow}>
                <Ionicons name="chevron-forward" size={24} color="rgba(255,255,255,0.8)" />
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* File Info */}
        <View style={styles.fileInfoCard}>
          <View style={styles.fileInfoHeader}>
            <Ionicons name="information-circle" size={20} color="#6366F1" />
            <Text style={styles.fileInfoTitle}>File Information</Text>
          </View>
          <View style={styles.fileInfoRow}>
            <Text style={styles.fileInfoLabel}>Name:</Text>
            <Text style={styles.fileInfoValue} numberOfLines={1}>
              {fileName}
            </Text>
          </View>
          <View style={styles.fileInfoRow}>
            <Text style={styles.fileInfoLabel}>Type:</Text>
            <Text style={styles.fileInfoValue}>PDF Document</Text>
          </View>
          <View style={styles.fileInfoRow}>
            <Text style={styles.fileInfoLabel}>Status:</Text>
            <Text style={[styles.fileInfoValue, { color: '#10B981' }]}>Ready</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FF',
  },
  // Loading
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContent: {
    alignItems: 'center',
    padding: 40,
  },
  loadingIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  loadingText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  loadingSubtext: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    marginTop: 8,
  },
  progressBarContainer: {
    width: 200,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    marginTop: 16,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#fff',
  },
  // Header
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTextContainer: {
    flex: 1,
  },
  headerLabel: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerSpacer: {
    width: 44,
  },
  // Scroll View
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  // Info Card
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  infoIconGradient: {
    width: 64,
    height: 64,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  infoTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },
  infoDescription: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
  },
  // Options
  optionsSection: {
    gap: 16,
    marginBottom: 24,
  },
  optionCard: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  optionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    gap: 16,
  },
  optionIconWrapper: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 18,
    marginBottom: 8,
  },
  optionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  optionBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6366F1',
  },
  optionArrow: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // File Info
  fileInfoCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  fileInfoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  fileInfoTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1F2937',
  },
  fileInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  fileInfoLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  fileInfoValue: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
    marginLeft: 12,
  },
  // Error
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  errorIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  errorTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
    textAlign: 'center',
  },
  errorMessage: {
    fontSize: 15,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6366F1',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 16,
    gap: 8,
    marginBottom: 12,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  backButtonError: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF2FF',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 16,
    gap: 8,
  },
  backButtonText: {
    color: '#6366F1',
    fontSize: 16,
    fontWeight: '700',
  },
  // Web
  webPdfContainer: {
    flex: 1,
    backgroundColor: '#525659',
  },
});
