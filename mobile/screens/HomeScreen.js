import React, { useState } from 'react';
import { StyleSheet, Text, View, Button, ActivityIndicator, Alert, TextInput, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';

// Update this to your machine's IP if testing on device, or localhost for simulator
const API_URL = 'http://localhost:8000'; 

export default function HomeScreen({ navigation, setExtractedText }) {
  const [loading, setLoading] = useState(false);
  const [mistralKey, setMistralKey] = useState('');
  const [geminiKey, setGeminiKey] = useState('');

  const pickDocument = async () => {
    if (!mistralKey || !geminiKey) {
      Alert.alert('Error', 'Please enter both API keys');
      return;
    }

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      uploadDocument(file);
      
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to pick document');
    }
  };

  const uploadDocument = async (file) => {
    setLoading(true);
    const formData = new FormData();
    formData.append('file', {
      uri: file.uri,
      name: file.name,
      type: file.mimeType || 'application/pdf',
    });

    try {
      const response = await fetch(`${API_URL}/upload`, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
          'x-mistral-key': mistralKey,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Upload failed: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      setExtractedText(data.extracted_text);
      Alert.alert('Success', 'Document processed successfully!');
      
      navigation.navigate('Chat', { geminiKey });
      
    } catch (error) {
      console.error(error);
      Alert.alert('Error', `Failed to process document: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>GenAI OCR Chatbot</Text>
        <Text style={styles.subtitle}>Upload a PDF or Image to chat with it</Text>
        
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Mistral API Key</Text>
          <TextInput
            style={styles.input}
            value={mistralKey}
            onChangeText={setMistralKey}
            placeholder="Enter Mistral API Key"
            autoCapitalize="none"
            secureTextEntry
          />
          
          <Text style={styles.label}>Gemini API Key</Text>
          <TextInput
            style={styles.input}
            value={geminiKey}
            onChangeText={setGeminiKey}
            placeholder="Enter Gemini API Key"
            autoCapitalize="none"
            secureTextEntry
          />
        </View>

        <View style={styles.buttonContainer}>
          <Button title="Select & Process Document" onPress={pickDocument} disabled={loading} />
        </View>

        {loading && (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color="#0000ff" />
            <Text>Processing document with Mistral...</Text>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContainer: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
    textAlign: 'center',
  },
  inputContainer: {
    width: '100%',
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 5,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    backgroundColor: '#f9f9f9',
  },
  buttonContainer: {
    width: '100%',
    marginTop: 10,
  },
  loading: {
    marginTop: 20,
    alignItems: 'center',
  },
});