import { Tabs } from 'expo-router';
import { Text, View } from 'react-native';

import { ramp } from '@/src/theme';

/**
 * Tab icons are drawn from primitives rather than an icon font, which keeps the
 * monochrome language consistent and avoids another dependency.
 */
function TabGlyph({ shape, focused }: { shape: 'grid' | 'list' | 'calendar' | 'person'; focused: boolean }) {
  const tint = focused ? ramp[950] : ramp[400];

  if (shape === 'calendar') {
    return (
      <View
        style={{
          width: 20,
          height: 20,
          borderWidth: 1.5,
          borderColor: tint,
          borderRadius: 4,
          paddingTop: 4,
          alignItems: 'center',
        }}
      >
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 4,
            backgroundColor: tint,
          }}
        />
        <View style={{ flexDirection: 'row', gap: 2, marginTop: 3 }}>
          {[0, 1, 2].map((cell) => (
            <View
              key={cell}
              style={{
                width: 3,
                height: 3,
                borderRadius: 1,
                backgroundColor: focused && cell === 1 ? tint : ramp[300],
              }}
            />
          ))}
        </View>
      </View>
    );
  }

  if (shape === 'grid') {
    return (
      <View style={{ width: 20, height: 20, flexDirection: 'row', flexWrap: 'wrap', gap: 3 }}>
        {[0, 1, 2, 3].map((cell) => (
          <View
            key={cell}
            style={{
              width: 8,
              height: 8,
              borderRadius: 2,
              borderWidth: 1.5,
              borderColor: tint,
              backgroundColor: focused && cell === 0 ? tint : 'transparent',
            }}
          />
        ))}
      </View>
    );
  }

  if (shape === 'list') {
    return (
      <View style={{ width: 20, height: 20, justifyContent: 'center', gap: 4 }}>
        {[0, 1, 2].map((row) => (
          <View key={row} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <View
              style={{
                width: 5,
                height: 5,
                borderRadius: 3,
                borderWidth: 1.5,
                borderColor: tint,
                backgroundColor: focused && row === 0 ? tint : 'transparent',
              }}
            />
            <View style={{ flex: 1, height: 1.5, borderRadius: 1, backgroundColor: tint }} />
          </View>
        ))}
      </View>
    );
  }

  return (
    <View style={{ width: 20, height: 20, alignItems: 'center', justifyContent: 'flex-end' }}>
      <View
        style={{
          width: 8,
          height: 8,
          borderRadius: 4,
          borderWidth: 1.5,
          borderColor: tint,
          backgroundColor: focused ? tint : 'transparent',
          marginBottom: 2,
        }}
      />
      <View
        style={{
          width: 16,
          height: 9,
          borderTopLeftRadius: 8,
          borderTopRightRadius: 8,
          borderWidth: 1.5,
          borderBottomWidth: 0,
          borderColor: tint,
        }}
      />
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: ramp[0] },
        tabBarActiveTintColor: ramp[950],
        tabBarInactiveTintColor: ramp[400],
        tabBarStyle: {
          backgroundColor: ramp[0],
          borderTopColor: ramp[200],
          borderTopWidth: 1,
          height: 62,
          paddingTop: 6,
          paddingBottom: 8,
          elevation: 0,
        },
        tabBarLabel: ({ focused, children }) => (
          <Text
            style={{
              fontSize: 10,
              letterSpacing: 0.6,
              textTransform: 'uppercase',
              fontWeight: focused ? '700' : '500',
              color: focused ? ramp[950] : ramp[400],
            }}
          >
            {children}
          </Text>
        ),
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ focused }) => <TabGlyph shape="grid" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="todos"
        options={{
          title: 'Tasks',
          tabBarIcon: ({ focused }) => <TabGlyph shape="list" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="calendar"
        options={{
          title: 'Calendar',
          tabBarIcon: ({ focused }) => <TabGlyph shape="calendar" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ focused }) => <TabGlyph shape="person" focused={focused} />,
        }}
      />
    </Tabs>
  );
}
