import React from "react";
import { View, Text, StyleSheet } from "react-native";

// TODO: Backup ekranı - Stitch tasarımına göre implemente edilecek
export default function BackupScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Backup Screen</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  text: { fontSize: 16, fontWeight: "600" },
});
