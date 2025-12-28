import React from 'react';
import { StyleSheet, View, Linking } from 'react-native';
import { Text, Button, Card, useTheme } from 'react-native-paper';

export default function QRResultScreen({ route, navigation }) {
  const { type, data } = route.params;
  const theme = useTheme();

  const handleOpenLink = () => {
    if (data.startsWith('http')) {
        Linking.openURL(data);
    }
  };

  const isUrl = data && data.startsWith('http');

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Title title="QR Code Detected" left={(props) => <Text {...props} style={{fontSize:24}}>📷</Text>} />
        <Card.Content>
            <Text variant="bodyMedium" style={{color: '#666', marginBottom: 10}}>Type: {type}</Text>
            <Text variant="headlineSmall" style={styles.data}>{data}</Text>
        </Card.Content>
        <Card.Actions>
            <Button onPress={() => navigation.goBack()}>Scan Again</Button>
            {isUrl && (
                <Button mode="contained" onPress={handleOpenLink}>Open Link</Button>
            )}
            {!isUrl && (
                <Button mode="contained" onPress={() => {}}>Copy</Button>
            )}
        </Card.Actions>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  card: {
    padding: 10,
  },
  data: {
    fontWeight: 'bold',
    marginVertical: 20,
    color: '#6200ee',
  },
});
