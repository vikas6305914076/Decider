import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';

import Colors from '@/constants/Colors';
import { useAuth } from '@/hooks/useAuth';
import { uploadPollOptionImage } from '@/services/media-service';
import { createPoll } from '@/services/poll-service';

export default function CreatePollScreen() {
  const { user, showToast } = useAuth();
  const [question, setQuestion] = useState('');
  const [optionA, setOptionA] = useState('Buy this one');
  const [optionB, setOptionB] = useState('Buy the other one');
  const [optionAImageUri, setOptionAImageUri] = useState<string | null>(null);
  const [optionBImageUri, setOptionBImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const pickOptionImage = async (option: 'A' | 'B', source: 'camera' | 'library') => {
    try {
      if (source === 'camera') {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          showToast('error', 'Camera permission is required to take a photo.');
          return;
        }
      } else {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          showToast('error', 'Gallery permission is required to upload a photo.');
          return;
        }
      }

      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync({
              allowsEditing: true,
              aspect: [4, 4],
              mediaTypes: ['images'],
              quality: 0.8,
            })
          : await ImagePicker.launchImageLibraryAsync({
              allowsEditing: true,
              aspect: [4, 4],
              mediaTypes: ['images'],
              quality: 0.8,
            });

      if (result.canceled || !result.assets?.[0]?.uri) {
        return;
      }

      if (option === 'A') {
        setOptionAImageUri(result.assets[0].uri);
      } else {
        setOptionBImageUri(result.assets[0].uri);
      }
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Failed to pick image.');
    }
  };

  const handleCreate = async () => {
    if (!user) {
      showToast('error', 'You must be signed in to create a poll.');
      return;
    }

    if (!question.trim() || !optionA.trim() || !optionB.trim()) {
      showToast('error', 'Question and both options are required.');
      return;
    }

    if (!optionAImageUri || !optionBImageUri) {
      showToast('error', 'Please add two item photos before publishing.');
      return;
    }

    setLoading(true);
    try {
      const [optionAImageUrl, optionBImageUrl] = await Promise.all([
        uploadPollOptionImage(user.id, 'A', optionAImageUri),
        uploadPollOptionImage(user.id, 'B', optionBImageUri),
      ]);

      await createPoll({
        question,
        optionA,
        optionB,
        optionAImageUrl,
        optionBImageUrl,
        createdBy: user.id,
      });
      setQuestion('');
      setOptionA('Buy this one');
      setOptionB('Buy the other one');
      setOptionAImageUri(null);
      setOptionBImageUri(null);
      showToast('success', 'Poll created successfully.');
    } catch (error) {
      console.error('[CreatePollScreen] handleCreate failed', error);
      showToast('error', error instanceof Error ? error.message : 'Failed to create poll.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#050816', '#0E1326', '#16122D']} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>SHOPPING DECIDER</Text>
        <Text style={styles.title}>Compare two items with photos.</Text>
        <Text style={styles.subtitle}>
          Capture two products or upload them manually, then let your people vote on what you should buy.
        </Text>

        <View style={styles.card}>
          <Text style={styles.label}>Question</Text>
          <TextInput
            multiline
            style={styles.input}
            value={question}
            onChangeText={setQuestion}
            placeholder="Which shoes should I buy?"
            placeholderTextColor="#7B849C"
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Option A</Text>
          <TextInput
            style={styles.optionInput}
            value={optionA}
            onChangeText={setOptionA}
            placeholder="Black shoes"
            placeholderTextColor="#7B849C"
          />
          <OptionImagePicker
            imageUri={optionAImageUri}
            title="Photo for option A"
            onCameraPress={() => pickOptionImage('A', 'camera')}
            onLibraryPress={() => pickOptionImage('A', 'library')}
          />

          <Text style={styles.label}>Option B</Text>
          <TextInput
            style={styles.optionInput}
            value={optionB}
            onChangeText={setOptionB}
            placeholder="White shoes"
            placeholderTextColor="#7B849C"
          />
          <OptionImagePicker
            imageUri={optionBImageUri}
            title="Photo for option B"
            onCameraPress={() => pickOptionImage('B', 'camera')}
            onLibraryPress={() => pickOptionImage('B', 'library')}
          />
        </View>

        <Pressable style={[styles.submitButton, loading ? styles.disabled : null]} onPress={handleCreate} disabled={loading}>
          {loading ? <ActivityIndicator color="#091103" /> : <Text style={styles.submitText}>Publish Poll</Text>}
        </Pressable>
      </ScrollView>
    </LinearGradient>
  );
}

