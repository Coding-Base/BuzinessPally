// screens/InventoryScreen.js
import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AddStockModal from './AddStockModal';
import { Ionicons } from '@expo/vector-icons';

export default function InventoryScreen() {
  const [items, setItems] = useState([]);
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => { load(); }, []);

  const load = async () => {
    const json = await AsyncStorage.getItem('@shop_inventory');
    setItems(json ? JSON.parse(json) : []);
  };

  const save = async newItems => {
    setItems(newItems);
    await AsyncStorage.setItem('@shop_inventory', JSON.stringify(newItems));
  };

  const onDelete = (id) => {
    Alert.alert('Delete item', 'Delete this item?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async ()=> { const n = items.filter(i => i.id !== id); await save(n); } }
    ]);
  };

  const renderItem = ({item}) => (
    <View style={styles.row}>
      <View style={{flex:1}}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.small}>{item.quantity} {item.unit || ''} • Cost/unit: {Number(item.costPerUnit).toFixed(2)}</Text>
        <Text style={styles.small}>Total cost: {Number(item.totalCost || (item.costPerUnit*item.quantity)).toFixed(2)}</Text>
      </View>

      <View style={{alignItems:'flex-end'}}>
        <TouchableOpacity onPress={() => setShowAdd({type:'restock', item})} style={styles.action}>
          <Ionicons name="add-circle-outline" size={20} color="#302AF3"/>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onDelete(item.id)} style={styles.action}>
          <Ionicons name="trash-outline" size={20} color="#ff4d4f"/>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={{flex:1,backgroundColor:'#f6f7fb',padding:12}}>
      <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
        <Text style={{fontSize:20,fontWeight:'800'}}>Inventory</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setShowAdd({type:'new'})}><Text style={{color:'#fff',fontWeight:'700'}}>+ Add</Text></TouchableOpacity>
      </View>

      <FlatList data={items} keyExtractor={i => i.id} renderItem={renderItem} ListEmptyComponent={<Text style={{color:'#666'}}>No inventory yet. Add stock to get started.</Text>} />

      {showAdd ? <AddStockModal mode={showAdd.type} item={showAdd.item} onClose={() => { setShowAdd(false); load(); }} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  addBtn:{backgroundColor:'#302AF3',paddingVertical:8,paddingHorizontal:14,borderRadius:10},
  row:{backgroundColor:'#fff',padding:12,borderRadius:12,marginBottom:10,flexDirection:'row',alignItems:'center',shadowColor:'#000',shadowOpacity:0.03,elevation:1},
  name:{fontWeight:'800',fontSize:16},
  small:{color:'#666',fontSize:13,marginTop:4},
  action:{marginTop:8}
});

