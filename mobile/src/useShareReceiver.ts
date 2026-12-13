import { useEffect } from "react";
import { Alert, DeviceEventEmitter, NativeModules } from "react-native";
import { API_URL } from "./config";

const { ShareModule } = NativeModules;

// Native side se pending link uthao aur backend pe save karo
async function savePendingShare() {
  try {
    // Ye text return karke native side pe clear kar deta hai (double save nahi hoga)
    const sharedText: string | null = await ShareModule.getInitialSharedText();
    if (!sharedText) return;

    const res = await fetch(`${API_URL}/items/share`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sharedText }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    Alert.alert("Vaultly", data.message);
  } catch (err) {
    console.log(err);
    Alert.alert("Vaultly", "Link save nahi hua, dobara share karo");
  }
}

export default function useShareReceiver() {
  useEffect(() => {
    // App band thi aur share se khuli
    savePendingShare();

    // App pehle se khuli thi
    const sub = DeviceEventEmitter.addListener(
      "VaultlyShareReceived",
      savePendingShare
    );
    return () => sub.remove();
  }, []);
}
