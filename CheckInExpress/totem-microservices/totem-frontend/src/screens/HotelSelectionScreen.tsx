import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types';
import { hotelService } from '../services';
import { HotelInfo } from '../types';

type HotelSelectionNavigationProp = StackNavigationProp<RootStackParamList, 'HotelSelection'>;

const HotelSelectionScreen: React.FC = () => {
  const navigation = useNavigation<HotelSelectionNavigationProp>();
  const [hotels, setHotels] = useState<HotelInfo[]>([]);
  const [selectedHotel, setSelectedHotel] = useState<HotelInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHotels();
  }, []);

  const loadHotels = async () => {
    try {
      setLoading(true);
      const availableHotels = await hotelService.getAvailableHotels();
      setHotels(availableHotels);
    } catch (error) {
      console.error('[HotelSelection] Erro ao carregar hotéis:', error);
      Alert.alert('Erro', 'Não foi possível carregar a lista de hotéis');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectHotel = (hotel: HotelInfo) => {
    setSelectedHotel(hotel);
  };

  const handleContinue = () => {
    if (selectedHotel) {
      navigation.navigate('ApiKeyInput', { hotel: selectedHotel });
    }
  };

  const renderHotelItem = ({ item }: { item: HotelInfo }) => {
    const isSelected = selectedHotel?.id === item.id;

    return (
      <TouchableOpacity
        style={[styles.hotelCard, isSelected && styles.hotelCardSelected]}
        onPress={() => handleSelectHotel(item)}
        activeOpacity={0.7}
      >
        <View style={styles.hotelIconContainer}>
          <View style={[styles.hotelIcon, isSelected && styles.hotelIconSelected]}>
            <Text style={[styles.hotelIconText, isSelected && styles.hotelIconTextSelected]}>
              {item.name.substring(0, 2).toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.hotelInfo}>
          <Text style={[styles.hotelName, isSelected && styles.hotelNameSelected]}>
            {item.name}
          </Text>
          {item.address && (
            <Text style={styles.hotelAddress} numberOfLines={1}>
              {item.address}
            </Text>
          )}
          {item.phone && (
            <Text style={styles.hotelPhone}>{item.phone}</Text>
          )}
        </View>

        {isSelected && (
          <View style={styles.selectedIndicator}>
            <View style={styles.checkmark} />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#FF6B35" />
        <View style={styles.header}>
          <Text style={styles.headerTitle}>CheckIn Express</Text>
          <Text style={styles.headerSubtitle}>Configuração do Totem</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF6B35" />
          <Text style={styles.loadingText}>Carregando hotéis...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#FF6B35" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>CheckIn Express</Text>
        <Text style={styles.headerSubtitle}>Configuração do Totem</Text>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.titleContainer}>
          <Text style={styles.stepText}>Passo 1 de 3</Text>
          <Text style={styles.title}>Selecione o Hotel</Text>
          <Text style={styles.subtitle}>
            Escolha o hotel onde este totem está instalado
          </Text>
        </View>

        <FlatList
          data={hotels}
          renderItem={renderHotelItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.hotelList}
          showsVerticalScrollIndicator={false}
        />
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.continueButton, !selectedHotel && styles.continueButtonDisabled]}
          onPress={handleContinue}
          disabled={!selectedHotel}
        >
          <Text style={styles.continueButtonText}>Continuar</Text>
        </TouchableOpacity>

        {selectedHotel && (
          <Text style={styles.selectedHotelText}>
            Hotel selecionado: {selectedHotel.name}
          </Text>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    backgroundColor: '#FF6B35',
    paddingVertical: 20,
    paddingHorizontal: 20,
    alignItems: 'center',
    paddingTop: 40,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: '#FFFFFF',
    fontSize: 14,
    marginTop: 5,
    opacity: 0.9,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  titleContainer: {
    paddingVertical: 30,
    alignItems: 'center',
  },
  stepText: {
    fontSize: 14,
    color: '#FF6B35',
    fontWeight: '600',
    marginBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
  },
  hotelList: {
    paddingBottom: 20,
  },
  hotelCard: {
    flexDirection: 'row',
    backgroundColor: '#F8F8F8',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    borderWidth: 2,
    borderColor: 'transparent',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
  hotelCardSelected: {
    backgroundColor: '#FFF5F2',
    borderColor: '#FF6B35',
    elevation: 4,
  },
  hotelIconContainer: {
    marginRight: 15,
  },
  hotelIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  hotelIconSelected: {
    backgroundColor: '#FF6B35',
  },
  hotelIconText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#666666',
  },
  hotelIconTextSelected: {
    color: '#FFFFFF',
  },
  hotelInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  hotelName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 5,
  },
  hotelNameSelected: {
    color: '#FF6B35',
  },
  hotelAddress: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 3,
  },
  hotelPhone: {
    fontSize: 14,
    color: '#999999',
  },
  selectedIndicator: {
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FF6B35',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 30,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  continueButton: {
    backgroundColor: '#FF6B35',
    paddingVertical: 18,
    borderRadius: 25,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  continueButtonDisabled: {
    backgroundColor: '#CCCCCC',
    elevation: 0,
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  selectedHotelText: {
    textAlign: 'center',
    color: '#666666',
    fontSize: 14,
    marginTop: 15,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#666666',
  },
});

export default HotelSelectionScreen;

