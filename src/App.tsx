import { AuthProvider } from "./app/auth/AuthContext";
import { LanguageProvider } from "./app/language/LanguageContext";
import AppRouter from "./app/router/AppRouter";

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </LanguageProvider>
  );
}
