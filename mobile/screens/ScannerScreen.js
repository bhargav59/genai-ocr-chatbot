import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, View, TouchableOpacity, Text, Dimensions, Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { IconButton, Button, SegmentedButtons, useTheme, ActivityIndicator } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ScannerScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [mode, setMode] = useState('doc'); // 'doc', 'id', 'qr'
  const [facing, setFacing] = useState('back');
  const [loading, setLoading] = useState(false);
  const cameraRef = useRef(null);
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  
  // ID Card State
  const [idSide, setIdSide] = useState('front'); // 'front', 'back'
  const [idFrontImage, setIdFrontImage] = useState(null);

  useEffect(() => {
    if (!permission) {
      requestPermission();
    }
  }, [permission]);

  if (!permission) {
    return <View />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={{ textAlign: 'center', marginBottom: 20 }}>We need your permission to show the camera</Text>
        <Button mode="contained" onPress={requestPermission}>Grant Permission</Button>
      </View>
    );
  }

  const handleBarcodeScanned = ({ type, data }) => {
    if (mode === 'qr') {
        navigation.navigate('QRResult', { type, data });
    }
  };

  const takePicture = async () => {
    if (!cameraRef.current) return;
    setLoading(true);

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        skipProcessing: true // faster
      });

      if (mode === 'doc') {
        navigation.navigate('Editor', { imageUri: photo.uri });
      } else if (mode === 'id') {
        if (idSide === 'front') {
          setIdFrontImage(photo.uri);
          setIdSide('back');
          Alert.alert('Front Captured', 'Now scan the back side.');
        } else {
          // Both sides captured
          navigation.navigate('Editor', { 
            imageUri: photo.uri, // pass back image as main
            idFrontUri: idFrontImage,
            mode: 'id'
          });
          // Reset state
          setIdSide('front');
          setIdFrontImage(null);
        }
      }
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to take picture');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <CameraView 
        style={styles.camera} 
        facing={facing}
        onBarcodeScanned={mode === 'qr' ? handleBarcodeScanned : undefined}
        ref={cameraRef}
      >
        <View style={[styles.overlay, { top: insets.top }]}>
          <IconButton icon="close" iconColor="white" onPress={() => navigation.goBack()} />
          <IconButton 
            icon={facing === 'back' ? 'camera-rear' : 'camera-front'} 
            iconColor="white" 
            onPress={() => setFacing(current => (current === 'back' ? 'front' : 'back'))} 
          />
        </View>

        {/* Guides */}
        <View style={styles.guideContainer}>
          {mode === 'qr' && <View style={styles.qrGuide} />}
          {mode === 'id' && (
            <View style={styles.idGuide}>
              <Text style={styles.guideText}>{idSide === 'front' ? 'FRONT SIDE' : 'BACK SIDE'}</Text>
            </View>
          )}
          {mode === 'doc' && <View style={styles.docGuide} />}
        </View>

        {/* Controls */}
        <View style={[styles.controls, { paddingBottom: insets.bottom + 20 }]}>
          <SegmentedButtons
            value={mode}
            onValueChange={(val) => {
                setMode(val);
                setIdSide('front');
                setIdFrontImage(null);
            }}
            buttons={[
              { value: 'doc', label: 'Doc' },
              { value: 'id', label: 'ID Card' },
              { value: 'qr', label: 'QR' },
            ]}
            style={styles.modeSelector}
            theme={{ colors: { secondaryContainer: 'rgba(255,255,255,0.2)', onSecondaryContainer: 'white', outline: 'transparent' } }}
          />

          {mode !== 'qr' && (
            <TouchableOpacity onPress={takePicture} style={styles.captureBtn} disabled={loading}>
              <View style={styles.captureInner}>
                {loading && <ActivityIndicator color={theme.colors.primary} />}
              </View>
            </TouchableOpacity>
          )}
           {mode === 'qr' && <Text style={{color: 'white', marginTop: 20}}>Point at a QR code</Text>}
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 10,
    zIndex: 10,
  },
  guideContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qrGuide: {
    width: 250,
    height: 250,
    borderWidth: 2,
    borderColor: '#03dac6',
    backgroundColor: 'transparent',
  },
  idGuide: {
    width: Dimensions.get('window').width * 0.85,
    height: Dimensions.get('window').width * 0.85 * 0.63, // Standard ID ratio
    borderWidth: 2,
    borderColor: 'white',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  docGuide: {
    width: Dimensions.get('window').width * 0.8,
    height: Dimensions.get('window').height * 0.6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
    borderStyle: 'dashed',
  },
  guideText: {
    color: 'white',
    fontWeight: 'bold',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 5,
    borderRadius: 5,
  },
  controls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingTop: 20,
  },
  modeSelector: {
    width: '80%',
    marginBottom: 20,
  },
  captureBtn: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'white', // inner circle
    borderWidth: 2,
    borderColor: '#000',
  },
});
