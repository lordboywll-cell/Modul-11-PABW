# Frontend Katalog Produk

React 19 + Vite 8. Prompt dan hasil review ada di folder `prompts/`.

```
npm install
npm run dev      # http://localhost:5173, API di VITE_API_URL (lihat .env)
npm run build    # hasil di dist/, dilayani Express pada deploy satu alamat
```

`VITE_API_URL` sudah berisi awalan `/api`, contohnya `http://localhost:3000/api`
saat pengembangan dan `/api` di `.env.production`.
