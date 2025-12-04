import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRef, useState } from 'react';
import { Button, View, Image, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function AbrirCam({ onClose, onPhotoTaken }) {
    const [permission, requestPermission] = useCameraPermissions();
    const [photo, setPhoto] = useState(null);
    const cameraRef = useRef(null);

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

    const takePhoto = async () => {
        if (cameraRef.current) {
            const result = await cameraRef.current.takePictureAsync();
            setPhoto(result.uri);
        }
    };

    const confirmarFoto = () => {
        if (photo && onPhotoTaken) {
            onPhotoTaken(photo);
        }
    };

    return (
        <View style={styles.container}>
            {!photo ? (
                <>
                    <View style={styles.cameraContainer}>
                        <CameraView 
                            ref={cameraRef} 
                            style={styles.camera}
                            ratio="16:9"
                        />
                    </View>
                    <SafeAreaView edges={['bottom']} style={styles.safeArea}>
                        <View style={styles.botones}>
                            <TouchableOpacity style={styles.buttonCamera} onPress={takePhoto}>
                                <Text style={styles.buttonText}>Tomar foto</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.buttonCamera, styles.buttonClose]} onPress={onClose}>
                                <Text style={styles.buttonText}>Cerrar</Text>
                            </TouchableOpacity>
                        </View>
                    </SafeAreaView>
                </>
            ) : (
                <>
                    <View style={styles.cameraContainer}>
                        <Image source={{ uri: photo }} style={styles.camera} resizeMode="cover" />
                    </View>
                    <SafeAreaView edges={['bottom']} style={styles.safeArea}>
                        <View style={styles.botones}>
                            <TouchableOpacity style={styles.buttonCamera} onPress={() => setPhoto(null)}>
                                <Text style={styles.buttonText}>Tomar otra</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.buttonCamera, styles.buttonSuccess]} onPress={confirmarFoto}>
                                <Text style={styles.buttonText}>Usar esta foto</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.buttonCamera, styles.buttonClose]} onPress={onClose}>
                                <Text style={styles.buttonText}>Cancelar</Text>
                            </TouchableOpacity>
                        </View>
                    </SafeAreaView>
                </>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    cameraContainer: {
        flex: 1,
        width: SCREEN_WIDTH,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    },
    camera: {
        width: SCREEN_WIDTH,
        height: SCREEN_HEIGHT,
    },
    message: {
        textAlign: 'center',
        paddingBottom: 10,
        fontSize: 16,
    },
    safeArea: {
        backgroundColor: '#000',
    },
    botones: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        padding: 10,
        gap: 10,
        backgroundColor: '#000',
    },
    buttonCamera: {
        backgroundColor: '#007bff',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 8,
        flex: 1,
        marginHorizontal: 5,
        alignItems: 'center',
    },
    buttonClose: {
        backgroundColor: '#ff4444',
    },
    buttonSuccess: {
        backgroundColor: '#28a745',
    },
    buttonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
    },
});