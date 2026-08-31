# Expo

This project targets **Expo SDK 54**, deliberately. Read the versioned docs at
https://docs.expo.dev/versions/v54.0.0/ before writing any code.

Do not bump the SDK without checking which version the Expo Go apps in the App
Store and Play Store can actually open:

```bash
curl -s https://api.expo.dev/v2/versions/latest | python -c "import sys,json;print(json.load(sys.stdin)['data']['expoGoSdkVersion'])"
```

Newer SDKs ship Expo Go only as sideloadable GitHub releases, so a project ahead
of that version cannot be opened by a store-installed Expo Go.
