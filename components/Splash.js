// components/Splash.js
import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function Splash() {
  return (
    <LinearGradient colors={['#f3f4ff','#eef2ff']} style={styles.fill}>
      <View style={styles.center}>
        {/* Replace with assets/icon.png for a real icon */}
        <View style={styles.logoWrap}>
          <Text style={styles.logo}>BP</Text>
        </View>
        <Text style={styles.name}>BuzinessPally</Text>
        <Text style={styles.tag}>Smart books for small shops</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill:{flex:1,justifyContent:'center',alignItems:'center'},
  center:{alignItems:'center'},
  logoWrap:{width:110,height:110,borderRadius:28,backgroundColor:'#fff',justifyContent:'center',alignItems:'center',shadowColor:'#000',shadowOpacity:0.06,elevation:6},
  logo:{fontSize:36,fontWeight:'900',color:'#302AF3'},
  name:{fontSize:22,fontWeight:'900',color:'#111',marginTop:12},
  tag:{color:'#666',marginTop:6}
});
