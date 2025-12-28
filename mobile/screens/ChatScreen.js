import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, View, FlatList, KeyboardAvoidingView, Platform, Dimensions, ScrollView } from 'react-native';
import { TextInput, IconButton, Surface, Text, ActivityIndicator, useTheme, SegmentedButtons } from 'react-native-paper';
import config from '../config';

export default function ChatScreen({ route, navigation }) {
  const { geminiKey, extractedText, docName } = route.params;
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState('chat'); // 'chat' or 'doc'
  const flatListRef = useRef(null);

  useEffect(() => {
    if (docName) {
      navigation.setOptions({ title: docName });
    }
  }, [docName]);

  const sendMessage = async () => {
    if (!query.trim()) return;

    const userMessage = { id: Date.now().toString(), text: query, sender: 'user' };
    setMessages(prev => [...prev, userMessage]);
    setQuery('');
    setLoading(true);

    try {
      const response = await fetch(`${config.apiUrl}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-gemini-key': geminiKey,
        },
        body: JSON.stringify({
          user_query: userMessage.text,
          document_context: extractedText || "No text extracted from document."
        }),
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();
      const aiMessage = { id: (Date.now() + 1).toString(), text: data.answer, sender: 'ai' };
      setMessages(prev => [...prev, aiMessage]);
      
    } catch (error) {
      console.error(error);
      const errorMessage = { id: (Date.now() + 1).toString(), text: "Error connecting to AI. Please try again.", sender: 'ai', isError: true };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }) => {
    const isUser = item.sender === 'user';
    return (
      <View style={[
        styles.messageContainer,
        isUser ? styles.userMessageContainer : styles.aiMessageContainer
      ]}>
        <Surface style={[
          styles.bubble, 
          isUser ? { backgroundColor: theme.colors.primary } : { backgroundColor: theme.colors.surfaceVariant },
          item.isError && { backgroundColor: theme.colors.errorContainer }
        ]} elevation={1}>
          <Text style={[
            styles.messageText,
            isUser ? { color: '#fff' } : { color: theme.colors.onSurfaceVariant },
            item.isError && { color: theme.colors.onErrorContainer }
          ]}>
            {item.text}
          </Text>
        </Surface>
      </View>
    );
  };

  const isWeb = Platform.OS === 'web';
  const containerWidth = isWeb ? Math.min(800, Dimensions.get('window').width * 0.9) : '100%';

  return (
    <View style={styles.container}>
      <View style={[styles.innerContainer, { width: containerWidth }]}>
        
        <View style={styles.segmentedContainer}>
          <SegmentedButtons
            value={viewMode}
            onValueChange={setViewMode}
            buttons={[
              { value: 'chat', label: 'Chat', icon: 'chat' },
              { value: 'doc', label: 'Document', icon: 'file-document' },
            ]}
          />
        </View>

        {viewMode === 'doc' ? (
          <ScrollView contentContainerStyle={styles.docContent}>
            <Text variant="bodyMedium" selectable>{extractedText}</Text>
          </ScrollView>
        ) : (
          <>
            <FlatList
              ref={flatListRef}
              data={messages}
              renderItem={renderItem}
              keyExtractor={item => item.id}
              contentContainerStyle={styles.listContent}
              onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
            />
            
            {loading && (
              <View style={styles.loadingContainer}>
                <ActivityIndicator animating={true} color={theme.colors.primary} />
                <Text style={{ marginLeft: 10, color: theme.colors.secondary }}>Thinking...</Text>
              </View>
            )}

            <KeyboardAvoidingView
              behavior={Platform.OS === "ios" ? "padding" : undefined}
              keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
            >
              <Surface style={styles.inputContainer} elevation={4}>
                <TextInput
                  mode="flat"
                  placeholder="Ask a question..."
                  value={query}
                  onChangeText={setQuery}
                  style={styles.input}
                  underlineColor="transparent"
                  activeUnderlineColor="transparent"
                  right={
                    <TextInput.Icon 
                      icon="send" 
                      onPress={sendMessage} 
                      disabled={loading || !query.trim()}
                      color={theme.colors.primary}
                    />
                  }
                  onSubmitEditing={sendMessage}
                />
              </Surface>
            </KeyboardAvoidingView>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
  },
  innerContainer: {
    flex: 1,
    backgroundColor: '#fff',
    maxWidth: '100%',
  },
  segmentedContainer: {
    padding: 10,
    backgroundColor: '#fff',
  },
  docContent: {
    padding: 20,
  },
  listContent: {
    padding: 16,
    paddingBottom: 20,
  },
  messageContainer: {
    marginBottom: 12,
    flexDirection: 'row',
  },
  userMessageContainer: {
    justifyContent: 'flex-end',
  },
  aiMessageContainer: {
    justifyContent: 'flex-start',
  },
  bubble: {
    padding: 12,
    borderRadius: 20,
    maxWidth: '80%',
    borderBottomRightRadius: 20, // adjust dynamically if needed
  },
  messageText: {
    fontSize: 16,
    lineHeight: 24,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    marginLeft: 16,
  },
  inputContainer: {
    padding: 8,
    borderTopWidth: 1,
    borderColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  input: {
    backgroundColor: '#f5f5f5',
    borderRadius: 25,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    height: 56, // Standard height for Paper inputs
    fontSize: 16,
  },
});
