import React, { useState } from 'react';
import { StyleSheet, View, ScrollView, Platform, Alert, Dimensions, Image } from 'react-native';
import { Button, Text, TextInput, Card, ActivityIndicator, useTheme } from 'react-native-paper';
import * as DocumentPicker from 'expo-document-picker';
import config from '../config';

export default function HomeScreen({ navigation, setExtractedText }) {
  const theme = useTheme();
  const [loading, setLoading] = useState(false);
  const [mistralKey, setMistralKey] = useState('');
  const [geminiKey, setGeminiKey] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      setSelectedFile(file);
      
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to pick document');
    }
  };

  const processDocument = async () => {
    if (!mistralKey || !geminiKey) {
      Alert.alert('Error', 'Please enter both API keys');
      return;
    }
    if (!selectedFile) {
      Alert.alert('Error', 'Please select a document first');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('file', {
      uri: selectedFile.uri,
      name: selectedFile.name,
      type: selectedFile.mimeType || 'application/pdf',
    });

    try {
      const response = await fetch(`${config.apiUrl}/upload`, {
        method: 'POST',
        body: formData,
        headers: {
          'x-mistral-key': mistralKey,
          // 'Content-Type': 'multipart/form-data' // Let fetch handle this for boundary
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Upload failed: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      setExtractedText(data.extracted_text);
      // Alert.alert('Success', 'Document processed successfully!');
      
      navigation.navigate('Chat', { geminiKey });
      
    } catch (error) {
      console.error(error);
      Alert.alert('Error', `Failed to process document: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const isWeb = Platform.OS === 'web';
  const containerWidth = isWeb ? Math.min(600, Dimensions.get('window').width * 0.9) : '100%';

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={{ width: containerWidth, alignSelf: 'center' }}>
          
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="headlineMedium" style={styles.title}>Welcome</Text>
              <Text variant="bodyLarge" style={styles.subtitle}>
                Upload a PDF or Image to chat with it using AI.
              </Text>

              <View style={styles.inputContainer}>
                <TextInput
                  mode="outlined"
                  label="Mistral API Key"
                  value={mistralKey}
                  onChangeText={setMistralKey}
                  secureTextEntry
                  style={styles.input}
                  right={<TextInput.Icon icon="key" />}
                />
                <TextInput
                  mode="outlined"
                  label="Gemini API Key"
                  value={geminiKey}
                  onChangeText={setGeminiKey}
                  secureTextEntry
                  style={styles.input}
                  right={<TextInput.Icon icon="key" />}
                />
              </View>

              <View style={styles.fileContainer}>
                <Button 
                  mode="outlined" 
                  onPress={pickDocument} 
                  icon="file-upload"
                  style={styles.button}
                >
                  {selectedFile ? 'Change Document' : 'Select Document'}
                </Button>
                {selectedFile && (
                  <Text style={styles.fileName}>
                    Selected: {selectedFile.name}
                  </Text>
                )}
              </View>

              <Button 
                mode="contained" 
                onPress={processDocument}
                loading={loading}
                disabled={loading || !selectedFile}
                style={styles.processButton}
                contentStyle={{ height: 50 }}
              >
                {loading ? 'Processing...' : 'Process & Chat'}
              </Button>

            </Card.Content>
          </Card>

          <Text style={styles.footer}>
            Powered by Mistral OCR & Gemini Flash
          </Text>

        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'center',
  },
  card: {
    elevation: 4,
    borderRadius: 8,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
    color: '#6200ee',
  },
  subtitle: {
    marginBottom: 24,
    textAlign: 'center',
    color: '#666',
  },
  inputContainer: {
    marginBottom: 20,
  },
  input: {
    marginBottom: 12,
  },
  fileContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  button: {
    width: '100%',
  },
  fileName: {
    marginTop: 8,
    fontSize: 14,
    color: '#333',
  },
  processButton: {
    marginTop: 10,
  },
  footer: {
    marginTop: 20,
    textAlign: 'center',
    color: '#999',
    fontSize: 12,
  },
});
