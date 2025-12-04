import React, { useState } from 'react';
import { Text, View, StyleSheet, Button, TouchableOpacity, Linking, Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';

export default function QRScanner({ onClose }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  if (!permission) {
    return <View style={styles.container}><Text>Cargando...</Text></View>;
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Necesitamos tu permiso para usar la cámara</Text>
        <Button title="Conceder permiso" onPress={requestPermission} />
      </View>
    );
  }

  const handleBarCodeScanned = async ({ type, data }) => {
    setScanned(true);
    
    // Verificar si es una URL
    const isUrl = data.startsWith('http://') || data.startsWith('https://') || data.startsWith('www.');
    
    if (isUrl) {
      try {
        const url = data.startsWith('www.') ? `https://${data}` : data;
        const canOpen = await Linking.canOpenURL(url);
        
        if (canOpen) {
          Alert.alert(
            'Abrir enlace',
            `¿Deseas abrir este enlace?\n${url}`,
            [
              {
                text: 'Cancelar',
                style: 'cancel',
                onPress: () => setScanned(false)
              },
              {
                text: 'Abrir',
                onPress: async () => {
                  await Linking.openURL(url);
                  setScanned(false);
                }
              }
            ]
          );
        } else {
          Alert.alert('Error', 'No se puede abrir este enlace');
          setScanned(false);
        }
      } catch (error) {
        Alert.alert('Error', 'No se pudo abrir el enlace');
        setScanned(false);
      }
    } else {
      Alert.alert(
        'QR Escaneado',
        `Tipo: ${type}\nDatos: ${data}`,
        [
          {
            text: 'OK',
            onPress: () => setScanned(false)
          }
        ]
      );
    }
  };

  return (
    <View style={styles.container}>
      <CameraView
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: ['qr', 'pdf417'],
        }}
        style={styles.camera}
        facing="back"
      />
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Text style={styles.closeButtonText}>✕ Cerrar</Text>
        </TouchableOpacity>
        <View style={styles.scanArea}>
          <Text style={styles.instructions}>Apunta al código QR</Text>
        </View>
      </View>
      {scanned && (
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.button} onPress={() => setScanned(false)}>
            <Text style={styles.buttonText}>Escanear de nuevo</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  scanArea: {
    width: 250,
    height: 250,
    borderWidth: 2,
    borderColor: '#fff',
    borderRadius: 20,
    justifyContent: 'flex-end',
    padding: 20,
  },
  instructions: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: 10,
    borderRadius: 8,
  },
  message: {
    textAlign: 'center',
    paddingBottom: 10,
    fontSize: 16,
    color: '#fff',
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
  },
  button: {
    backgroundColor: '#007bff',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});