function OptionImagePicker({
  title,
  imageUri,
  onCameraPress,
  onLibraryPress,
}: {
  title: string;
  imageUri: string | null;
  onCameraPress: () => void;
  onLibraryPress: () => void;
}) {
  return (
    <View style={styles.imagePickerBlock}>
      <Text style={styles.helperText}>{title}</Text>
      {imageUri ? (
        <Image source={{ uri: imageUri }} style={styles.previewImage} />
      ) : (
        <View style={styles.previewPlaceholder}>
          <Text style={styles.previewPlaceholderText}>No photo selected yet</Text>
        </View>
      )}
      <View style={styles.imageActions}>
        <Pressable style={styles.imageActionButton} onPress={onCameraPress}>
          <Text style={styles.imageActionTextPrimary}>Open Camera</Text>
        </Pressable>
        <Pressable style={styles.imageActionButtonSecondary} onPress={onLibraryPress}>
          <Text style={styles.imageActionTextSecondary}>Upload Manually</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, gap: 16, paddingBottom: 120 },
  eyebrow: { color: Colors.brand.lime, fontSize: 12, fontWeight: '800', letterSpacing: 1.8, marginTop: 24 },
  title: { color: '#F5F7FB', fontSize: 30, fontWeight: '900', lineHeight: 36 },
  subtitle: { color: '#A7B0C1', fontSize: 15, lineHeight: 22 },
  card: {
    backgroundColor: 'rgba(16,20,39,0.96)',
    borderWidth: 1,
    borderColor: '#222948',
    borderRadius: 22,
    padding: 18,
    gap: 12,
  },
  label: { color: '#F5F7FB', fontSize: 16, fontWeight: '700' },
  input: {
    backgroundColor: '#0A1021',
    color: '#DCE3F1',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#2A3055',
    minHeight: 110,
    padding: 16,
    textAlignVertical: 'top',
  },
  optionInput: {
    backgroundColor: '#0A1021',
    color: '#DCE3F1',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#2A3055',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  imagePickerBlock: {
    gap: 10,
    marginBottom: 6,
  },
  helperText: {
    color: '#93A0BA',
    fontSize: 13,
  },
  previewImage: {
    width: '100%',
    height: 220,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#2A3055',
  },
  previewPlaceholder: {
    height: 160,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#2A3055',
    borderStyle: 'dashed',
    backgroundColor: '#0A1021',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  previewPlaceholderText: {
    color: '#7B849C',
    fontWeight: '700',
  },
  imageActions: {
    flexDirection: 'row',
    gap: 10,
  },
  imageActionButton: {
    flex: 1,
    borderRadius: 14,
    backgroundColor: Colors.brand.lime,
    paddingVertical: 12,
    alignItems: 'center',
  },
  imageActionButtonSecondary: {
    flex: 1,
    borderRadius: 14,
    backgroundColor: '#24173E',
    borderWidth: 1,
    borderColor: '#52317E',
    paddingVertical: 12,
    alignItems: 'center',
  },
  imageActionTextPrimary: {
    color: '#091103',
    fontWeight: '800',
  },
  imageActionTextSecondary: {
    color: '#F5F7FB',
    fontWeight: '800',
  },
  submitButton: {
    borderRadius: 20,
    backgroundColor: Colors.brand.lime,
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitText: { color: '#091103', fontSize: 16, fontWeight: '900' },
  disabled: { opacity: 0.6 },
});
