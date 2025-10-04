import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import foodData from '../data/foodData.json'; // Make sure this path is correct
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';

// Recommendation logic (no changes needed here for displaying new data)
const recommendDishes = (user, foodDatabase, selectedMealType) => {
    return foodDatabase.filter(dish => {
        const dishDiet = dish["Diet-type"]?.toLowerCase();
        const userDiet = user.foodPreference?.toLowerCase();

        if (userDiet === "veg" && dishDiet !== "veg") return false;
        if (userDiet === "non-veg" && dishDiet === "veg" && dishDiet !== "egg") return false;
        if (userDiet === "egg" && (dishDiet === "non-veg")) {
            return false;
        }

        const cuisineMatch = user.cuisineType?.some(c =>
            c.toLowerCase() === dish["Cuizine"]?.toLowerCase()
        );
        if (!cuisineMatch) return false;

        const dishIngredients = dish["ingredient"]?.toLowerCase().split(/,\s*/);
        for (let allergy of user.allergies || []) {
            if (dishIngredients && dishIngredients.includes(allergy.toLowerCase())) {
                return false;
            }
        }

        for (let disorder of user.comorbidities || []) {
            if (dish[disorder] && typeof dish[disorder] === 'string' && dish[disorder].toLowerCase() === "no") {
                return false;
            }
        }

        if (user.comorbidities && user.comorbidities.includes("diabetes") && dish["diabetes"]?.toLowerCase() === "no") {
             return false;
        }

        if (selectedMealType && selectedMealType !== 'All') {
            const dishMealTypes = dish["Meal-Type"] || [];
            if (!dishMealTypes.some(type => type.toLowerCase() === selectedMealType.toLowerCase())) {
                return false;
            }
        }

        return true;
    });
};


const DishRecommendationScreen = () => {
    const [userProfile, setUserProfile] = useState(null);
    const [allDishes, setAllDishes] = useState([]);
    const [recommended, setRecommended] = useState([]);
    const [selectedMealType, setSelectedMealType] = useState('All');
    const [loading, setLoading] = useState(true);

    const mealTypes = ['All', 'Breakfast', 'Lunch', 'Snack', 'Dinner', 'Soup'];

    useEffect(() => {
        const loadProfileAndDishes = async () => {
            try {
                const profileJson = await AsyncStorage.getItem('latestUserProfile');
                if (profileJson) {
                    const profile = JSON.parse(profileJson);
                    setUserProfile(profile);
                } else {
                    Alert.alert("Profile Missing", "User profile not found. Please complete your registration.");
                }
                setAllDishes(foodData);
            } catch (error) {
                console.error("Error loading profile or food data:", error);
                Alert.alert("Error", "Could not load data. Please try again.");
            } finally {
                setLoading(false);
            }
        };
        loadProfileAndDishes();
    }, []);

    useEffect(() => {
        if (userProfile && allDishes.length > 0) {
            const dishes = recommendDishes(userProfile, allDishes, selectedMealType);
            setRecommended(dishes);
        } else if (!loading) {
             setRecommended([]);
        }
    }, [userProfile, allDishes, selectedMealType, loading]);

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#0000ff" />
                <Text>Loading recommendations...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Recommended Dishes</Text>

            <View style={styles.pickerContainer}>
                <Text style={styles.pickerLabel}>Select Meal Type:</Text>
                <Picker
                    selectedValue={selectedMealType}
                    onValueChange={(itemValue, itemIndex) =>
                        setSelectedMealType(itemValue)
                    }
                    style={styles.picker}
                    itemStyle={styles.pickerItem}
                >
                    {mealTypes.map(type => (
                        <Picker.Item key={type} label={type} value={type} />
                    ))}
                </Picker>
            </View>

            {recommended.length === 0 ? (
                <Text style={styles.noDishesText}>
                    No suitable dishes found for your profile and selected meal type.
                    Try adjusting your preferences or selecting "All" meal types.
                </Text>
            ) : (
               <FlatList
  data={recommended}
  keyExtractor={(item, index) => `${item.Name}-${index}`}
  renderItem={({ item }) => (
    <View style={styles.card}>
      <Text style={styles.name}>{item.Name}</Text>
      <Text style={styles.detail}>Cuisine: {item.Cuizine || 'N/A'}</Text>
      <Text style={styles.detail}>Calories: {item.calories || 'N/A'} kcal</Text>

      {/* Macronutrients */}
      {'protein' in item && <Text style={styles.detail}>Protein: {item.protein} g</Text>}
      {'carbs' in item && <Text style={styles.detail}>Carbs: {item.carbs} g</Text>}
      {'fat' in item && <Text style={styles.detail}>Fat: {item.fat} g</Text>}

      {/* Diet type & meal time */}
      <Text style={styles.detail}>Diet Type: {item["Diet-type"] || 'N/A'}</Text>
      <Text style={styles.detail}>
        Meal Type(s): {(item["Meal-Type"] && item["Meal-Type"].join(', ')) || 'N/A'}
      </Text>

      {/* Comorbidity Suitability */}
      {userProfile?.comorbidities?.length > 0 && (
        <Text style={styles.detail}>
          Suitability:{" "}
          {userProfile.comorbidities.map(disorder => {
            const clean = disorder.trim().toLowerCase();
            const displayDisorder = clean.charAt(0).toUpperCase() + clean.slice(1);
            const suitability = item[clean] === "yes" ? "Yes" : "No";
            return `${displayDisorder}: ${suitability}`;
          }).join(', ')}
        </Text>
      )}
    </View>
  )}
/>

            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 15,
        backgroundColor: '#f5f5f5',
    },
    title: {
        fontSize: 26,
        fontWeight: 'bold',
        marginBottom: 15,
        textAlign: 'center',
        color: '#333',
    },
    pickerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
        paddingHorizontal: 10,
        backgroundColor: '#fff',
        borderRadius: 8,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    pickerLabel: {
        fontSize: 16,
        marginRight: 10,
        color: '#555',
    },
    picker: {
        flex: 1,
        height: 50,
    },
    pickerItem: {
        fontSize: 16,
        color: '#333',
    },
    card: {
        padding: 15,
        backgroundColor: '#e8f5e9',
        marginBottom: 10,
        borderRadius: 10,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 3,
    },
    name: {
        fontSize: 19,
        fontWeight: '700',
        color: '#2e7d32',
        marginBottom: 5,
    },
    detail: {
        fontSize: 15,
        color: '#555',
        marginBottom: 2,
    },
    noDishesText: {
        color: 'red',
        textAlign: 'center',
        marginTop: 20,
        fontSize: 16,
        paddingHorizontal: 20,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default DishRecommendationScreen;