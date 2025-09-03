// screens/SettingsScreen.js
import React, { useContext, useEffect, useState } from 'react';
import { View, Text, Switch, TouchableOpacity, StyleSheet, Platform, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import { SettingsContext, UserContext } from '../App';
import { CURRENCIES } from '../utils/constants';

// Helper weekdays
const WEEKDAYS = [
  { id: 1, name: 'Sun' },
  { id: 2, name: 'Mon' },
  { id: 3, name: 'Tue' },
  { id: 4, name: 'Wed' },
  { id: 5, name: 'Thu' },
  { id: 6, name: 'Fri' },
  { id: 7, name: 'Sat' },
];

export default function SettingsScreen({ navigation }) {
  const { settings, setSettings } = useContext(SettingsContext);
  const { setUser } = useContext(UserContext);
  const [enabled, setEnabled] = useState(settings?.reminders?.enabled || false);
  const [time, setTime] = useState(settings?.reminders?.time ? new Date(settings.reminders.time) : new Date().setHours(18,0,0,0));
  const [type, setType] = useState(settings?.reminders?.type || 'daily');
  const [selectedDays, setSelectedDays] = useState(settings?.reminders?.weekdays || []);
  const [currency, setCurrency] = useState(settings?.currency?.code || 'NGN');
  const [showPicker, setShowPicker] = useState(false);

  useEffect(() => {
    setEnabled(!!settings?.reminders?.enabled);
    setType(settings?.reminders?.type || 'daily');
    setSelectedDays(settings?.reminders?.weekdays || []);
    setCurrency(settings?.currency?.code || 'NGN');
    setTime(settings?.reminders?.time ? new Date(settings.reminders.time) : new Date().setHours(18,0,0,0));
  }, [settings]);

  const saveSettings = async (newObj) => {
    const merged = { ...settings, ...newObj };
    setSettings(merged);
    await AsyncStorage.setItem('@shop_settings', JSON.stringify(merged));
  };

  const scheduleReminders = async (enabledVal, remindType, days, timeMs) => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!enabledVal) return;
    const dt = new Date(timeMs);
    if (remindType === 'daily') {
      await Notifications.scheduleNotificationAsync({
        content: { title: 'Daily stock reminder', body: "Don't forget to record today's sales." },
        trigger: { hour: dt.getHours(), minute: dt.getMinutes(), repeats: true }
      });
    } else if (remindType === 'weekdays') {
      // schedule for each selected weekday
      for (const w of days) {
        await Notifications.scheduleNotificationAsync({
          content: { title: 'Market day reminder', body: "Time to record today's sales." },
          trigger: { weekday: w, hour: dt.getHours(), minute: dt.getMinutes(), repeats: true }
        });
      }
    }
  };

  const onToggle = async (val) => {
    setEnabled(val);
    const newRem = { reminders: { ...settings.reminders, enabled: val, type, weekdays: selectedDays, time } };
    await saveSettings(newRem);
    await scheduleReminders(val, type, selectedDays, time);
  };

  const onChangeTime = async (event, selected) => {
    setShowPicker(false);
    if (!selected) return;
    setTime(selected);
    await saveSettings({ reminders: { ...settings.reminders, time: selected }});
    if (enabled) await scheduleReminders(enabled, type, selectedDays, selected);
  };

  const toggleWeekday = async (id) => {
    const exists = selectedDays.includes(id);
    const newDays = exists ? selectedDays.filter(d => d !== id) : [...selectedDays, id];
    setSelectedDays(newDays);
    const newRem = { reminders: { ...settings.reminders, weekdays: newDays } };
    await saveSettings(newRem);
    if (enabled) await scheduleReminders(enabled, type, newDays, time);
  };

  const onChangeType = async (val) => {
    setType(val);
    const newRem = { reminders: { ...settings.reminders, type: val } };
    await saveSettings(newRem);
    if (enabled) await scheduleReminders(enabled, val, selectedDays, time);
  };

  const onCurrencyChange = async (val) => {
    const c = CURRENCIES.find(x => x.code === val) || CURRENCIES[0];
    const newSettings = { ...settings, currency: c };
    setSettings(newSettings);
    await AsyncStorage.setItem('@shop_settings', JSON.stringify(newSettings));
  };

  const onLogout = async () => {
    Alert.alert('Logout and clear data', 'This will remove all records for this business and return to the onboarding. Continue?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'OK', style: 'destructive', onPress: async () => {
        // clear specific keys then mark onboarding as not shown
        try {
          await Notifications.cancelAllScheduledNotificationsAsync();
          await AsyncStorage.multiRemove(['@shop_user','@shop_inventory','@shop_sales','@shop_settings']);
          await AsyncStorage.setItem('@buz_onboard_shown','false');
          setUser(null);
        } catch (e) {
          console.warn(e);
        }
      }}
    ]);
  };

  return (
    <View style={{flex:1,backgroundColor:'#f6f7fb',padding:12}}>
      <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
        <Text style={{fontSize:20,fontWeight:'800'}}>Settings</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Currency</Text>
        <View style={styles.pickerWrap}>
          <Picker selectedValue={currency} onValueChange={onCurrencyChange}>
            {CURRENCIES.map(c => <Picker.Item key={c.code} label={`${c.label} (${c.symbol})`} value={c.code} />)}
          </Picker>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Reminders</Text>
        <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}>
          <Text>Enable reminders</Text>
          <Switch value={enabled} onValueChange={onToggle} />
        </View>

        <View style={{marginTop:12}}>
          <Text style={styles.small}>Reminder type</Text>
          <View style={styles.pickerWrap}>
            <Picker selectedValue={type} onValueChange={onChangeType}>
              <Picker.Item label="Daily" value="daily" />
              <Picker.Item label="Every market day (choose weekdays)" value="weekdays" />
            </Picker>
          </View>
        </View>

        {type === 'weekdays' && (
          <View style={{flexDirection:'row',flexWrap:'wrap',marginTop:10}}>
            {WEEKDAYS.map(d => (
              <TouchableOpacity onPress={() => toggleWeekday(d.id)} key={d.id} style={[styles.dayBtn, selectedDays.includes(d.id) ? styles.dayBtnActive : {}]}>
                <Text style={{fontWeight:'700'}}>{d.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={{marginTop:12}}>
          <Text style={styles.small}>Reminder time</Text>
          <TouchableOpacity style={styles.timeBtn} onPress={() => setShowPicker(true)}>
            <Text style={{fontWeight:'700'}}>{new Date(time).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</Text>
          </TouchableOpacity>
          {showPicker && <DateTimePicker value={new Date(time)} mode="time" display="default" onChange={onChangeTime} />}
        </View>
      </View>

      <View style={{marginTop:18}}>
        <TouchableOpacity style={[styles.logoutBtn]} onPress={onLogout}>
          <Text style={{color:'#fff',fontWeight:'800'}}>Logout & Clear Business Data</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card:{backgroundColor:'#fff',padding:14,borderRadius:12,shadowColor:'#000',shadowOpacity:0.03,elevation:1,marginBottom:12},
  label:{fontWeight:'700',marginBottom:8},
  small:{color:'#666',fontSize:12},
  pickerWrap:{borderWidth:1,borderColor:'#eee',borderRadius:10,overflow:'hidden',backgroundColor:'#fff'},
  timeBtn:{backgroundColor:'#fff',padding:12,borderRadius:10,marginTop:8,alignItems:'center'},
  dayBtn:{borderWidth:1,borderColor:'#eee',padding:8,borderRadius:8,marginRight:8,marginBottom:8},
  dayBtnActive:{backgroundColor:'#302AF3',borderColor:'#302AF3',color:'#fff'},
  logoutBtn:{backgroundColor:'#ff4d4f',padding:12,borderRadius:12,alignItems:'center'}
});
