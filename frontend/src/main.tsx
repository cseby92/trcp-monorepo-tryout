import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
//TRPC part
import { trpc } from "./trpc";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {httpBatchLink} from "@trpc/client";

const queryClient = new QueryClient();
const trpcClient = trpc.createClient({
    links: [
        httpBatchLink({
            url: "http://localhost:4000/trpc",
            fetch(url, options) {
                const controller = new AbortController();
                const id = setTimeout(() => controller.abort(), 1500); // 5s
                const opts = { ...options, signal: controller.signal };
                return fetch(url, opts).finally(() => clearTimeout(id));
            },
        }),
    ],
});

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <trpc.Provider client={trpcClient} queryClient={queryClient}>
            <QueryClientProvider client={queryClient}>
                <App />
            </QueryClientProvider>
        </trpc.Provider>
    </StrictMode>
)