import React from 'react'
import { SafeAreaView, StyleSheet } from 'react-native'
import { WebView } from 'react-native-webview'

export default function App(){
  return (
    <SafeAreaView style={styles.container}>
      <WebView source={{ uri: 'http://10.0.2.2:5173/' }} style={{flex:1}} />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {flex:1}
})
