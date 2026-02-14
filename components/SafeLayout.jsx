import { SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet } from "react-native";

export default function SafeLayout({
  children,
  style,
  edges = ["top", "left", "right", "bottom"],
}) {
  return (
    <SafeAreaView style={[styles.container, style]} edges={edges}>
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ddd", // default background
    paddingHorizontal: 10,
  },
});
