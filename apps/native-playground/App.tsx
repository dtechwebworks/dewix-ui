import { StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@dewix/native";

export default function App() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>DEWIX Native Playground</Text>
      <Button title="Primary Button" onPress={() => console.log("pressed")} />
      <Button
        title="Secondary Button"
        variant="secondary"
        onPress={() => console.log("secondary")}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    gap: 12,
    backgroundColor: "#ffffff",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 8,
    textAlign: "center",
  },
});