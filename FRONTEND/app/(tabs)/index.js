import { ScrollView, StyleSheet, Text, View } from 'react-native';

export default function Home() {
  return (
    <ScrollView
      style={styles.bg}
      contentContainerStyle={styles.content}
    >
      <View style={styles.header}>
        <Text style={styles.title}>API Y REACT-NATIVE</Text>
        <Text style={styles.sub}> Administra los registros conectados a la API. </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  bg: {
    flex: 1,
    backgroundColor: '#f4f6f8',
  },
  content: {
    paddingBottom: 30,
  },
  header: {
    alignItems: 'center',
    backgroundColor: '#102a43',
    padding: 25,
  },
  title: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 28,
  },
  sub: {
    color: 'white',
    padding: 5,
    fontSize: '12'
  }
});