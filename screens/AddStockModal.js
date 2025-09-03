// screens/AddStockModal.js
import React, { useContext, useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, StyleSheet, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UNITS } from '../utils/constants';
import { SettingsContext } from '../App';
import { Picker } from '@react-native-picker/picker';

export default function AddStockModal({ mode='new', item=null, onClose }) {
  const { settings } = useContext(SettingsContext);
  const [name, setName] = useState(item ? item.name : '');
  const [quantity, setQuantity] = useState(item ? String(item.quantity) : '');
  const [unit, setUnit] = useState(item ? item.unit || 'pcs' : 'pcs');
  const [totalCost, setTotalCost] = useState('');
  const currencySymbol = settings?.currency?.symbol || '₦';

  useEffect(() => {
    if (mode === 'restock' && item) {
      setName(item.name);
      setUnit(item.unit || 'pcs');
    }
  }, [mode, item]);

  const onSave = async () => {
    const q = Number(quantity);
    const cost = Number(totalCost);
    if (!name.trim() || !q || q <= 0 || isNaN(cost) || cost < 0) {
      Alert.alert('Please enter valid name, quantity and cost.');
      return;
    }

    const json = await AsyncStorage.getItem('@shop_inventory');
    const list = json ? JSON.parse(json) : [];

    if (mode === 'new') {
      const newItem = {
        id: 'itm_' + Date.now(),
        name: name.trim(),
        quantity: q,
        unit,
        totalCost: cost,
        costPerUnit: cost / q
      };
      list.push(newItem);
    } else if (mode === 'restock' && item) {
      const idx = list.findIndex(i => i.id === item.id);
      if (idx === -1) { Alert.alert('Original item not found.'); return; }

      const existing = list[idx];
      const existingQty = Number(existing.quantity || 0);
      const existingTotal = Number(existing.totalCost || (existing.costPerUnit * existingQty) || 0);

      const newQty = existingQty + q;
      const newTotal = existingTotal + cost;
      const newCostPerUnit = newTotal / newQty;

      list[idx] = {
        ...existing,
        quantity: newQty,
        unit: unit || existing.unit,
        totalCost: newTotal,
        costPerUnit: newCostPerUnit
      };
    }

    await AsyncStorage.setItem('@shop_inventory', JSON.stringify(list));
    onClose();
  };

  return (
    <Modal visible transparent animationType="slide">
      <View style={styles.wrap}>
        <View style={styles.card}>
          <Text style={styles.title}>{mode === 'new' ? 'Add new stock' : `Restock ${item?.name}`}</Text>

          {mode === 'new' && <TextInput placeholder="Item name" value={name} onChangeText={setName} style={styles.input} />}

          <View style={{flexDirection:'row',gap:8}}>
            <TextInput placeholder="Quantity" keyboardType="numeric" value={quantity} onChangeText={setQuantity} style={[styles.input,{flex:1}]} />
            <View style={[styles.pickerWrap,{width:140}]}>
              <Picker selectedValue={unit} onValueChange={setUnit}>
                {UNITS.map(u => <Picker.Item key={u} label={u} value={u} />)}
              </Picker>
            </View>
          </View>

          <TextInput placeholder={`Total cost (${currencySymbol})`} keyboardType="numeric" value={totalCost} onChangeText={setTotalCost} style={styles.input} />

          <View style={{flexDirection:'row',justifyContent:'space-between',marginTop:8}}>
            <TouchableOpacity style={[styles.btn,{backgroundColor:'#eee'}]} onPress={onClose}><Text>Cancel</Text></TouchableOpacity>
            <TouchableOpacity style={styles.btn} onPress={onSave}><Text style={{color:'#fff'}}>Save</Text></TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  wrap:{flex:1,backgroundColor:'rgba(0,0,0,0.35)',justifyContent:'center',alignItems:'center'},
  card:{width:'94%',backgroundColor:'#fff',padding:16,borderRadius:14,shadowColor:'#000',shadowOpacity:0.08,elevation:5},
  title:{fontSize:18,fontWeight:'800',marginBottom:12,color:'#111'},
  input:{borderWidth:1,borderColor:'#eee',padding:12,borderRadius:10,marginBottom:10,backgroundColor:'#fff'},
  btn:{backgroundColor:'#302AF3',padding:12,borderRadius:10,width:120,alignItems:'center'},
  pickerWrap:{borderWidth:1,borderColor:'#eee',borderRadius:10,overflow:'hidden',backgroundColor:'#fff'}
});
