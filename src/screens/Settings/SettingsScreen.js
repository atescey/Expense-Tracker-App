import React from "react";
import { View, Text, StyleSheet } from "react-native";

// TODO: Settings ekranı - Stitch tasarımına göre implemente edilecek
export default function SettingsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Settings Screen</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  text: { fontSize: 16, fontWeight: "600" },
});
