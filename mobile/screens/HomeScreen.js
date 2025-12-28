import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, FlatList, Alert, Platform, TouchableOpacity } from 'react-native';
import { Appbar, FAB, Card, Text, Button, Dialog, Portal, TextInput, ActivityIndicator, useTheme, IconButton, Menu } from 'react-native-paper';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import config from '../config';

export default function HomeScreen({ navigation }) {
  const theme = useTheme();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mistralKey, setMistralKey] = useState('');
  const [geminiKey, setGeminiKey] = useState('');
  
  // Dialog/Menu State
  const [isSettingsVisible, setIsSettingsVisible] = useState(false);
  const [isFabOpen, setIsFabOpen] = useState(false);
  
  useEffect(() => {
    loadSettings();
    loadDocuments();
  }, []);

  const loadSettings = async () => {
    try {
      const mKey = await AsyncStorage.getItem('mistralKey');
      const gKey = await AsyncStorage.getItem('geminiKey');
      if (mKey) setMistralKey(mKey);
      if (gKey) setGeminiKey(gKey);
    } catch (e) {
      console.error("Failed to load keys", e);
    }
  };

  const saveSettings = async () => {
    try {
      await AsyncStorage.setItem('mistralKey', mistralKey);
      await AsyncStorage.setItem('geminiKey', geminiKey);
      setIsSettingsVisible(false);
    } catch (e) {
      console.error("Failed to save keys", e);
    }
  };

  const loadDocuments = async () => {
    try {
      const docs = await AsyncStorage.getItem('saved_documents');
      if (docs) {
        setDocuments(JSON.parse(docs));
      }
    } catch (e) {
      console.error("Failed to load documents", e);
    }
  };

  const saveDocument = async (newDoc) => {
    try {
      const updatedDocs = [newDoc, ...documents];
      setDocuments(updatedDocs);
      await AsyncStorage.setItem('saved_documents', JSON.stringify(updatedDocs));
    } catch (e) {
      console.error("Failed to save document", e);
    }
  };

  const deleteDocument = async (id) => {
    try {
      const updatedDocs = documents.filter(doc => doc.id !== id);
      setDocuments(updatedDocs);
      await AsyncStorage.setItem('saved_documents', JSON.stringify(updatedDocs));
    } catch (e) {
      console.error("Failed to delete document", e);
    }
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;
      const file = result.assets[0];
      processFile(file);
    } catch (err) {
      Alert.alert('Error', 'Failed to pick document');
    }
  };

  const takePhoto = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (permission.status !== 'granted') {
        Alert.alert('Permission needed', 'Camera permission is required to scan documents.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
      });

      if (!result.canceled) {
        const asset = result.assets[0];
        // Normalize to look like DocumentPicker result
        const file = {
          uri: asset.uri,
          name: `Scan_${new Date().getTime()}.jpg`,
          mimeType: 'image/jpeg',
          size: asset.fileSize
        };
        processFile(file);
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to take photo');
    }
  };

  const processFile = async (file) => {
    if (!mistralKey || !geminiKey) {
      setIsSettingsVisible(true);
      Alert.alert('API Keys Missing', 'Please enter your API keys in Settings first.');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('file', {
      uri: file.uri,
      name: file.name,
      type: file.mimeType || 'application/pdf',
    });

    try {
      const response = await fetch(`${config.apiUrl}/upload`, {
        method: 'POST',
        body: formData,
        headers: {
          'x-mistral-key': mistralKey,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Upload failed: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      
      const newDoc = {
        id: data.file_id,
        name: file.name,
        date: new Date().toISOString(),
        extractedText: data.extracted_text,
        type: file.mimeType?.includes('pdf') ? 'PDF' : 'IMG'
      };

      await saveDocument(newDoc);
      navigation.navigate('Chat', { geminiKey, extractedText: newDoc.extractedText, docName: newDoc.name });
      
    } catch (error) {
      console.error(error);
      Alert.alert('Error', `Failed to process document: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }) => (
    <Card style={styles.card} onPress={() => navigation.navigate('Chat', { geminiKey, extractedText: item.extractedText, docName: item.name })}>
      <Card.Title
        title={item.name}
        subtitle={new Date(item.date).toLocaleDateString() + ' ' + new Date(item.date).toLocaleTimeString()}
        left={(props) => <IconButton {...props} icon={item.type === 'PDF' ? 'file-pdf-box' : 'image'} />}
        right={(props) => <IconButton {...props} icon="delete" onPress={() => deleteDocument(item.id)} />}
      />
    </Card>
  );

  return (
    <View style={styles.container}>
      <Appbar.Header elevated>
        <Appbar.Content title="My Scans" />
        <Appbar.Action icon="cog" onPress={() => setIsSettingsVisible(true)} />
      </Appbar.Header>

      {documents.length === 0 ? (
        <View style={styles.emptyState}>
          <Text variant="bodyLarge" style={{ color: '#888' }}>No documents yet.</Text>
          <Text variant="bodyMedium" style={{ color: '#888' }}>Tap + to scan or import.</Text>
        </View>
      ) : (
        <FlatList
          data={documents}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
        />
      )}

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" animating={true} color={theme.colors.primary} />
          <Text style={{ marginTop: 10, color: '#fff', fontWeight: 'bold' }}>Processing Document...</Text>
        </View>
      )}

      <Portal>
        <Dialog visible={isSettingsVisible} onDismiss={() => setIsSettingsVisible(false)}>
          <Dialog.Title>API Settings</Dialog.Title>
          <Dialog.Content>
            <TextInput
              mode="outlined"
              label="Mistral API Key"
              value={mistralKey}
              onChangeText={setMistralKey}
              secureTextEntry
              style={styles.input}
            />
            <TextInput
              mode="outlined"
              label="Gemini API Key"
              value={geminiKey}
              onChangeText={setGeminiKey}
              secureTextEntry
              style={styles.input}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setIsSettingsVisible(false)}>Cancel</Button>
            <Button onPress={saveSettings}>Save</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      <FAB.Group
        open={isFabOpen}
        icon={isFabOpen ? 'close' : 'plus'}
        actions={[
          {
            icon: 'qrcode',
            label: 'Scan QR Code',
            onPress: () => navigation.navigate('Scanner', { mode: 'qr' }),
          },
          {
            icon: 'file-upload',
            label: 'Import File',
            onPress: pickDocument,
          },
          {
            icon: 'camera',
            label: 'Scan Document',
            onPress: () => navigation.navigate('Scanner', { mode: 'doc' }),
          },
        ]}
        onStateChange={({ open }) => setIsFabOpen(open)}
        onPress={() => {
          if (isFabOpen) {
            // do nothing if open
          }
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  list: {
    padding: 10,
    paddingBottom: 80,
  },
  card: {
    marginBottom: 10,
    backgroundColor: 'white',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  input: {
    marginBottom: 10,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
});
