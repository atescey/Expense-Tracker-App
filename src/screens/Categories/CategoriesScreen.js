import React from "react";
import { View, Text, StyleSheet } from "react-native";

// TODO: Categories ekranı - Stitch tasarımına göre implemente edilecek
export default function CategoriesScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Categories Screen</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  text: { fontSize: 16, fontWeight: "600" },
});
