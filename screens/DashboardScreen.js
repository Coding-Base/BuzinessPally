// screens/DashboardScreen.js
import React, { useEffect, useState, useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserContext, SettingsContext } from '../App';
import { Ionicons } from '@expo/vector-icons';

export default function DashboardScreen({ navigation }) {
  const { user } = useContext(UserContext);
  const { settings } = useContext(SettingsContext);
  const [inventory, setInventory] = useState([]);
  const [sales, setSales] = useState([]);
  const [summary, setSummary] = useState({ stockValue:0, monthRevenue:0, monthCOGS:0, monthProfit:0 });
  const currency = settings?.currency?.symbol || '₦';

  useEffect(() => {
    const load = async () => {
      const invj = await AsyncStorage.getItem('@shop_inventory');
      const inv = invj ? JSON.parse(invj) : [];
      setInventory(inv);
      const sj = await AsyncStorage.getItem('@shop_sales');
      const s = sj ? JSON.parse(sj) : [];
      setSales(s);
      computeSummary(inv, s);
    };
    const unsub = navigation.addListener('focus', load);
    load();
    return unsub;
  }, [navigation, settings]);

  const computeSummary = (inv, s) => {
    const stockValue = inv.reduce((acc, it) => acc + (Number(it.totalCost) || (Number(it.costPerUnit) * Number(it.quantity) || 0)), 0);
    const now = new Date(), month = now.getMonth(), year = now.getFullYear();
    const monthSales = s.filter(x => { const d = new Date(x.date); return d.getMonth() === month && d.getFullYear() === year; });
    const monthRevenue = monthSales.reduce((a,b) => a + Number(b.revenue), 0);
    const monthCOGS = monthSales.reduce((a,b) => a + Number(b.cogs), 0);
    const monthProfit = monthRevenue - monthCOGS;
    setSummary({ stockValue, monthRevenue, monthCOGS, monthProfit });
  };

  return (
    <ScrollView style={{flex:1,backgroundColor:'#f6f7fb',padding:12}}>
      <View style={styles.header}>
        <View>
          <Text style={styles.hello}>Hello, {user?.name}</Text>
          <Text style={{color:'#666'}}>{user?.business}</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('Settings')} style={styles.iconBtn}>
          <Ionicons name="settings-outline" size={20} color="#302AF3" />
        </TouchableOpacity>
      </View>

      <View style={styles.largeCard}>
        <Text style={{color:'#666'}}>Stock value</Text>
        <Text style={styles.large}>{currency}{Number(summary.stockValue).toFixed(2)}</Text>
      </View>

      <View style={{flexDirection:'row',marginTop:12}}>
        <View style={[styles.smallCard,{marginRight:8}]}>
          <Text style={{color:'#666'}}>This month revenue</Text>
          <Text style={styles.big}>{currency}{Number(summary.monthRevenue).toFixed(2)}</Text>
        </View>
        <View style={styles.smallCard}>
          <Text style={{color:'#666'}}>Profit / Loss</Text>
          <Text style={[styles.big,{color: summary.monthProfit >= 0 ? '#18a558' : '#ff4d4f'}]}>
            {currency}{Number(summary.monthProfit).toFixed(2)}
          </Text>
        </View>
      </View>

      <View style={{marginTop:16}}>
        <TouchableOpacity style={styles.action} onPress={() => navigation.navigate('Inventory')}><Text style={styles.actionText}><Ionicons name="cube-outline" />  Manage Inventory</Text></TouchableOpacity>
        <TouchableOpacity style={styles.action} onPress={() => navigation.navigate('Sales')}><Text style={styles.actionText}><Ionicons name="cart-outline" />  Record Sale</Text></TouchableOpacity>
        <TouchableOpacity style={styles.action} onPress={() => navigation.navigate('Reports')}><Text style={styles.actionText}><Ionicons name="bar-chart" />  Reports</Text></TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:8},
  hello:{fontSize:20,fontWeight:'800'},
  iconBtn:{backgroundColor:'#fff',padding:8,borderRadius:10,shadowColor:'#000',shadowOpacity:0.03,elevation:1},
  largeCard:{backgroundColor:'#fff',padding:18,borderRadius:14,shadowColor:'#000',shadowOpacity:0.05,elevation:2},
  large:{fontSize:20,fontWeight:'900',marginTop:8},
  smallCard:{flex:1,backgroundColor:'#fff',padding:14,borderRadius:12,shadowColor:'#000',shadowOpacity:0.03,elevation:1},
  big:{fontSize:16,fontWeight:'800',marginTop:8},
  action:{backgroundColor:'#fff',padding:14,borderRadius:12,marginTop:12},
  actionText:{color:'#302AF3',fontWeight:'700'}
});
