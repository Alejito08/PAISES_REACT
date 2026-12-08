import { Tabs } from 'expo-router';
import {
  IconCategory,
  IconCountries,
  IconHome,
} from '../../components/utils/icons';
import { Feather } from '@expo/vector-icons';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#1677d2',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          tabBarIcon: () => <IconHome />,
        }}
      />

      <Tabs.Screen
        name="category"
        options={{
          title: 'Categorías',
          tabBarIcon: () => <IconCategory />,
        }}
      />

      <Tabs.Screen
        name="countries"
        options={{
          title: 'Países',
          tabBarIcon: () => <IconCountries />,
        }}
      />

      <Tabs.Screen
        name="products"
        options={{
          title: 'Productos',
          tabBarIcon: () => (
            <Feather name="shopping-bag" size={22} />
          ),
        }}
      />
    </Tabs>
  );
}