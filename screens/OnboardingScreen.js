// screens/OnboardingScreen.js
import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import AppIntroSlider from 'react-native-app-intro-slider';
import AsyncStorage from '@react-native-async-storage/async-storage';

const slides = [
  { key: 's1', title: 'Welcome to BuzinessPally', text: 'Track stock, sales and profits effortlessly.', icon: null },
  { key: 's2', title: 'Manage Inventory', text: 'Add items with units, costs and restock with accurate weighted-average pricing.', icon: null },
  { key: 's3', title: 'Record Sales & Reports', text: 'Daily/market reminders and export monthly CSV reports.', icon: null },
];

export default function OnboardingScreen({ navigation }) {
  const onDone = async () => {
    await AsyncStorage.setItem('@buz_onboard_shown', 'true');
    navigation.replace('Auth');
  };

  const renderItem = ({ item }) => (
    <View style={styles.slide}>
      <View style={styles.illus}><Text style={{fontSize:48,color:'#302AF3'}}>BP</Text></View>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.text}>{item.text}</Text>
    </View>
  );

  return (
    <AppIntroSlider
      data={slides}
      renderItem={renderItem}
      onDone={onDone}
      showSkipButton
      onSkip={onDone}
      activeDotStyle={{backgroundColor:'#302AF3'}}
    />
  );
}

const styles = StyleSheet.create({
  slide:{flex:1,justifyContent:'center',alignItems:'center',padding:24,backgroundColor:'#f6f7fb'},
  illus:{width:140,height:140,borderRadius:18,backgroundColor:'#fff',justifyContent:'center',alignItems:'center',marginBottom:20,shadowColor:'#000',shadowOpacity:0.04,elevation:4},
  title:{fontSize:20,fontWeight:'800',color:'#111',textAlign:'center'},
  text:{color:'#666',marginTop:10,textAlign:'center'}
});
