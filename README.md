# SafePlace

Next.js dashboard for an ESP32 environmental sensor (temperature, humidity, sound, light). The app no longer depends on Firebase.

## Local development

```bash
npm install
cp .env.example .env.local
# set AUTH_SECRET to a long random string
npm run dev
```

Open http://localhost:9002

## Production (Hostinger)

See `docs/HOSTINGER.md`. Shared PHP hosting cannot run this Node app. Use a VPS or Node.js hosting plan.

## ESP32

Flash `docs/arduino-example.cpp` after setting `API_BASE` and `DEVICE_TOKEN` from the Vinculación page.
