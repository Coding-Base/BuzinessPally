// screens/AuthScreen.js
import React, { useState, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserContext } from '../App';

export default function AuthScreen() {
  const [name, setName] = useState('');
  const [business, setBusiness] = useState('');
  const { setUser } = useContext(UserContext);

  const onCreate = async () => {
    if (!name.trim() || !business.trim()) {
      Alert.alert('Please enter both your name and business name.');
      return;
    }
    const userObj = { name: name.trim(), business: business.trim(), createdAt: new Date().toISOString() };
    await AsyncStorage.setItem('@shop_user', JSON.stringify(userObj));
    setUser(userObj);
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={styles.card}>
        <Text style={styles.title}>Welcome — ShopKeeper</Text>
        <Text style={styles.subtitle}>Set up your account</Text>

        <TextInput placeholder="Your full name" style={styles.input} value={name} onChangeText={setName} />
        <TextInput placeholder="Business name" style={styles.input} value={business} onChangeText={setBusiness} />

        <TouchableOpacity style={styles.button} onPress={onCreate}>
          <Text style={styles.btnText}>Create Account</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:{flex:1,justifyContent:'center',alignItems:'center',backgroundColor:'#f6f7fb'},
  card:{width:'90%',padding:20,backgroundColor:'#fff',borderRadius:12,shadowColor:"#000",shadowOffset:{width:0,height:4},shadowOpacity:0.05,elevation:4},
  title:{fontSize:22,fontWeight:'700',marginBottom:6},
  subtitle:{color:'#666',marginBottom:16},
  input:{borderWidth:1,borderColor:'#e6e6e6',padding:12,borderRadius:8,marginBottom:12},
  button:{backgroundColor:'#302AF3',padding:12,borderRadius:10,alignItems:'center',marginTop:8},
  btnText:{color:'#fff',fontWeight:'600'}
});
