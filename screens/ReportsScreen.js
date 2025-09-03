// screens/ReportsScreen.js
import React, { useEffect, useState, useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { SettingsContext } from '../App';

export default function ReportsScreen() {
  const [sales, setSales] = useState([]);
  const [inventory, setInventory] = useState([]);
  const { settings } = useContext(SettingsContext);
  const currency = settings?.currency?.symbol || '₦';

  useEffect(() => { load(); }, []);

  const load = async () => {
    const sj = await AsyncStorage.getItem('@shop_sales');
    const invj = await AsyncStorage.getItem('@shop_inventory');
    const s = sj ? JSON.parse(sj) : [];
    const inv = invj ? JSON.parse(invj) : [];
    setSales(s);
    setInventory(inv);
  };

  const buildMonthSales = () => {
    const now = new Date();
    const month = now.getMonth(), year = now.getFullYear();
    return sales.filter(x => {
      const d = new Date(x.date);
      return d.getMonth() === month && d.getFullYear() === year;
    });
  };

  const exportCSV = async () => {
    try {
      const monthSales = buildMonthSales();
      if (!monthSales.length) { Alert.alert('No sales this month to export.'); return; }

      // Construct CSV
      const header = ['Date','Item','Unit','Qty','Price/unit','Revenue','COGS','Profit'];
      const rows = monthSales.map(s => [
        new Date(s.date).toLocaleString(),
        s.itemName,
        s.unit || '',
        s.quantity,
        s.salePricePerUnit,
        s.revenue,
        s.cogs,
        s.profit
      ]);
      const csv = [header, ...rows].map(r => r.map(cell => `"${String(cell).replace(/"/g,'""')}"`).join(',')).join('\n');

      // write file
      const filename = `BuzinessPally-sales-${new Date().toISOString().slice(0,7)}.csv`;
      const path = FileSystem.documentDirectory + filename;
      await FileSystem.writeAsStringAsync(path, csv, { encoding: FileSystem.EncodingType.UTF8 });

      // share
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(path, { mimeType: 'text/csv', dialogTitle: 'Share monthly sales CSV' });
      } else {
        Alert.alert('CSV saved', `Saved to ${path}. You can retrieve it from device storage.`);
      }
    } catch (e) {
      console.warn(e);
      Alert.alert('Export failed', e.message || String(e));
    }
  };

  const monthSales = buildMonthSales();
  const totalRevenue = monthSales.reduce((a,b) => a + Number(b.revenue), 0);
  const totalCOGS = monthSales.reduce((a,b) => a + Number(b.cogs), 0);
  const totalProfit = totalRevenue - totalCOGS;

  return (
    <ScrollView style={{flex:1,backgroundColor:'#f6f7fb',padding:12}}>
      <Text style={{fontSize:20,fontWeight:'800'}}>Monthly Report</Text>

      <View style={styles.card}>
        <Text>Total revenue</Text>
        <Text style={styles.big}>{currency}{Number(totalRevenue).toFixed(2)}</Text>
      </View>

      <View style={styles.card}>
        <Text>Total COGS</Text>
        <Text style={styles.big}>{currency}{Number(totalCOGS).toFixed(2)}</Text>
      </View>

      <View style={styles.card}>
        <Text>Profit</Text>
        <Text style={[styles.big,{color: totalProfit >=0 ? '#18a558' : '#ff4d4f'}]}>{currency}{Number(totalProfit).toFixed(2)}</Text>
      </View>

      <TouchableOpacity style={[styles.actionBtn,{marginTop:12}]} onPress={exportCSV}>
        <Text style={{color:'#fff',fontWeight:'800'}}>Export this month to CSV</Text>
      </TouchableOpacity>

      <Text style={{fontSize:18,fontWeight:'700',marginTop:16}}>Recent sales</Text>
      {monthSales.length === 0 ? <Text style={{color:'#666',marginTop:10}}>No sales yet this month</Text> :
        monthSales.map(s => (
          <View key={s.id} style={styles.row}>
            <Text style={{fontWeight:'800'}}>{s.itemName} • {s.quantity} {s.unit || ''}</Text>
            <Text style={{color:'#666'}}>{currency}{Number(s.revenue).toFixed(2)} • Profit {currency}{Number(s.profit).toFixed(2)}</Text>
            <Text style={{color:'#999',fontSize:12}}>{new Date(s.date).toLocaleString()}</Text>
          </View>
        ))
      }
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card:{backgroundColor:'#fff',padding:14,borderRadius:12,marginTop:12,shadowColor:'#000',shadowOpacity:0.03,elevation:1},
  big:{fontSize:18,fontWeight:'800',marginTop:8},
  actionBtn:{backgroundColor:'#302AF3',padding:12,borderRadius:12,alignItems:'center'},
  row:{backgroundColor:'#fff',padding:12,borderRadius:12,marginTop:10}
});
