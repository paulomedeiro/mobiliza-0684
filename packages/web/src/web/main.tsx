import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Router } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./styles.css";
import App from "./app.tsx";
import { SettingsProvider } from "./context/SettingsContext";

const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
	<StrictMode>
		<QueryClientProvider client={queryClient}>
			<SettingsProvider>
				<Router>
					<App />
				</Router>
			</SettingsProvider>
		</QueryClientProvider>
	</StrictMode>,
);
