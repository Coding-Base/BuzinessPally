// screens/DailySalesScreen.js
import React, { useEffect, useState, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import { SettingsContext } from '../App';

export default function DailySalesScreen() {
  const [items, setItems] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [qtySold, setQtySold] = useState('');
  const [pricePerUnit, setPricePerUnit] = useState('');
  const [sales, setSales] = useState([]);
  const { settings } = useContext(SettingsContext);
  const currency = settings?.currency?.symbol || '₦';

  useEffect(() => { loadAll(); }, []);

  const loadAll = async () => {
    const invj = await AsyncStorage.getItem('@shop_inventory');
    const inv = invj ? JSON.parse(invj) : [];
    setItems(inv);
    const sj = await AsyncStorage.getItem('@shop_sales');
    setSales(sj ? JSON.parse(sj) : []);
  };

  const onRecord = async () => {
    const item = items.find(i => i.id === selectedId);
    const q = Number(qtySold);
    const price = Number(pricePerUnit);
    if (!item || !q || q <= 0 || !price) { Alert.alert('Select item and enter valid qty and price'); return; }
    if (q > item.quantity) { Alert.alert('Not enough stock'); return; }

    // reduce inventory precisely
    const newInv = items.map(i => {
      if (i.id === item.id) {
        const remainingQty = i.quantity - q;
        const remainingTotalCost = Number(i.costPerUnit || 0) * remainingQty;
        return { ...i, quantity: remainingQty, totalCost: remainingTotalCost };
      }
      return i;
    });
    await AsyncStorage.setItem('@shop_inventory', JSON.stringify(newInv));
    setItems(newInv);

    const sale = {
      id: 'sale_' + Date.now(),
      itemId: item.id,
      itemName: item.name,
      quantity: q,
      unit: item.unit || '',
      salePricePerUnit: price,
      revenue: price * q,
      costPerUnitAtSale: item.costPerUnit || 0,
      cogs: (item.costPerUnit || 0) * q,
      profit: (price - (item.costPerUnit || 0)) * q,
      date: new Date().toISOString()
    };
    const newSales = [sale, ...sales];
    await AsyncStorage.setItem('@shop_sales', JSON.stringify(newSales));
    setSales(newSales);

    setQtySold(''); setPricePerUnit(''); setSelectedId(null);
    Alert.alert('Sale recorded', `${currency}${sale.revenue.toFixed(2)} revenue • ${currency}${sale.profit.toFixed(2)} profit`);
  };

  return (
    <View style={{flex:1,backgroundColor:'#f6f7fb',padding:12}}>
      <Text style={{fontSize:20,fontWeight:'800',marginBottom:10}}>Record Sale</Text>

      <View style={styles.card}>
        <Text style={{marginBottom:8}}>Item</Text>
        <View style={styles.pickerWrap}>
          <Picker selectedValue={selectedId} onValueChange={v => setSelectedId(v)}>
            <Picker.Item label="— choose item —" value={null} />
            {items.map(it => <Picker.Item key={it.id} label={`${it.name} — ${it.quantity} ${it.unit || ''} left`} value={it.id} />)}
          </Picker>
        </View>

        <TextInput placeholder="Quantity sold" value={qtySold} onChangeText={setQtySold} keyboardType="numeric" style={styles.input} />
        <TextInput placeholder={`Price per unit (${currency})`} value={pricePerUnit} onChangeText={setPricePerUnit} keyboardType="numeric" style={styles.input} />

        <TouchableOpacity style={styles.btn} onPress={onRecord}><Text style={{color:'#fff',fontWeight:'700'}}>Record Sale</Text></TouchableOpacity>
      </View>

      <Text style={{fontSize:18,fontWeight:'700',marginTop:16}}>Recent sales</Text>
      <FlatList data={sales} keyExtractor={s => s.id} renderItem={({item}) => (
        <View style={{backgroundColor:'#fff',padding:12,borderRadius:12,marginTop:10}}>
          <Text style={{fontWeight:'800'}}>{item.itemName} • {item.quantity} {item.unit}</Text>
          <Text style={{color:'#666'}}>{currency}{Number(item.revenue).toFixed(2)} • Profit {currency}{Number(item.profit).toFixed(2)}</Text>
          <Text style={{color:'#999',fontSize:12}}>On {new Date(item.date).toLocaleString()}</Text>
        </View>
      )} ListEmptyComponent={<Text style={{color:'#666',marginTop:10}}>No sales yet.</Text>} />
    </View>
  );
}

const styles = StyleSheet.create({
  card:{backgroundColor:'#fff',padding:12,borderRadius:12,shadowColor:'#000',shadowOpacity:0.03,elevation:1},
  pickerWrap:{borderWidth:1,borderColor:'#eee',borderRadius:10,overflow:'hidden',backgroundColor:'#fff',marginBottom:10},
  input:{borderWidth:1,borderColor:'#eee',padding:12,borderRadius:10,marginBottom:10,backgroundColor:'#fff'},
  btn:{backgroundColor:'#302AF3',padding:12,borderRadius:10,alignItems:'center'}
});
