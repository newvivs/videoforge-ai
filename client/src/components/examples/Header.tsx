import { Header } from "../Header";
import { ThemeProvider } from "@/contexts/ThemeContext";

export default function HeaderExample() {
  return (
    <ThemeProvider>
      <Header onCreateClick={() => console.log("Create clicked")} />
    </ThemeProvider>
  );
}
